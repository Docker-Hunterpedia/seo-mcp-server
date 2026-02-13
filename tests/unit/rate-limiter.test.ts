import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  checkRateLimit,
  applyRateLimitHeaders,
} from "../../src/lib/rate-limiter.js";
import type { KVNamespace } from "@cloudflare/workers-types";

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

describe("Rate Limiter", () => {
  let mockKV: KVNamespace;

  beforeEach(() => {
    mockKV = createMockKV();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("first request is always allowed", async () => {
    const result = await checkRateLimit(mockKV, "client-1", 60, 60000);

    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(59);
    expect(result.limit).toBe(60);
  });

  it("requests within window decrement remaining count", async () => {
    await checkRateLimit(mockKV, "client-1", 60, 60000);
    const result2 = await checkRateLimit(mockKV, "client-1", 60, 60000);
    const result3 = await checkRateLimit(mockKV, "client-1", 60, 60000);

    expect(result2.remaining).toBe(58);
    expect(result3.remaining).toBe(57);
  });

  it("request exceeding limit returns allowed: false", async () => {
    const limit = 5;
    for (let i = 0; i < limit; i++) {
      await checkRateLimit(mockKV, "client-1", limit, 60000);
    }

    const result = await checkRateLimit(mockKV, "client-1", limit, 60000);

    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it("window reset after expiry allows new requests", async () => {
    const limit = 5;
    for (let i = 0; i < limit; i++) {
      await checkRateLimit(mockKV, "client-1", limit, 60000);
    }

    const blocked = await checkRateLimit(mockKV, "client-1", limit, 60000);
    expect(blocked.allowed).toBe(false);

    vi.advanceTimersByTime(60001);

    const allowed = await checkRateLimit(mockKV, "client-1", limit, 60000);
    expect(allowed.allowed).toBe(true);
    expect(allowed.remaining).toBe(limit - 1);
  });

  it("applyRateLimitHeaders sets correct X-RateLimit-* headers", () => {
    const response = new Response("OK");
    const rateLimit = {
      allowed: true,
      limit: 60,
      remaining: 45,
      resetTime: Math.floor(Date.now() / 1000) + 60,
    };

    const result = applyRateLimitHeaders(response, rateLimit);

    expect(result.headers.get("X-RateLimit-Limit")).toBe("60");
    expect(result.headers.get("X-RateLimit-Remaining")).toBe("45");
    expect(result.headers.get("X-RateLimit-Reset")).toBe(
      String(rateLimit.resetTime),
    );
  });

  it("returns 429 status and Retry-After header when blocked", () => {
    const response = new Response("Rate limit exceeded", { status: 200 });
    const retryAfter = 30;
    const resetTime = Math.floor(Date.now() / 1000) + retryAfter;
    const rateLimit = {
      allowed: false,
      limit: 60,
      remaining: 0,
      resetTime,
    };

    const result = applyRateLimitHeaders(response, rateLimit);

    expect(result.status).toBe(429);
    const actualRetryAfter = Number(result.headers.get("Retry-After"));
    expect(actualRetryAfter).toBeGreaterThanOrEqual(retryAfter - 2);
    expect(actualRetryAfter).toBeLessThanOrEqual(retryAfter);
  });

  it("different clients have independent rate limits", async () => {
    const result1 = await checkRateLimit(mockKV, "client-1", 5, 60000);
    const result2 = await checkRateLimit(mockKV, "client-2", 5, 60000);

    expect(result1.remaining).toBe(4);
    expect(result2.remaining).toBe(4);
  });
});
