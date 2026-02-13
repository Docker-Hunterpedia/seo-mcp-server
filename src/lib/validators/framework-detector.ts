import type { Framework } from "../../types/seo.types.js";

/**
 * Detects the web framework used by analyzing rendered HTML signatures.
 * Checks for framework-specific patterns in the HTML content.
 */
export async function detectFramework(html: string): Promise<Framework> {
  const lowerHtml = html.toLowerCase();

  if (lowerHtml.includes("__next_data__") || lowerHtml.includes("/_next/")) {
    return "nextjs";
  }
  if (lowerHtml.includes("__nuxt__") || lowerHtml.includes("/_nuxt/")) {
    return "nuxt";
  }
  if (
    lowerHtml.includes("__sveltekit__") ||
    lowerHtml.includes("/_sveltekit/")
  ) {
    return "sveltekit";
  }
  if (lowerHtml.includes("data-reactroot") || lowerHtml.includes("__react_")) {
    return "react";
  }
  if (lowerHtml.includes("data-v-") || lowerHtml.includes("data-vue")) {
    return "vue";
  }
  if (lowerHtml.includes("ng-version") || lowerHtml.includes("ng-app")) {
    return "angular";
  }
  if (lowerHtml.includes("__gatsby__") || lowerHtml.includes("/gatsby/")) {
    return "gatsby";
  }
  if (lowerHtml.includes("__remix__") || lowerHtml.includes("/remix/")) {
    return "remix";
  }

  return "generic";
}

/**
 * Provides framework-specific SEO recommendations based on detected framework.
 */
export function getFrameworkRecommendations(
  framework: Framework,
): Array<{ message: string; priority: "high" | "medium" | "low" }> {
  const recommendations: Array<{
    message: string;
    priority: "high" | "medium" | "low";
  }> = [];

  switch (framework) {
    case "nextjs":
      recommendations.push(
        {
          message:
            "Next.js detected: Use Metadata API for proper SEO meta tags",
          priority: "high",
        },
        {
          message: "Configure metadataBase in layout.ts for absolute URLs",
          priority: "high",
        },
        {
          message: "Use next/image for automatic WebP/AVIF optimization",
          priority: "high",
        },
        {
          message: "Implement generateMetadata() for dynamic routes",
          priority: "medium",
        },
        {
          message: "Create app/sitemap.ts for automatic sitemap generation",
          priority: "medium",
        },
      );
      break;

    case "nuxt":
      recommendations.push(
        {
          message: "Nuxt detected: Use useSeoMeta() for type-safe meta tags",
          priority: "high",
        },
        {
          message: "Install @nuxtjs/seo module for comprehensive SEO features",
          priority: "high",
        },
        {
          message:
            "Use @nuxtjs/sitemap module for automatic sitemap generation",
          priority: "medium",
        },
        {
          message: "Configure nuxt-og-image module for dynamic OG images",
          priority: "medium",
        },
      );
      break;

    case "react":
      recommendations.push(
        {
          message: "React detected: Use react-helmet for dynamic meta tags",
          priority: "high",
        },
        {
          message: "Consider server-side rendering for better SEO",
          priority: "high",
        },
        {
          message: "Implement structured data using JSON-LD",
          priority: "medium",
        },
        {
          message: "Ensure client-side routes work with history API",
          priority: "low",
        },
      );
      break;

    case "vue":
      recommendations.push(
        {
          message: "Vue detected: Use vue-meta for SEO meta tag management",
          priority: "high",
        },
        {
          message: "Enable SSR for better SEO performance",
          priority: "high",
        },
        {
          message: "Add JSON-LD structured data for rich snippets",
          priority: "medium",
        },
      );
      break;

    case "angular":
      recommendations.push(
        {
          message: "Angular detected: Use Angular Meta service for SEO",
          priority: "high",
        },
        {
          message: "Implement Server-Side Rendering (SSR)",
          priority: "high",
        },
        {
          message: "Use Angular Universal for SEO optimization",
          priority: "medium",
        },
        {
          message: "Add proper meta tags via Meta service",
          priority: "medium",
        },
      );
      break;

    case "sveltekit":
      recommendations.push(
        {
          message: "SvelteKit detected: Use page data export for metadata",
          priority: "high",
        },
        {
          message: "Implement sitemap.xml generation in routes",
          priority: "medium",
        },
        {
          message: "Use correct meta tags in +page.ts files",
          priority: "medium",
        },
      );
      break;

    case "gatsby":
      recommendations.push(
        {
          message: "Gatsby detected: Use react-helmet for meta tags",
          priority: "high",
        },
        {
          message:
            "Gatsby automatically generates sitemap - ensure gatsby-plugin-sitemap is installed",
          priority: "medium",
        },
        {
          message: "Use GraphQL queries to fetch SEO data",
          priority: "medium",
        },
      );
      break;

    case "remix":
      recommendations.push(
        {
          message: "Remix detected: Use Remix Links API for SEO",
          priority: "high",
        },
        {
          message: "Implement export const meta for route-based meta tags",
          priority: "high",
        },
        {
          message: "Use resource routes for sitemap.xml generation",
          priority: "medium",
        },
      );
      break;

    case "generic":
      recommendations.push(
        {
          message:
            "Generic HTML detected: Consider using a modern framework for better SEO",
          priority: "low",
        },
        {
          message: "Ensure proper semantic HTML structure",
          priority: "high",
        },
        {
          message: "Add viewport meta tag for mobile responsiveness",
          priority: "high",
        },
      );
      break;
  }

  return recommendations;
}
