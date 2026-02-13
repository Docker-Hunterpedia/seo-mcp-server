import { describe, it, expect } from "vitest";
import {
  extractJsonLd,
  extractImagesWithAlt,
  extractLinks,
  extractHeadings,
  checkSemanticHTML,
  checkLanguageAttribute,
  calculateReadability,
} from "../../../src/lib/validators/html.js";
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

describe("extractJsonLd", () => {
  it("should extract valid JSON-LD blocks", () => {
    const results = extractJsonLd(validPage);
    expect(results.length).toBeGreaterThan(0);
    expect(results[0].valid).toBe(true);
    expect(results[0].type).toBe("Article");
  });

  it("should handle invalid JSON-LD gracefully", () => {
    const html = `<script type="application/ld+json">{ not valid json }</script>`;
    const results = extractJsonLd(html);
    expect(results).toHaveLength(1);
    expect(results[0].valid).toBe(false);
    expect(results[0].type).toBe("invalid");
  });

  it("should return empty array when no JSON-LD present", () => {
    const results = extractJsonLd(brokenPage);
    expect(results).toHaveLength(0);
  });

  it("should extract multiple JSON-LD blocks", () => {
    const html = `
      <script type="application/ld+json">{"@type":"Article","headline":"Test"}</script>
      <script type="application/ld+json">{"@type":"Organization","name":"Test"}</script>
    `;
    const results = extractJsonLd(html);
    expect(results).toHaveLength(2);
  });
});

describe("extractImagesWithAlt", () => {
  it("should extract images with alt text from valid page", async () => {
    const images = await extractImagesWithAlt(validPage);
    expect(images.length).toBeGreaterThan(0);
    expect(images.every((img) => img.hasAlt)).toBe(true);
  });

  it("should detect missing alt text on broken page", async () => {
    const images = await extractImagesWithAlt(brokenPage);
    expect(images.length).toBeGreaterThan(0);
    const missingAlt = images.filter((img) => !img.hasAlt);
    expect(missingAlt.length).toBeGreaterThan(0);
  });

  it("should treat empty alt as missing", async () => {
    const html = `<img src="/test.jpg" alt="">`;
    const images = await extractImagesWithAlt(html);
    expect(images).toHaveLength(1);
    expect(images[0].hasAlt).toBe(false);
  });

  it("should handle no images", async () => {
    const images = await extractImagesWithAlt("<html><body></body></html>");
    expect(images).toHaveLength(0);
  });
});

describe("extractLinks", () => {
  it("should extract links from valid page", () => {
    const links = extractLinks(validPage);
    expect(links.length).toBeGreaterThan(0);
  });

  it("should detect external links", () => {
    const html = `
      <a href="https://external.com">External</a>
      <a href="/internal">Internal</a>
    `;
    const links = extractLinks(html);
    expect(links).toHaveLength(2);
    expect(links[0].isExternal).toBe(true);
    expect(links[1].isExternal).toBe(false);
  });

  it("should detect nofollow links", () => {
    const html = `<a href="https://example.com" rel="nofollow">Link</a>`;
    const links = extractLinks(html);
    expect(links).toHaveLength(1);
    expect(links[0].isNofollow).toBe(true);
  });

  it("should detect empty link text", () => {
    const links = extractLinks(brokenPage);
    const emptyLinks = links.filter((l) => l.text.trim().length === 0);
    expect(emptyLinks.length).toBeGreaterThan(0);
  });
});

describe("extractHeadings", () => {
  it("should extract headings from valid page", async () => {
    const result = await extractHeadings(validPage);
    expect(result.headings.length).toBeGreaterThan(0);
    expect(result.hasH1).toBe(true);
    expect(result.multipleH1).toBe(false);
  });

  it("should detect multiple H1 on broken page", async () => {
    const result = await extractHeadings(brokenPage);
    expect(result.multipleH1).toBe(true);
  });

  it("should detect heading hierarchy issues", async () => {
    const html = `<h1>Title</h1><h3>Skipped H2</h3>`;
    const result = await extractHeadings(html);
    expect(result.hierarchyValid).toBe(false);
  });

  it("should detect missing H1", async () => {
    const html = `<h2>Subtitle</h2><h3>Sub-subtitle</h3>`;
    const result = await extractHeadings(html);
    expect(result.hasH1).toBe(false);
    expect(result.issues.some((i) => i.includes("Missing H1"))).toBe(true);
  });
});

describe("checkSemanticHTML", () => {
  it("should detect semantic elements in valid page", () => {
    const result = checkSemanticHTML(validPage);
    expect(result.hasNav).toBe(true);
    expect(result.hasMain).toBe(true);
    expect(result.hasArticle).toBe(true);
    expect(result.hasHeader).toBe(true);
    expect(result.hasFooter).toBe(true);
  });

  it("should detect missing semantic elements in broken page", () => {
    const result = checkSemanticHTML(brokenPage);
    expect(result.hasNav).toBe(false);
    expect(result.hasMain).toBe(false);
    expect(result.hasArticle).toBe(false);
    expect(result.hasHeader).toBe(false);
    expect(result.hasFooter).toBe(false);
  });
});

describe("checkLanguageAttribute", () => {
  it("should detect lang attribute on valid page", () => {
    const result = checkLanguageAttribute(validPage);
    expect(result.hasLang).toBe(true);
    expect(result.langValue).toBe("en");
  });

  it("should detect missing lang attribute on broken page", () => {
    const result = checkLanguageAttribute(brokenPage);
    expect(result.hasLang).toBe(false);
    expect(result.langValue).toBeNull();
  });
});

describe("calculateReadability", () => {
  it("should calculate readability for normal text", () => {
    const result = calculateReadability(
      "This is a simple sentence. It is easy to read. The words are short.",
    );
    expect(result.score).toBeGreaterThan(50);
    expect(result.level).toBeDefined();
  });

  it("should handle empty text", () => {
    const result = calculateReadability("");
    expect(result.score).toBe(0);
    expect(result.level).toBe("Unable to calculate");
  });

  it("should score complex text lower", () => {
    const simple = calculateReadability("The cat sat on the mat. It was happy.");
    const complex = calculateReadability(
      "The obfuscation of multisyllabic verbiage substantially diminishes comprehensibility and readability for the preponderance of individuals.",
    );
    expect(simple.score).toBeGreaterThan(complex.score);
  });
});
