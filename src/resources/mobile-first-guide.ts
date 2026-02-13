export const MOBILE_FIRST_GUIDE = `# Mobile-First Indexing Guide

Google indexes the mobile version of your website as the primary version. Ensure your site is optimized for mobile users to maximize SEO performance.

## Viewport Configuration

### Required
\`\`\`html
<meta name="viewport" content="width=device-width, initial-scale=1.0">
\`\`\`

### Best Practices
- Set \`initial-scale=1.0\` to prevent zooming on page load
- Ensure content fits within the viewport width without horizontal scrolling
- Use relative units (\`rem\`, \`%\`) for font sizes and layout
- Avoid \`maximum-scale\` to allow users to control zoom

## Content Parity

### Same Content, Different URLs
Mobile-first indexing means the mobile and desktop versions should have equivalent content.

**Critical Checks:**
- Same structured data (JSON-LD) on both versions
- Same meta tags (title, description, Open Graph) on both versions
- Same canonical URLs pointing to the correct version
- Same \`hreflang\` tags pointing to appropriate language versions

**Responsive Design vs. Separate URLs:**
- **Responsive** (recommended): One URL that adapts to viewport size, same HTML served to all devices
- **Separate URLs**: Distinct URLs for m.example.com and desktop.example.com

## Technical Requirements

### Page Speed
- **LCP** (Largest Contentful Paint) target: < 2.5s (good), < 1.8s (excellent)
- **INP** (Interaction to Next Paint) target: < 200ms (good), < 100ms (excellent)
- **CLS** (Cumulative Layout Shift) target: < 0.1 (good), < 0.05 (excellent)
- **TTFB** (Time to First Byte) target: < 800ms (good), < 400ms (excellent)

### Mobile-Specific Considerations
- Touch targets: Minimum 44x44px for interactive elements
- Font size: Minimum 16px for readability
- Line height: 1.5x font size for readability
- No horizontal scroll on page load
- Avoid full-screen interstitials (Google Page Experience signal)

## Common Mobile SEO Issues

### Issues to Avoid
- **Cloaking**: Serving different content to Googlebot than to users
- **Intrusive Interstitials**: Pop-ups or overlays blocking content
- **Slow Mobile Pages**: Taking > 3 seconds to load on mobile networks
- **Misconfigured Viewport**: Setting \`width=device-width\` but not using responsive design

## Testing Tools
- Google Mobile-Friendly Test: https://search.google.com/test/mobile-friendly
- PageSpeed Insights: Test both mobile and desktop versions
- Chrome DevTools Device Mode: Test various screen sizes

## AMP (Accelerated Mobile Pages)

**When to Use:**
- Static content where speed is critical (news articles, landing pages)
- When AMP provides significant ranking benefits for your use case
- When maintaining a parallel non-AMP version

**AMP Requirements:**
- Valid HTML with \`<!doctype html>\` declaration
- \`<html ⚡>\` or \`<html amp>\` tag
- Custom \`<script async src="...">\` tag for canonical URLs
- Width and height attributes on images
- CSS must be inline or in \`<style amp-custom>\` tag

**AMP Best Practices:**
- Use AMP for HTML validation
- Maintain AMP and non-AMP versions with \`rel="amphtml"\`
- Ensure canonical URLs point to appropriate version
`;
