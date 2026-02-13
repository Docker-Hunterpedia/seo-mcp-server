import { SSRFError, TimeoutError } from "./errors.js";
import { validateUrl } from "./security.js";

const MAX_REDIRECTS = 5;
const FETCH_TIMEOUT_MS = 10_000;
const USER_AGENT = "SEO-Validation-MCP/1.0";

/**
 * Fetches a URL with SSRF protection, redirect validation, and timeout.
 * Each redirect hop is validated against private IP / internal hostname blocklists.
 */
export async function safeFetch(
  url: string,
  options: RequestInit = {},
): Promise<Response> {
  const validatedUrl = validateUrl(url);

  let redirectCount = 0;
  let currentUrl = validatedUrl.toString();

  while (redirectCount < MAX_REDIRECTS) {
    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      FETCH_TIMEOUT_MS,
    );

    try {
      const response = await fetch(currentUrl, {
        ...options,
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": USER_AGENT,
          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "Accept-Language": "en-US,en;q=0.5",
          ...options.headers,
        },
      });

      // Handle redirects with SSRF check on each hop
      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const location = response.headers.get("location");
        if (!location) {
          throw new SSRFError("Redirect without Location header");
        }

        currentUrl = new URL(location, currentUrl).toString();
        validateUrl(currentUrl); // SSRF check on redirect target
        redirectCount++;
        continue;
      }

      return response;
    } catch (error) {
      if (error instanceof SSRFError) throw error;
      if (
        error instanceof DOMException &&
        error.name === "AbortError"
      ) {
        throw new TimeoutError(
          `Request timed out after ${FETCH_TIMEOUT_MS}ms: ${currentUrl}`,
        );
      }
      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw new SSRFError(`Too many redirects (max ${MAX_REDIRECTS})`);
}
