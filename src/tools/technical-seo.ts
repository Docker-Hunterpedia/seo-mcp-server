import { z } from "zod";
import {
  type ValidationResult,
  ValidationCategory,
  IssueSeverity,
  RecommendationPriority,
} from "../types/validation.types.js";
import { type TechnicalSeoResult } from "../types/seo.types.js";
import {
  extractCanonical,
  extractCharset,
  checkLanguageAttribute,
} from "../lib/validators/html.js";
import { safeFetch } from "../lib/fetch.js";

interface TechnicalSeoCheck {
  name: string;
  passed: boolean;
  score: number;
  issues: string[];
}

export async function technicalSeoAudit(input: {
  url: string;
  html: string;
  checkRobots: boolean;
  checkSitemap: boolean;
  checkCanonicals: boolean;
  checkHeaders: boolean;
  checkHreflang: boolean;
}): Promise<ValidationResult> {
  const issues: Array<{ severity: IssueSeverity; message: string; element?: string }> = [];
  const recommendations: Array<{
    priority: RecommendationPriority;
    category: ValidationCategory;
    message: string;
    impact: string;
    howToFix: string;
  }> = [];
  const checks: Array<TechnicalSeoCheck> = [];

  if (input.checkCanonicals) {
    const canonicalCheck = await checkCanonicalUrl(input.url, input.html);
    issues.push(
      ...canonicalCheck.issues.map((msg) => ({
        severity: "warning" as IssueSeverity,
        message: msg,
        element: "canonical",
      })),
    );
    checks.push(canonicalCheck);
  }

  if (input.checkHeaders) {
    const headersCheck = await checkHttpHeaders(input.url);
    issues.push(
      ...headersCheck.issues.map((msg) => ({
        severity: "warning" as IssueSeverity,
        message: msg,
        element: "HTTP headers",
      })),
    );
    checks.push(headersCheck);
  }

  if (input.checkRobots) {
    const robotsCheck = await checkRobotsTxt(input.url);
    issues.push(
      ...robotsCheck.issues.map((msg) => ({
        severity: "warning" as IssueSeverity,
        message: msg,
        element: "robots.txt",
      })),
    );
    checks.push(robotsCheck);
  }

  if (input.checkSitemap) {
    const sitemapCheck = await checkSitemapXml(input.url);
    issues.push(
      ...sitemapCheck.issues.map((msg) => ({
        severity: "warning" as IssueSeverity,
        message: msg,
        element: "sitemap.xml",
      })),
    );
    checks.push(sitemapCheck);
  }

  if (input.checkHreflang) {
    const hreflangCheck = await checkHreflangTags(input.html);
    issues.push(
      ...hreflangCheck.issues.map((msg) => ({
        severity: "warning" as IssueSeverity,
        message: msg,
        element: "hreflang",
      })),
    );
    checks.push(hreflangCheck);
  }

  const langCheck = checkLanguageAttribute(input.html);
  if (!langCheck.hasLang) {
    issues.push({
      severity: "warning",
      message:
        "Missing lang attribute on html element (important for SEO and accessibility)",
    });
    checks.push({
      name: "Language Attribute",
      passed: false,
      score: 80,
      issues: ["Missing lang attribute"],
    });
  } else {
    checks.push({
      name: "Language Attribute",
      passed: true,
      score: 100,
      issues: [],
    });
  }

  const overallScore =
    checks.length === 0
      ? 100
      : Math.floor(checks.reduce((sum, c) => sum + c.score, 0) / checks.length);

  if (!checks.some((c) => c.passed)) {
    recommendations.push({
      priority: "high",
      category: "technical" as ValidationCategory,
      message: "Multiple critical technical SEO issues detected",
      impact:
        "Search engines may have difficulty crawling and indexing the site",
      howToFix: "Address critical issues first, then work on warnings",
    });
  }

  return {
    passed: overallScore >= 70,
    issues: issues.map((i) => ({
      severity: i.severity,
      message: i.message,
      element: i.element || "",
    })),
    warnings: issues.filter(
      (i) => i.severity === "warning" || i.severity === "info",
    ),
    score: overallScore,
    recommendations,
  };
}

async function checkCanonicalUrl(
  url: string,
  html: string,
): Promise<TechnicalSeoCheck> {
  const issues: Array<{ severity: IssueSeverity; message: string }> = [];
  let score = 100;

  const canonicalRegex = /<link[^>]*rel=["']canonical["'][^>]*>/gi;
  const canonicalMatch = html.match(canonicalRegex);

  if (!canonicalMatch) {
    issues.push({ severity: "warning", message: "No canonical URL found" });
    score -= 20;
    return {
      name: "Canonical URL",
      passed: false,
      score: Math.max(0, score),
      issues: issues.map((i) => i.message),
    };
  }

  const hrefMatch = canonicalMatch[0].match(/href=["']([^"']*)["']/i);
  if (!hrefMatch) {
    issues.push({
      severity: "critical",
      message: "Canonical link missing href attribute",
    });
    score -= 30;
    return {
      name: "Canonical URL",
      passed: false,
      score: Math.max(0, score),
      issues: issues.map((i) => i.message),
    };
  }

  const canonicalUrl = hrefMatch[1];

  try {
    const canonicalParsed = new URL(canonicalUrl);
    const currentParsed = new URL(url);

    if (canonicalParsed.hostname !== currentParsed.hostname) {
      issues.push({
        severity: "critical",
        message: `Canonical URL points to different domain: ${canonicalParsed.hostname}`,
      });
      score -= 40;
    }

    if (canonicalParsed.pathname !== currentParsed.pathname) {
      issues.push({
        severity: "warning",
        message: `Canonical URL points to different path: ${canonicalParsed.pathname}`,
      });
      score -= 15;
    }
  } catch {
    issues.push({ severity: "critical", message: "Invalid canonical URL format" });
    score -= 30;
  }

  return {
    name: "Canonical URL",
    passed: issues.length === 0,
    score: Math.max(0, score),
    issues: issues.map((i) => i.message),
  };
}

async function checkHttpHeaders(url: string): Promise<TechnicalSeoCheck> {
  const issues: Array<{ severity: IssueSeverity; message: string }> = [];
  let score = 100;

  try {
    const response = await safeFetch(url);

    const server = response.headers.get("server");
    const xFrameOptions = response.headers.get("x-frame-options");
    const contentSecurityPolicy = response.headers.get(
      "content-security-policy",
    );
    const strictTransportSecurity = response.headers.get(
      "strict-transport-security",
    );

    if (!server) {
      issues.push({ severity: "info", message: "Server header not exposed" });
      score -= 5;
    }

    if (!xFrameOptions) {
      issues.push({
        severity: "info",
        message: "X-Frame-Options header not set (clickjacking protection)",
      });
      score -= 5;
    }

    if (!contentSecurityPolicy) {
      issues.push({
        severity: "warning",
        message: "Content-Security-Policy header not set (XSS protection)",
      });
      score -= 10;
    }

    if (!strictTransportSecurity) {
      issues.push({
        severity: "warning",
        message: "Strict-Transport-Security header not set",
      });
      score -= 10;
    }

    if (!response.headers.get("x-content-type-options")) {
      issues.push({
        severity: "info",
        message: "X-Content-Type-Options header not set",
      });
      score -= 5;
    }
  } catch {
    issues.push({ severity: "critical", message: "Failed to check HTTP headers" });
    score -= 50;
  }

  return {
    name: "HTTP Headers",
    passed: score >= 70,
    score: Math.max(0, score),
    issues: issues.map((i) => i.message),
  };
}

async function checkRobotsTxt(url: string): Promise<TechnicalSeoCheck> {
  const issues: Array<{ severity: IssueSeverity; message: string }> = [];
  let score = 100;

  try {
    const urlObj = new URL(url);
    const robotsUrl = `${urlObj.origin}/robots.txt`;

    const response = await safeFetch(robotsUrl);
    const robotsContent = await response.text();

    if (response.status === 404) {
      issues.push({ severity: "warning", message: "robots.txt not found" });
      score -= 30;
      return {
        name: "Robots.txt",
        passed: false,
        score: Math.max(0, score),
        issues: issues.map((i) => i.message),
      };
    }

    if (robotsContent.trim().length === 0) {
      issues.push({
        severity: "warning",
        message: "robots.txt exists but is empty",
      });
      score -= 20;
    }

    const hasUserAgentAll = robotsContent.toLowerCase().includes("user-agent:");
    const hasDisallow = robotsContent.toLowerCase().includes("disallow:");

    if (!hasUserAgentAll || !hasDisallow) {
      issues.push({
        severity: "warning",
        message: "robots.txt may not be properly configured",
      });
      score -= 15;
    }

    if (!robotsContent.toLowerCase().includes("sitemap:")) {
      issues.push({
        severity: "info",
        message: "robots.txt doesn't reference sitemap.xml",
      });
      score -= 10;
    }
  } catch {
    issues.push({ severity: "critical", message: "Failed to check robots.txt" });
    score -= 50;
  }

  return {
    name: "Robots.txt",
    passed: score >= 70,
    score: Math.max(0, score),
    issues: issues.map((i) => i.message),
  };
}

async function checkSitemapXml(url: string): Promise<TechnicalSeoCheck> {
  const issues: Array<{ severity: IssueSeverity; message: string }> = [];
  let score = 100;

  try {
    const urlObj = new URL(url);
    const sitemapUrl = `${urlObj.origin}/sitemap.xml`;

    const response = await safeFetch(sitemapUrl);

    if (response.status === 404) {
      issues.push({ severity: "warning", message: "sitemap.xml not found" });
      score -= 30;
      return {
        name: "Sitemap XML",
        passed: false,
        score: Math.max(0, score),
        issues: issues.map((i) => i.message),
      };
    }

    const content = await response.text();

    if (!content.includes("<?xml")) {
      issues.push({
        severity: "critical",
        message: "sitemap.xml is not valid XML",
      });
      score -= 50;
      return {
        name: "Sitemap XML",
        passed: false,
        score: Math.max(0, score),
        issues: issues.map((i) => i.message),
      };
    }

    const urlRegex = /<loc>(.*?)<\/loc>/gi;
    const urls = content.match(urlRegex) || [];
    const urlCount = urls.length;

    if (urlCount === 0) {
      issues.push({
        severity: "critical",
        message: "sitemap.xml contains no URLs",
      });
      score -= 40;
    } else if (urlCount > 50000) {
      issues.push({
        severity: "warning",
        message: `sitemap.xml has ${urlCount} URLs (Google limit is 50,000 per sitemap)`,
      });
      score -= 15;
    } else {
      issues.push({
        severity: "info",
        message: `sitemap.xml has ${urlCount} URLs`,
      });
    }

    const lastmodRegex = /<lastmod>(.*?)<\/lastmod>/gi;
    const hasLastmod = lastmodRegex.test(content);

    if (!hasLastmod) {
      issues.push({
        severity: "info",
        message:
          "sitemap.xml missing lastmod dates (helps with crawl scheduling)",
      });
      score -= 5;
    }
  } catch {
    issues.push({ severity: "critical", message: "Failed to check sitemap.xml" });
    score -= 50;
  }

  return {
    name: "Sitemap XML",
    passed: score >= 70,
    score: Math.max(0, score),
    issues: issues.map((i) => i.message),
  };
}

async function checkHreflangTags(html: string): Promise<TechnicalSeoCheck> {
  const issues: Array<{ severity: IssueSeverity; message: string }> = [];
  let score = 100;

  const hreflangRegex =
    /<link[^>]*rel=["']alternate["'][^>]*hreflang=["']([^"']*)["'][^>]*>/gi;
  const hreflangTags = html.match(hreflangRegex) || [];

  if (hreflangTags.length === 0) {
    issues.push({
      severity: "info",
      message:
        "No hreflang tags found (not required for single-language sites)",
    });
    return { name: "Hreflang Tags", passed: true, score: 100, issues: [] };
  }

  const hreflangValues: string[] = [];
  const hreflangUrls: string[] = [];

  for (const tag of hreflangTags) {
    const hreflangMatch = tag.match(/hreflang=["']([^"']*)["']/i);
    const hrefMatch = tag.match(/href=["']([^"']*)["']/i);

    if (hreflangMatch && hrefMatch) {
      const langCode = hreflangMatch[1];
      const href = hrefMatch[1];

      if (!isValidLanguageCode(langCode)) {
        issues.push({
          severity: "warning",
          message: `Invalid hreflang code: ${langCode}`,
        });
        score -= 15;
      }

      if (hreflangUrls.includes(href)) {
        issues.push({
          severity: "warning",
          message: "Duplicate hreflang URL detected",
        });
        score -= 15;
      }

      hreflangValues.push(langCode);
      hreflangUrls.push(href);
    }
  }

  if (!hreflangValues.includes("x-default")) {
    issues.push({
      severity: "info",
      message:
        "No x-default hreflang tag (recommended for international sites)",
    });
    score -= 5;
  }

  return {
    name: "Hreflang Tags",
    passed: issues.length === 0,
    score: Math.max(0, score),
    issues: issues.map((i) => i.message),
  };
}

function isValidLanguageCode(code: string): boolean {
  const validCodes = new Set([
    "en",
    "es",
    "fr",
    "de",
    "it",
    "pt",
    "ru",
    "ja",
    "ko",
    "zh",
    "zh-cn",
    "zh-tw",
    "ar",
    "hi",
    "th",
    "vi",
    "id",
    "ms",
    "x-default",
  ]);
  return validCodes.has(code.toLowerCase());
}

export const technicalSeoInputSchema = {
  url: z.string().url().describe("URL to audit"),
  checkRobots: z.boolean().default(true).describe("Check robots.txt"),
  checkSitemap: z.boolean().default(true).describe("Check sitemap.xml"),
  checkCanonicals: z.boolean().default(true).describe("Check canonical URLs"),
  checkHeaders: z.boolean().default(true).describe("Check HTTP headers"),
  checkHreflang: z.boolean().default(false).describe("Check hreflang tags"),
};
