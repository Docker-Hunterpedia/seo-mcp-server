export class SSRFError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SSRFError";
  }
}

export class TimeoutError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TimeoutError";
  }
}

export class RateLimitError extends Error {
  retryAfter: number;

  constructor(retryAfter: number) {
    super("Rate limit exceeded");
    this.name = "RateLimitError";
    this.retryAfter = retryAfter;
  }
}

export class AuthenticationError extends Error {
  constructor(message: string = "Unauthorized") {
    super(message);
    this.name = "AuthenticationError";
  }
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

/**
 * Standard MCP tool error response format.
 * Returns a consistent structure for all tool errors.
 */
export function toolError(
  message: string,
  details?: Record<string, unknown>,
) {
  return {
    isError: true as const,
    content: [
      {
        type: "text" as const,
        text: JSON.stringify(
          {
            error: message,
            ...(details && { details }),
            timestamp: new Date().toISOString(),
          },
          null,
          2,
        ),
      },
    ],
  };
}

/**
 * Maps known error types to structured MCP tool errors.
 */
export function handleToolError(error: unknown, url?: string) {
  if (error instanceof SSRFError) {
    return toolError("URL blocked for security reasons", { url });
  }
  if (error instanceof TimeoutError) {
    return toolError("Request timed out", { url, timeout: "10s" });
  }
  if (error instanceof RateLimitError) {
    return toolError("Rate limit exceeded", {
      retryAfter: error.retryAfter,
    });
  }
  if (error instanceof ValidationError) {
    return toolError("Validation failed", {
      url,
      message: (error as Error).message,
    });
  }

  const message =
    error instanceof Error ? error.message : "Unknown error";
  return toolError("Unexpected error", { url, message });
}
