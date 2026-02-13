export const NEXTJS_SEO_GUIDE = `# Next.js SEO Guide

Next.js provides powerful built-in SEO features through the Metadata API and Image optimization. Follow these best practices for optimal search engine rankings.

## Metadata API

### Usage
\`\`\`typescript
import { Metadata } from 'next';

export async function generateMetadata({ params }): Promise<Metadata> {
  return {
    title: 'Page Title',
    description: 'Page description for search engines',
    openGraph: {
      title: 'OG Title',
      description: 'OG Description',
      images: ['/og-image.jpg'],
    },
  };
}
\`\`\`

### Best Practices
- Always use the Metadata API over \`<Head>\` for dynamic values
- Use \`metadataBase\` in \`layout.ts\` or \`page.ts\` for absolute URLs
- Return metadata objects from Server Components (\`page.ts\`), not page files
- Keep metadata predictable and SEO-friendly
- Use \`generateMetadata()\` in \`app/\*\` and \`pages/\*\` route handlers

### Title and Description
- **Title**: 50-60 characters, include primary keyword near the beginning
- **Description**: 150-160 characters, unique per page, avoid stuffing
- Use dynamic metadata: \`export const metadata = {\n  title: params.slug,\n  description: \`\${params.description}\`,\n}\`\`

### Open Graph Tags
- **og:title**: Same as page title, or brand-specific title
- **og:description**: 150-200 characters, compelling description
- **og:image**: Recommended 1200x630px, absolute URL
- **og:type**: 'website' for home, 'article' for blog posts, 'product' for products
- **og:url**: Absolute canonical URL
- **og:site_name**: Your brand name

### Twitter Cards
- **twitter:card**: 'summary_large_image' for rich content
- **twitter:title**: Same as og:title
- **twitter:description**: Same as og:description
- **twitter:image**: Same as og:image
- **twitter:creator**: \@handle for attribution

### Canonical URLs
Next.js automatically sets self-referencing canonical URLs. Ensure:

\`\`\`typescript
// app/layout.ts
export const metadata = {
  metadataBase: new URL('https://example.com'),
};
\`\`\`

- Use absolute URLs for \`metadataBase\`
- Avoid duplicate canonical tags
- Canonical URLs should be consistent across page versions

## Image Optimization

### Next.js Image Component
\`\`\`typescript
import Image from 'next/image';

export default function Page() {
  return (
    <>
      <Image
        src="/hero-image.jpg"
        alt="Hero section image"
        width={1200}
        height={630}
        priority
      />
      {/* Content */}
    </>
  );
}
\`\`\`

### Image SEO Best Practices
- Always provide \`alt\` text for accessibility
- Use \`width\` and \`height\` attributes to prevent CLS (layout shift)
- Use \`priority\` for above-the-fold images
- Use \`loading="lazy"\` for below-the-fold images
- Use WebP or AVIF formats for better compression
- Serve responsive images with \`srcset\` for different screen sizes

### Robots.txt and Sitemap

### Sitemap Generation
\`\`\`typescript
// app/sitemap.ts
import { MetadataRoute } from 'next';

export default function sitemap() {
  // Sitemap is automatically generated at \`\`\`/sitemap.xml\`\`
  return MetadataRoute.sitemap([
    // Include all your important pages
  ]);
}
\`\`\`

### Robots.txt Configuration
\`\`\`typescript
// app/robots.ts
import { MetadataRoute } from 'next';

export default function robots() {
  return MetadataRoute.robots({
    // Allow all indexing
    allow: '/',
    // Block sensitive paths
    disallow: ['/api/', '/admin/', '/private/'],
    // Point to your sitemap
    sitemap: 'https://example.com/sitemap.xml',
  });
}
\`\`\`

## Dynamic Routing

### Route Parameters
\`\`\`typescript
// app/products/[slug]/page.ts
export async function generateStaticParams({ params }: { params: { slug: string } }) {
  return { slug: params.slug };
}

export default function ProductPage({ params }: { params: { slug: string } }) {
  const metadata = await generateMetadata({ params });
  return <div>{/* Content */}</div>;
}
\`\`\`

### SEO Best Practices
- Use descriptive slugs in URLs (\`/blog/my-great-post\` not \`/blog/123\`)
- Include keywords naturally in URLs, don't stuff
- Keep URL hierarchy shallow (\`/category/product/item\` not \`/category/product/2024/item\`)
- Use hyphens to separate words (\`seo-best-practices\` not \`seobestpractices\`)

### Server-Side Rendering (SSR)

### Enabling SSR
Next.js uses SSR by default for all routes. Ensure:
- Your deployment properly serves SSR pages
- JavaScript doesn't block rendering
- No \`export const dynamic = 'force-dynamic'\` that breaks SSR

### ISR (Incremental Static Regeneration)
For content that updates frequently but not on every request:
\`\`\`typescript
export const revalidate = 60; // Revalidate every 60 seconds

export async function generateStaticParams() {
  return { revalidate };
}

export async function Page() {
  const metadata = await generateMetadata({});
  return <div>{/* Content */}</div>;
}
\`\`\`

### Client-Side Rendering (CSR)
CSR pages are indexed but rank lower. Use SSR for:
- Blog posts
- Product pages
- Landing pages
- Any page targeting competitive keywords

## Internationalization

### i18n Configuration
\`\`\`typescript
// app/i18n/routing.ts
import { defineRouting } from 'next';

export const routing = defineRouting({
  locales: ['en', 'es', 'fr', 'de'],
  defaultLocale: 'en',
  localePrefix: 'path-to-locale',
});

export default function Page({ params: { locale } }: { params: { locale: string } }) {
  const metadata = await generateMetadata({ params });
  return <div>{/* Content */}</div>;
}
\`\`\`

### hreflang Tags
Next.js automatically generates \`hreflang\` tags based on your i18n configuration. No manual setup needed.

## Performance

### Bundle Size Optimization
- Use dynamic imports for heavy libraries (\`import('lodash')\` instead of entire library)
- Code splitting: Split code into smaller chunks with \`dynamic()\` or \`React.lazy()\`
- Tree shaking: Remove unused code in production builds
- Minification: Next.js minifies code automatically

### Page Speed Tips
- Use \`next/image\` for optimized image serving
- Enable \`moderate\` or \`aggressive\` font optimization in \`next.config.js\`
- Use production mode \`next start --production\` for deployment
- Monitor Core Web Vitals with \`next/web-vitals\`

## Common Next.js SEO Mistakes

### Mistake 1: Using \`<Head>\` in App Router
\`\`\`typescript
// ❌ Wrong - Using \`<Head>\` in app/\`
export default function App() {
  return (
    <>
      <Head>
        <title>My Page</title>
      </Head>
      <main>{/* Content */}</main>
    </>
  );
}

// ✅ Correct - Using Metadata API
export const metadata = {
  title: 'My Page',
};

export default function Page() {
  return <main>{/* Content */}</main>;
}
\`\`\`

### Mistake 2: Not using \`metadataBase\`
\`\`\`typescript
export const metadata = {
  title: 'My Page',
};

// ❌ Wrong - URLs will be relative

// ✅ Correct - Set absolute base
export const metadata = {
  metadataBase: new URL('https://example.com'),
};
\`\`\`

### Mistake 3: Blocking JavaScript with \`robots.txt\`
\`\`\`typescript
User-Agent: *
Allow: /

Disallow: /api/
Disallow: /admin/
\`\`\`

This blocks Next.js from optimizing JavaScript and breaks client-side features.

## Testing and Validation

### Validation Tools
- Use \`next-seo\` plugin: npm install @nextjs/seo
- Validate with Lighthouse: \`npx lighthouse https://example.com\`
- Test rich results: Google Rich Results Test

### Monitoring
- Use Sentry for error tracking
- Monitor Core Web Vitals with \`next/web-vitals\`
- Set up analytics to track SEO performance over time
`;
