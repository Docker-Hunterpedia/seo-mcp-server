import type {
  ValidationResult,
  CacheEntry,
} from "../types/validation.types.js";

// Cache TTL strategy (in milliseconds)
export const CACHE_TTL = {
  META_TAGS: 3_600_000, // 1 hour - frequent updates
  STRUCTURED_DATA: 3_600_000, // 1 hour
  TECHNICAL_AUDIT: 21_600_000, // 6 hours - slower changes
  PERFORMANCE: 3_600_000, // 1 hour - Core Web Vitals fluctuate
  ACCESSIBILITY: 21_600_000, // 6 hours - content rarely changes
  FULL_AUDIT: 3_600_000, // 1 hour
} as const;

/**
 * Generates a cache key from a URL and tool name.
 */
function cacheKey(url: string, tool: string): string {
  return `validation:${tool}:${url}`;
}

/**
 * Retrieves a cached validation result if it exists and hasn't expired.
 */
export async function getCachedValidation(
  kv: KVNamespace | undefined,
  url: string,
  tool: string,
): Promise<ValidationResult | null> {
  if (!kv) return null;
  const key = cacheKey(url, tool);
  const cached = await kv.get(key);
  if (!cached) return null;

  const entry: CacheEntry = JSON.parse(cached);
  if (Date.now() > entry.timestamp + entry.ttl) {
    await kv.delete(key);
    return null;
  }

  return entry.data;
}

/**
 * Stores a validation result in the cache with the given TTL.
 */
export async function setCachedValidation(
  kv: KVNamespace | undefined,
  url: string,
  tool: string,
  result: ValidationResult,
  ttl: number = CACHE_TTL.META_TAGS,
): Promise<void> {
  if (!kv) return;
  const key = cacheKey(url, tool);
  const entry: CacheEntry = {
    data: result,
    timestamp: Date.now(),
    ttl,
  };
  await kv.put(key, JSON.stringify(entry), {
    expirationTtl: Math.ceil(ttl / 1000), // KV expects seconds
  });
}

/**
 * Deletes a specific cached validation entry.
 */
export async function invalidateCache(
  kv: KVNamespace | undefined,
  url: string,
  tool: string,
): Promise<void> {
  if (!kv) return;
  await kv.delete(cacheKey(url, tool));
}
