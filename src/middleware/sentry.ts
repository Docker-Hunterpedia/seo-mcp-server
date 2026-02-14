import * as Sentry from "@sentry/cloudflare";

/**
 * Wraps an async function with Sentry span tracking and error capture.
 * Automatically sets tags for the validation type and URL domain,
 * and records the validation score as a custom metric.
 */
export async function withSentryCapture<T>(
  validationType: string,
  url: string,
  fn: () => Promise<T>,
): Promise<T> {
  return Sentry.startSpan(
    {
      op: "seo.validation",
      name: validationType,
    },
    async () => {
      const tags: Record<string, string> = {
        validation_type: validationType,
      };
      try {
        tags.url_domain = new URL(url).hostname;
      } catch {
        tags.url_domain = "inline_content";
      }
      Sentry.setTags(tags);

      try {
        const result = await fn();

        // Track validation score as custom metric (simplified version)
        if (result && typeof result === "object" && "score" in result) {
          console.log(
            `[metrics] validation_score: ${(result as Record<string, number>).score}, type: ${validationType}, passed: ${(result as Record<string, boolean>).passed}`,
          );
        }

        return result;
      } catch (error) {
        Sentry.captureException(error, {
          tags: {
            operation: validationType,
          },
          contexts: {
            validation: {
              type: validationType,
              url,
            },
          },
        });
        throw error;
      }
    },
  );
}

/**
 * Tracks a business metric in Sentry.
 */
export function trackMetric(
  name: string,
  value: number,
  tags: Record<string, string>,
): void {
  console.log(`[metrics] ${name}: ${value}`, tags);
}
