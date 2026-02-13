import type { Prompt } from "../types/seo.types.js";

export const quickCheckPrompt: Prompt = {
  name: "quick-seo-check",
  description:
    "Run a fast SEO check focusing on the most critical issues: meta tags and structured data. Perfect for quick validation during development.",
  arguments: [
    {
      name: "url",
      description: "The URL to check",
      required: true,
    },
  ],
};

export function generateQuickCheckPrompt(url: string): string {
  return `Please run a quick SEO check on ${url}.

**Quick Check Steps:**

1. **Meta Tags** (use \`validate_meta_tags\` tool)
   - Title length and content
   - Description presence and length
   - Open Graph tags
   - Twitter Cards
   - Canonical URL

2. **Structured Data** (use \`validate_structured_data\` tool)
   - JSON-LD presence and syntax
   - Schema.org type validation
   - Required properties check
   - Rich snippet eligibility

**Provide a concise summary:**

1. **Status**: ✅ Pass, ⚠️ Warnings, or ❌ Critical Issues

2. **Critical Issues** (if any)
   - List issues that must be fixed immediately
   - Impact on SEO

3. **Quick Wins**
   - Easy fixes that will have immediate impact
   - Specific recommendations with code examples

4. **Score**: Overall score out of 100

**Keep the response concise and actionable** - this is meant to be a quick health check during development, not a full audit.

**If critical issues are found**, recommend running the full audit for comprehensive analysis:
\`\`\`
Use the "full-seo-audit" prompt for a complete analysis including performance and accessibility.
\`\`\`
`;
}
