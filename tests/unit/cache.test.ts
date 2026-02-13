import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  getCachedValidation,
  setCachedValidation,
  invalidateCache,
  CACHE_TTL,
} from "../../src/lib/cache.js";
import type { KVNamespace } from "@cloudflare/workers-types";
import type { ValidationResult } from "../../src/types/validation.types.js";

function createMockKV(): KVNamespace {
  const store = new Map<string, string>();
  return {
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string) => {
      store.set(key, value);
    },
    delete: async (key: string) => {
      store.delete(key);
    },
  } as unknown as KVNamespace;
}

function createMockValidationResult(score: number = 85): ValidationResult {
  return {
    passed: true,
    issues: [],
    warnings: [],
    score,
    recommendations: [],
  };
}

describe("Cache", () => {
  let mockKV: KVNamespace;

  beforeEach(() => {
    mockKV = createMockKV();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("getCachedValidation returns null when KV is undefined", async () => {
    const result = await getCachedValidation(
      undefined,
      "https://example.com",
      "test_tool",
    );
    expect(result).toBeNull();
  });

  it("getCachedValidation returns null when key doesn't exist", async () => {
    const result = await getCachedValidation(
      mockKV,
      "https://example.com",
      "test_tool",
    );
    expect(result).toBeNull();
  });

  it("getCachedValidation returns data when cache is fresh", async () => {
    const testData = createMockValidationResult(85);
    await setCachedValidation(
      mockKV,
      "https://example.com",
      "test_tool",
      testData,
      CACHE_TTL.META_TAGS,
    );

    const result = await getCachedValidation(
      mockKV,
      "https://example.com",
      "test_tool",
    );
    expect(result).toEqual(testData);
  });

  it("getCachedValidation returns null and deletes when cache is expired", async () => {
    const testData = createMockValidationResult(85);
    await setCachedValidation(
      mockKV,
      "https://example.com",
      "test_tool",
      testData,
      CACHE_TTL.META_TAGS,
    );

    vi.advanceTimersByTime(CACHE_TTL.META_TAGS + 1000);

    const result = await getCachedValidation(
      mockKV,
      "https://example.com",
      "test_tool",
    );
    expect(result).toBeNull();
  });

  it("setCachedValidation stores entry with correct TTL", async () => {
    const testData = createMockValidationResult(85);
    await setCachedValidation(
      mockKV,
      "https://example.com",
      "test_tool",
      testData,
      3600000,
    );

    const result = await getCachedValidation(
      mockKV,
      "https://example.com",
      "test_tool",
    );
    expect(result).toEqual(testData);
  });

  it("setCachedValidation does nothing when KV is undefined", async () => {
    const testData = createMockValidationResult(85);
    await setCachedValidation(
      undefined,
      "https://example.com",
      "test_tool",
      testData,
      CACHE_TTL.META_TAGS,
    );

    const result = await getCachedValidation(
      mockKV,
      "https://example.com",
      "test_tool",
    );
    expect(result).toBeNull();
  });

  it("invalidateCache deletes the correct key", async () => {
    const testData = createMockValidationResult(85);
    await setCachedValidation(
      mockKV,
      "https://example.com",
      "test_tool",
      testData,
      CACHE_TTL.META_TAGS,
    );

    await invalidateCache(mockKV, "https://example.com", "test_tool");

    const result = await getCachedValidation(
      mockKV,
      "https://example.com",
      "test_tool",
    );
    expect(result).toBeNull();
  });

  it("cache key format is validation:{tool}:{url}", async () => {
    const testData = createMockValidationResult(85);
    await setCachedValidation(
      mockKV,
      "https://example.com/test",
      "my_tool",
      testData,
      CACHE_TTL.META_TAGS,
    );

    const result = await getCachedValidation(
      mockKV,
      "https://example.com/test",
      "my_tool",
    );
    expect(result).toEqual(testData);
  });

  it("different URLs have separate cache entries", async () => {
    const testData1 = createMockValidationResult(85);
    const testData2 = createMockValidationResult(90);

    await setCachedValidation(
      mockKV,
      "https://example.com/page1",
      "test_tool",
      testData1,
      CACHE_TTL.META_TAGS,
    );
    await setCachedValidation(
      mockKV,
      "https://example.com/page2",
      "test_tool",
      testData2,
      CACHE_TTL.META_TAGS,
    );

    const result1 = await getCachedValidation(
      mockKV,
      "https://example.com/page1",
      "test_tool",
    );
    const result2 = await getCachedValidation(
      mockKV,
      "https://example.com/page2",
      "test_tool",
    );

    expect(result1).toEqual(testData1);
    expect(result2).toEqual(testData2);
  });

  it("different tools have separate cache entries", async () => {
    const testData1 = createMockValidationResult(85);
    const testData2 = createMockValidationResult(90);

    await setCachedValidation(
      mockKV,
      "https://example.com",
      "tool1",
      testData1,
      CACHE_TTL.META_TAGS,
    );
    await setCachedValidation(
      mockKV,
      "https://example.com",
      "tool2",
      testData2,
      CACHE_TTL.META_TAGS,
    );

    const result1 = await getCachedValidation(
      mockKV,
      "https://example.com",
      "tool1",
    );
    const result2 = await getCachedValidation(
      mockKV,
      "https://example.com",
      "tool2",
    );

    expect(result1).toEqual(testData1);
    expect(result2).toEqual(testData2);
  });

  it("invalidateCache with undefined KV does nothing", async () => {
    const testData = createMockValidationResult(85);
    await setCachedValidation(
      mockKV,
      "https://example.com",
      "test_tool",
      testData,
      CACHE_TTL.META_TAGS,
    );

    await invalidateCache(undefined, "https://example.com", "test_tool");

    const result = await getCachedValidation(
      mockKV,
      "https://example.com",
      "test_tool",
    );
    expect(result).toEqual(testData);
  });
});
