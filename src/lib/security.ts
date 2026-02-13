import { SSRFError } from "./errors.js";

const BLOCKED_HOSTNAMES = [
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "::1",
  "metadata.google.internal",
  "169.254.169.254", // AWS/GCP metadata
];

const BLOCKED_PROTOCOLS = ["file:", "ftp:", "data:", "javascript:"];

const MAX_URL_LENGTH = 2048;

/**
 * Validates a URL string for SSRF protection.
 * Blocks private IPs, internal hostnames, and dangerous protocols.
 */
export function validateUrl(input: string): URL {
  if (input.length > MAX_URL_LENGTH) {
    throw new SSRFError(
      `URL exceeds maximum length of ${MAX_URL_LENGTH} characters`,
    );
  }

  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw new SSRFError(`Invalid URL: ${input}`);
  }

  // Block dangerous protocols
  if (BLOCKED_PROTOCOLS.includes(url.protocol)) {
    throw new SSRFError(`Blocked protocol: ${url.protocol}`);
  }

  // Only allow http/https
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new SSRFError(
      `Only HTTP/HTTPS allowed, got: ${url.protocol}`,
    );
  }

  // Block private/internal hostnames
  if (BLOCKED_HOSTNAMES.includes(url.hostname)) {
    throw new SSRFError(`Blocked hostname: ${url.hostname}`);
  }

  // Block private IP ranges
  if (isPrivateIP(url.hostname)) {
    throw new SSRFError(`Blocked private IP: ${url.hostname}`);
  }

  return url;
}

/**
 * Checks if an IPv4 address falls within private ranges:
 * - 10.0.0.0/8
 * - 172.16.0.0/12
 * - 192.168.0.0/16
 * - 0.0.0.0/8
 */
export function isPrivateIP(hostname: string): boolean {
  const parts = hostname.split(".").map(Number);
  if (parts.length !== 4 || parts.some((p) => isNaN(p))) return false;

  // 0.0.0.0/8
  if (parts[0] === 0) return true;
  // 10.0.0.0/8
  if (parts[0] === 10) return true;
  // 172.16.0.0/12
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31)
    return true;
  // 192.168.0.0/16
  if (parts[0] === 192 && parts[1] === 168) return true;
  // 169.254.0.0/16 (link-local)
  if (parts[0] === 169 && parts[1] === 254) return true;

  return false;
}

/**
 * Sanitizes a URL input string by trimming whitespace.
 */
export function sanitizeInput(input: string): string {
  return input.trim();
}
