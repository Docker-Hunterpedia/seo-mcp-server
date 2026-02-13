import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { META_TAGS_BEST_PRACTICES } from "./meta-tags-guide.js";
import { STRUCTURED_DATA_BEST_PRACTICES } from "./structured-data-guide.js";
import { CORE_WEB_VITALS_BEST_PRACTICES } from "./core-web-vitals-guide.js";
import { EEAT_GUIDELINES } from "./eeat-guide.js";
import { TECHNICAL_SEO_BEST_PRACTICES } from "./technical-seo-guide.js";
import { ACCESSIBILITY_BEST_PRACTICES } from "./accessibility-guide.js";
import { MOBILE_FIRST_GUIDE } from "./mobile-first-guide.js";
import { NEXTJS_SEO_GUIDE } from "./nextjs-seo-guide.js";
import { NUXT_SEO_GUIDE } from "./nuxt-seo-guide.js";

/**
 * Register all SEO best practices resources with the MCP server.
 * These resources provide LLMs with comprehensive SEO documentation.
 */
export function registerResources(server: McpServer): void {
  // Meta Tags Best Practices
  server.resource(
    "Meta Tags Best Practices",
    "seo://best-practices/meta-tags",
    {
      description:
        "Comprehensive guide to meta tags including title, description, Open Graph, Twitter Cards, and canonical URLs. Includes framework-specific implementations for Next.js, Nuxt and SvelteKit.",
      mimeType: "text/markdown",
    },
    async () => ({
      contents: [
        {
          uri: "seo://best-practices/meta-tags",
          mimeType: "text/markdown",
          text: META_TAGS_BEST_PRACTICES,
        },
      ],
    }),
  );

  // Mobile-First Indexing Guide
  server.resource(
    "Mobile-First Indexing Guide",
    "seo://best-practices/mobile-first",
    {
      description:
        "Google's mobile-first indexing requirements for optimal SEO performance. Covers viewport configuration, content parity, page speed targets, common issues to avoid, and testing tools.",
      mimeType: "text/markdown",
    },
    async () => ({
      contents: [
        {
          uri: "seo://best-practices/mobile-first",
          mimeType: "text/markdown",
          text: MOBILE_FIRST_GUIDE,
        },
      ],
    }),
  );

  // Next.js SEO Guide
  server.resource(
    "Next.js SEO Guide",
    "seo://best-practices/nextjs",
    {
      description:
        "Next.js SEO best practices using the Metadata API and Image optimization. Covers dynamic metadata, Open Graph, canonical URLs, robots.txt, sitemap generation, SSR vs SSG, and common SEO mistakes.",
      mimeType: "text/markdown",
    },
    async () => ({
      contents: [
        {
          uri: "seo://best-practices/nextjs",
          mimeType: "text/markdown",
          text: NEXTJS_SEO_GUIDE,
        },
      ],
    }),
  );

  // Nuxt SEO Guide
  server.resource(
    "Nuxt SEO Guide",
    "seo://best-practices/nuxt",
    {
      description:
        "Nuxt SEO best practices using useHead(), useSeoMeta(), and SEO modules. Covers meta tag management, image optimization, sitemap, robots.txt, dynamic routing, SSR vs SSG, and i18n.",
      mimeType: "text/markdown",
    },
    async () => ({
      contents: [
        {
          uri: "seo://best-practices/nuxt",
          mimeType: "text/markdown",
          text: NUXT_SEO_GUIDE,
        },
      ],
    }),
  );

  // Structured Data Best Practices
  server.resource(
    "Structured Data Best Practices",
    "seo://best-practices/structured-data",
    {
      description:
        "Complete guide to JSON-LD and Schema.org structured data. Covers common schema types (Article, Product, Recipe, FAQ, etc.), rich results eligibility, and implementation patterns.",
      mimeType: "text/markdown",
    },
    async () => ({
      contents: [
        {
          uri: "seo://best-practices/structured-data",
          mimeType: "text/markdown",
          text: STRUCTURED_DATA_BEST_PRACTICES,
        },
      ],
    }),
  );

  // Core Web Vitals Best Practices
  server.resource(
    "Core Web Vitals Best Practices (2026)",
    "seo://best-practices/core-web-vitals",
    {
      description:
        "Updated guide to Core Web Vitals including LCP, INP (replaced FID in 2024), CLS, and TTFB optimization. Framework-specific optimizations for Next.js, Nuxt, and SvelteKit.",
      mimeType: "text/markdown",
    },
    async () => ({
      contents: [
        {
          uri: "seo://best-practices/core-web-vitals",
          mimeType: "text/markdown",
          text: CORE_WEB_VITALS_BEST_PRACTICES,
        },
      ],
    }),
  );

  // E-E-A-T Guidelines
  server.resource(
    "E-E-A-T Guidelines",
    "seo://best-practices/eeat",
    {
      description:
        "Google's E-E-A-T framework for content quality assessment. Covers demonstrating experience, building expertise, establishing authority, and earning trust. Critical for YMYL content.",
      mimeType: "text/markdown",
    },
    async () => ({
      contents: [
        {
          uri: "seo://best-practices/eeat",
          mimeType: "text/markdown",
          text: EEAT_GUIDELINES,
        },
      ],
    }),
  );

  // Technical SEO Best Practices
  server.resource(
    "Technical SEO Best Practices",
    "seo://best-practices/technical-seo",
    {
      description:
        "Technical SEO fundamentals including robots.txt, XML sitemaps, canonical URLs, HTTP headers, hreflang tags, HTTPS, and URL structure. Covers crawl budget optimization and common technical issues.",
      mimeType: "text/markdown",
    },
    async () => ({
      contents: [
        {
          uri: "seo://best-practices/technical-seo",
          mimeType: "text/markdown",
          text: TECHNICAL_SEO_BEST_PRACTICES,
        },
      ],
    }),
  );

  // Accessibility Best Practices
  server.resource(
    "Accessibility Best Practices (WCAG 2.1)",
    "seo://best-practices/accessibility",
    {
      description:
        "WCAG 2.1 accessibility guidelines for SEO. Covers semantic HTML, ARIA landmarks, alt text, form accessibility, color contrast, keyboard navigation, and testing methodologies.",
      mimeType: "text/markdown",
    },
    async () => ({
      contents: [
        {
          uri: "seo://best-practices/accessibility",
          mimeType: "text/markdown",
          text: ACCESSIBILITY_BEST_PRACTICES,
        },
      ],
    }),
  );
}
