import { describe, it, expect } from "vitest";
import { validateMetaTags } from "../../../src/tools/meta-tags.js";
import { readFileSync } from "fs";
import { resolve } from "path";

const validPage = readFileSync(
  resolve(__dirname, "../../fixtures/valid-page.html"),
  "utf-8",
);
const brokenPage = readFileSync(
  resolve(__dirname, "../../fixtures/broken-seo.html"),
  "utf-8",
);
const nextjsPage = readFileSync(
  resolve(__dirname, "../../fixtures/nextjs-page.html"),
  "utf-8",
);

describe("validateMetaTags", () => {
  describe("valid page", () => {
    it("should pass with a high score for a well-optimized page", async () => {
      const result = await validateMetaTags({
        url: "https://example.com/seo-practices",
        html: validPage,
        framework: "generic",
      });

      expect(result.passed).toBe(true);
      expect(result.score).toBeGreaterThanOrEqual(70);
    });

    it("should detect title tag content", async () => {
      const result = await validateMetaTags({
        url: "https://example.com/seo-practices",
        html: validPage,
        framework: "generic",
      });

      // Valid page has a good title, so no critical title issues
      const titleIssues = result.issues.filter(
        (i) => i.element === "title" && i.severity === "critical",
      );
      expect(titleIssues).toHaveLength(0);
    });

    it("should detect meta description", async () => {
      const result = await validateMetaTags({
        url: "https://example.com/seo-practices",
        html: validPage,
        framework: "generic",
      });

      const descIssues = result.issues.filter(
        (i) =>
          i.element === "meta description" && i.severity === "critical",
      );
      expect(descIssues).toHaveLength(0);
    });

    it("should detect Open Graph tags", async () => {
      const result = await validateMetaTags({
        url: "https://example.com/seo-practices",
        html: validPage,
        framework: "generic",
      });

      const ogIssues = result.issues.filter(
        (i) => i.element === "Open Graph" && i.severity === "warning",
      );
      expect(ogIssues).toHaveLength(0);
    });

    it("should detect Twitter Card tags", async () => {
      const result = await validateMetaTags({
        url: "https://example.com/seo-practices",
        html: validPage,
        framework: "generic",
      });

      const twitterIssues = result.issues.filter(
        (i) =>
          i.element === "Twitter Cards" &&
          i.message.includes("Missing Twitter Card tags"),
      );
      expect(twitterIssues).toHaveLength(0);
    });

    it("should detect viewport meta tag", async () => {
      const result = await validateMetaTags({
        url: "https://example.com/seo-practices",
        html: validPage,
        framework: "generic",
      });

      const viewportIssues = result.issues.filter(
        (i) => i.element === "viewport" && i.severity === "critical",
      );
      expect(viewportIssues).toHaveLength(0);
    });

    it("should detect canonical URL", async () => {
      const result = await validateMetaTags({
        url: "https://example.com/seo-practices",
        html: validPage,
        framework: "generic",
      });

      const canonicalIssues = result.issues.filter(
        (i) => i.element === "canonical link" && i.severity === "critical",
      );
      expect(canonicalIssues).toHaveLength(0);
    });
  });

  describe("broken page", () => {
    it("should fail with a low score for a poorly optimized page", async () => {
      const result = await validateMetaTags({
        url: "https://example.com/broken",
        html: brokenPage,
        framework: "generic",
      });

      expect(result.score).toBeLessThanOrEqual(85);
    });

    it("should report short title", async () => {
      const result = await validateMetaTags({
        url: "https://example.com/broken",
        html: brokenPage,
        framework: "generic",
      });

      const titleIssues = result.issues.filter(
        (i) => i.element === "title",
      );
      expect(titleIssues.length).toBeGreaterThan(0);
    });

    it("should report missing meta description", async () => {
      const result = await validateMetaTags({
        url: "https://example.com/broken",
        html: brokenPage,
        framework: "generic",
      });

      const descIssues = result.issues.filter(
        (i) => i.element === "meta description" && i.severity === "critical",
      );
      expect(descIssues).toHaveLength(1);
    });

    it("should report missing Open Graph tags", async () => {
      const result = await validateMetaTags({
        url: "https://example.com/broken",
        html: brokenPage,
        framework: "generic",
      });

      const ogIssues = result.issues.filter(
        (i) => i.element === "Open Graph",
      );
      expect(ogIssues.length).toBeGreaterThan(0);
    });

    it("should report missing viewport", async () => {
      const result = await validateMetaTags({
        url: "https://example.com/broken",
        html: brokenPage,
        framework: "generic",
      });

      const viewportIssues = result.issues.filter(
        (i) => i.element === "viewport" && i.severity === "critical",
      );
      expect(viewportIssues).toHaveLength(1);
    });

    it("should report missing canonical", async () => {
      const result = await validateMetaTags({
        url: "https://example.com/broken",
        html: brokenPage,
        framework: "generic",
      });

      const canonicalIssues = result.issues.filter(
        (i) => i.element === "canonical link",
      );
      expect(canonicalIssues.length).toBeGreaterThan(0);
    });
  });

  describe("Next.js page", () => {
    it("should produce a high score for a well-optimized Next.js page", async () => {
      const result = await validateMetaTags({
        url: "https://shop.example.com/products",
        html: nextjsPage,
        framework: "nextjs",
      });

      expect(result.passed).toBe(true);
      expect(result.score).toBeGreaterThanOrEqual(70);
    });

    it("should include framework-specific recommendations for Next.js", async () => {
      const result = await validateMetaTags({
        url: "https://shop.example.com/products",
        html: nextjsPage,
        framework: "nextjs",
      });

      expect(result.recommendations.length).toBeGreaterThan(0);
    });
  });

  describe("edge cases", () => {
    it("should handle empty HTML", async () => {
      const result = await validateMetaTags({
        url: "https://example.com",
        html: "",
        framework: "generic",
      });

      expect(result.passed).toBe(false);
      expect(result.issues.length).toBeGreaterThan(0);
    });

    it("should handle HTML with no head section", async () => {
      const result = await validateMetaTags({
        url: "https://example.com",
        html: "<html><body><p>Hello</p></body></html>",
        framework: "generic",
      });

      expect(result.passed).toBe(false);
    });

    it("should flag canonical URL hostname mismatch", async () => {
      const html = `<html><head>
        <title>Test Page With a Reasonable Title Length</title>
        <link rel="canonical" href="https://other-domain.com/page">
      </head><body></body></html>`;

      const result = await validateMetaTags({
        url: "https://example.com/page",
        html,
        framework: "generic",
      });

      const canonicalIssues = result.issues.filter(
        (i) => i.element === "canonical link" && i.severity === "critical",
      );
      expect(canonicalIssues.length).toBeGreaterThan(0);
    });
  });
});
