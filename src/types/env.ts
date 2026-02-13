export interface Env {
  // KV Namespaces
  VALIDATION_CACHE: KVNamespace;
  RATE_LIMITS: KVNamespace;

  // Secrets
  SENTRY_DSN: string;
  API_AUTH_KEY: string;

  // Variables
  ENVIRONMENT: string;

  // Cloudflare bindings
  CF_VERSION_METADATA: { id: string };
}
