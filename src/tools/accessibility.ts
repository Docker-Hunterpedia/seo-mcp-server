import { z } from "zod";
import {
  type ValidationResult,
  ValidationCategory,
  IssueSeverity,
  RecommendationPriority,
} from "../types/validation.types.js";
import { type AccessibilityResult } from "../types/seo.types.js";
import {
  extractImagesWithAlt,
  checkSemanticHTML,
  checkLanguageAttribute,
  extractHeadings,
  extractLinks,
} from "../lib/validators/html.js";

export async function validateAccessibility(input: {
  html: string;
  wcagLevel: "AA" | "AAA";
}): Promise<ValidationResult> {
  const issues: Array<{ severity: IssueSeverity; message: string; element?: string }> = [];
  const recommendations: Array<{
    priority: RecommendationPriority;
    category: ValidationCategory;
    message: string;
    impact: string;
    howToFix: string;
  }> = [];

  const semantic = checkSemanticHTML(input.html);
  const images = await extractImagesWithAlt(input.html);
  const headings = await extractHeadings(input.html);
  const links = extractLinks(input.html);
  const lang = checkLanguageAttribute(input.html);

  const accessibilityResult: AccessibilityResult = {
    missingAltText: 0,
    missingAriaLabels: 0,
    emptyLinks: 0,
    emptyButtons: 0,
    missingLangAttribute: false,
    formIssues: 0,
  };

  if (!lang.hasLang) {
    accessibilityResult.missingLangAttribute = true;
    issues.push({
      severity: "warning",
      message: "Missing lang attribute on html element",
      element: "html",
    });
  }

  const missingAlt = images.filter((img: { hasAlt: boolean }) => !img.hasAlt);
  accessibilityResult.missingAltText = missingAlt.length;

  if (missingAlt.length > 0) {
    issues.push({
      severity: "critical",
      message: `${missingAlt.length} images missing alt text`,
      element: "img",
    });
  }

  accessibilityResult.emptyLinks = links.filter(
    (link: { text: string }) => link.text.trim().length === 0,
  ).length;

  if (accessibilityResult.emptyLinks > 0) {
    issues.push({
      severity: "warning",
      message: `${accessibilityResult.emptyLinks} empty links found`,
      element: "a",
    });
  }

  if (!semantic.hasMain) {
    issues.push({
      severity: "warning",
      message: "Missing <main> element for primary content",
      element: "main",
    });
  }

  if (
    !semantic.hasNav &&
    input.html.toLowerCase().includes("navigation") &&
    input.html.toLowerCase().includes("menu")
  ) {
    issues.push({
      severity: "warning",
      message: "Consider using <nav> element for navigation",
      element: "nav",
    });
  }

  if (headings.multipleH1) {
    issues.push({
      severity: "warning",
      message: "Multiple H1 tags detected (should have exactly one H1)",
      element: "h1",
    });
  }

  const headingHierarchyIssues = headings.issues.filter((issue: string) =>
    issue.includes("hierarchy"),
  );
  issues.push(
    ...headingHierarchyIssues.map((issue: string) => ({
      severity: "warning" as IssueSeverity,
      message: issue,
      element: "h1-h6",
    })),
  );

  const formInputs =
    input.html.match(/<(input|textarea|select|button)[^>]*>/gi) || [];
  accessibilityResult.formIssues = 0;

  for (const inputTag of formInputs) {
    const labelRegex = /<label[^>]*for=["']([^"']*)["']/gi;
    const hasLabel = labelRegex.test(inputTag);

    if (!hasLabel && !inputTag.includes('type="hidden"')) {
      accessibilityResult.formIssues++;
      issues.push({
        severity: "warning",
        message: "Form input missing associated label",
        element: "input/textarea/select",
      });
    }
  }

  const buttons = input.html.match(/<button[^>]*>/gi) || [];
  accessibilityResult.emptyButtons = 0;

  for (const button of buttons) {
    const buttonText = button.replace(/<button[^>]*>|<\/button>/gi, "").trim();
    if (buttonText === "" || buttonText === "Submit" || buttonText === "OK") {
      accessibilityResult.emptyButtons++;
      issues.push({
        severity: "warning",
        message: "Button has no descriptive text",
        element: "button",
      });
    }
  }

  const ariaLabels = input.html.match(/aria-label=["'][^"']*["']/gi) || [];
  accessibilityResult.missingAriaLabels = 0;

  if (ariaLabels.length > 0) {
    issues.push({
      severity: "info",
      message: `Found ${ariaLabels.length} ARIA labels`,
      element: "ARIA",
    });
  }

  const hasContrast = checkColorContrast(input.html);
  if (!hasContrast) {
    issues.push({
      severity: "info",
      message: "Unable to verify color contrast (requires rendering)",
      element: "colors",
    });
  }

  const criticalCount = issues.filter((i) => i.severity === "critical").length;
  const warningCount = issues.filter(
    (i) => i.severity === "warning" || i.severity === "info",
  ).length;
  const totalChecks = 9;
  const passedChecks =
    totalChecks - Math.ceil((criticalCount * 3 + warningCount) / 2);
  const score = Math.floor((passedChecks / totalChecks) * 100);

  const wcagRecs =
    input.wcagLevel === "AAA"
      ? generateWCAGRecommendations(input.wcagLevel)
      : generateWCAGRecommendations("AA");

  recommendations.push(...wcagRecs);

  return {
    passed: score >= 70,
    issues: issues.map((i) => ({
      severity: i.severity,
      message: i.message,
      element: i.element || "",
    })),
    warnings: issues.filter(
      (i) => i.severity === "warning" || i.severity === "info",
    ),
    score,
    recommendations,
  };
}

function checkColorContrast(html: string): boolean {
  const hasStyle =
    /<style[^>]*>.*?<\/style>|style=["'][^"']*["'].*?<\/style>/gis.test(html);
  const hasInlineStyle = /style=["'][^"']*["']/gis.test(html);
  return hasStyle || hasInlineStyle;
}

function generateWCAGRecommendations(
  level: "AA" | "AAA",
): Array<{
  priority: RecommendationPriority;
  category: ValidationCategory;
  message: string;
  impact: string;
  howToFix: string;
}> {
  const recommendations: Array<{
    priority: RecommendationPriority;
    category: ValidationCategory;
    message: string;
    impact: string;
    howToFix: string;
  }> = [];

  recommendations.push({
    priority: "high",
    category: "accessibility" as ValidationCategory,
    message: `Ensure WCAG ${level} compliance for color contrast`,
    impact: "Users with visual impairments can read content",
    howToFix:
      level === "AAA"
        ? "Use contrast ratio of at least 7:1 for normal text and 4.5:1 for large text"
        : "Use contrast ratio of at least 4.5:1 for normal text",
  });

  recommendations.push({
    priority: "high",
    category: "accessibility" as ValidationCategory,
    message: "Ensure all interactive elements are keyboard accessible",
    impact: "Users who cannot use a mouse can navigate and interact",
    howToFix:
      "Make sure all buttons, links, and form controls have proper keyboard focus and can be activated with Enter/Space",
  });

  recommendations.push({
    priority: "medium",
    category: "accessibility" as ValidationCategory,
    message: "Use semantic HTML elements properly",
    impact: "Screen readers can understand page structure",
    howToFix:
      "Use <main>, <nav>, <article>, <section>, <aside>, <header>, <footer> elements appropriately",
  });

  if (level === "AAA") {
    recommendations.push({
      priority: "low",
      category: "accessibility" as ValidationCategory,
      message: "Aim for WCAG AAA compliance for maximum accessibility",
      impact: "Broader audience and better user experience",
      howToFix:
        "AAA requires AA compliance plus additional criteria for color contrast, text spacing, and other factors",
    });
  }

  return recommendations;
}

export const accessibilityInputSchema = {
  url: z.string().url().optional().describe("URL to fetch HTML from (alternative to providing html directly)"),
  html: z.string().optional().describe("HTML content to validate (alternative to providing url)"),
  wcagLevel: z
    .enum(["AA", "AAA"])
    .default("AA")
    .describe("WCAG conformance level to check against"),
};
