import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { validateMetaTags, metaTagsInputSchema } from "./tools/meta-tags.js";
import {
  validateStructuredData,
  structuredDataInputSchema,
} from "./tools/structured-data.js";
import {
  technicalSeoAudit,
  technicalSeoInputSchema,
} from "./tools/technical-seo.js";
import {
  validatePerformance,
  performanceInputSchema,
} from "./tools/performance.js";
import {
  validateAccessibility,
  accessibilityInputSchema,
} from "./tools/accessibility.js";
import { fullSeoAudit, fullAuditInputSchema } from "./tools/full-audit.js";
import { detectFramework } from "./lib/validators/framework-detector.js";
import { safeFetch } from "./lib/fetch.js";
import { withSentryCapture } from "./middleware/sentry.js";
import { toolError, handleToolError } from "./lib/errors.js";
import {
  getCachedValidation,
  setCachedValidation,
  CACHE_TTL,
} from "./lib/cache.js";
import { registerResources } from "./resources/index.js";
import { registerPrompts } from "./prompts/index.js";
import type { Env } from "./types/env.js";

export function createServer(env: Env): McpServer {
  const server = new McpServer({
    name: "seo-validation",
    version: "1.0.0",
  });

  const kv = env.VALIDATION_CACHE;
  const apiKey = env.PAGESPEED_API_KEY;

  // Register tools
  registerMetaTagsTool(server, kv);
  registerStructuredDataTool(server, kv);
  registerTechnicalSeoTool(server, kv);
  registerPerformanceTool(server, apiKey);
  registerAccessibilityTool(server);
  registerFullAuditTool(server, apiKey);

  // Register resources (best practices documentation)
  registerResources(server);

  // Register prompts (audit templates)
  registerPrompts(server);

  return server;
}

function registerMetaTagsTool(server: McpServer, kv?: KVNamespace): void {
  server.tool(
    "validate_meta_tags",
    "Validate and analyze meta tags including title, description, Open Graph, Twitter Cards, and viewport. Provides framework-specific recommendations.",
    metaTagsInputSchema,
    async ({ url, framework }, _extra) => {
      return withSentryCapture("validate_meta_tags", url, async () => {
        try {
          const cached = await getCachedValidation(
            kv,
            url,
            "validate_meta_tags",
          );
          if (cached) {
            return {
              content: [
                { type: "text", text: formatMetaTagsReport(cached, true) },
                { type: "text", text: JSON.stringify(cached, null, 2) },
              ],
            };
          }

          const response = await safeFetch(url);
          const html = await response.text();

          const detectedFramework =
            framework === "auto" ? await detectFramework(html) : framework;

          const result = await validateMetaTags({
            url,
            html,
            framework: detectedFramework,
          });

          await setCachedValidation(
            kv,
            url,
            "validate_meta_tags",
            result,
            CACHE_TTL.META_TAGS,
          );

          return {
            content: [
              { type: "text", text: formatMetaTagsReport(result, false) },
              { type: "text", text: JSON.stringify(result, null, 2) },
            ],
          };
        } catch (error) {
          return handleToolError(error, url);
        }
      });
    },
  );
}

function registerStructuredDataTool(server: McpServer, kv?: KVNamespace): void {
  server.tool(
    "validate_structured_data",
    "Validate JSON-LD and Schema.org structured data for rich snippet eligibility. Checks required properties, data types, and Google Rich Results compatibility.",
    structuredDataInputSchema,
    async ({ url, checkRichSnippets }, _extra) => {
      return withSentryCapture("validate_structured_data", url, async () => {
        try {
          const cached = await getCachedValidation(
            kv,
            url,
            "validate_structured_data",
          );
          if (cached) {
            return {
              content: [
                {
                  type: "text",
                  text: formatStructuredDataReport(cached, true),
                },
                { type: "text", text: JSON.stringify(cached, null, 2) },
              ],
            };
          }

          const response = await safeFetch(url);
          const html = await response.text();

          const result = await validateStructuredData({
            url,
            html,
            checkRichSnippets,
          });

          await setCachedValidation(
            kv,
            url,
            "validate_structured_data",
            result,
            CACHE_TTL.STRUCTURED_DATA,
          );

          return {
            content: [
              { type: "text", text: formatStructuredDataReport(result, false) },
              { type: "text", text: JSON.stringify(result, null, 2) },
            ],
          };
        } catch (error) {
          return handleToolError(error, url);
        }
      });
    },
  );
}

function registerTechnicalSeoTool(server: McpServer, kv?: KVNamespace): void {
  server.tool(
    "technical_seo_audit",
    "Comprehensive technical SEO audit including robots.txt, sitemap, canonicals, HTTP headers, hreflang, and HTTPS validation.",
    technicalSeoInputSchema,
    async (
      {
        url,
        checkRobots,
        checkSitemap,
        checkCanonicals,
        checkHeaders,
        checkHreflang,
      },
      _extra,
    ) => {
      return withSentryCapture("technical_seo_audit", url, async () => {
        try {
          const cached = await getCachedValidation(
            kv,
            url,
            "technical_seo_audit",
          );
          if (cached) {
            return {
              content: [
                {
                  type: "text",
                  text: formatTechnicalAuditReport(cached, true),
                },
                { type: "text", text: JSON.stringify(cached, null, 2) },
              ],
            };
          }

          const response = await safeFetch(url);
          const html = await response.text();

          const result = await technicalSeoAudit({
            url,
            html,
            checkRobots,
            checkSitemap,
            checkCanonicals,
            checkHeaders,
            checkHreflang,
          });

          await setCachedValidation(
            kv,
            url,
            "technical_seo_audit",
            result,
            CACHE_TTL.TECHNICAL_AUDIT,
          );

          return {
            content: [
              { type: "text", text: formatTechnicalAuditReport(result, false) },
              { type: "text", text: JSON.stringify(result, null, 2) },
            ],
          };
        } catch (error) {
          return handleToolError(error, url);
        }
      });
    },
  );
}

function registerPerformanceTool(server: McpServer, apiKey?: string): void {
  server.tool(
    "validate_performance",
    "Analyze Core Web Vitals (LCP, INP, CLS, TTFB) using PageSpeed Insights API. Provides optimization recommendations for both mobile and desktop.",
    performanceInputSchema,
    async ({ url, strategy }, _extra) => {
      return withSentryCapture("validate_performance", url, async () => {
        try {
          const result = await validatePerformance({ url, strategy, apiKey });

          return {
            content: [
              { type: "text", text: formatPerformanceReport(result) },
              { type: "text", text: JSON.stringify(result, null, 2) },
            ],
          };
        } catch (error) {
          return handleToolError(error, url);
        }
      });
    },
  );
}

function registerAccessibilityTool(server: McpServer): void {
  server.tool(
    "validate_accessibility",
    "WCAG 2.1 accessibility audit including semantic HTML, ARIA attributes, heading structure, alt text, form labels, and link text. Accepts either a URL (fetches HTML automatically) or raw HTML content.",
    accessibilityInputSchema,
    async ({ url, html, wcagLevel }, _extra) => {
      const sentryUrl = url || "html_content_provided";
      return withSentryCapture("validate_accessibility", sentryUrl, async () => {
        try {
          let htmlContent: string;

          if (url) {
            const response = await safeFetch(url);
            htmlContent = await response.text();
          } else if (html) {
            htmlContent = html;
          } else {
            return toolError("Either 'url' or 'html' parameter is required");
          }

          const result = await validateAccessibility({ html: htmlContent, wcagLevel });

          return {
            content: [
              { type: "text", text: formatAccessibilityReport(result) },
              { type: "text", text: JSON.stringify(result, null, 2) },
            ],
          };
        } catch (error) {
          return handleToolError(error, sentryUrl);
        }
      });
    },
  );
}

function registerFullAuditTool(server: McpServer, apiKey?: string): void {
  server.tool(
    "full_seo_audit",
    "Run a comprehensive SEO audit combining meta tags, structured data, technical SEO, performance, and accessibility. Returns prioritized recommendations.",
    fullAuditInputSchema,
    async (
      { url, includePerformance, includeAccessibility, includeTechnical },
      _extra,
    ) => {
      return withSentryCapture("full_seo_audit", url, async () => {
        try {
          const response = await safeFetch(url);
          const html = await response.text();

          const result = await fullSeoAudit({
            url,
            html,
            includePerformance,
            includeAccessibility,
            includeTechnical,
            apiKey,
          });

          return {
            content: [
              { type: "text", text: formatFullAuditReport(result) },
              { type: "text", text: JSON.stringify(result, null, 2) },
            ],
          };
        } catch (error) {
          return handleToolError(error, url);
        }
      });
    },
  );
}

function formatMetaTagsReport(result: any, cached: boolean): string {
  const status = cached ? "[CACHED] " : "";
  const checks = result.checks || [];
  const framework = result.framework || "auto";

  const checksReport = checks.length > 0
    ? checks
        .map(
          (check: any) => `
${check.name}: ${check.passed ? "PASS" : "FAIL"} (${check.score}/100)
${(check.issues || []).map((issue: string) => `  - ${issue}`).join("\n")}`,
        )
        .join("\n")
    : result.issues
        .map((issue: any) => `  - [${issue.severity.toUpperCase()}] ${issue.message}`)
        .join("\n");

  return `${status}Meta Tags Validation Report
${"=".repeat(50)}
Score: ${result.score}/100
Framework: ${framework}

${checksReport}

Recommendations (${result.recommendations.length}):
${result.recommendations.map((rec: any) => `  [${rec.priority.toUpperCase()}] ${rec.message}`).join("\n")}
`;
}

function formatStructuredDataReport(result: any, cached: boolean): string {
  const status = cached ? "[CACHED] " : "";
  return `${status}Structured Data Validation Report
${"=".repeat(50)}
Score: ${result.score}/100
Issues: ${result.issues.length}
Schema Types: ${result.issues
    .map((i: any) => i.element)
    .filter((v: any, idx: number, arr: any[]) => arr.indexOf(v) === idx)
    .join(", ")}

${result.issues.map((issue: any) => `- [${issue.severity.toUpperCase()}] ${issue.message}`).join("\n")}

Recommendations (${result.recommendations.length}):
${result.recommendations.map((rec: any) => `  [${rec.priority.toUpperCase()}] ${rec.message}`).join("\n")}
`;
}

function formatTechnicalAuditReport(result: any, cached: boolean): string {
  const status = cached ? "[CACHED] " : "";
  return `${status}Technical SEO Audit Report
${"=".repeat(50)}
Score: ${result.score}/100
Critical Issues: ${result.issues.filter((i: any) => i.severity === "critical").length}
Warnings: ${result.warnings.length}

${result.issues.map((issue: any) => `- [${issue.severity.toUpperCase()}] ${issue.message}${issue.element ? ` (${issue.element})` : ""}`).join("\n")}

Recommendations (${result.recommendations.length}):
${result.recommendations.map((rec: any) => `  [${rec.priority.toUpperCase()}] ${rec.message}`).join("\n")}
`;
}

function formatPerformanceReport(result: any): string {
  const score = typeof result.score === "object"
    ? result.score
    : { performance: result.score / 100, accessibility: 0, bestPractices: 0, seo: 0 };

  return `Performance Validation Report
${"=".repeat(50)}
Score: ${result.score}/100

Core Web Vitals:
${result.issues.map((issue: any) => `- [${issue.severity.toUpperCase()}] ${issue.message}`).join("\n")}

Recommendations (${result.recommendations.length}):
${result.recommendations.map((rec: any) => `  [${rec.priority.toUpperCase()}] ${rec.message}`).join("\n")}
`;
}

function formatAccessibilityReport(result: any): string {
  return `Accessibility Validation Report
${"=".repeat(50)}
WCAG Level: ${result.score >= 90 ? "AAA" : result.score >= 70 ? "AA" : "Below AA"}
Score: ${result.score}/100
Issues: ${result.issues.length}

${result.issues.map((issue: any) => `- [${issue.severity.toUpperCase()}] ${issue.message}${issue.element ? ` (${issue.element})` : ""}`).join("\n")}

Recommendations (${result.recommendations.length}):
${result.recommendations.map((rec: any) => `  [${rec.priority.toUpperCase()}] ${rec.message}`).join("\n")}
`;
}

function formatFullAuditReport(result: any): string {
  return `Full SEO Audit Report
${"=".repeat(50)}
URL: ${result.url}
Framework: ${result.framework}
Timestamp: ${result.timestamp}
Overall Score: ${result.overall_score}/100

Technical Score: ${result.categories.technical.score}/100
Performance Score: ${result.categories.performance.score}/100
Accessibility Score: ${result.categories.accessibility.score}/100

Critical Issues (${result.critical_issues.length}):
${result.critical_issues.map((issue: any) => `- [${issue.category.toUpperCase()}] ${issue.message}`).join("\n")}

Top 10 Prioritized Recommendations:
${result.prioritized_recommendations.map((rec: any, idx: number) => `${idx + 1}. [${rec.priority.toUpperCase()}] ${rec.category.toUpperCase()}] ${rec.message}`).join("\n")}
`;
}
