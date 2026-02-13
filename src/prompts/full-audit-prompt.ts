import type { Prompt } from "../types/seo.types.js";

export const fullAuditPrompt: Prompt = {
  name: "full-seo-audit",
  description:
    "Run a comprehensive SEO audit covering meta tags, structured data, technical SEO, performance (Core Web Vitals), and accessibility. Returns prioritized recommendations.",
  arguments: [
    {
      name: "url",
      description: "The URL to audit",
      required: true,
    },
    {
      name: "includePerformance",
      description: "Include Core Web Vitals analysis (default: true)",
      required: false,
    },
    {
      name: "includeAccessibility",
      description: "Include WCAG accessibility check (default: true)",
      required: false,
    },
  ],
};

export function generateFullAuditPrompt(url: string): string {
  return `Please run a comprehensive SEO audit on ${url}.

**Audit Steps:**

1. **Meta Tags Validation**
   - Use the \`validate_meta_tags\` tool
   - Check title, description, Open Graph, Twitter Cards
   - Verify viewport and canonical tags
   - Look for framework-specific issues

2. **Structured Data Validation**
   - Use the \`validate_structured_data\` tool
   - Check JSON-LD syntax and Schema.org compliance
   - Verify required properties for each schema type
   - Test rich snippet eligibility

3. **Technical SEO Audit**
   - Use the \`technical_seo_audit\` tool
   - Check robots.txt and sitemap.xml
   - Verify canonical URLs and HTTP headers
   - Check HTTPS and mobile-friendliness

4. **Core Web Vitals Analysis**
   - Use the \`validate_performance\` tool with strategy "mobile"
   - Analyze LCP, INP, CLS, and TTFB
   - Identify performance bottlenecks
   - Review PageSpeed Insights recommendations

5. **Accessibility Check**
   - Use the \`validate_accessibility\` tool with WCAG level "AA"
   - Check semantic HTML and heading structure
   - Verify ARIA landmarks and alt text
   - Review form labels and color contrast

**After running all tools, provide:**

1. **Executive Summary**
   - Overall SEO health score (0-100)
   - Number of critical issues found
   - Quick wins (easy fixes with high impact)

2. **Critical Issues** (must fix)
   - List all critical severity issues from all tools
   - Prioritize by SEO impact

3. **Warnings** (should fix)
   - List all warning severity issues
   - Group by category (technical, performance, accessibility, etc.)

4. **Recommendations** (prioritized)
   - High priority: Critical for SEO and user experience
   - Medium priority: Important but not urgent
   - Low priority: Nice-to-have improvements

5. **Framework-Specific Advice**
   - If Next.js/Nuxt/SvelteKit detected, provide framework-specific recommendations
   - Include code examples for the detected framework

6. **Next Steps**
   - Detailed action plan with specific tasks
   - Estimated effort for each task (quick win, medium, complex)
   - Links to relevant best practices documentation

**Format the output as:**
- Clear headings and sections
- Bullet points for easy scanning
- Code examples where applicable
- Specific, actionable recommendations (not generic advice)

**Reference the following best practices resources if needed:**
- seo://best-practices/meta-tags
- seo://best-practices/structured-data
- seo://best-practices/core-web-vitals
- seo://best-practices/technical-seo
- seo://best-practices/accessibility
- seo://best-practices/eeat
`;
}
