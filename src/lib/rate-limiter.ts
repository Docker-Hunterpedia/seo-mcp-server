import type {
  RateLimitResult,
  RateLimitEntry,
} from "../types/validation.types.js";

const DEFAULT_LIMIT = 60; // requests per window
const DEFAULT_WINDOW_MS = 60_000; // 1 minute

/**
 * Checks rate limit for a given client identifier using KV storage.
 * Returns whether the request is allowed and the current rate limit state.
 */
export async function checkRateLimit(
  kv: KVNamespace,
  clientId: string,
  limit: number = DEFAULT_LIMIT,
  windowMs: number = DEFAULT_WINDOW_MS,
): Promise<RateLimitResult> {
  const key = `ratelimit:${clientId}`;
  const now = Date.now();
  const entry = await kv.get(key);

  if (!entry) {
    const resetTime = Math.ceil((now + windowMs) / 1000);
    const data: RateLimitEntry = {
      count: 1,
      resetTime: now + windowMs,
    };
    await kv.put(key, JSON.stringify(data), {
      expirationTtl: Math.ceil(windowMs / 1000),
    });

    return { allowed: true, limit, remaining: limit - 1, resetTime };
  }

  const data: RateLimitEntry = JSON.parse(entry);

  // Window expired — reset
  if (now > data.resetTime) {
    const resetTime = Math.ceil((now + windowMs) / 1000);
    const newData: RateLimitEntry = {
      count: 1,
      resetTime: now + windowMs,
    };
    await kv.put(key, JSON.stringify(newData), {
      expirationTtl: Math.ceil(windowMs / 1000),
    });

    return { allowed: true, limit, remaining: limit - 1, resetTime };
  }

  // Limit exceeded
  if (data.count >= limit) {
    return {
      allowed: false,
      limit,
      remaining: 0,
      resetTime: Math.ceil(data.resetTime / 1000),
    };
  }

  // Increment counter
  data.count++;
  await kv.put(key, JSON.stringify(data));

  return {
    allowed: true,
    limit,
    remaining: limit - data.count,
    resetTime: Math.ceil(data.resetTime / 1000),
  };
}

/**
 * Applies standard rate limit headers to a Response.
 * If the limit is exceeded, wraps the response with a 429 status.
 */
export function applyRateLimitHeaders(
  response: Response,
  rateLimit: RateLimitResult,
): Response {
  const headers = new Headers(response.headers);
  headers.set("X-RateLimit-Limit", String(rateLimit.limit));
  headers.set("X-RateLimit-Remaining", String(rateLimit.remaining));
  headers.set("X-RateLimit-Reset", String(rateLimit.resetTime));

  if (!rateLimit.allowed) {
    headers.set(
      "Retry-After",
      String(rateLimit.resetTime - Math.ceil(Date.now() / 1000)),
    );
  }

  return new Response(response.body, {
    status: rateLimit.allowed ? response.status : 429,
    headers,
  });
}
