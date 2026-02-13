export const META_TAGS_BEST_PRACTICES = `# Meta Tags Best Practices

## Title Tags

### Specifications
- **Length**: 50-60 characters (displayed fully in Google)
- **Format**: Primary Keyword | Secondary Keywords - Brand
- **Example**: "SEO Best Practices for Modern Frameworks | YourBrand"

### Best Practices

**Do:**
- ✅ Include primary keyword at the beginning
- ✅ Make each page's title unique
- ✅ Include brand name (homepage only, or at the end)
- ✅ Use title case for readability
- ✅ Write for humans first, search engines second

**Don't:**
- ❌ Duplicate title tags on multiple pages
- ❌ Stuff with keywords
- ❌ Use default titles like "Untitled" or "Home"
- ❌ Exceed 60 characters (truncated in search results)
- ❌ Use ALL CAPS or excessive punctuation!!!

### Examples

**Good:**
\`\`\`html
<title>Next.js SEO Best Practices | Complete Guide 2026</title>
<title>Structured Data Validation Tool | Free Schema.org Checker</title>
<title>Core Web Vitals Optimization | Improve LCP, INP, CLS</title>
\`\`\`

**Bad:**
\`\`\`html
<title>Home</title>
<title>Best SEO tips tricks optimization guide tutorial 2026 ultimate complete</title>
<title>AMAZING SEO TOOL!!!</title>
\`\`\`

---

## Meta Description

### Specifications
- **Length**: 150-160 characters (optimal for display)
- **Purpose**: Encourage click-throughs from search results
- **Display**: Shown in search results below the title

### Best Practices

**Do:**
- ✅ Include primary keyword naturally
- ✅ Write for users, not search engines
- ✅ Include call-to-action when appropriate
- ✅ Make each page's description unique
- ✅ Match page content accurately
- ✅ Use active voice and compelling language

**Don't:**
- ❌ Use generic descriptions
- ❌ Stuff with keywords
- ❌ Duplicate across pages
- ❌ Exceed 160 characters
- ❌ Use quotes (they get truncated)

### Examples

**Good:**
\`\`\`html
<meta name="description" content="Learn Next.js SEO best practices with actionable examples. Improve meta tags, structured data, and Core Web Vitals. Free tools included.">
<meta name="description" content="Validate your Schema.org structured data instantly. Check JSON-LD syntax, required properties, and rich snippet eligibility.">
\`\`\`

**Bad:**
\`\`\`html
<meta name="description" content="Welcome to our website">
<meta name="description" content="SEO, optimization, meta tags, structured data, schema.org, JSON-LD, best practices, tutorial, guide, tips">
\`\`\`

---

## Open Graph Tags

### Required Tags

\`\`\`html
<meta property="og:title" content="Your Page Title">
<meta property="og:description" content="Brief description (2-4 sentences)">
<meta property="og:type" content="website">
<meta property="og:image" content="https://example.com/image.jpg">
<meta property="og:url" content="https://example.com/page">
\`\`\`

### Recommended Tags

\`\`\`html
<meta property="og:site_name" content="Your Brand">
<meta property="og:locale" content="en_US">

<!-- For articles -->
<meta property="article:author" content="Author Name">
<meta property="article:published_time" content="2026-02-13T10:00:00Z">
<meta property="article:modified_time" content="2026-02-13T15:30:00Z">
<meta property="article:section" content="Technology">
\`\`\`

### Image Specifications

**Requirements:**
- **Minimum size**: 1200x630px (1.91:1 aspect ratio)
- **Maximum size**: 5MB file size
- **Format**: JPG, PNG, WebP (WebP recommended)
- **URL**: Use absolute URLs (https://)

**Best Practices:**
- Use high-quality images with clear visuals
- Include text overlay for context (large, readable font)
- Avoid images with too much text (Facebook limit: 20%)
- Test with Facebook Sharing Debugger
- Use descriptive filenames (seo-best-practices.jpg, not img123.jpg)

---

## Twitter Cards

### Required Tags

\`\`\`html
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Your Page Title">
<meta name="twitter:description" content="Brief description">
<meta name="twitter:image" content="https://example.com/image.jpg">
\`\`\`

### Optional Tags

\`\`\`html
<meta name="twitter:site" content="@yourbrand">
<meta name="twitter:creator" content="@authorhandle">
\`\`\`

### Card Types

- **summary**: Standard card with small image (144x144px)
- **summary_large_image**: Large image card (1.91:1 ratio)
- **app**: Mobile app promotion card
- **player**: Video/audio player card

**Recommendation**: Use \`summary_large_image\` for most content.

---

## Viewport Meta Tag

### Required for Mobile-First Indexing

\`\`\`html
<meta name="viewport" content="width=device-width, initial-scale=1">
\`\`\`

**Why it matters:**
- Google uses mobile-first indexing (mobile version indexed first)
- Without viewport tag, page is not mobile-optimized
- Critical for responsive design and Core Web Vitals

**Don't use:**
- ❌ \`user-scalable=no\` (accessibility issue)
- ❌ \`maximum-scale=1.0\` (accessibility issue)

---

## Canonical URLs

### Purpose
Prevent duplicate content issues by specifying the preferred version of a page.

### Implementation

\`\`\`html
<link rel="canonical" href="https://example.com/preferred-url">
\`\`\`

### When to Use

- **URL parameters**: \`example.com/page?utm_source=twitter\` → \`example.com/page\`
- **HTTP/HTTPS duplicates**: Canonicalize to HTTPS
- **WWW vs non-WWW**: Choose one and canonicalize
- **Paginated content**: Canonicalize to view-all or use rel="prev/next"
- **Similar content**: Point variants to the main version

### Best Practices

**Do:**
- ✅ Use absolute URLs (include https://)
- ✅ Self-referencing canonical on the preferred page
- ✅ Canonicalize to final URL (after redirects)
- ✅ Use HTTP 301 redirects for permanently moved content

**Don't:**
- ❌ Use relative canonical URLs
- ❌ Canonical to a different domain (cross-domain canonicals rarely work)
- ❌ Canonical to noindex pages
- ❌ Chain canonicals (A → B → C)

---

## Framework-Specific Implementation

### Next.js (App Router)

\`\`\`typescript
// app/page.tsx
export const metadata = {
  title: "Home | YourBrand",
  description: "Your description here",
  openGraph: {
    title: "Home | YourBrand",
    description: "Your description here",
    url: "https://example.com",
    siteName: "YourBrand",
    images: [
      {
        url: "https://example.com/og-image.jpg",
        width: 1200,
        height: 630,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Home | YourBrand",
    description: "Your description here",
    images: ["https://example.com/og-image.jpg"],
  },
};
\`\`\`

### Next.js (Pages Router)

\`\`\`typescript
// pages/index.tsx
import Head from "next/head";

export default function Home() {
  return (
    <>
      <Head>
        <title>Home | YourBrand</title>
        <meta name="description" content="Your description here" />
        <meta property="og:title" content="Home | YourBrand" />
        <meta property="og:description" content="Your description here" />
        <meta property="og:image" content="https://example.com/og-image.jpg" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>
      {/* ... */}
    </>
  );
}
\`\`\`

### Nuxt 3

\`\`\`typescript
// app.vue or pages/index.vue
<script setup lang="ts">
useSeoMeta({
  title: "Home | YourBrand",
  description: "Your description here",
  ogTitle: "Home | YourBrand",
  ogDescription: "Your description here",
  ogImage: "https://example.com/og-image.jpg",
  ogUrl: "https://example.com",
  twitterCard: "summary_large_image",
});
</script>
\`\`\`

### SvelteKit

\`\`\`svelte
<!-- +page.svelte -->
<svelte:head>
  <title>Home | YourBrand</title>
  <meta name="description" content="Your description here">
  <meta property="og:title" content="Home | YourBrand">
  <meta property="og:description" content="Your description here">
  <meta property="og:image" content="https://example.com/og-image.jpg">
  <meta name="twitter:card" content="summary_large_image">
</svelte:head>
\`\`\`

---

## Testing & Validation

### Tools
- **Google Rich Results Test**: https://search.google.com/test/rich-results
- **Facebook Sharing Debugger**: https://developers.facebook.com/tools/debug/
- **Twitter Card Validator**: https://cards-dev.twitter.com/validator
- **LinkedIn Post Inspector**: https://www.linkedin.com/post-inspector/

### Checklist
- [ ] Title 50-60 characters
- [ ] Description 150-160 characters
- [ ] Unique title and description per page
- [ ] Open Graph tags present
- [ ] OG image 1200x630px minimum
- [ ] Twitter Card tags present
- [ ] Viewport meta tag present
- [ ] Canonical URL uses absolute path
- [ ] All URLs use https://
- [ ] No duplicate meta tags

---

## Common Mistakes to Avoid

1. **Missing meta tags entirely** - Always include title, description, viewport
2. **Duplicating across pages** - Each page needs unique meta tags
3. **Keyword stuffing** - Write naturally for humans
4. **Relative URLs in OG tags** - Always use absolute URLs
5. **Missing OG images** - Social shares look unprofessional without images
6. **Wrong image dimensions** - 1200x630px is optimal for all platforms
7. **Not testing** - Always test with platform-specific validators
8. **Forgetting viewport tag** - Critical for mobile-first indexing
9. **Using client-side only rendering** - Meta tags must be in initial HTML
10. **Not updating meta tags** - Keep them current with page content
`;
