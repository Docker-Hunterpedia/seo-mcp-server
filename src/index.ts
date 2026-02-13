import * as Sentry from "@sentry/cloudflare";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { Env } from "./types/env.js";
import { authenticateRequest, getClientId } from "./middleware/auth.js";
import { checkRateLimit, applyRateLimitHeaders } from "./lib/rate-limiter.js";
import { AuthenticationError } from "./lib/errors.js";
import { createServer } from "./server.js";

export default Sentry.withSentry(
  (env: Env) => {
    const { id: versionId } = env.CF_VERSION_METADATA;

    return {
      dsn: env.SENTRY_DSN,
      release: versionId,
      environment: env.ENVIRONMENT,
      sendDefaultPii: true,
      enableLogs: true,
      tracesSampleRate: 1.0,
      profilesSampleRate: 0.1,
    };
  },
  {
    async fetch(
      request: Request,
      env: Env,
      ctx: ExecutionContext,
    ): Promise<Response> {
      const url = new URL(request.url);

      return Sentry.startSpan(
        {
          op: "http.request",
          name: `${request.method} ${url.pathname}`,
        },
        async () => {
          try {
            return await handleRequest(request, env, ctx, url);
          } catch (error) {
            Sentry.captureException(error, {
              tags: {
                path: url.pathname,
                method: request.method,
              },
            });

            return new Response(
              JSON.stringify({
                error: "Internal Server Error",
                message:
                  error instanceof Error ? error.message : "Unknown error",
              }),
              {
                status: 500,
                headers: { "Content-Type": "application/json" },
              },
            );
          }
        },
      );
    },
  } satisfies ExportedHandler<Env>,
);

async function handleRequest(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
  url: URL,
): Promise<Response> {
  if (url.pathname === "/health") {
    return new Response(
      JSON.stringify({
        status: "healthy",
        timestamp: new Date().toISOString(),
        version: "1.0.0",
        environment: env.ENVIRONMENT,
      }),
      {
        headers: { "Content-Type": "application/json" },
      },
    );
  }

  if (url.pathname === "/mcp") {
    return await handleMCPRequest(request, env, ctx);
  }

  return new Response("Not Found", { status: 404 });
}

async function handleMCPRequest(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
): Promise<Response> {
  const url = new URL(request.url);

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: getCORSHeaders(url.origin),
    });
  }

  try {
    authenticateRequest(request, env.API_AUTH_KEY);
  } catch (error) {
    if (error instanceof AuthenticationError) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    }
    throw error;
  }

  const clientId = getClientId(request);
  const rateLimit = await checkRateLimit(env.RATE_LIMITS, clientId);

  if (!rateLimit.allowed) {
    return applyRateLimitHeaders(
      new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
        status: 429,
        headers: { "Content-Type": "application/json" },
      }),
      rateLimit,
    );
  }

  const server = createServer(env);

  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
  });

  await server.connect(transport);
  const mcpResponse = await transport.handleRequest(request);

  return applyRateLimitHeaders(mcpResponse, rateLimit);
}

function getCORSHeaders(origin: string): Headers {
  const headers = new Headers();
  headers.set("Access-Control-Allow-Origin", origin);
  headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  headers.set("Access-Control-Max-Age", "86400");
  return headers;
}
