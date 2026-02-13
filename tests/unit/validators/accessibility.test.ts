import { describe, it, expect } from "vitest";
import { validateAccessibility } from "../../../src/tools/accessibility.js";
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

describe("validateAccessibility", () => {
  describe("well-structured page", () => {
    it("should pass with a reasonable score", async () => {
      const result = await validateAccessibility({
        html: validPage,
        wcagLevel: "AA",
      });

      expect(result.score).toBeGreaterThanOrEqual(50);
    });

    it("should detect lang attribute", async () => {
      const result = await validateAccessibility({
        html: validPage,
        wcagLevel: "AA",
      });

      const langIssues = result.issues.filter(
        (i) => i.message.includes("lang attribute") && i.element === "html",
      );
      expect(langIssues).toHaveLength(0);
    });

    it("should detect all images have alt text", async () => {
      const result = await validateAccessibility({
        html: validPage,
        wcagLevel: "AA",
      });

      const altIssues = result.issues.filter(
        (i) => i.message.includes("missing alt text"),
      );
      expect(altIssues).toHaveLength(0);
    });

    it("should detect semantic HTML elements", async () => {
      const result = await validateAccessibility({
        html: validPage,
        wcagLevel: "AA",
      });

      const mainIssues = result.issues.filter(
        (i) => i.message.includes("<main>"),
      );
      expect(mainIssues).toHaveLength(0);
    });

    it("should generate WCAG recommendations", async () => {
      const result = await validateAccessibility({
        html: validPage,
        wcagLevel: "AA",
      });

      expect(result.recommendations.length).toBeGreaterThan(0);
      expect(
        result.recommendations.some((r) => r.message.includes("WCAG")),
      ).toBe(true);
    });
  });

  describe("poorly-structured page", () => {
    it("should report missing lang attribute", async () => {
      const result = await validateAccessibility({
        html: brokenPage,
        wcagLevel: "AA",
      });

      const langIssues = result.issues.filter((i) =>
        i.message.includes("lang attribute"),
      );
      expect(langIssues.length).toBeGreaterThan(0);
    });

    it("should report images missing alt text", async () => {
      const result = await validateAccessibility({
        html: brokenPage,
        wcagLevel: "AA",
      });

      const altIssues = result.issues.filter((i) =>
        i.message.includes("missing alt text"),
      );
      expect(altIssues.length).toBeGreaterThan(0);
    });

    it("should report missing semantic elements", async () => {
      const result = await validateAccessibility({
        html: brokenPage,
        wcagLevel: "AA",
      });

      const mainIssues = result.issues.filter((i) =>
        i.message.includes("<main>"),
      );
      expect(mainIssues.length).toBeGreaterThan(0);
    });

    it("should report empty links", async () => {
      const result = await validateAccessibility({
        html: brokenPage,
        wcagLevel: "AA",
      });

      const emptyLinkIssues = result.issues.filter((i) =>
        i.message.includes("empty links"),
      );
      expect(emptyLinkIssues.length).toBeGreaterThan(0);
    });

    it("should report multiple H1 tags", async () => {
      const result = await validateAccessibility({
        html: brokenPage,
        wcagLevel: "AA",
      });

      const h1Issues = result.issues.filter((i) =>
        i.message.includes("Multiple H1"),
      );
      expect(h1Issues.length).toBeGreaterThan(0);
    });
  });

  describe("WCAG AAA level", () => {
    it("should include AAA-specific recommendations", async () => {
      const result = await validateAccessibility({
        html: validPage,
        wcagLevel: "AAA",
      });

      const aaaRecs = result.recommendations.filter((r) =>
        r.message.includes("AAA"),
      );
      expect(aaaRecs.length).toBeGreaterThan(0);
    });
  });

  describe("edge cases", () => {
    it("should handle empty HTML", async () => {
      const result = await validateAccessibility({
        html: "",
        wcagLevel: "AA",
      });

      expect(result.issues.length).toBeGreaterThan(0);
    });

    it("should handle minimal valid HTML", async () => {
      const result = await validateAccessibility({
        html: '<html lang="en"><head></head><body><main><h1>Title</h1></main></body></html>',
        wcagLevel: "AA",
      });

      expect(result.score).toBeGreaterThanOrEqual(0);
    });
  });
});
