export interface Env {
  // KV Namespaces
  VALIDATION_CACHE: KVNamespace;
  RATE_LIMITS: KVNamespace;

  // Secrets
  SENTRY_DSN: string;
  PAGESPEED_API_KEY?: string;

  // Variables
  ENVIRONMENT: string;

  // Cloudflare bindings
  CF_VERSION_METADATA: { id: string };
}
