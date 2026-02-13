import { z } from "zod";
import {
  type ValidationResult,
  ValidationCategory,
  IssueSeverity,
  RecommendationPriority,
} from "../types/validation.types.js";
import { Framework } from "../types/seo.types.js";
import {
  getFrameworkRecommendations,
} from "../lib/validators/framework-detector.js";

interface MetaTagValidationResult {
  passed: boolean;
  issues: Array<{ severity: IssueSeverity; message: string }>;
  score: number;
}

interface ValidateMetaTagsInput {
  url: string;
  html: string;
  framework: Framework;
}

function validateTitle(title: string | null): MetaTagValidationResult {
  const issues: Array<{ severity: IssueSeverity; message: string }> = [];
  let score = 100;

  if (!title) {
    issues.push({ severity: "critical", message: "Missing title tag" });
    score = 0;
    return { passed: false, issues, score };
  }

  if (title.length === 0) {
    issues.push({ severity: "critical", message: "Title tag is empty" });
    score -= 50;
  }

  if (title.length < 30) {
    issues.push({
      severity: "warning",
      message: "Title too short (< 30 chars), consider expanding",
    });
    score -= 10;
  }

  if (title.length > 60) {
    issues.push({
      severity: "warning",
      message: `Title too long (${title.length} chars), Google typically displays 50-60 characters`,
    });
    score -= 10;
  }

  return { passed: issues.length === 0, issues, score: Math.max(0, score) };
}

function validateDescription(
  metaTags: Array<{ name: string; content: string }>,
): MetaTagValidationResult {
  const issues: Array<{ severity: IssueSeverity; message: string }> = [];
  let score = 100;

  const description = metaTags.find((m) => m.name === "description")?.content;

  if (!description) {
    issues.push({
      severity: "critical",
      message: "Missing meta description tag",
    });
    score -= 40;
    return { passed: false, issues, score: Math.max(0, score) };
  }

  if (description.length < 50) {
    issues.push({
      severity: "warning",
      message:
        "Meta description too short (< 50 chars), aim for 150-160 characters",
    });
    score -= 10;
  }

  if (description.length > 160) {
    issues.push({
      severity: "warning",
      message: `Meta description too long (${description.length} chars), Google typically displays 150-160 characters`,
    });
    score -= 10;
  }

  if (description.length > 300) {
    issues.push({
      severity: "warning",
      message:
        "Meta description very long (> 300 chars), consider shortening for better SEO",
    });
    score -= 5;
  }

  return { passed: issues.length === 0, issues, score: Math.max(0, score) };
}

function validateOpenGraph(
  metaTags: Array<{ name: string; content: string }>,
): MetaTagValidationResult {
  const issues: Array<{ severity: IssueSeverity; message: string }> = [];
  let score = 100;

  const requiredOG: Array<{ name: string; found: boolean }> = [
    { name: "og:title", found: false },
    { name: "og:description", found: false },
    { name: "og:type", found: false },
    { name: "og:image", found: false },
    { name: "og:url", found: false },
  ];

  for (const og of requiredOG) {
    const found = metaTags.some((m) => m.name === og.name);
    og.found = found;
    if (found) {
      score += 20;
    }
  }

  const missing = requiredOG.filter((og) => !og.found);
  if (missing.length > 0) {
    issues.push({
      severity: "warning",
      message: `Missing Open Graph tags: ${missing.map((og) => og.name).join(", ")}`,
    });
    score -= 20;
  }

  if (metaTags.some((m) => m.name === "og:image" && m.content.length > 2000)) {
    issues.push({
      severity: "warning",
      message: "OG image URL very long, keep images optimized (< 200KB)",
    });
    score -= 5;
  }

  return { passed: missing.length === 0, issues, score: Math.max(0, score) };
}

function validateTwitterCards(
  metaTags: Array<{ name: string; content: string }>,
): MetaTagValidationResult {
  const issues: Array<{ severity: IssueSeverity; message: string }> = [];
  let score = 100;

  const twitterTags = metaTags.filter((m) => m.name.startsWith("twitter:"));

  if (twitterTags.length === 0) {
    issues.push({
      severity: "info",
      message:
        "No Twitter Card tags found, consider adding for better social sharing",
    });
    return { passed: true, issues, score };
  }

  const requiredTC = [
    "twitter:card",
    "twitter:title",
    "twitter:description",
    "twitter:image",
  ];
  const missing = requiredTC.filter(
    (name) => !metaTags.some((m) => m.name === name),
  );

  if (missing.length > 0) {
    issues.push({
      severity: "warning",
      message: `Missing Twitter Card tags: ${missing.join(", ")}`,
    });
    score -= 10;
  }

  return { passed: issues.length === 0, issues, score: Math.max(0, score) };
}

function validateViewport(viewport: string | null): MetaTagValidationResult {
  const issues: Array<{ severity: IssueSeverity; message: string }> = [];
  let score = 100;

  if (!viewport) {
    issues.push({
      severity: "critical",
      message: "Missing viewport meta tag (required for mobile-first indexing)",
    });
    score -= 30;
    return { passed: false, issues, score: Math.max(0, score) };
  }

  if (!viewport.includes("width=device-width")) {
    issues.push({
      severity: "warning",
      message:
        "Viewport should include width=device-width for proper mobile rendering",
    });
    score -= 10;
  }

  if (
    !viewport.includes("initial-scale=1.0") &&
    !viewport.includes("initial-scale=1")
  ) {
    issues.push({
      severity: "info",
      message:
        "Consider setting initial-scale=1 for consistent mobile rendering",
    });
    score -= 5;
  }

  return { passed: issues.length === 0, issues, score: Math.max(0, score) };
}

function validateCanonical(
  canonical: string | null,
  url: string,
): MetaTagValidationResult {
  const issues: Array<{ severity: IssueSeverity; message: string }> = [];
  let score = 100;

  if (!canonical) {
    issues.push({
      severity: "warning",
      message: "Missing canonical URL (may cause duplicate content issues)",
    });
    score -= 10;
    return { passed: true, issues, score: Math.max(0, score) };
  }

  try {
    const canonicalUrl = new URL(canonical);
    const expectedUrl = new URL(url);

    if (canonicalUrl.hostname !== expectedUrl.hostname) {
      issues.push({
        severity: "critical",
        message: `Canonical URL hostname mismatch: ${canonicalUrl.hostname} vs ${expectedUrl.hostname}`,
      });
      score -= 30;
    }
  } catch {
    issues.push({
      severity: "critical",
      message: "Invalid canonical URL format",
    });
    score -= 20;
  }

  return { passed: issues.length === 0, issues, score: Math.max(0, score) };
}

export async function validateMetaTags(
  input: ValidateMetaTagsInput,
): Promise<ValidationResult> {
  const issues: Array<{ severity: IssueSeverity; message: string; element?: string }> = [];
  const recommendations: Array<{
    priority: RecommendationPriority;
    category: ValidationCategory;
    message: string;
    impact: string;
    howToFix: string;
  }> = [];
  const checks: Array<{
    name: string;
    passed: boolean;
    score: number;
    issues: string[];
  }> = [];

  // Parse HTML to extract actual meta data
  const metaTags = extractMetaTagsFromHtml(input.html);
  const title = extractTitleFromHtml(input.html);
  const viewport = extractViewportFromHtml(input.html);
  const canonical = extractCanonicalFromHtml(input.html);

  const titleResult = validateTitle(title);
  issues.push(
    ...titleResult.issues.map((i) => ({
      severity: i.severity,
      message: i.message,
      element: "title",
    })),
  );
  checks.push({
    name: "Title Tag",
    passed: titleResult.passed,
    score: titleResult.score,
    issues: titleResult.issues.map((i) => i.message),
  });

  const descriptionResult = validateDescription(metaTags);
  issues.push(
    ...descriptionResult.issues.map((i) => ({
      severity: i.severity,
      message: i.message,
      element: "meta description",
    })),
  );
  checks.push({
    name: "Meta Description",
    passed: descriptionResult.passed,
    score: descriptionResult.score,
    issues: descriptionResult.issues.map((i) => i.message),
  });

  const ogResult = validateOpenGraph(metaTags);
  issues.push(
    ...ogResult.issues.map((i) => ({
      severity: i.severity,
      message: i.message,
      element: "Open Graph",
    })),
  );
  checks.push({
    name: "Open Graph Tags",
    passed: ogResult.passed,
    score: ogResult.score,
    issues: ogResult.issues.map((i) => i.message),
  });

  const twitterResult = validateTwitterCards(metaTags);
  issues.push(
    ...twitterResult.issues.map((i) => ({
      severity: i.severity,
      message: i.message,
      element: "Twitter Cards",
    })),
  );
  checks.push({
    name: "Twitter Cards",
    passed: twitterResult.passed,
    score: twitterResult.score,
    issues: twitterResult.issues.map((i) => i.message),
  });

  const viewportResult = validateViewport(viewport);
  issues.push(
    ...viewportResult.issues.map((i) => ({
      severity: i.severity,
      message: i.message,
      element: "viewport",
    })),
  );
  checks.push({
    name: "Viewport Meta",
    passed: viewportResult.passed,
    score: viewportResult.score,
    issues: viewportResult.issues.map((i) => i.message),
  });

  const canonicalResult = validateCanonical(canonical, input.url);
  issues.push(
    ...canonicalResult.issues.map((i) => ({
      severity: i.severity,
      message: i.message,
      element: "canonical link",
    })),
  );
  checks.push({
    name: "Canonical URL",
    passed: canonicalResult.passed,
    score: canonicalResult.score,
    issues: canonicalResult.issues.map((i) => i.message),
  });

  const overallScore = Math.floor(
    (titleResult.score +
      descriptionResult.score +
      ogResult.score +
      twitterResult.score +
      viewportResult.score +
      canonicalResult.score) /
      6,
  );

  const frameworkRecs = getFrameworkRecommendations(input.framework);
  recommendations.push(
    ...frameworkRecs.map((r: { priority: "high" | "medium" | "low"; message: string }) => ({
      priority: r.priority as RecommendationPriority,
      category: "technical" as ValidationCategory,
      message: r.message,
      impact: "Framework-specific SEO optimization",
      howToFix: "Refer to framework documentation for implementation details",
    })),
  );

  return {
    passed: overallScore >= 80,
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

/**
 * Synchronous HTML parsers for extracting SEO-relevant data from raw HTML strings.
 * These complement the HTMLRewriter-based parsers in lib/validators/html.ts
 * which require a Response object.
 */

function extractMetaTagsFromHtml(
  html: string,
): Array<{ name: string; content: string }> {
  const tags: Array<{ name: string; content: string }> = [];
  const metaRegex = /<meta\s+[^>]*>/gi;
  let match;

  while ((match = metaRegex.exec(html)) !== null) {
    const tag = match[0];
    const nameMatch =
      tag.match(/name=["']([^"']*)["']/i) ||
      tag.match(/property=["']([^"']*)["']/i);
    const contentMatch = tag.match(/content=["']([^"']*)["']/i);

    if (nameMatch && contentMatch) {
      tags.push({ name: nameMatch[1], content: contentMatch[1] });
    }
  }

  return tags;
}

function extractTitleFromHtml(html: string): string | null {
  const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/is);
  return titleMatch ? titleMatch[1].trim() : null;
}

function extractViewportFromHtml(html: string): string | null {
  const viewportMatch = html.match(
    /<meta\s+[^>]*name=["']viewport["'][^>]*content=["']([^"']*)["'][^>]*>/i,
  );
  if (viewportMatch) return viewportMatch[1];

  // Also check reversed attribute order
  const reversed = html.match(
    /<meta\s+[^>]*content=["']([^"']*)["'][^>]*name=["']viewport["'][^>]*>/i,
  );
  return reversed ? reversed[1] : null;
}

function extractCanonicalFromHtml(html: string): string | null {
  const canonicalMatch = html.match(
    /<link\s+[^>]*rel=["']canonical["'][^>]*href=["']([^"']*)["'][^>]*>/i,
  );
  if (canonicalMatch) return canonicalMatch[1];

  // Also check reversed attribute order
  const reversed = html.match(
    /<link\s+[^>]*href=["']([^"']*)["'][^>]*rel=["']canonical["'][^>]*>/i,
  );
  return reversed ? reversed[1] : null;
}

export const metaTagsInputSchema = {
  url: z.string().url().describe("URL to validate"),
  framework: z
    .enum(["nextjs", "nuxt", "react", "vue", "sveltekit", "auto"])
    .default("auto")
    .describe("Framework for specific recommendations"),
};
