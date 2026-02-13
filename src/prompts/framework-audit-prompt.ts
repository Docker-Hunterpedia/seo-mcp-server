import type { Prompt } from "../types/seo.types.js";

export const frameworkAuditPrompt: Prompt = {
  name: "framework-seo-audit",
  description:
    "SEO audit with framework-specific optimization recommendations. Detects Next.js, Nuxt, SvelteKit, React, Vue, and provides tailored advice.",
  arguments: [
    {
      name: "url",
      description: "The URL to audit",
      required: true,
    },
    {
      name: "framework",
      description:
        'Framework type: "nextjs", "nuxt", "sveltekit", "react", "vue", or "auto" to detect (default: "auto")',
      required: false,
    },
  ],
};

export function generateFrameworkAuditPrompt(
  url: string,
  framework: string = "auto",
): string {
  const frameworkName =
    framework === "auto"
      ? "the detected framework"
      : framework === "nextjs"
        ? "Next.js"
        : framework === "nuxt"
          ? "Nuxt"
          : framework === "sveltekit"
            ? "SvelteKit"
            : framework === "react"
              ? "React"
              : framework === "vue"
                ? "Vue"
                : framework;

  return `Please run a framework-specific SEO audit on ${url}${framework === "auto" ? " (auto-detect framework)" : ` (${frameworkName})`}.

**Audit Steps:**

1. **Framework Detection**
   ${framework === "auto" ? "- Auto-detect framework from HTML signatures" : `- Using specified framework: ${frameworkName}`}
   - Identify version if possible
   - Check for framework-specific SEO patterns

2. **Meta Tags with Framework Context**
   - Use \`validate_meta_tags\` tool with framework=${framework}
   - Check if meta tags are implemented using framework's recommended approach
   - Verify SSR/SSG is working (meta tags in initial HTML)

3. **Structured Data**
   - Use \`validate_structured_data\` tool
   - Check if structured data is rendered server-side

4. **Technical SEO**
   - Use \`technical_seo_audit\` tool
   - Check robots.txt and sitemap
   - Verify framework isn't blocking crawlers

5. **Performance Optimization**
   - Use \`validate_performance\` tool
   - Check framework-specific optimizations (image components, code splitting, etc.)

**Framework-Specific Analysis:**

${
  framework === "nextjs" || framework === "auto"
    ? `
### Next.js Specific Checks:

**App Router (Next.js 13+):**
- [ ] Using \`export const metadata\` for static pages
- [ ] Using \`generateMetadata()\` for dynamic pages
- [ ] \`metadataBase\` configured in root layout
- [ ] Using \`next/image\` component with proper optimization
- [ ] Static generation with \`generateStaticParams()\` where applicable

**Pages Router (Next.js 12 and below):**
- [ ] Using \`next/head\` component for meta tags
- [ ] Proper SSG/SSR configuration (\`getStaticProps\`, \`getServerSideProps\`)
- [ ] Image optimization with \`next/image\`

**Configuration:**
- [ ] \`next.config.js\` - images formats (webp/avif)
- [ ] Sitemap generation (next-sitemap or custom)
- [ ] robots.txt configuration

**Code Examples:** Provide Next.js-specific implementation examples
`
    : ""
}

${
  framework === "nuxt" || framework === "auto"
    ? `
### Nuxt Specific Checks:

**Nuxt 3:**
- [ ] Using \`useSeoMeta()\` composable for meta tags
- [ ] Using \`useHead()\` for full head control
- [ ] \`nuxt.config.ts\` - global SEO defaults configured
- [ ] Using \`<NuxtImg>\` for image optimization

**SEO Modules:**
- [ ] @nuxtjs/seo module installed and configured
- [ ] @nuxtjs/sitemap for automatic sitemap
- [ ] @nuxtjs/robots for robots.txt
- [ ] nuxt-og-image for dynamic OG images (optional)

**Rendering:**
- [ ] SSR enabled (universal mode)
- [ ] Critical meta tags in initial HTML

**Code Examples:** Provide Nuxt-specific implementation examples
`
    : ""
}

${
  framework === "sveltekit" || framework === "auto"
    ? `
### SvelteKit Specific Checks:

**Meta Tags:**
- [ ] Using \`<svelte:head>\` for meta tags
- [ ] SSR rendering meta tags correctly
- [ ] Dynamic meta tags updated per route

**Performance:**
- [ ] Using SvelteKit's built-in prerendering (\`export const prerender\`)
- [ ] Image optimization strategy (vite-imagetools or similar)
- [ ] Code splitting configured

**Configuration:**
- [ ] \`svelte.config.js\` - prerender configuration
- [ ] Adapter configured correctly (vercel, cloudflare, node, etc.)

**Code Examples:** Provide SvelteKit-specific implementation examples
`
    : ""
}

**Provide:**

1. **Framework Summary**
   - Framework and version detected
   - Overall framework SEO score

2. **Critical Framework Issues**
   - Issues specific to this framework
   - Common framework pitfalls found

3. **Framework Best Practices**
   - Recommended patterns for this framework
   - Code examples using framework conventions
   - Links to framework-specific documentation

4. **Optimization Opportunities**
   - Framework features not being used
   - Performance optimizations available in this framework
   - Image optimization strategies

5. **Implementation Guide**
   - Step-by-step fixes with framework-specific code
   - Configuration changes needed
   - File locations to update

**Keep recommendations framework-native** - use the framework's recommended patterns, not generic JavaScript solutions.

**Reference best practices:**
- seo://best-practices/meta-tags (has framework-specific examples)
- seo://best-practices/structured-data
- seo://best-practices/core-web-vitals (has framework-specific optimizations)
`;
}
