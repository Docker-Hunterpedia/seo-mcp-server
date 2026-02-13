export const TECHNICAL_SEO_BEST_PRACTICES = `# Technical SEO Best Practices

## Robots.txt

### Purpose
Controls which pages search engines can crawl.

### Location
Must be at root: \`https://example.com/robots.txt\`

### Basic Syntax

\`\`\`
User-agent: *
Allow: /
Disallow: /admin/
Disallow: /private/
Disallow: /api/
Disallow: /search?

# Sitemap location
Sitemap: https://example.com/sitemap.xml
\`\`\`

### Best Practices

**Do:**
- ✅ Place in root directory only
- ✅ Block admin areas and private content
- ✅ Block duplicate content (search results, filtered URLs)
- ✅ Include Sitemap directive
- ✅ Use separate rules for different bots if needed
- ✅ Test with Google Search Console Robots Tester

**Don't:**
- ❌ Block CSS or JavaScript files (Google needs them)
- ❌ Use robots.txt for sensitive data (still crawlable)
- ❌ Block entire site during development (use password protection)
- ❌ Forget trailing slashes (different meaning)

### Examples

**Good:**
\`\`\`
User-agent: *
Allow: /
Disallow: /admin/
Disallow: /private/
Disallow: /*?sort=*
Disallow: /*?filter=*
Sitemap: https://example.com/sitemap.xml
Sitemap: https://example.com/sitemap-images.xml
\`\`\`

**Block Bad Bots:**
\`\`\`
User-agent: AhrefsBot
Disallow: /

User-agent: SemrushBot
Disallow: /

User-agent: *
Allow: /
\`\`\`

---

## XML Sitemap

### Purpose
Helps search engines discover and understand your site structure.

### Best Practices

**Requirements:**
- ✅ Max 50,000 URLs per sitemap
- ✅ Max 50MB uncompressed (10MB recommended)
- ✅ Use absolute URLs (https://)
- ✅ List in robots.txt
- ✅ Submit to Google Search Console

### Basic Structure

\`\`\`xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/</loc>
    <lastmod>2026-02-13</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://example.com/about</loc>
    <lastmod>2026-02-10</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
</urlset>
\`\`\`

### Sitemap Index (Multiple Sitemaps)

\`\`\`xml
<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>https://example.com/sitemap-posts.xml</loc>
    <lastmod>2026-02-13</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://example.com/sitemap-pages.xml</loc>
    <lastmod>2026-02-01</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://example.com/sitemap-products.xml</loc>
    <lastmod>2026-02-12</lastmod>
  </sitemap>
</sitemapindex>
\`\`\`

### Change Frequency Values
- \`always\` - Changes every time accessed (e.g., live scores)
- \`hourly\` - Hourly updates
- \`daily\` - Daily updates (news, blogs)
- \`weekly\` - Weekly updates (most content)
- \`monthly\` - Monthly updates (static pages)
- \`yearly\` - Yearly updates
- \`never\` - Archived content

**Note**: Google mostly ignores changefreq and priority. Focus on accurate lastmod dates.

---

## Canonical URLs

### Purpose
Prevent duplicate content issues by specifying preferred URL.

### Implementation

\`\`\`html
<link rel="canonical" href="https://example.com/preferred-url">
\`\`\`

### When to Use

1. **URL Parameters**
   \`\`\`
   https://example.com/product?color=red&size=large
   Canonical → https://example.com/product
   \`\`\`

2. **HTTP/HTTPS**
   \`\`\`
   http://example.com/page
   Canonical → https://example.com/page
   \`\`\`

3. **WWW vs Non-WWW**
   \`\`\`
   www.example.com/page
   Canonical → https://example.com/page
   \`\`\`

4. **Pagination**
   \`\`\`
   /blog?page=2
   Canonical → https://example.com/blog (view-all)
   or use rel="prev/next"
   \`\`\`

### Best Practices

**Do:**
- ✅ Use absolute URLs
- ✅ Self-referencing canonical on preferred page
- ✅ Canonical to HTTPS version
- ✅ Match canonical with preferred indexed version

**Don't:**
- ❌ Canonical to different domain (rarely works)
- ❌ Chain canonicals (A→B→C)
- ❌ Canonical to noindex pages
- ❌ Different canonicals on mobile vs desktop

---

## HTTP Headers

### Required Headers

1. **Content-Type**
   \`\`\`
   Content-Type: text/html; charset=UTF-8
   \`\`\`

2. **Status Codes**
   - \`200 OK\` - Page exists and is accessible
   - \`301 Moved Permanently\` - Permanent redirect (passes ~90% link equity)
   - \`302 Found\` - Temporary redirect (doesn't pass link equity)
   - \`404 Not Found\` - Page doesn't exist
   - \`410 Gone\` - Page removed permanently
   - \`503 Service Unavailable\` - Temporary outage

### Recommended Headers

1. **X-Robots-Tag** (Alternative to meta robots)
   \`\`\`
   X-Robots-Tag: noindex, nofollow
   X-Robots-Tag: noarchive
   X-Robots-Tag: unavailable_after: 2026-12-31
   \`\`\`

2. **Link (for Pagination)**
   \`\`\`
   Link: <https://example.com/blog?page=2>; rel="next"
   Link: <https://example.com/blog?page=1>; rel="prev"
   \`\`\`

3. **Vary Header** (for Dynamic Content)
   \`\`\`
   Vary: User-Agent
   \`\`\`

---

## Hreflang Tags (International SEO)

### Purpose
Specify language/region variants of a page.

### Implementation

**HTML Method:**
\`\`\`html
<link rel="alternate" hreflang="en" href="https://example.com/en/" />
<link rel="alternate" hreflang="es" href="https://example.com/es/" />
<link rel="alternate" hreflang="de" href="https://example.com/de/" />
<link rel="alternate" hreflang="x-default" href="https://example.com/" />
\`\`\`

**HTTP Header Method:**
\`\`\`
Link: <https://example.com/en/>; rel="alternate"; hreflang="en",
      <https://example.com/es/>; rel="alternate"; hreflang="es",
      <https://example.com/de/>; rel="alternate"; hreflang="de",
      <https://example.com/>; rel="alternate"; hreflang="x-default"
\`\`\`

**Sitemap Method:**
\`\`\`xml
<url>
  <loc>https://example.com/en/</loc>
  <xhtml:link rel="alternate" hreflang="en" href="https://example.com/en/" />
  <xhtml:link rel="alternate" hreflang="es" href="https://example.com/es/" />
  <xhtml:link rel="alternate" hreflang="x-default" href="https://example.com/" />
</url>
\`\`\`

### Language/Region Codes

- \`en\` - English (any region)
- \`en-US\` - English (United States)
- \`en-GB\` - English (United Kingdom)
- \`es\` - Spanish (any region)
- \`es-ES\` - Spanish (Spain)
- \`es-MX\` - Spanish (Mexico)
- \`x-default\` - Default fallback (required)

### Best Practices

**Do:**
- ✅ Include bidirectional references (if A references B, B must reference A)
- ✅ Self-referencing hreflang (page references itself)
- ✅ Use x-default for fallback
- ✅ Use absolute URLs
- ✅ Consistent across all pages

**Don't:**
- ❌ Mix language-only and language-region codes incorrectly
- ❌ Forget x-default
- ❌ Forget self-referencing
- ❌ Use relative URLs

---

## HTTPS / SSL

### Why HTTPS Matters
- ✅ Google ranking signal (since 2014)
- ✅ Required for HTTP/2 and HTTP/3
- ✅ Browser security warnings without it
- ✅ Required for PWA and service workers
- ✅ Trust signal for users

### Implementation Checklist

- [ ] Install SSL certificate (Let's Encrypt is free)
- [ ] Redirect all HTTP to HTTPS (301 redirects)
- [ ] Update internal links to HTTPS
- [ ] Update canonical tags to HTTPS
- [ ] Update sitemap to HTTPS URLs
- [ ] Update robots.txt Sitemap directive
- [ ] Enable HSTS header (see below)
- [ ] Check for mixed content warnings

### HSTS (HTTP Strict Transport Security)

\`\`\`
Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
\`\`\`

**Benefits:**
- Forces HTTPS for all requests
- Prevents downgrade attacks
- Improves security and performance

---

## Mobile Optimization

### Viewport Meta Tag (Required)

\`\`\`html
<meta name="viewport" content="width=device-width, initial-scale=1">
\`\`\`

### Mobile-First Indexing Requirements

- ✅ Same content on mobile and desktop
- ✅ Same structured data
- ✅ Same meta tags (title, description)
- ✅ Images accessible on mobile
- ✅ Mobile-friendly navigation
- ✅ Responsive design (no separate mobile site)

### Testing Tools
- Google Mobile-Friendly Test
- PageSpeed Insights (mobile tab)
- Chrome DevTools device emulation

---

## URL Structure

### Best Practices

**Good URL Structure:**
\`\`\`
https://example.com/blog/seo-best-practices
https://example.com/products/wireless-headphones
https://example.com/services/web-design
\`\`\`

**Bad URL Structure:**
\`\`\`
https://example.com/index.php?id=123&cat=5
https://example.com/page?article=seo-best-practices&lang=en&ref=twitter
https://example.com/2026/02/13/123456/
\`\`\`

**Guidelines:**
- ✅ Use hyphens (not underscores)
- ✅ Lowercase only
- ✅ Descriptive and readable
- ✅ Include target keyword when natural
- ✅ Keep short (< 100 characters)
- ✅ Logical hierarchy
- ❌ Avoid unnecessary parameters
- ❌ Avoid session IDs in URLs
- ❌ Avoid dates unless news site

---

## Pagination

### rel="prev/next" (Deprecated but Still Used)

\`\`\`html
<!-- Page 2 of blog -->
<link rel="prev" href="https://example.com/blog?page=1">
<link rel="next" href="https://example.com/blog?page=3">
\`\`\`

### Modern Approach

1. **View-All Page** (Recommended)
   - Canonical all paginated pages to view-all
   - Provide "View All" option for users

2. **Self-Referencing Canonical** (Alternative)
   - Each paginated page canonicals to itself
   - Ensure good pagination UX (clear navigation)

---

## Redirect Best Practices

### 301 vs 302

- **301 Moved Permanently**: Use for permanent moves, passes ~90% link equity
- **302 Found**: Use for temporary moves, doesn't pass link equity

### Redirect Chains (Avoid)

\`\`\`
Bad: A → B → C → D
Good: A → D, B → D, C → D
\`\`\`

### Common Redirects

1. **HTTP to HTTPS**
   \`\`\`
   http://example.com → https://example.com (301)
   \`\`\`

2. **Non-WWW to WWW (or vice versa)**
   \`\`\`
   example.com → www.example.com (301)
   \`\`\`

3. **Old URL to New URL**
   \`\`\`
   /old-page → /new-page (301)
   \`\`\`

4. **Trailing Slash Consistency**
   \`\`\`
   /page → /page/ (301) or vice versa, pick one
   \`\`\`

---

## Crawl Budget Optimization

### What is Crawl Budget?
The number of pages Googlebot will crawl on your site in a given time period.

### Factors Affecting Crawl Budget

1. **Site Speed** - Faster sites get crawled more
2. **Site Authority** - High authority = more frequent crawls
3. **Freshness** - Updated content = more crawls
4. **Error Rate** - High error rate = reduced crawling
5. **Blocked Resources** - Don't block CSS/JS

### Optimization Tips

- ✅ Fix broken links (404s, 500s)
- ✅ Remove duplicate content
- ✅ Use robots.txt wisely (don't block important content)
- ✅ Optimize server response times
- ✅ Fix redirect chains
- ✅ Use sitemap to prioritize important pages
- ✅ Block low-value pages (search results, filters)

---

## Common Technical SEO Issues

### 1. Mixed Content (HTTP and HTTPS)

\`\`\`html
<!-- Bad: insecure resource on HTTPS page -->
<img src="http://example.com/image.jpg">

<!-- Good: secure resource -->
<img src="https://example.com/image.jpg">
\`\`\`

### 2. Orphan Pages

Pages with no internal links. Fix:
- Add links from related content
- Include in sitemap
- Add to navigation if important

### 3. Duplicate Content

- Use canonical tags
- 301 redirect duplicates
- Use parameter handling in Search Console
- Consolidate similar pages

### 4. Broken Links (404s)

- Audit regularly
- 301 redirect to relevant content
- Or fix the link
- Return proper 404 status (not soft 404)

### 5. Slow Server Response (TTFB)

- Use faster hosting
- Enable caching
- Use a CDN
- Optimize database queries

---

## Monitoring Tools

- **Google Search Console** - Crawl errors, coverage, sitemaps
- **Screaming Frog** - Technical site audits
- **Ahrefs/SEMrush** - Site audits, backlink analysis
- **PageSpeed Insights** - Performance testing
- **GTmetrix** - Performance and technical analysis

---

## Technical SEO Checklist

### Essential
- [ ] HTTPS enabled with valid SSL
- [ ] Robots.txt present and correct
- [ ] XML sitemap submitted to Search Console
- [ ] Canonical tags on all pages
- [ ] Viewport meta tag present
- [ ] No mixed content warnings
- [ ] Proper redirect chains (avoid chains)
- [ ] 404 pages return 404 status

### Recommended
- [ ] Structured data implemented
- [ ] Hreflang tags (if multi-language)
- [ ] Page speed optimized (Core Web Vitals)
- [ ] Mobile-friendly design
- [ ] Logical URL structure
- [ ] Internal linking strategy
- [ ] Schema markup for rich results
- [ ] Regular site audits

### Advanced
- [ ] Log file analysis
- [ ] Crawl budget optimization
- [ ] JavaScript rendering (if using SPA)
- [ ] International SEO setup
- [ ] Multilingual site architecture
- [ ] Advanced structured data
`;
