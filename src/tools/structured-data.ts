import { z } from "zod";
import {
  type ValidationResult,
  ValidationCategory,
  IssueSeverity,
  RecommendationPriority,
} from "../types/validation.types.js";
import { extractJsonLd } from "../lib/validators/html.js";

interface JsonLdValidationResult {
  passed: boolean;
  issues: Array<{ severity: IssueSeverity; message: string }>;
  score: number;
  schemaTypes: string[];
  requiredProperties: string[];
}

export async function validateStructuredData(input: {
  url: string;
  html: string;
  checkRichSnippets: boolean;
}): Promise<ValidationResult> {
  const issues: Array<{ severity: IssueSeverity; message: string; element?: string }> = [];
  const recommendations: Array<{
    priority: RecommendationPriority;
    category: ValidationCategory;
    message: string;
    impact: string;
    howToFix: string;
  }> = [];

  const jsonLdItems = extractJsonLd(input.html);
  const validationResults: JsonLdValidationResult[] = [];

  for (const item of jsonLdItems) {
    const result = validateJsonLdItem(item);
    validationResults.push(result);
    issues.push(
      ...result.issues.map((i) => ({
        severity: i.severity,
        message: i.message,
        element: item.type,
      })),
    );
  }

  const overallScore =
    jsonLdItems.length === 0
      ? 0
      : Math.floor(
          validationResults.reduce((sum, r) => sum + r.score, 0) /
            validationResults.length,
        );

  if (jsonLdItems.length === 0) {
    issues.push({
      severity: "warning",
      message: "No JSON-LD structured data found on the page",
      element: "script[type='application/ld+json']",
    });
    recommendations.push({
      priority: "medium",
      category: "technical" as ValidationCategory,
      message: "Add JSON-LD structured data for rich snippet eligibility",
      impact:
        "Better search result presentation with star ratings, prices, and other rich features",
      howToFix:
        "Use Schema.org vocabulary in JSON-LD format within a <script type='application/ld+json'> tag",
    });
  }

  const allSchemaTypes = validationResults.flatMap((r) => r.schemaTypes);
  const uniqueTypes = [...new Set(allSchemaTypes)];

  const allRequiredProps = validationResults.flatMap(
    (r) => r.requiredProperties,
  );
  const missingRequiredProps = allRequiredProps.filter((prop) => prop);

  if (missingRequiredProps.length > 0) {
    issues.push({
      severity: "warning",
      message: `Some structured data items are missing required properties: ${missingRequiredProps.join(", ")}`,
      element: "JSON-LD",
    });
  }

  const commonTypes = uniqueTypes.filter(
    (type) =>
      type && !type.startsWith("http://") && !type.startsWith("https://"),
  );

  if (commonTypes.length > 0) {
    recommendations.push({
      priority: "high",
      category: "technical" as ValidationCategory,
      message: `Detected structured data types: ${uniqueTypes.join(", ")}`,
      impact:
        "Google's Rich Results Test supports these schema types for enhanced search results",
      howToFix:
        "Verify structured data with Google's Rich Results Test tool at https://search.google.com/test/rich-results",
    });
  }

  if (input.checkRichSnippets) {
    const snippetEligibility = analyzeRichSnippetEligibility(
      uniqueTypes,
      validationResults,
    );

    if (!snippetEligibility.eligible) {
      issues.push({
        severity: "info",
        message: snippetEligibility.reason,
        element: "Rich Snippets",
      });
    } else {
      recommendations.push({
        priority: "low",
        category: "technical" as ValidationCategory,
        message: "Structured data appears eligible for rich snippets",
        impact:
          "Enhanced search result display with star ratings, prices, and other features",
        howToFix:
          "Test with Google's Rich Results Test tool to confirm eligibility",
      });
    }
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

function validateJsonLdItem(item: {
  type: string;
  data: string;
  valid: boolean;
}): JsonLdValidationResult {
  const issues: Array<{ severity: IssueSeverity; message: string }> = [];
  let score = 100;
  const schemaTypes: string[] = [];
  const requiredProperties: string[] = [];

  if (!item.valid) {
    issues.push({ severity: "critical", message: "Invalid JSON-LD syntax" });
    score -= 50;
  }

  try {
    let parsed: any;
    try {
      parsed = JSON.parse(item.data);
    } catch {
      parsed = null;
    }

    if (!parsed) {
      return {
        passed: false,
        issues,
        score: Math.max(0, score),
        schemaTypes,
        requiredProperties,
      };
    }

    const items = Array.isArray(parsed) ? parsed : [parsed];

    for (const data of items) {
      const type =
        typeof data === "string" ? data : data["@type"] || data["type"];

      if (type) {
        schemaTypes.push(type);
        const required = getRequiredProperties(type);
        const missing = required.filter((prop) => !(prop in data));

        if (missing.length > 0) {
          issues.push({
            severity: "warning",
            message: `Missing required properties for ${type}: ${missing.join(", ")}`,
          });
          score -= 10 * missing.length;
        }

        requiredProperties.push(...missing);
      }
    }
  } catch {
    issues.push({
      severity: "critical",
      message: "Error parsing JSON-LD data structure",
    });
    score -= 30;
  }

  return {
    passed: issues.length === 0,
    issues,
    score: Math.max(0, score),
    schemaTypes,
    requiredProperties,
  };
}

function getRequiredProperties(schemaType: string): string[] {
  const typeLower = schemaType.toLowerCase();

  const requiredMap: Record<string, string[]> = {
    article: ["headline", "image", "author", "datePublished", "dateModified"],
    blogposting: ["headline", "image", "author", "datePublished"],
    product: ["name", "image", "description", "brand", "sku", "offers"],
    organization: ["name", "url", "logo"],
    localbusiness: ["name", "image", "address"],
    recipe: [
      "name",
      "image",
      "description",
      "recipeIngredient",
      "recipeInstructions",
    ],
    review: ["itemReviewed", "reviewRating", "author", "reviewBody"],
    faqpage: ["mainEntity"],
    person: ["name"],
    breadcrumblist: ["itemListElement"],
    videoobject: ["name", "description", "thumbnailUrl", "uploadDate"],
  };

  return requiredMap[typeLower] || [];
}

function analyzeRichSnippetEligibility(
  types: string[],
  validations: JsonLdValidationResult[],
): { eligible: boolean; reason: string } {
  const commonEligibleTypes = [
    "article",
    "blogposting",
    "product",
    "organization",
    "localbusiness",
    "recipe",
    "review",
    "faqpage",
    "person",
    "breadcrumblist",
    "videoobject",
  ];

  const hasEligibleType = types.some((type) => {
    const typeLower = type.toLowerCase();
    return commonEligibleTypes.some((eligible) => typeLower.includes(eligible));
  });

  if (!hasEligibleType) {
    return {
      eligible: false,
      reason:
        "No eligible schema type detected for rich snippets (e.g., Article, Product, LocalBusiness, Recipe)",
    };
  }

  const anyInvalid = validations.some((v) => !v.passed);
  if (anyInvalid) {
    return {
      eligible: false,
      reason:
        "Structured data has validation errors that prevent rich snippet display",
    };
  }

  const anyMissingRequired = validations.some(
    (v) => v.requiredProperties.length > 0,
  );
  if (anyMissingRequired) {
    return {
      eligible: false,
      reason: "Structured data missing required properties for rich snippets",
    };
  }

  return {
    eligible: true,
    reason: "Structured data appears eligible for rich snippets",
  };
}

export const structuredDataInputSchema = {
  url: z.string().url().describe("URL to validate"),
  checkRichSnippets: z
    .boolean()
    .default(true)
    .describe("Test eligibility for Google rich results"),
};
