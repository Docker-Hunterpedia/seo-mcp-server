import { z } from "zod";
import { type ValidationResult, ValidationCategory, IssueSeverity, RecommendationPriority } from "../types/validation.types.js";

interface CoreWebVital {
  name: string;
  value: number;
  status: "good" | "needs-improvement" | "poor";
  target: number;
  score: number;
  issues: Array<{ severity: IssueSeverity; message: string }>;
}

/**
 * Safely extract a numeric value from a PageSpeed audit entry.
 * Prefers `numericValue` (always a number in ms or unitless),
 * falls back to parsing `displayValue` (a string like "1.2 s" or "320 ms"),
 * and finally defaults to the provided fallback.
 */
function getNumericValue(audit: Record<string, any>, fallback: number = 0): number {
  if (typeof audit.numericValue === "number") {
    return audit.numericValue;
  }
  if (typeof audit.displayValue === "number") {
    return audit.displayValue;
  }
  if (typeof audit.displayValue === "string") {
    const parsed = parseFloat(audit.displayValue);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return fallback;
}

export async function validatePerformance(input: { url: string; strategy: "mobile" | "desktop"; apiKey?: string }): Promise<ValidationResult> {
  const issues: Array<{ severity: IssueSeverity; message: string; element?: string }> = [];
  const recommendations: Array<{ priority: RecommendationPriority; category: ValidationCategory; message: string; impact: string; howToFix: string }> = [];

  try {
    let psiUrl = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=" + encodeURIComponent(input.url) + "&strategy=" + input.strategy;
    if (input.apiKey) {
      psiUrl += "&key=" + input.apiKey;
    }

    const response = await fetch(psiUrl, {
      headers: { "User-Agent": "SEO-Validation-MCP/1.0" },
    });

    if (!response.ok) {
      const statusCode = response.status;
      let hint = "Try again later or use Google's PageSpeed Insights tool directly";
      if (statusCode === 403) {
        hint = input.apiKey
          ? "API key may have restrictions (referrer, IP). Check Google Cloud Console API key settings"
          : "Set a PAGESPEED_API_KEY secret to avoid rate-limit rejections from server IPs";
      } else if (statusCode === 400) {
        hint = "The URL may be unreachable by Google or incorrectly formatted";
      } else if (statusCode === 429) {
        hint = "API quota exceeded. Set a PAGESPEED_API_KEY secret for higher limits, or try again later";
      }

      issues.push({ severity: "critical", message: "PageSpeed Insights API returned " + statusCode + " " + response.statusText });
      return {
        passed: false,
        issues: issues.map((i) => ({ severity: i.severity, message: i.message, element: "PageSpeed Insights" })),
        warnings: [],
        score: 0,
        recommendations: [{
          priority: "high",
          category: "performance" as ValidationCategory,
          message: "PageSpeed Insights API error (" + statusCode + ")",
          impact: "Unable to analyze performance metrics",
          howToFix: hint,
        }],
      };
    }

    const data = (await response.json()) as Record<string, any>;
    const lighthouseResult = data.lighthouseResult;
    const loadingExperience = data.loadingExperience;
    const audits = lighthouseResult?.audits || {};

    const cwv = {
      lcp: analyzeLCP(audits),
      inp: analyzeINP(audits, loadingExperience),
      cls: analyzeCLS(audits),
      ttfb: analyzeTTFB(audits),
    };

    const scores = {
      performance: lighthouseResult?.categories?.performance?.score || 0,
      accessibility: lighthouseResult?.categories?.accessibility?.score || 0,
      bestPractices: lighthouseResult?.categories?.["best-practices"]?.score || 0,
      seo: lighthouseResult?.categories?.seo?.score || 0,
    };

    issues.push(...cwv.lcp.issues.map((i) => ({ ...i, element: "LCP" })));
    issues.push(...cwv.inp.issues.map((i) => ({ ...i, element: "INP" })));
    issues.push(...cwv.cls.issues.map((i) => ({ ...i, element: "CLS" })));
    issues.push(...cwv.ttfb.issues.map((i) => ({ ...i, element: "TTFB" })));

    const overallCWVScore = Math.floor((cwv.lcp.score + cwv.inp.score + cwv.cls.score + cwv.ttfb.score) / 4);
    const lighthousePerf = Math.round(scores.performance * 100);
    const overallScore = Math.floor((lighthousePerf + overallCWVScore) / 2);

    const cwvRecommendations = generatePerformanceRecommendations(cwv, audits);
    recommendations.push(...cwvRecommendations);

    if (lighthousePerf < 50) {
      recommendations.push({
        priority: "high",
        category: "performance" as ValidationCategory,
        message: "Performance score is low (" + lighthousePerf + "%)",
        impact: "Poor user experience and search rankings",
        howToFix: "Focus on Core Web Vitals optimization and resource loading",
      });
    } else if (lighthousePerf < 80) {
      recommendations.push({
        priority: "medium",
        category: "performance" as ValidationCategory,
        message: "Performance score needs improvement (" + lighthousePerf + "%)",
        impact: "Suboptimal user experience",
        howToFix: "Optimize resources and reduce JavaScript blocking time",
      });
    }

    return {
      passed: overallScore >= 70,
      issues: issues.map((i) => ({ severity: i.severity, message: i.message, element: i.element || "" })),
      warnings: issues.filter((i) => i.severity === "warning" || i.severity === "info"),
      score: overallScore,
      recommendations,
    };
  } catch (error) {
    issues.push({ severity: "critical", message: "Performance analysis failed: " + (error instanceof Error ? error.message : "Unknown error"), element: "PageSpeed Insights" });
    return {
      passed: false,
      issues: issues.map((i) => ({ severity: i.severity, message: i.message, element: "PageSpeed Insights" })),
      warnings: [],
      score: 0,
      recommendations: [{
        priority: "high",
        category: "performance" as ValidationCategory,
        message: "Failed to analyze performance",
        impact: "Unable to provide performance recommendations",
        howToFix: "Check network connection and try again",
      }],
    };
  }
}

function analyzeLCP(audits: Record<string, any>): CoreWebVital {
  const lcpAudit = audits["largest-contentful-paint"] || {};
  // numericValue is in milliseconds
  const valueMs = getNumericValue(lcpAudit);

  const issues: Array<{ severity: IssueSeverity; message: string }> = [];
  let status: "good" | "needs-improvement" | "poor" = "good";
  let cwvScore = 100;

  const valueSec = valueMs / 1000;

  if (valueMs > 2500) {
    status = "poor";
    issues.push({ severity: "critical", message: "LCP is " + valueSec.toFixed(1) + "s, should be < 2.5s" });
    cwvScore = 20;
  } else if (valueMs > 1800) {
    status = "needs-improvement";
    issues.push({ severity: "warning", message: "LCP is " + valueSec.toFixed(1) + "s, target is < 1.8s for excellent" });
    cwvScore = 60;
  }

  return { name: "LCP (Largest Contentful Paint)", value: parseFloat(valueSec.toFixed(1)), status, target: 2.5, score: cwvScore, issues };
}

function analyzeINP(audits: Record<string, any>, loadingExperience: any): CoreWebVital {
  const inpAudit = audits["interactive"] || {};
  // numericValue is in milliseconds
  const valueMs = getNumericValue(inpAudit);

  const issues: Array<{ severity: IssueSeverity; message: string }> = [];
  let status: "good" | "needs-improvement" | "poor" = "good";
  let cwvScore = 100;

  const overall = loadingExperience?.overall_category || "UNKNOWN";

  if (overall === "SLOW" || valueMs > 200) {
    status = "poor";
    issues.push({ severity: "critical", message: "INP is " + Math.round(valueMs) + "ms, should be < 200ms" });
    cwvScore = 20;
  } else if (overall === "NEEDS_IMPROVEMENT" || valueMs > 100) {
    status = "needs-improvement";
    issues.push({ severity: "warning", message: "INP is " + Math.round(valueMs) + "ms, target is < 100ms for excellent" });
    cwvScore = 60;
  }

  return { name: "INP (Interaction to Next Paint)", value: Math.round(valueMs), status, target: 200, score: cwvScore, issues };
}

function analyzeCLS(audits: Record<string, any>): CoreWebVital {
  const clsAudit = audits["cumulative-layout-shift"] || {};
  // CLS numericValue is unitless (e.g. 0.003)
  const value = getNumericValue(clsAudit);

  const issues: Array<{ severity: IssueSeverity; message: string }> = [];
  let status: "good" | "needs-improvement" | "poor" = "good";
  let cwvScore = 100;

  if (value > 0.25) {
    status = "poor";
    issues.push({ severity: "critical", message: "CLS is " + value.toFixed(3) + ", should be < 0.1" });
    cwvScore = 20;
  } else if (value > 0.1) {
    status = "needs-improvement";
    issues.push({ severity: "warning", message: "CLS is " + value.toFixed(3) + ", target is < 0.05 for excellent" });
    cwvScore = 60;
  } else if (value > 0.05) {
    cwvScore = 80;
  }

  return { name: "CLS (Cumulative Layout Shift)", value: parseFloat(value.toFixed(3)), status, target: 0.1, score: cwvScore, issues };
}

function analyzeTTFB(audits: Record<string, any>): CoreWebVital {
  const ttfbAudit = audits["server-response-time"] || {};
  // numericValue is in milliseconds
  const valueMs = getNumericValue(ttfbAudit);

  const issues: Array<{ severity: IssueSeverity; message: string }> = [];
  let status: "good" | "needs-improvement" | "poor" = "good";
  let cwvScore = 100;

  if (valueMs > 1800) {
    status = "poor";
    issues.push({ severity: "critical", message: "TTFB is " + Math.round(valueMs) + "ms, should be < 800ms" });
    cwvScore = 20;
  } else if (valueMs > 800) {
    status = "needs-improvement";
    issues.push({ severity: "warning", message: "TTFB is " + Math.round(valueMs) + "ms, target is < 400ms for excellent" });
    cwvScore = 60;
  } else if (valueMs > 400) {
    cwvScore = 80;
  }

  return { name: "TTFB (Time to First Byte)", value: Math.round(valueMs), status, target: 800, score: cwvScore, issues };
}

function generatePerformanceRecommendations(cwv: { lcp: CoreWebVital; inp: CoreWebVital; cls: CoreWebVital; ttfb: CoreWebVital }, audits: Record<string, any>): Array<{ priority: RecommendationPriority; category: ValidationCategory; message: string; impact: string; howToFix: string }> {
  const recommendations: Array<{ priority: RecommendationPriority; category: ValidationCategory; message: string; impact: string; howToFix: string }> = [];

  if (cwv.lcp.status !== "good") {
    recommendations.push({
      priority: "high",
      category: "performance" as ValidationCategory,
      message: "Optimize LCP (Largest Contentful Paint)",
      impact: "Faster perceived page load time",
      howToFix: "Use next-gen image formats (WebP, AVIF), lazy load below-the-fold content, preload critical resources, reduce JavaScript blocking time",
    });
  }

  if (cwv.inp.status !== "good") {
    recommendations.push({
      priority: "high",
      category: "performance" as ValidationCategory,
      message: "Optimize INP (Interaction to Next Paint)",
      impact: "Faster, more responsive user interactions",
      howToFix: "Break up long JavaScript tasks (> 50ms), use web workers for heavy computation, minimize main thread work, use requestIdleCallback for non-critical work",
    });
  }

  if (cwv.cls.status !== "good") {
    recommendations.push({
      priority: "medium",
      category: "performance" as ValidationCategory,
      message: "Optimize CLS (Cumulative Layout Shift)",
      impact: "Prevents content jumping and improves user experience",
      howToFix: "Reserve space for images and ads with width/height attributes, use CSS aspect-ratio for media, avoid injecting content above existing content, avoid dynamically injected banners/notifications",
    });
  }

  if (cwv.ttfb.status !== "good") {
    recommendations.push({
      priority: "high",
      category: "performance" as ValidationCategory,
      message: "Optimize TTFB (Time to First Byte)",
      impact: "Faster initial server response",
      howToFix: "Use CDN for static assets, enable HTTP/2 or HTTP/3, optimize server configuration, cache at edge (Cloudflare, Vercel, etc.)",
    });
  }

  const renderBlockingResources = audits["render-blocking-resources"]?.details?.items || [];
  if (renderBlockingResources.length > 3) {
    recommendations.push({
      priority: "medium",
      category: "performance" as ValidationCategory,
      message: "Reduce render-blocking resources",
      impact: "Faster initial page render",
      howToFix: "Minify and compress CSS/JS, use async/defer for non-critical scripts, inline critical CSS",
    });
  }

  const unusedJavaScript = audits["unused-javascript"]?.details?.unusedJsBytes || 0;
  if (unusedJavaScript > 50000) {
    recommendations.push({
      priority: "medium",
      category: "performance" as ValidationCategory,
      message: "Remove unused JavaScript code",
      impact: "Smaller bundle size and faster download",
      howToFix: "Use tree-shaking, code splitting, and remove unused dependencies",
    });
  }

  return recommendations;
}

export const performanceInputSchema = {
  url: z.string().url().describe("URL to analyze"),
  strategy: z.enum(["mobile", "desktop"]).default("mobile").describe("Google PageSpeed strategy (mobile recommended - Google uses mobile-first indexing)"),
};
