import { describe, it, expect, vi } from "vitest";
import { fullSeoAudit } from "../../src/tools/full-audit.js";
import { readFileSync } from "fs";
import { resolve } from "path";

const validPage = readFileSync(
  resolve(__dirname, "../fixtures/valid-page.html"),
  "utf-8",
);
const nextjsPage = readFileSync(
  resolve(__dirname, "../fixtures/nextjs-page.html"),
  "utf-8",
);

// Mock safeFetch since full-audit calls technicalSeoAudit which fetches robots.txt/sitemap
vi.mock("../../src/lib/fetch.js", () => ({
  safeFetch: vi.fn().mockImplementation(async (url: string) => {
    if (url.includes("robots.txt")) {
      return new Response(
        "User-agent: *\nDisallow: /admin\nSitemap: https://example.com/sitemap.xml",
        { status: 200 },
      );
    }
    if (url.includes("sitemap.xml")) {
      return new Response(
        '<?xml version="1.0"?><urlset><url><loc>https://example.com/</loc><lastmod>2026-01-01</lastmod></url></urlset>',
        { status: 200 },
      );
    }
    return new Response("<html></html>", { status: 200 });
  }),
}));

// Mock PageSpeed Insights API call in performance tool
vi.stubGlobal(
  "fetch",
  vi.fn().mockImplementation(async () => {
    return new Response(
      JSON.stringify({
        lighthouseResult: {
          categories: {
            performance: { score: 0.85 },
            accessibility: { score: 0.9 },
            "best-practices": { score: 0.95 },
            seo: { score: 0.92 },
          },
          audits: {
            "largest-contentful-paint": { displayValue: 1800 },
            "cumulative-layout-shift": { displayValue: 0.05 },
            "server-response-time": { displayValue: 300 },
            interactive: { displayValue: 80 },
            "render-blocking-resources": { details: { items: [] } },
            "unused-javascript": { details: { unusedJsBytes: 10000 } },
          },
        },
        loadingExperience: { overall_category: "FAST" },
      }),
      { status: 200 },
    );
  }),
);

describe("Full SEO Audit - Integration", () => {
  it("should return a complete audit result for valid page", async () => {
    const result = await fullSeoAudit({
      url: "https://example.com/seo-practices",
      html: validPage,
      includePerformance: true,
      includeAccessibility: true,
      includeTechnical: true,
    });

    expect(result.url).toBe("https://example.com/seo-practices");
    expect(result.framework).toBeDefined();
    expect(result.timestamp).toBeDefined();
    expect(result.overall_score).toBeGreaterThanOrEqual(0);
    expect(result.overall_score).toBeLessThanOrEqual(100);
    expect(result.categories).toBeDefined();
    expect(result.categories.technical).toBeDefined();
    expect(result.categories.performance).toBeDefined();
    expect(result.categories.accessibility).toBeDefined();
    expect(result.critical_issues).toBeDefined();
    expect(result.prioritized_recommendations).toBeDefined();
  });

  it("should include all category scores", async () => {
    const result = await fullSeoAudit({
      url: "https://example.com/seo-practices",
      html: validPage,
      includePerformance: true,
      includeAccessibility: true,
      includeTechnical: true,
    });

    expect(result.categories.technical.score).toBeGreaterThanOrEqual(0);
    expect(result.categories.performance.score).toBeGreaterThanOrEqual(0);
    expect(result.categories.accessibility.score).toBeGreaterThanOrEqual(0);
  });

  it("should sort recommendations by priority", async () => {
    const result = await fullSeoAudit({
      url: "https://example.com/seo-practices",
      html: validPage,
      includePerformance: true,
      includeAccessibility: true,
      includeTechnical: true,
    });

    const priorities = result.prioritized_recommendations.map(
      (r) => r.priority,
    );
    const priorityOrder: Record<string, number> = {
      high: 0,
      medium: 1,
      low: 2,
    };

    for (let i = 1; i < priorities.length; i++) {
      expect(priorityOrder[priorities[i]]).toBeGreaterThanOrEqual(
        priorityOrder[priorities[i - 1]],
      );
    }
  });

  it("should limit recommendations to top 10", async () => {
    const result = await fullSeoAudit({
      url: "https://example.com/seo-practices",
      html: validPage,
      includePerformance: true,
      includeAccessibility: true,
      includeTechnical: true,
    });

    expect(result.prioritized_recommendations.length).toBeLessThanOrEqual(10);
  });

  it("should skip performance when disabled", async () => {
    const result = await fullSeoAudit({
      url: "https://example.com/seo-practices",
      html: validPage,
      includePerformance: false,
      includeAccessibility: true,
      includeTechnical: true,
    });

    // When performance is disabled, it gets a default score of 100
    expect(result.categories.performance.score).toBe(100);
    expect(result.categories.performance.issues).toHaveLength(0);
  });

  it("should skip accessibility when disabled", async () => {
    const result = await fullSeoAudit({
      url: "https://example.com/seo-practices",
      html: validPage,
      includePerformance: false,
      includeAccessibility: false,
      includeTechnical: true,
    });

    expect(result.categories.accessibility.score).toBe(100);
    expect(result.categories.accessibility.issues).toHaveLength(0);
  });

  it("should detect Next.js framework", async () => {
    const result = await fullSeoAudit({
      url: "https://shop.example.com/products",
      html: nextjsPage,
      includePerformance: false,
      includeAccessibility: false,
      includeTechnical: false,
    });

    expect(result.framework).toBe("nextjs");
  });
});
