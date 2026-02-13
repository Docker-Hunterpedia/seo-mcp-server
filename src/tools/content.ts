import { z } from "zod";
import type { ValidationResult } from "../types/validation.types.js";
import { extractLinks } from "../lib/validators/html.js";

export const contentInputSchema = {
  url: z.string().url().describe("URL to analyze"),
  keyword: z
    .string()
    .optional()
    .describe("Primary keyword to check density for"),
};

export interface ContentAnalysisInput {
  url: string;
  html: string;
  keyword?: string;
}

export interface ContentAnalysisResult {
  readability: {
    score: number;
    level: string;
  };
  wordCount: number;
  contentLength: {
    status: "good" | "warning" | "poor";
    message: string;
  };
  keywordDensity?: {
    keyword: string;
    count: number;
    density: number;
    status: "good" | "warning" | "poor";
    message: string;
  };
  internalLinks: number;
  externalLinks: number;
  internalExternalRatio: number;
  eeatSignals: {
    hasAuthor: boolean;
    hasAboutLink: boolean;
    hasPrivacyPolicy: boolean;
    hasContactPage: boolean;
    score: number;
    message: string;
  };
}

export async function validateContent(
  input: ContentAnalysisInput,
): Promise<ValidationResult> {
  const { url, html, keyword } = input;

  const lowerHtml = html.toLowerCase();

  const issues: Array<{
    severity: "critical" | "warning" | "info";
    message: string;
  }> = [];
  const recommendations: Array<{
    priority: "high" | "medium" | "low";
    category: "technical" | "performance" | "accessibility" | "content";
    message: string;
    impact: string;
    howToFix: string;
  }> = [];

  const text = extractVisibleText(html);
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  const wordCount = words.length;

  const readability = calculateReadability(text);

  if (readability.score < 50) {
    issues.push({
      severity: "warning",
      message: `Content is difficult to read (Flesch-Kincaid score: ${readability.score.toFixed(1)})`,
    });
    recommendations.push({
      priority: "medium",
      category: "content",
      message: "Improve content readability",
      impact: "Users may struggle to understand your content",
      howToFix:
        "Use shorter sentences, simpler words, and avoid jargon. Aim for a Flesch-Kincaid score of 60+.",
    });
  }

  const contentLengthStatus = analyzeContentLength(wordCount);
  if (contentLengthStatus.status === "poor") {
    issues.push({
      severity: "critical",
      message: contentLengthStatus.message,
    });
    recommendations.push({
      priority: "high",
      category: "content",
      message: "Increase content length",
      impact: "Short content may not rank well for competitive keywords",
      howToFix:
        "Aim for at least 1,000 words of high-quality content per page.",
    });
  } else if (contentLengthStatus.status === "warning") {
    issues.push({
      severity: "warning",
      message: contentLengthStatus.message,
    });
    recommendations.push({
      priority: "medium",
      category: "content",
      message: "Consider expanding content",
      impact: "More comprehensive content typically ranks better",
      howToFix: "Add more detail, examples, and depth to reach 1,000+ words.",
    });
  }

  let keywordDensityAnalysis;
  if (keyword) {
    keywordDensityAnalysis = analyzeKeywordDensity(text, keyword);
    if (keywordDensityAnalysis.status === "poor") {
      issues.push({
        severity: "warning",
        message: keywordDensityAnalysis.message,
      });
      recommendations.push({
        priority: "medium",
        category: "content",
        message: "Adjust keyword density",
        impact: keywordDensityAnalysis.message,
        howToFix:
          keywordDensityAnalysis.status === "poor"
            ? `Your keyword density is ${keywordDensityAnalysis.density.toFixed(2)}%. Reduce it to 1-2% by using synonyms and related terms.`
            : `Your keyword density is ${keywordDensityAnalysis.density.toFixed(2)}%. Increase it to 1-2% by including your target keyword more naturally.`,
      });
    }
  }

  const links = extractLinks(html);
  const internalLinks = links.filter((link) => !link.isExternal);
  const externalLinks = links.filter((link) => link.isExternal);
  const totalLinks = links.length;

  const internalExternalRatio =
    totalLinks > 0 ? internalLinks.length / totalLinks : 0;

  if (internalLinks.length === 0 && totalLinks > 0) {
    issues.push({
      severity: "warning",
      message: "No internal links found - may indicate orphan page",
    });
    recommendations.push({
      priority: "medium",
      category: "content",
      message: "Add internal links",
      impact: "Helps with site navigation and link equity distribution",
      howToFix:
        "Link to related pages on your site to help users and search engines navigate.",
    });
  }

  const eeatSignals = analyzeEeatSignals(html, url);
  if (eeatSignals.score < 2) {
    issues.push({
      severity: "warning",
      message: eeatSignals.message,
    });
    recommendations.push({
      priority: "high",
      category: "content",
      message: "Improve E-E-A-T signals",
      impact: "Google prioritizes content from trusted sources",
      howToFix:
        "Add author information, links to about page, and contact details to establish authority.",
    });
  }

  const score = calculateContentScore(
    readability.score,
    wordCount,
    internalExternalRatio,
    eeatSignals.score,
  );

  return {
    passed: score >= 70,
    issues,
    warnings: issues.filter((i) => i.severity === "warning"),
    score,
    recommendations,
  };
}

function extractVisibleText(html: string): string {
  const scriptRegex = /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi;
  const styleRegex = /<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi;
  const tagRegex = /<[^>]+>/g;

  let text = html.replace(scriptRegex, "");
  text = text.replace(styleRegex, "");
  text = text.replace(tagRegex, " ");

  return text.replace(/\s+/g, " ").trim();
}

function calculateReadability(text: string): { score: number; level: string } {
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);

  if (words.length === 0 || sentences.length === 0) {
    return { score: 0, level: "Unable to calculate" };
  }

  const avgWordsPerSentence = words.length / sentences.length;
  const syllables = words.reduce((sum, word) => sum + countSyllables(word), 0);
  const avgSyllablesPerWord = syllables / words.length;

  const score =
    206.835 - 1.015 * avgWordsPerSentence - 84.6 * avgSyllablesPerWord;

  let level = "Very Difficult";
  if (score >= 90) level = "Very Easy";
  else if (score >= 80) level = "Easy";
  else if (score >= 70) level = "Fairly Easy";
  else if (score >= 60) level = "Standard";
  else if (score >= 50) level = "Fairly Difficult";
  else if (score >= 30) level = "Difficult";

  return { score, level };
}

function countSyllables(word: string): number {
  word = word.toLowerCase().replace(/[^a-z]/g, "");
  if (word.length <= 3) return 1;
  word = word.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "");
  word = word.replace(/^y/, "");
  const matches = word.match(/[aeiouy]{1,2}/g);
  return matches ? matches.length : 1;
}

function analyzeContentLength(wordCount: number): {
  status: "good" | "warning" | "poor";
  message: string;
} {
  if (wordCount >= 1000) {
    return {
      status: "good",
      message: `Excellent: Content has ${wordCount} words (1000+ recommended)`,
    };
  }
  if (wordCount >= 300) {
    return {
      status: "warning",
      message: `Adequate: Content has ${wordCount} words (1000+ recommended for competitive keywords)`,
    };
  }
  return {
    status: "poor",
    message: `Insufficient: Content has only ${wordCount} words (minimum 300 recommended)`,
  };
}

function analyzeKeywordDensity(
  text: string,
  keyword: string,
): {
  keyword: string;
  count: number;
  density: number;
  status: "good" | "warning" | "poor";
  message: string;
} {
  const lowerText = text.toLowerCase();
  const lowerKeyword = keyword.toLowerCase();
  const escapedKeyword = lowerKeyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`\\b${escapedKeyword}\\b`, "gi");
  const matches = lowerText.match(regex);
  const count = matches ? matches.length : 0;
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  const density = words.length > 0 ? (count / words.length) * 100 : 0;

  if (density < 0.5) {
    return {
      keyword,
      count,
      density,
      status: "poor" as const,
      message: `Keyword "${keyword}" appears ${count} times (${density.toFixed(2)}% density) - below optimal range`,
    };
  }
  if (density > 3) {
    return {
      keyword,
      count,
      density,
      status: "poor" as const,
      message: `Keyword "${keyword}" appears ${count} times (${density.toFixed(2)}% density) - may be stuffing`,
    };
  }
  return {
    keyword,
    count,
    density,
    status: "good" as const,
    message: `Keyword "${keyword}" appears ${count} times (${density.toFixed(2)}% density) - optimal range`,
  };
}

function analyzeEeatSignals(
  html: string,
  url: string,
): {
  hasAuthor: boolean;
  hasAboutLink: boolean;
  hasPrivacyPolicy: boolean;
  hasContactPage: boolean;
  score: number;
  message: string;
} {
  const lowerHtml = html.toLowerCase();
  const urlDomain = new URL(url).hostname;

  const hasAuthor =
    lowerHtml.includes('rel="author"') ||
    lowerHtml.includes("author") ||
    lowerHtml.includes("byline");
  const hasAboutLink =
    lowerHtml.includes('href="/about"') || lowerHtml.includes('href="/about"');
  const hasPrivacyPolicy =
    lowerHtml.includes('href="/privacy"') ||
    lowerHtml.includes('href="/privacy-policy"');
  const hasContactPage =
    lowerHtml.includes('href="/contact"') ||
    lowerHtml.includes('href="/contact"');

  let score = 0;
  if (hasAuthor) score++;
  if (hasAboutLink) score++;
  if (hasPrivacyPolicy) score++;
  if (hasContactPage) score++;

  const signals = [hasAuthor, hasAboutLink, hasPrivacyPolicy, hasContactPage];
  const message = `E-E-A-T signals: ${signals.filter(Boolean).length}/4 found (author: ${hasAuthor}, about: ${hasAboutLink}, privacy: ${hasPrivacyPolicy}, contact: ${hasContactPage})`;

  return {
    hasAuthor,
    hasAboutLink,
    hasPrivacyPolicy,
    hasContactPage,
    score,
    message,
  };
}

function calculateContentScore(
  readabilityScore: number,
  wordCount: number,
  internalExternalRatio: number,
  eeatScore: number,
): number {
  let totalScore = 0;

  totalScore += Math.min((readabilityScore / 100) * 30, 30);

  if (wordCount >= 1000) totalScore += 30;
  else if (wordCount >= 300) totalScore += 20;
  else totalScore += 5;

  totalScore += internalExternalRatio * 15;

  totalScore += eeatScore * 6.25;

  return Math.round(totalScore);
}
