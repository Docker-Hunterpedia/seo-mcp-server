import { z } from "zod";
import {
  type ValidationResult,
  ValidationCategory,
} from "../types/validation.types.js";
import { validateMetaTags } from "./meta-tags.js";
import { validateStructuredData } from "./structured-data.js";
import { technicalSeoAudit } from "./technical-seo.js";
import { validatePerformance } from "./performance.js";
import { validateAccessibility } from "./accessibility.js";
import { detectFramework } from "../lib/validators/framework-detector.js";

interface FullAuditResult {
  url: string;
  framework: string;
  timestamp: string;
  overall_score: number;
  categories: {
    technical: ValidationResult;
    performance: ValidationResult;
    accessibility: ValidationResult;
  };
  critical_issues: Array<{
    severity: string;
    message: string;
    category: string;
  }>;
  prioritized_recommendations: Array<{
    priority: string;
    category: string;
    message: string;
  }>;
}

export async function fullSeoAudit(input: {
  url: string;
  html: string;
  includePerformance: boolean;
  includeAccessibility: boolean;
  includeTechnical: boolean;
}): Promise<FullAuditResult> {
  const framework = await detectFramework(input.html);

  const timestamp = new Date().toISOString();

  const metaResult = await validateMetaTags({
    url: input.url,
    html: input.html,
    framework,
  });

  const structuredDataResult = await validateStructuredData({
    url: input.url,
    html: input.html,
    checkRichSnippets: true,
  });

  let technicalResult: ValidationResult | null = null;
  if (input.includeTechnical) {
    technicalResult = await technicalSeoAudit({
      url: input.url,
      html: input.html,
      checkRobots: true,
      checkSitemap: true,
      checkCanonicals: true,
      checkHeaders: true,
      checkHreflang: false,
    });
  } else {
    technicalResult = {
      passed: true,
      issues: [],
      warnings: [],
      score: 100,
      recommendations: [],
    };
  }

  let performanceResult: ValidationResult | null = null;
  if (input.includePerformance) {
    performanceResult = await validatePerformance({
      url: input.url,
      strategy: "mobile",
    });
  } else {
    performanceResult = {
      passed: true,
      issues: [],
      warnings: [],
      score: 100,
      recommendations: [],
    };
  }

  let accessibilityResult: ValidationResult | null = null;
  if (input.includeAccessibility) {
    accessibilityResult = await validateAccessibility({
      html: input.html,
      wcagLevel: "AA",
    });
  } else {
    accessibilityResult = {
      passed: true,
      issues: [],
      warnings: [],
      score: 100,
      recommendations: [],
    };
  }

  const criticalIssues: Array<{
    severity: string;
    message: string;
    category: string;
  }> = [
    ...metaResult.issues
      .filter((i: { severity: string }) => i.severity === "critical")
      .map((i: { severity: string; message: string }) => ({
        severity: "critical",
        message: i.message,
        category: "technical",
      })),
    ...structuredDataResult.issues
      .filter((i: { severity: string }) => i.severity === "critical")
      .map((i: { severity: string; message: string }) => ({
        severity: "critical",
        message: i.message,
        category: "technical",
      })),
    ...(technicalResult?.issues
      .filter((i: { severity: string }) => i.severity === "critical")
      .map((i: { severity: string; message: string }) => ({
        severity: "critical",
        message: i.message,
        category: "technical",
      })) || []),
    ...(performanceResult?.issues
      .filter((i: { severity: string }) => i.severity === "critical")
      .map((i: { severity: string; message: string }) => ({
        severity: "critical",
        message: i.message,
        category: "performance",
      })) || []),
    ...(accessibilityResult?.issues
      .filter((i: { severity: string }) => i.severity === "critical")
      .map((i: { severity: string; message: string }) => ({
        severity: "critical",
        message: i.message,
        category: "accessibility",
      })) || []),
  ];

  const allRecommendations = [
    ...metaResult.recommendations,
    ...structuredDataResult.recommendations,
    ...(technicalResult?.recommendations || []),
    ...(performanceResult?.recommendations || []),
    ...(accessibilityResult?.recommendations || []),
  ];

  const prioritizedRecommendations = allRecommendations
    .map((r) => ({
      priority: r.priority,
      category: r.category,
      message: r.message,
    }))
    .sort((a: { priority: string; category: string }, b: { priority: string; category: string }) => {
      const priorityOrder: Record<string, number> = { high: 0, medium: 1, low: 2 };
      const categoryOrder: Record<string, number> = { technical: 0, performance: 1, accessibility: 2 };

      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }

      if (
        categoryOrder[a.category] !==
        categoryOrder[b.category]
      ) {
        return (
          categoryOrder[a.category] -
          categoryOrder[b.category]
        );
      }

      return 0;
    })
    .slice(0, 10);

  const scores = {
    technical: metaResult.score,
    performance: technicalResult.score,
    accessibility: accessibilityResult.score,
  };

  const overallScore = Math.floor(
    (metaResult.score +
      structuredDataResult.score +
      technicalResult.score +
      performanceResult.score +
      accessibilityResult.score) /
      4,
  );

  return {
    url: input.url,
    framework,
    timestamp,
    overall_score: overallScore,
    categories: {
      technical: technicalResult as ValidationResult,
      performance: performanceResult as ValidationResult,
      accessibility: accessibilityResult as ValidationResult,
    },
    critical_issues: criticalIssues,
    prioritized_recommendations: prioritizedRecommendations,
  };
}

export const fullAuditInputSchema = {
  url: z.string().url().describe("URL to audit"),
  includePerformance: z
    .boolean()
    .default(true)
    .describe("Include Core Web Vitals (uses PageSpeed Insights)"),
  includeAccessibility: z
    .boolean()
    .default(true)
    .describe("Include WCAG accessibility check"),
  includeTechnical: z
    .boolean()
    .default(true)
    .describe("Include robots.txt, sitemap, canonical checks"),
};
