import { AuthenticationError } from "../lib/errors.js";

/**
 * Extracts and validates the API key from the Authorization header.
 * Phase 1 (MVP): Bearer token authentication.
 *
 * Expected format: Authorization: Bearer <api-key>
 */
export function authenticateRequest(
  request: Request,
  expectedKey: string,
): void {
  const authHeader = request.headers.get("Authorization");

  if (!authHeader) {
    throw new AuthenticationError("Missing Authorization header");
  }

  if (!authHeader.startsWith("Bearer ")) {
    throw new AuthenticationError(
      "Invalid Authorization format. Expected: Bearer <key>",
    );
  }

  const token = authHeader.slice(7); // strip "Bearer "

  if (!token) {
    throw new AuthenticationError("Empty API key");
  }

  // Constant-time comparison to prevent timing attacks
  if (!timingSafeEqual(token, expectedKey)) {
    throw new AuthenticationError("Invalid API key");
  }
}

/**
 * Constant-time string comparison to prevent timing attacks.
 * Both strings are compared byte-by-byte in constant time
 * regardless of where they differ.
 */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    // Still do a full comparison to avoid leaking length info via timing
    b = a;
  }

  let mismatch = a.length !== b.length ? 1 : 0;
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return mismatch === 0;
}

/**
 * Extracts client identifier for rate limiting.
 * Uses API key hash if authenticated, otherwise falls back to IP.
 */
export function getClientId(request: Request): string {
  const authHeader = request.headers.get("Authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    // Use a simple hash of the token for the rate limit key
    // to avoid storing the full API key in KV
    return `key:${simpleHash(token)}`;
  }

  // Fall back to IP-based identification
  const ip =
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "unknown";
  return `ip:${ip}`;
}

function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(36);
}
