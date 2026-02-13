export const CORE_WEB_VITALS_BEST_PRACTICES = `# Core Web Vitals Best Practices (2026 Edition)

## What are Core Web Vitals?

Core Web Vitals are a set of real-world, user-centered metrics that Google uses as ranking signals. They measure the quality of user experience on your website.

**Updated March 2024**: INP (Interaction to Next Paint) replaced FID (First Input Delay) as a Core Web Vital.

---

## The Three Core Web Vitals

### 1. LCP (Largest Contentful Paint)

**What it measures**: Loading performance - how quickly the main content loads.

**Target times**:
- ✅ Good: < 2.5 seconds
- ⚠️ Needs improvement: 2.5 - 4.0 seconds
- ❌ Poor: > 4.0 seconds

**What counts as LCP**:
- Large images or image elements
- \`<video>\` poster images
- Background images loaded via CSS
- Block-level text elements

### How to Optimize LCP

#### 1. Optimize Images

\`\`\`html
<!-- Bad -->
<img src="large-image.jpg">

<!-- Good -->
<img 
  src="large-image.jpg"
  width="1200" 
  height="630"
  loading="eager"
  fetchpriority="high"
  alt="Description"
/>
\`\`\`

**Best Practices**:
- Use WebP or AVIF formats (30-50% smaller)
- Serve responsive images with \`srcset\`
- Set explicit width/height to prevent CLS
- Use \`fetchpriority="high"\` for LCP image
- Compress images (TinyPNG, Squoosh)
- Use a CDN for faster delivery

#### 2. Preload Critical Resources

\`\`\`html
<!-- Preload LCP image -->
<link rel="preload" as="image" href="/hero-image.jpg" fetchpriority="high">

<!-- Preload critical fonts -->
<link rel="preload" as="font" href="/fonts/inter.woff2" type="font/woff2" crossorigin>
\`\`\`

#### 3. Reduce Server Response Time (TTFB)

- Use a fast hosting provider
- Enable HTTP/2 or HTTP/3
- Use a CDN (Cloudflare, Vercel, AWS CloudFront)
- Cache at the edge
- Optimize database queries
- Target: < 400ms (excellent), < 800ms (good)

#### 4. Eliminate Render-Blocking Resources

\`\`\`html
<!-- Bad: Blocking CSS -->
<link rel="stylesheet" href="styles.css">

<!-- Good: Inline critical CSS -->
<style>
  /* Critical above-the-fold CSS */
  .hero { ... }
</style>
<!-- Load rest asynchronously -->
<link rel="stylesheet" href="styles.css" media="print" onload="this.media='all'">
\`\`\`

#### 5. Server-Side Rendering (SSR)

Use SSR or Static Site Generation (SSG) for fast initial page load:
- Next.js: \`getServerSideProps\` or \`generateStaticParams\`
- Nuxt: Server-side rendering enabled by default
- SvelteKit: Automatic SSR

---

### 2. INP (Interaction to Next Paint)

**What it measures**: Responsiveness - how quickly the page responds to user interactions.

**Target times**:
- ✅ Good: < 200ms
- ⚠️ Needs improvement: 200 - 500ms
- ❌ Poor: > 500ms

**New in 2024**: INP replaced FID (First Input Delay) and measures **all** interactions, not just the first one.

**What counts as interactions**:
- Clicks on buttons, links
- Taps on touch devices
- Keyboard presses

### How to Optimize INP

#### 1. Break Up Long JavaScript Tasks

\`\`\`javascript
// Bad: Long blocking task (> 50ms)
function processAllData() {
  for (let i = 0; i < 100000; i++) {
    heavyComputation(i);
  }
}

// Good: Break into smaller chunks
async function processDataInChunks() {
  const chunkSize = 100;
  for (let i = 0; i < 100000; i += chunkSize) {
    await new Promise(resolve => setTimeout(resolve, 0)); // Yield to main thread
    for (let j = i; j < i + chunkSize && j < 100000; j++) {
      heavyComputation(j);
    }
  }
}
\`\`\`

#### 2. Code Splitting

\`\`\`javascript
// Next.js dynamic imports
import dynamic from 'next/dynamic';

const HeavyComponent = dynamic(() => import('./HeavyComponent'), {
  loading: () => <p>Loading...</p>,
});

// React lazy loading
const HeavyComponent = React.lazy(() => import('./HeavyComponent'));
\`\`\`

#### 3. Debounce/Throttle Event Handlers

\`\`\`javascript
// Bad: Runs on every keystroke
<input onChange={(e) => searchAPI(e.target.value)} />

// Good: Debounce to 300ms
import { debounce } from 'lodash';

const debouncedSearch = debounce((value) => searchAPI(value), 300);

<input onChange={(e) => debouncedSearch(e.target.value)} />
\`\`\`

#### 4. Use Web Workers for Heavy Computation

\`\`\`javascript
// Move intensive tasks off the main thread
const worker = new Worker('worker.js');

worker.postMessage({ data: largeDataset });

worker.onmessage = (e) => {
  console.log('Result:', e.data);
};
\`\`\`

#### 5. Minimize Main Thread Work

- Defer non-critical JavaScript
- Remove unused JavaScript (tree shaking)
- Use \`requestIdleCallback\` for low-priority tasks
- Avoid large third-party scripts

\`\`\`javascript
// Run non-critical work during idle time
if ('requestIdleCallback' in window) {
  requestIdleCallback(() => {
    analyticsTracking();
  });
} else {
  setTimeout(() => analyticsTracking(), 1000);
}
\`\`\`

---

### 3. CLS (Cumulative Layout Shift)

**What it measures**: Visual stability - how much content shifts unexpectedly.

**Target scores**:
- ✅ Good: < 0.1
- ⚠️ Needs improvement: 0.1 - 0.25
- ❌ Poor: > 0.25

**Common causes**:
- Images without dimensions
- Ads, embeds, iframes without reserved space
- Web fonts causing FOIT/FOUT
- Dynamically injected content

### How to Optimize CLS

#### 1. Set Image and Video Dimensions

\`\`\`html
<!-- Bad: No dimensions -->
<img src="image.jpg" alt="Description">

<!-- Good: Explicit dimensions -->
<img src="image.jpg" width="800" height="600" alt="Description">

<!-- Good: Aspect ratio with CSS -->
<style>
  .image-container {
    aspect-ratio: 16 / 9;
  }
</style>
<div class="image-container">
  <img src="image.jpg" alt="Description">
</div>
\`\`\`

#### 2. Reserve Space for Ads and Embeds

\`\`\`css
/* Reserve space for ad slot */
.ad-slot {
  width: 300px;
  height: 250px;
  background: #f0f0f0;
}
\`\`\`

#### 3. Optimize Web Font Loading

\`\`\`html
<!-- Preload critical fonts -->
<link rel="preload" as="font" href="/fonts/inter-var.woff2" type="font/woff2" crossorigin>

<style>
  @font-face {
    font-family: 'Inter';
    src: url('/fonts/inter-var.woff2') format('woff2');
    font-display: swap; /* Prevent invisible text (FOIT) */
  }
</style>
\`\`\`

**font-display values**:
- \`swap\`: Show fallback immediately, swap when loaded (recommended)
- \`optional\`: Only use font if loaded quickly, otherwise skip
- \`fallback\`: Show fallback briefly, swap if loaded quickly
- ❌ Avoid \`block\`: Causes invisible text

#### 4. Avoid Injecting Content Above Existing Content

\`\`\`javascript
// Bad: Inserting above existing content
document.body.insertBefore(banner, document.body.firstChild);

// Good: Add to bottom or reserved space
document.getElementById('banner-slot').appendChild(banner);
\`\`\`

#### 5. Use CSS Transform for Animations

\`\`\`css
/* Bad: Causes layout shifts */
.element {
  transition: margin-top 0.3s;
}
.element:hover {
  margin-top: 10px;
}

/* Good: No layout shift */
.element {
  transition: transform 0.3s;
}
.element:hover {
  transform: translateY(10px);
}
\`\`\`

---

## TTFB (Time to First Byte)

While not a Core Web Vital, TTFB is critical for LCP optimization.

**Target times**:
- ✅ Excellent: < 400ms
- ✅ Good: < 800ms
- ⚠️ Needs improvement: 800 - 1800ms
- ❌ Poor: > 1800ms

### How to Optimize TTFB

1. **Use a CDN** - Serve content from edge locations
2. **Enable HTTP/3** - Faster than HTTP/2, especially on poor networks
3. **Cache aggressively** - Cache at edge, browser, service worker
4. **Optimize server** - Fast backend, efficient database queries
5. **Use 103 Early Hints** - Send preload hints before full response

\`\`\`javascript
// Cloudflare Workers example: Early Hints
export default {
  async fetch(request) {
    const response = await fetch(request);
    
    // Send 103 Early Hints before full response
    return new Response(response.body, {
      ...response,
      headers: {
        ...response.headers,
        'Link': '</style.css>; rel=preload; as=style, </script.js>; rel=preload; as=script',
      },
    });
  },
};
\`\`\`

---

## Framework-Specific Optimizations

### Next.js

\`\`\`typescript
// next.config.js
module.exports = {
  images: {
    formats: ['image/avif', 'image/webp'], // Modern formats
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
};

// Use Next.js Image component
import Image from 'next/image';

<Image
  src="/hero.jpg"
  width={1200}
  height={630}
  priority // For LCP image
  alt="Hero image"
/>
\`\`\`

### Nuxt 3

\`\`\`typescript
// nuxt.config.ts
export default defineNuxtConfig({
  image: {
    formats: ['avif', 'webp'],
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
    },
  },
});

// Use Nuxt Image
<NuxtImg
  src="/hero.jpg"
  width="1200"
  height="630"
  loading="eager"
  alt="Hero image"
/>
\`\`\`

### SvelteKit

\`\`\`svelte
<script>
  import { browser } from '$app/environment';
  
  // Load heavy components only on client
  let HeavyComponent;
  if (browser) {
    import('./HeavyComponent.svelte').then(m => {
      HeavyComponent = m.default;
    });
  }
</script>

<img
  src="/hero.jpg"
  width="1200"
  height="630"
  loading="eager"
  alt="Hero"
/>

{#if HeavyComponent}
  <svelte:component this={HeavyComponent} />
{/if}
\`\`\`

---

## Testing Core Web Vitals

### Tools

1. **PageSpeed Insights** (Lab + Field Data)
   - URL: https://pagespeed.web.dev/
   - Shows both lab and real-user metrics (CrUX data)

2. **Chrome DevTools** (Lab Data)
   - Lighthouse tab
   - Performance tab (record page load)
   - Coverage tab (find unused code)

3. **Google Search Console** (Field Data)
   - Core Web Vitals report
   - Shows real-user experience data
   - Grouped by URL pattern

4. **Web Vitals Chrome Extension**
   - Real-time metrics as you browse
   - Tracks LCP, INP, CLS on every page

### Testing Checklist

- [ ] Test on mobile and desktop
- [ ] Test on slow 3G connection
- [ ] Test on low-end devices (CPU throttling)
- [ ] Test multiple pages (not just homepage)
- [ ] Monitor Search Console for field data
- [ ] Run Lighthouse in incognito mode (no extensions)

---

## Common Mistakes to Avoid

1. **Not setting image dimensions** - Causes CLS
2. **Not optimizing images** - Slows LCP
3. **Using too much JavaScript** - Hurts INP
4. **Not preloading LCP resource** - Slows LCP
5. **Render-blocking CSS/JS** - Delays everything
6. **Slow server response time** - Hurts TTFB and LCP
7. **Not using a CDN** - Slow for distant users
8. **Using font-display: block** - Causes FOIT and CLS
9. **Injecting content above fold** - Causes CLS
10. **Not testing on real devices** - Lab scores don't match field

---

## Performance Budget

Set performance budgets to maintain good Core Web Vitals:

\`\`\`javascript
// next.config.js or similar
module.exports = {
  performance: {
    maxAssetSize: 250000, // 250kb
    maxEntrypointSize: 400000, // 400kb
  },
};
\`\`\`

**Budget guidelines**:
- Total page size: < 1MB
- JavaScript: < 200kb (compressed)
- Images: Use modern formats, lazy load below fold
- CSS: < 50kb critical, rest async
- Fonts: < 100kb total, preload critical

---

## Monitoring in Production

### Real User Monitoring (RUM)

\`\`\`javascript
// Track Core Web Vitals with web-vitals library
import {onCLS, onINP, onLCP} from 'web-vitals';

function sendToAnalytics({name, delta, id}) {
  fetch('/analytics', {
    method: 'POST',
    body: JSON.stringify({metric: name, value: delta, id}),
  });
}

onCLS(sendToAnalytics);
onINP(sendToAnalytics);
onLCP(sendToAnalytics);
\`\`\`

### Track in Google Analytics 4

\`\`\`javascript
import {onCLS, onINP, onLCP} from 'web-vitals';

function sendToGA4({name, delta, id}) {
  gtag('event', name, {
    value: Math.round(delta),
    event_category: 'Web Vitals',
    event_label: id,
    non_interaction: true,
  });
}

onCLS(sendToGA4);
onINP(sendToGA4);
onLCP(sendToGA4);
\`\`\`

---

## Quick Wins Summary

1. **LCP**:
   - Optimize images (WebP/AVIF)
   - Preload LCP resource
   - Use a CDN
   - Server-side render

2. **INP**:
   - Break up long tasks
   - Code split heavy components
   - Debounce input handlers
   - Use web workers

3. **CLS**:
   - Set image dimensions
   - Reserve space for ads
   - Use font-display: swap
   - Avoid layout shifts

4. **TTFB**:
   - Use fast hosting
   - Enable HTTP/3
   - Cache at edge

**Target**: All three Core Web Vitals in the "Good" range (green) for at least 75% of page visits.
`;
