import { describe, it, expect } from "vitest";
import { validateStructuredData } from "../../../src/tools/structured-data.js";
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

describe("validateStructuredData", () => {
  describe("page with valid Article JSON-LD", () => {
    it("should detect and validate Article structured data", async () => {
      const result = await validateStructuredData({
        url: "https://example.com/seo-practices",
        html: validPage,
        checkRichSnippets: true,
      });

      expect(result.score).toBeGreaterThan(0);
      // Should find at least one JSON-LD block
      expect(result.issues.some((i) => i.message.includes("No JSON-LD"))).toBe(
        false,
      );
    });

    it("should check rich snippet eligibility when enabled", async () => {
      const result = await validateStructuredData({
        url: "https://example.com/seo-practices",
        html: validPage,
        checkRichSnippets: true,
      });

      // Should have recommendations about rich snippets
      expect(result.recommendations.length).toBeGreaterThan(0);
    });
  });

  describe("page without structured data", () => {
    it("should report missing JSON-LD", async () => {
      const result = await validateStructuredData({
        url: "https://example.com/broken",
        html: brokenPage,
        checkRichSnippets: true,
      });

      expect(result.score).toBe(0);
      const missingJsonLd = result.issues.find((i) =>
        i.message.includes("No JSON-LD"),
      );
      expect(missingJsonLd).toBeDefined();
    });

    it("should recommend adding structured data", async () => {
      const result = await validateStructuredData({
        url: "https://example.com/broken",
        html: brokenPage,
        checkRichSnippets: false,
      });

      const addRecommendation = result.recommendations.find((r) =>
        r.message.includes("Add JSON-LD"),
      );
      expect(addRecommendation).toBeDefined();
    });
  });

  describe("page with Product + BreadcrumbList JSON-LD", () => {
    it("should detect multiple schema types", async () => {
      const result = await validateStructuredData({
        url: "https://shop.example.com/products",
        html: nextjsPage,
        checkRichSnippets: true,
      });

      expect(result.score).toBeGreaterThan(0);
    });

    it("should validate required Product properties", async () => {
      const result = await validateStructuredData({
        url: "https://shop.example.com/products",
        html: nextjsPage,
        checkRichSnippets: true,
      });

      // The Next.js fixture has a complete Product schema, so should pass well
      const criticalIssues = result.issues.filter(
        (i) => i.severity === "critical",
      );
      expect(criticalIssues).toHaveLength(0);
    });
  });

  describe("invalid JSON-LD", () => {
    it("should report invalid JSON syntax", async () => {
      const html = `<html><head>
        <script type="application/ld+json">{ invalid json }</script>
      </head><body></body></html>`;

      const result = await validateStructuredData({
        url: "https://example.com",
        html,
        checkRichSnippets: false,
      });

      const syntaxIssue = result.issues.find((i) =>
        i.message.includes("Invalid JSON-LD syntax"),
      );
      expect(syntaxIssue).toBeDefined();
    });

    it("should report missing required properties", async () => {
      const html = `<html><head>
        <script type="application/ld+json">
        {
          "@context": "https://schema.org",
          "@type": "Article"
        }
        </script>
      </head><body></body></html>`;

      const result = await validateStructuredData({
        url: "https://example.com",
        html,
        checkRichSnippets: false,
      });

      const missingProps = result.issues.find((i) =>
        i.message.includes("Missing required properties"),
      );
      expect(missingProps).toBeDefined();
    });
  });

  describe("edge cases", () => {
    it("should handle empty HTML", async () => {
      const result = await validateStructuredData({
        url: "https://example.com",
        html: "",
        checkRichSnippets: false,
      });

      expect(result.score).toBe(0);
    });

    it("should handle multiple JSON-LD blocks", async () => {
      const html = `<html><head>
        <script type="application/ld+json">
        {"@context":"https://schema.org","@type":"Organization","name":"Test","url":"https://example.com","logo":"https://example.com/logo.png"}
        </script>
        <script type="application/ld+json">
        {"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"https://example.com"}]}
        </script>
      </head><body></body></html>`;

      const result = await validateStructuredData({
        url: "https://example.com",
        html,
        checkRichSnippets: true,
      });

      expect(result.score).toBeGreaterThan(0);
    });
  });
});
