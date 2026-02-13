export const NUXT_SEO_GUIDE = `# Nuxt SEO Guide

Nuxt 3.x provides comprehensive SEO features through \`useHead()\`, \`useSeoMeta()\`, and SEO modules. Follow these best practices for optimal search engine rankings.

## Meta Tag Management

### Using \`useHead()\`
\`\`\`typescript
<script setup lang="ts">
import { useHead } from '@nuxt/content'

const { title } = useHead()
const { meta } = useHead()

title.value = 'My Page Title'
meta.value = [
  { name: 'description', content: 'Page description for search engines' },
  { name: 'og:title', content: 'OG Title' },
  { name: 'og:description', content: 'OG Description' },
  { name: 'og:type', content: 'website' },
  { name: 'og:url', content: 'https://example.com/current-page' },
]
</script>
\`\`\`

### Using \`useSeoMeta()\` (Type-Safe, Recommended)
\`\`\`typescript
<script setup lang="ts">
import { useSeoMeta } from '@nuxtjs/seo'

const { title } = useSeoMeta()

title.value = 'My Page Title'
title.template = '%s | My Website'
title.value = 'My Page Title - My Website'

const { ogTitle, ogDescription, ogType, ogImage } = useSeoMeta()

ogTitle.value = 'OG Title'
ogDescription.value = 'OG Description'
ogType.value = 'article'
ogImage.value = 'https://example.com/og-image.jpg'

const { twitterCard, twitterTitle, twitterDescription, twitterImage } = useSeoMeta()

twitterCard.value = 'summary_large_image'
twitterTitle.value = 'Twitter Title'
twitterDescription.value = 'Twitter Description'
twitterImage.value = 'https://example.com/twitter-image.jpg'
</script>
\`\`\`

### Best Practices
- Always set both \`title\` and \`title.template\` together
- Keep titles under 60 characters, include keywords naturally
- Write unique descriptions for each page (150-160 characters)
- Use absolute URLs for \`og:url\` and \`twitter:image\`
- Set \`og:image\` and \`twitter:image\` to high-quality optimized images (1200x630px)

## Nuxt SEO Modules

### Official SEO Module
\`\`\`bash
npm install @nuxtjs/seo
\`\`\`

This module provides:
- Automatic sitemap generation at \`/sitemap.xml\`
- Robots.txt generation
- Structured data (JSON-LD) helpers
- Image optimization hints in meta tags

### Sitemap Configuration
\`\`\`typescript
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@nuxtjs/seo'],

  seo: {
    sitemap: {
      hostname: 'https://example.com',
      gzip: true,
    },
  },
})
\`\`\`

### Robots.txt Configuration
\`\`\`typescript
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['@nuxtjs/seo'],

  seo: {
    robots: {
      disallow: ['/api', '/admin', '/private'],
      UserAgent: '*',
      CrawlDelay: 5,
    },
  },
})
\`\`\`

## Image Optimization

### Nuxt Image Component
\`\`\`vue
<NuxtImg
  src="/hero-image.jpg"
  alt="Hero section image"
  width="1200"
  height="630"
  loading="lazy"
  priority
/>
\`\`\`

### Image SEO Best Practices
- Always include \`alt\` text for accessibility
- Use \`width\` and \`height\` attributes to prevent CLS (layout shift)
- Use \`loading="lazy"\` for below-the-fold images
- Use \`priority\` for above-the-fold images
- Use WebP or AVIF formats for better compression

## Dynamic Routing

### Dynamic Routes
\`\`\`typescript
// pages/blog/[slug].vue
<script setup lang="ts">
const route = useRoute()

const { data } = await useFetch(\`https://api.example.com/blog/\${route.params.slug}\`)

const { seo } = useSeoMeta({
  title: data.title,
  description: data.description,
  ogTitle: data.title,
  ogDescription: data.description,
})

useHead({
  title: seo.title,
  meta: seo.meta,
})
</script>
\`\`\`

### SEO Best Practices for Dynamic Routes
- Use \`useSeoMeta()\` in page components to set dynamic metadata
- Include keywords naturally in content, avoid keyword stuffing
- Provide unique \`og:image\` for each page
- Use canonical URLs with \`useSeoMeta()\`
- Add breadcrumbs navigation for better UX and SEO

## SSR and Static Generation

### Static Site Generation (SSG)
Nuxt can generate a static site at build time:

\`\`\`bash
npx nuxi build
\`\`\`

SSG Benefits:
- Faster page load times (no server-side rendering)
- Better Core Web Vitals (content is pre-rendered)
- Improved SEO (HTML is available to crawlers)
- Better hosting on static hosting providers

### SEO Configuration for SSG
\`\`\`typescript
// nuxt.config.ts
export default defineNuxtConfig({
  ssr: false, // Use SSG for better SEO on content sites
  nitro: {
    preset: 'static',
  },
})
\`\`\`

## Internationalization

### Using \`@nuxtjs/i18n\`
\`\`\`bash
npm install @nuxtjs/i18n
\`\`\`

### Locale-aware Metadata
\`\`\`typescript
<script setup lang="ts">
const { locale } = useI18n()
const route = useRoute()

const { seo } = useSeoMeta({
  title: locale(\`title_key\`, route.params.slug),
  ogLocale: locale,
  ogUrl: \`https://example.com/\${locale}/\${route.params.slug}\`,
})
</script>
\`\`\`

### Alternative: Manual i18n
\`\`\`typescript
<script setup lang="ts">
const { locale } = useI18n()

const { seo } = useSeoMeta({
  title: locale(\`title_key\`, route.params.slug),
  ogUrl: \`https://example.com/\${locale}/\${route.params.slug}\`,
})

// Manual locale-specific pages
const title = locale(\`title_key_\${locale.code}\`)
\`\`\`

## Performance

### Bundle Size Optimization
- Analyze build output with \`npx nuxi analyze\`
- Use dynamic imports: \`const { something } = await import('library/path')\`
- Enable \`parallel: true\` in \`nuxt.config.ts\` for faster builds
- Minify production builds

### Page Speed Tips
- Use \`<NuxtImg>\` for optimized image serving
- Enable \`moderate\` compression level in \`nuxt.config.ts\`
- Use CDN for static assets
- Monitor Core Web Vitals

## Common Nuxt SEO Mistakes

### Mistake 1: Not using absolute URLs in meta tags
\`\`\`typescript
const { ogUrl } = useSeoMeta()
ogUrl.value = '/relative/path/to/page' // ❌ Relative URL

// ✅ Correct
const config = useRuntimeConfig()
ogUrl.value = \`https://\${config.app.baseURL}/page\`
\`\`\`

### Mistake 2: Missing \`title.template\` with dynamic titles
\`\`\`typescript
const { title } = useHead()

// ❌ Wrong
title.value = 'Static Title'

// ✅ Correct
title.value = 'Dynamic Page'
title.template = '%s | My Website'
\`\`\`

### Mistake 3: Blocking important paths in \`robots.txt\`
\`\`\`typescript
// nuxt.config.ts
export default defineNuxtConfig({
  seo: {
    robots: {
      disallow: ['/static', '/_nuxt'], // ❌ Blocks Nuxt assets
    },
  },
})

// ✅ Correct
export default defineNuxtConfig({
  seo: {
    robots: {
      UserAgent: '*',
      Allow: '/',
      Disallow: ['/api', '/admin'],
    },
  },
})
\`\`\`

## Testing and Validation

### Validation Tools
- Use \`@nuxtjs/seo\` module for validation hints
- Validate with Lighthouse: \`npx lighthouse https://example.com\`
- Test rich results: Google Rich Results Test
- Verify sitemap is accessible: \`https://example.com/sitemap.xml\`

### Monitoring
- Set up error tracking (Sentry, LogRocket)
- Monitor Core Web Vitals with \`@nuxtjs/web-vitals\`
- Use analytics to track SEO performance over time`;
