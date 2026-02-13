# SEO MCP Server - Validation & Analysis Tool

**Comprehensive SEO validation and best practices MCP server that provides LLMs with detailed SEO information, validation tools, and actionable recommendations**

---

## Table of Contents

- [1. Executive Summary](#1-executive-summary)
- [2. Understanding Model Context Protocol (MCP)](#2-understanding-model-context-protocol-mcp)
- [3. Core Philosophy & Design Principles](#3-core-philosophy--design-principles)
- [4. SEO Validation Tool Categories](#4-seo-validation-tool-categories)
- [5. Cloudflare Workers Setup with TypeScript](#5-cloudflare-workers-setup-with-typescript)
- [6. Sentry Integration with Cloudflare Workers](#6-sentry-integration-with-cloudflare-workers)
- [7. MCP Server Implementation Pattern](#7-mcp-server-implementation-pattern)
- [8. Recommended Architecture](#8-recommended-architecture)
- [9. Tool Implementations (Priority Order)](#9-tool-implementations-priority-order)
- [10. SEO Best Practices Guide](#10-seo-best-practices-guide)
- [11. Deployment Strategy](#11-deployment-strategy)
- [12. Publishing to MCP Registry](#12-publishing-to-mcp-registry)
- [13. Testing Strategy](#13-testing-strategy)
- [14. CI/CD Pipeline](#14-cicd-pipeline)
- [15. Cost Optimization](#15-cost-optimization)
- [16. Security Best Practices](#16-security-best-practices)
- [17. Monitoring & Observability](#17-monitoring--observability)
- [18. Implementation Checklist](#18-implementation-checklist)

---

## 1. Executive Summary

This document provides a comprehensive roadmap for building an SEO validation and analysis MCP (Model Context Protocol) server. The server will act as a knowledgeable SEO expert, providing LLMs with tools to validate, analyze, and optimize websites for search engines.

**Key Philosophy**: Like Context7 MCP, this server provides both tools AND comprehensive documentation/best practices to help LLMs make informed SEO decisions.

**Key Technology Stack:**
- **Runtime**: Cloudflare Workers (serverless edge computing)
- **Language**: TypeScript (type safety, better DX)
- **Protocol**: Model Context Protocol (MCP) v2025-11-25
- **Transport**: Streamable HTTP (current MCP standard for remote servers)
- **HTML Parsing**: Cloudflare HTMLRewriter (built-in) + cheerio (npm, for complex parsing)
- **Monitoring**: Sentry (error tracking, performance monitoring)

**Primary Capabilities:**
- **SEO Validation Tools**: Comprehensive checklists and validators for technical SEO
- **Detailed SEO Analysis**: Meta tags, structured data, sitemaps, robots.txt analysis
- **Performance Optimization**: Core Web Vitals (LCP, INP, CLS, TTFB), speed recommendations
- **Accessibility Checks**: WCAG compliance, semantic HTML
- **Framework-Specific Support**: Next.js, React, Vue, Angular, Nuxt, SvelteKit
- **Best Practices Documentation**: SEO guidelines served as MCP Resources
- **Prompt Templates**: Pre-built SEO audit prompts served as MCP Prompts
- **Structured Recommendations**: Actionable improvements prioritized by impact

**Estimated Monthly Cost**: $5-15 for production deployment (Cloudflare only - free SEO APIs used)

---

## 2. Understanding Model Context Protocol (MCP)

### What is MCP?

MCP is an **open-source standard** for connecting AI applications to external systems. It provides a standardized way for AI assistants (like Claude, ChatGPT) to:
- Access external data sources (databases, APIs, files)
- Use tools (search engines, calculators, APIs)
- Execute workflows (specialized prompts)

### Key MCP Concepts

**Three Main Types of Capabilities:**

1. **Tools**: Functions that LLMs can call (with user approval) - validation, checking, analysis
2. **Resources**: File-like data that can be read by clients - documentation, best practices
3. **Prompts**: Pre-written templates for specific tasks - SEO guidelines, checklists

### MCP Architecture

```
LLM Client <--> MCP Server <--> External Systems/APIs
     |
  JSON-RPC over:
  - stdio (local)
  - Streamable HTTP (remote) <-- current standard
  - SSE/HTTP (remote, legacy/deprecated)
```

**Remote MCP Servers**: Hosted on internet vs local servers, accessible from any MCP client with an internet connection. Connect via Custom Connectors in clients like Claude.

### MCP Authentication

MCP supports **OAuth 2.1** for authentication on remote servers. For our SEO validation server:
- **Phase 1 (MVP)**: API key-based authentication via HTTP headers
- **Phase 2**: Full OAuth 2.1 flow with token refresh for enterprise clients
- Remote servers MUST implement authentication to prevent unauthorized access

### Tool Annotations

MCP tools support annotations that help clients understand tool behavior:

```typescript
{
  annotations: {
    readOnlyHint: true,      // Tool doesn't modify anything (all our tools are read-only)
    destructiveHint: false,  // Tool doesn't destroy data
    idempotentHint: true,    // Same input = same output
    openWorldHint: true,     // Tool accesses external URLs
  }
}
```

### Official Documentation & SDKs

- **Main Documentation**: https://modelcontextprotocol.io
- **TypeScript SDK**: https://github.com/modelcontextprotocol/typescript-sdk
- **Quickstart Guide**: https://modelcontextprotocol.io/docs/develop/build-server.md
- **Reference Servers**: https://github.com/modelcontextprotocol/servers
- **Inspiration**: Context7 MCP (documentation-focused approach)

---

## 3. Core Philosophy & Design Principles

### 3.1 Primary Goal

Provide LLMs with **comprehensive SEO validation tools** and **authoritative best practices documentation** to enable accurate, actionable SEO recommendations.

### 3.2 Design Principles

1. **Validation-First**: Every SEO aspect should be validated with clear pass/fail criteria
2. **Framework-Aware**: Understand modern frameworks (Next.js, Nuxt, React, etc.) and their SEO requirements
3. **Actionable Recommendations**: Not just identify problems, but provide specific, prioritized fixes
4. **Educational**: Help LLMs understand *why* certain practices are important
5. **Performance-Conscious**: Optimize for Core Web Vitals and modern SEO ranking factors
6. **Accessibility-Integrated**: SEO and accessibility go hand-in-hand (semantic HTML, ARIA, alt text)
7. **Security-First**: Protect against SSRF, respect Cloudflare Workers limits, sanitize all inputs

### 3.3 Key Differentiators

- **Zero external API costs** (uses free APIs like PageSpeed Insights, structured data validators)
- **Framework-specific insights** (Next.js metadata, Nuxt SEO hooks, React Helmet patterns)
- **Real-time validation** (checks live websites, not cached data)
- **Checklist-based approach** (comprehensive SEO audits with clear pass/fail)
- **Best practices as MCP Resources** (guides for LLMs to reference)
- **Prompt templates as MCP Prompts** (pre-built audit workflows)
- **Modern SEO standards** (E-E-A-T, INP, mobile-first indexing, AI content guidelines)

---

## 4. SEO Validation Tool Categories

### 4.1 Technical SEO Validation

**Core Technical Checks:**
- Meta tags validation (title, description, og tags, twitter cards)
- Structured data validation (JSON-LD, Schema.org, microdata)
- Canonical URL validation (self-referencing, HTTP redirects)
- Robots.txt validation (syntax, directives, sitemap location)
- Sitemap validation (XML format, URLs, last modified dates)
- Heading structure (H1-H6 hierarchy, keyword usage)
- Image optimization (alt text, file size, formats, lazy loading)
- URL structure (length, special characters, readability)
- Hreflang validation (international SEO, language targeting)
- IndexNow protocol support (instant indexing)

**Framework-Specific Checks:**
- Next.js: Metadata API, Image optimization, dynamic routing, `generateMetadata`
- React: Helmet usage, client-side rendering SEO, SSR detection
- Nuxt: useHead, useSeoMeta, SEO modules, sitemap generation
- Vue: meta tags, SSR configuration
- SvelteKit: page data, metadata hooks

---

### 4.2 Performance & Speed Optimization

**Core Web Vitals Validation (Updated March 2024):**
- **LCP** (Largest Contentful Paint) - target < 2.5s (good), < 1.8s (excellent)
- **INP** (Interaction to Next Paint) - target < 200ms (good), < 100ms (excellent) -- **replaced FID**
- **CLS** (Cumulative Layout Shift) - target < 0.1 (good), < 0.05 (excellent)
- **TTFB** (Time to First Byte) - target < 800ms (good), < 400ms (excellent)

> **Note**: FID (First Input Delay) was deprecated by Google in March 2024 and replaced with INP (Interaction to Next Paint). INP measures responsiveness across the entire page lifecycle, not just the first interaction.

**Performance Analysis:**
- Resource loading (JS bundle size, CSS optimization, image compression)
- Caching strategy (browser caching, CDN usage, service workers)
- JavaScript execution (blocking vs. async, lazy loading, code splitting)
- Critical rendering path (above-the-fold content priority)

**Tools:**
- PageSpeed Insights API integration (free, no API key required for basic usage)
- Lighthouse-based analysis
- Web Vitals monitoring recommendations

---

### 4.3 Content & Semantic SEO

**Content Validation:**
- Keyword density analysis (optimal 1-2% density)
- Content length recommendations (minimum 300 words, ideal 1000+ words)
- Internal linking structure (anchor text variety, link depth)
- Duplicate content detection (canonicals, similar content)
- Readability scores (Flesch-Kincaid, Gunning Fog)
- TF-IDF analysis for keyword relevance
- Entity extraction for semantic SEO
- Content gap analysis against competitors

**E-E-A-T Assessment (Experience, Expertise, Authoritativeness, Trustworthiness):**
- Author information presence
- About page / contact page existence
- Trust signals (privacy policy, terms of service)
- Content attribution and sourcing
- AI content disclosure (Google's AI content guidelines)

**Semantic HTML:**
- Proper heading hierarchy (single H1, logical H2-H6 structure)
- Semantic elements (article, section, nav, main, footer)
- ARIA landmarks (role attributes, landmarks for screen readers)
- Alt text validation (all images have descriptive alt text)

---

### 4.4 Accessibility & UX

**WCAG Compliance:**
- Color contrast ratios (WCAG AA minimum 4.5:1, AAA 7:1)
- Keyboard navigation (all interactive elements accessible)
- Screen reader compatibility (ARIA labels, roles)
- Focus management (visible focus indicators, logical tab order)

**UX Checks:**
- Mobile responsiveness (viewport meta tag, touch targets > 44x44px)
- Mobile-first indexing readiness (Google indexes mobile version first)
- Font legibility (minimum 16px, adequate line height)
- Navigation clarity (clear menus, breadcrumb structure)
- No intrusive interstitials (Google Page Experience signal)

---

### 4.5 Link & Authority

**Internal Linking:**
- Broken link detection (404 status on internal links)
- Orphan page identification (no internal links pointing to page)
- Link depth analysis (clicks from homepage, max 3-4 levels)
- Internal link graph analysis

**External Factors:**
- Backlink quality assessment (domain relevance, link equity)
- Social signals (social meta tags, share buttons)
- Domain authority estimation (age, HTTPS, TLD factors)

---

### 4.6 Schema & Structured Data

**Validation:**
- JSON-LD syntax checking
- Schema.org type validation (Article, Product, LocalBusiness, etc.)
- Required property presence (name, description, image)
- Rich snippet eligibility (review stars, price, availability)

**Generation:**
- Automatic schema suggestions based on content
- Testing tool implementation (Rich Results Test)
- Multiple schema types per page support

---

### 4.7 International SEO

**Hreflang Validation:**
- Correct hreflang tag implementation
- Bidirectional references (page A references page B and vice versa)
- x-default fallback presence
- Language/region code validation (ISO 639-1 / ISO 3166-1)
- Consistency between HTML tags, HTTP headers, and sitemap

---

## 5. Cloudflare Workers Setup with TypeScript

### Prerequisites

- **Node.js**: v18 or higher required
- **Wrangler CLI**: Official Cloudflare Workers CLI (v3+)
- **TypeScript**: For type safety and better developer experience
- **Cloudflare Account**: Free account with Workers subscription

### Important: Cloudflare Workers Limits

Be aware of these limits when designing tools:

| Limit | Free Plan | Paid Plan |
|-------|-----------|-----------|
| CPU time per request | 10ms | 30 seconds |
| Memory | 128MB | 128MB |
| Subrequests (fetch calls) | 50 | 50 |
| Request body size | 100MB | 100MB |
| Script size | 1MB | 10MB |

**Critical**: The 50 subrequest limit per invocation means the `full_seo_audit` tool must batch and optimize fetch calls carefully. Consider splitting into multiple sequential tool calls instead of one massive audit.

### Installation & Setup

```bash
# Install Wrangler CLI
npm install -g wrangler

# Login to Cloudflare
wrangler login

# Create new Workers project
wrangler init seo-validation-server
```

### Configuration (wrangler.toml)

```toml
name = "seo-validation-server"
main = "src/index.ts"
compatibility_date = "2025-01-01"
compatibility_flags = ["nodejs_compat"]

# Environment configuration
[vars]
ENVIRONMENT = "production"

# Secrets (manage with: wrangler secret put)
# SENTRY_DSN = ""

# Build configuration
[build]
command = "npm run build"

# Deploy configuration
[env.production]
routes = [
  { pattern = "https://seo.yourdomain.com/*", zone_name = "your-domain" }
]

[env.staging]
name = "seo-validation-staging"
routes = [
  { pattern = "https://seo-staging.yourdomain.com/*", zone_name = "staging-domain" }
]

# Required for version tracking in Sentry
[version_metadata]
binding = "CF_VERSION_METADATA"

# KV Namespace for caching validation results
[[kv_namespaces]]
binding = "VALIDATION_CACHE"
id = "validation_cache"

# KV Namespace for rate limiting
[[kv_namespaces]]
binding = "RATE_LIMITS"
id = "rate_limits"
```

### TypeScript Configuration (tsconfig.json)

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "lib": ["ES2022"],
    "moduleResolution": "bundler",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "allowSyntheticDefaultImports": true,
    "isolatedModules": true,
    "types": ["@cloudflare/workers-types"]
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules"]
}
```

### Key Cloudflare Workers Features for SEO Validation

- **Global Edge Deployment**: Fast, low latency worldwide (300+ locations) - crucial for real-time website validation
- **Serverless**: Pay-per-request, no server management overhead
- **HTMLRewriter**: Built-in streaming HTML parser - perfect for SEO validation without external dependencies
- **KV Storage**: Cache validation results (TTL-based), rate limiting to prevent abuse
- **Cron Triggers**: Scheduled re-validations of websites

---

## 6. Sentry Integration with Cloudflare Workers

### Step 1: Installation

```bash
npm install @sentry/cloudflare --save
```

### Step 2: Configuration Requirements

Sentry requires specific Cloudflare Workers compatibility flags. Use **one** of the following:

```toml
# wrangler.toml - Option A (recommended)
compatibility_flags = ["nodejs_compat"]

# Required for version tracking in Sentry
[version_metadata]
binding = "CF_VERSION_METADATA"
```

```toml
# wrangler.toml - Option B (alternative)
compatibility_flags = ["nodejs_als"]

[version_metadata]
binding = "CF_VERSION_METADATA"
```

Or in JSON format:

```json
// wrangler.json
{
  "compatibility_flags": ["nodejs_compat"],
  "version_metadata": {
    "binding": "CF_VERSION_METADATA"
  }
}
```

> **Note**: Either `nodejs_compat` or `nodejs_als` compatibility flag is required. `nodejs_compat` is recommended as it provides broader Node.js API compatibility.

### Step 3: Configure the Sentry DSN

Add your Sentry DSN as a secret in your Cloudflare Workers environment:

```bash
npx wrangler secret put SENTRY_DSN
```

Or add it to your `wrangler.toml` / `wrangler.json` vars (not recommended for production — use secrets instead).

### Step 4: Sentry Setup (src/index.ts)

Wrap your handler with `Sentry.withSentry()` to automatically capture errors, traces, and logs:

```typescript
import * as Sentry from "@sentry/cloudflare";

export default Sentry.withSentry(
  (env: Env) => {
    const { id: versionId } = env.CF_VERSION_METADATA;

    return {
      dsn: env.SENTRY_DSN,
      release: versionId,
      environment: env.ENVIRONMENT,

      // Send user IP and request headers for better debugging
      sendDefaultPii: true,

      // Enable logs to be sent to Sentry
      enableLogs: true,

      // Set tracesSampleRate to 1.0 to capture 100% of spans for tracing
      tracesSampleRate: 1.0,

      // Sample 10% of transactions for performance profiling
      profilesSampleRate: 0.1,
    };
  },
  {
    async fetch(request, env, ctx) {
      // Start a transaction for each request
      return Sentry.startSpan(
        {
          op: "mcp.request",
          name: request.method,
        },
        async () => {
          const response = await handleMCPRequest(request, env);
          return response;
        },
      );
    },
  } satisfies ExportedHandler<Env>,
);
```

> **Important**: Do NOT use `new Sentry.BrowserTracing()` — that is a browser-only integration. The `@sentry/cloudflare` package handles tracing natively for Workers without additional integrations.

> **TypeScript Note**: The `satisfies ExportedHandler<Env>` pattern ensures type safety for the handler object while allowing Sentry's `withSentry` wrapper to infer the correct types.

### Step 5: Verification

Add a test route to verify Sentry is working correctly after deployment:

```typescript
// Inside your fetch handler, add a test route:
if (new URL(request.url).pathname === "/debug-sentry") {
  // Log a message to Sentry Logs
  Sentry.logger.info("Sentry logger works!", { tag: "test" });

  // Capture a metric
  Sentry.metrics.count("debug_sentry_hit", 1);

  // Throw a test error to verify error reporting
  throw new Error("My first Sentry error!");
}
```

After deploying, visit `https://your-worker.your-domain.workers.dev/debug-sentry` to trigger a test error. Check your Sentry dashboard to confirm:

1. The error "My first Sentry error!" appears in **Issues**
2. The log "Sentry logger works!" appears in **Logs**
3. The metric `debug_sentry_hit` appears in **Metrics**

> **Remember**: Remove or guard the `/debug-sentry` route before production deployment.

### Known Limitation: Cloudflare Workers Timing

Server-side spans will display `0ms` for their durations in Sentry. In Cloudflare Workers runtime, `performance.now()` and `Date.now()` only advance after I/O occurs. CPU-bound operations will show zero duration. This is a security measure to mitigate timing attacks.

This is **expected behavior** and affects all frameworks deployed to Cloudflare Workers.

### Sentry Features for Production Monitoring

- **Error Tracking**: Automatic error capture, grouping, and alerting
- **Performance Monitoring**: Traces, spans, and performance metrics
- **Release Tracking**: Track deployments via CF_VERSION_METADATA binding
- **Custom Tags**: Filter errors by validation type, framework, environment
- **Custom Metrics**: Track validation scores, cache hit rates, tool usage via `Sentry.metrics.count()`, `Sentry.metrics.distribution()`, etc.
- **Breadcrumbs**: Track validation flow through the application
- **Structured Logging**: Use `Sentry.logger.info()`, `Sentry.logger.warn()`, `Sentry.logger.error()` for structured log capture in Sentry Logs

### Cloudflare-Specific Features

The `@sentry/cloudflare` SDK automatically provides:

- **Cloudflare Workers context**: Captures worker name, route, and environment info
- **Request data**: Captures request URL, headers, method, and query parameters
- **Version metadata**: Tracks deployments via `CF_VERSION_METADATA` binding for release tracking
- **Logging Integrations**: Sentry's `enableLogs: true` option captures structured logs that appear in the Sentry Logs view, separate from breadcrumbs — useful for debugging production issues without cluttering error tracking

---

## 7. MCP Server Implementation Pattern

### Using TypeScript SDK

```bash
npm install @modelcontextprotocol/sdk zod@3
```

### Basic Server Structure

```typescript
// src/server.ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

const server = new McpServer({
  name: "seo-validation",
  version: "1.0.0",
});

// Register a validation tool
server.tool(
  "validate_meta_tags",
  "Validate meta tags (title, description, Open Graph, Twitter Cards) and provide recommendations",
  {
    url: z.string().url().describe("URL to validate"),
  },
  async ({ url }) => {
    const results = await validateMetaTags(url);

    return {
      content: [
        {
          type: "text",
          text: formatMetaTagResults(results),
        },
        {
          type: "text",
          text: JSON.stringify(results, null, 2),
        },
      ],
    };
  },
);

// Register MCP Resources (best practices documentation)
server.resource(
  "seo-best-practices",
  "seo://best-practices/meta-tags",
  {
    description: "Meta tags best practices guide for SEO",
    mimeType: "text/markdown",
  },
  async () => ({
    contents: [
      {
        uri: "seo://best-practices/meta-tags",
        mimeType: "text/markdown",
        text: META_TAGS_BEST_PRACTICES, // imported from resources/
      },
    ],
  }),
);

// Register MCP Prompts (audit templates)
server.prompt(
  "full-seo-audit",
  "Run a comprehensive SEO audit on a given URL",
  {
    url: z.string().url().describe("URL to audit"),
  },
  async ({ url }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `Please run a comprehensive SEO audit on ${url}. Use the following tools in order:
1. validate_meta_tags - Check all meta tags
2. validate_structured_data - Check JSON-LD and Schema.org
3. technical_seo_audit - Check robots.txt, sitemap, canonicals
4. validate_performance - Check Core Web Vitals
5. validate_accessibility - Check WCAG compliance

After running all tools, provide a prioritized summary of findings with actionable recommendations.`,
        },
      },
    ],
  }),
);
```

### Important: Logging Best Practices

**For Streamable HTTP-based servers**: Use `console.log()` safely
**For stdio-based servers**: Use `console.error()` (stderr) only

```typescript
// BAD for stdio transport - writes to stdout (breaks MCP protocol)
console.log("Server started");

// GOOD - writes to stderr (safe for all transports)
console.error("Server started");
```

### Transport: Streamable HTTP (Current Standard)

```typescript
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

// In Cloudflare Workers fetch handler
export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === "/health") {
      return new Response(JSON.stringify({
        status: "healthy",
        timestamp: new Date().toISOString(),
        version: "1.0.0",
      }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    // MCP endpoint using Streamable HTTP transport
    if (url.pathname === "/mcp") {
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined, // stateless mode for Cloudflare Workers
      });

      await server.connect(transport);
      return transport.handleRequest(request);
    }

    return new Response("Not Found", { status: 404 });
  },
};
```

> **Note**: SSE transport (`SSEServerTransport`) is deprecated in favor of Streamable HTTP. New implementations should use `StreamableHTTPServerTransport`.

### Structured Error Responses

All tools should return consistent error structures:

```typescript
// Standard error response format
function toolError(message: string, details?: Record<string, unknown>) {
  return {
    isError: true,
    content: [
      {
        type: "text" as const,
        text: JSON.stringify({
          error: message,
          ...(details && { details }),
          timestamp: new Date().toISOString(),
        }, null, 2),
      },
    ],
  };
}

// Usage in tool handlers
server.tool("validate_meta_tags", /* ... */, async ({ url }) => {
  try {
    const results = await validateMetaTags(url);
    return { content: [{ type: "text", text: formatResults(results) }] };
  } catch (error) {
    if (error instanceof SSRFError) {
      return toolError("URL blocked for security reasons", { url });
    }
    if (error instanceof TimeoutError) {
      return toolError("Request timed out", { url, timeout: "10s" });
    }
    return toolError("Validation failed", { url, message: error.message });
  }
});
```

---

## 8. Recommended Architecture

### Project Structure

```
seo-validation-server/
├── src/
│   ├── index.ts              # Main entry point with Sentry wrapper
│   ├── server.ts             # MCP server setup (tools, resources, prompts)
│   ├── tools/                # SEO validation tool implementations
│   │   ├── meta-tags.ts        # Meta tag validation
│   │   ├── structured-data.ts  # JSON-LD/Schema.org validation
│   │   ├── technical-seo.ts    # Robots, sitemap, canonical validation
│   │   ├── performance.ts      # Core Web Vitals, speed optimization
│   │   ├── accessibility.ts    # WCAG, ARIA, semantic HTML
│   │   ├── content.ts          # Content analysis, readability, keyword density
│   │   ├── international.ts    # Hreflang, language targeting
│   │   ├── framework/          # Framework-specific validators
│   │   │   ├── nextjs.ts
│   │   │   ├── react.ts
│   │   │   ├── nuxt.ts
│   │   │   ├── vue.ts
│   │   │   └── sveltekit.ts
│   │   └── full-audit.ts      # Comprehensive audit tool
│   ├── lib/
│   │   ├── validators/         # Reusable validation functions
│   │   │   ├── html.ts
│   │   │   ├── schema.ts
│   │   │   ├── lighthouse.ts
│   │   │   └── wcag.ts
│   │   ├── cache.ts           # KV cache for validation results
│   │   ├── fetch.ts           # Website fetching with SSRF protection
│   │   ├── rate-limiter.ts    # Rate limiting with standard headers
│   │   ├── errors.ts          # Structured error responses
│   │   └── security.ts        # SSRF protection, input sanitization
│   ├── resources/             # MCP Resources (best practices docs)
│   │   ├── index.ts             # Resource registration
│   │   ├── best-practices.md
│   │   ├── framework-seo.md
│   │   ├── meta-tags-guide.md
│   │   ├── structured-data-guide.md
│   │   ├── performance-guide.md
│   │   ├── accessibility-guide.md
│   │   └── eeat-guide.md
│   ├── prompts/               # MCP Prompts (audit templates)
│   │   ├── index.ts             # Prompt registration
│   │   ├── full-audit.ts
│   │   ├── quick-check.ts
│   │   └── framework-audit.ts
│   ├── types/
│   │   ├── env.ts               # Cloudflare Workers Env interface
│   │   ├── validation.types.ts
│   │   └── seo.types.ts
│   └── middleware/
│       ├── auth.ts            # API key / OAuth authentication
│       └── sentry.ts          # Sentry error capture helpers
├── tests/
│   ├── unit/
│   │   ├── validators/
│   │   │   ├── meta-tags.test.ts
│   │   │   ├── structured-data.test.ts
│   │   │   └── accessibility.test.ts
│   │   ├── security.test.ts
│   │   └── cache.test.ts
│   ├── integration/
│   │   ├── tools.test.ts
│   │   └── mcp-protocol.test.ts
│   └── fixtures/
│       ├── valid-html.html
│       ├── broken-seo.html
│       └── nextjs-page.html
├── .github/
│   └── workflows/
│       ├── ci.yml             # Lint, type-check, test on PR
│       ├── deploy-staging.yml # Auto-deploy to staging on merge
│       └── deploy-prod.yml   # Manual promote to production
├── wrangler.toml
├── tsconfig.json
├── vitest.config.ts
├── package.json
└── server.json                # MCP Registry metadata
```

### Key Design Patterns

#### 8.1 HTML Parsing Strategy

Cloudflare Workers has no DOM. We use two parsing approaches:

```typescript
// Approach 1: Cloudflare HTMLRewriter (streaming, fast, built-in)
// Best for: extracting specific elements, simple checks
async function extractMetaTags(response: Response): Promise<MetaTag[]> {
  const tags: MetaTag[] = [];

  const rewriter = new HTMLRewriter()
    .on('meta', {
      element(el) {
        tags.push({
          name: el.getAttribute('name') || el.getAttribute('property') || '',
          content: el.getAttribute('content') || '',
        });
      },
    })
    .on('title', {
      text(text) {
        // capture title text
      },
    })
    .on('link[rel="canonical"]', {
      element(el) {
        tags.push({ name: 'canonical', content: el.getAttribute('href') || '' });
      },
    });

  await rewriter.transform(response).text();
  return tags;
}

// Approach 2: cheerio (full DOM parsing, npm package)
// Best for: complex queries, heading hierarchy, link analysis
import * as cheerio from 'cheerio';

async function analyzeHeadingStructure(html: string): Promise<HeadingAnalysis> {
  const $ = cheerio.load(html);
  const headings = $('h1, h2, h3, h4, h5, h6').toArray().map(el => ({
    level: parseInt(el.tagName[1]),
    text: $(el).text().trim(),
  }));

  return validateHeadingHierarchy(headings);
}
```

**When to use which:**

| Use Case | HTMLRewriter | cheerio |
|----------|-------------|---------|
| Extract meta tags | Yes | Yes |
| Heading hierarchy analysis | No | Yes |
| Link graph analysis | No | Yes |
| Streaming (low memory) | Yes | No |
| Complex CSS selectors | No | Yes |
| Script size impact | None (built-in) | ~200KB |

#### 8.2 SSRF Protection

```typescript
// src/lib/security.ts

const BLOCKED_HOSTNAMES = [
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  'metadata.google.internal',
  '169.254.169.254', // AWS/GCP metadata
];

const BLOCKED_PROTOCOLS = ['file:', 'ftp:', 'data:', 'javascript:'];

const MAX_REDIRECTS = 5;
const FETCH_TIMEOUT_MS = 10_000;

export class SSRFError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SSRFError';
  }
}

export function validateUrl(input: string): URL {
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    throw new SSRFError(`Invalid URL: ${input}`);
  }

  // Block dangerous protocols
  if (BLOCKED_PROTOCOLS.includes(url.protocol)) {
    throw new SSRFError(`Blocked protocol: ${url.protocol}`);
  }

  // Only allow http/https
  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new SSRFError(`Only HTTP/HTTPS allowed, got: ${url.protocol}`);
  }

  // Block private/internal hostnames
  if (BLOCKED_HOSTNAMES.includes(url.hostname)) {
    throw new SSRFError(`Blocked hostname: ${url.hostname}`);
  }

  // Block private IP ranges
  if (isPrivateIP(url.hostname)) {
    throw new SSRFError(`Blocked private IP: ${url.hostname}`);
  }

  return url;
}

function isPrivateIP(hostname: string): boolean {
  const parts = hostname.split('.').map(Number);
  if (parts.length !== 4 || parts.some(p => isNaN(p))) return false;

  // 10.0.0.0/8
  if (parts[0] === 10) return true;
  // 172.16.0.0/12
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  // 192.168.0.0/16
  if (parts[0] === 192 && parts[1] === 168) return true;

  return false;
}

export async function safeFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const validatedUrl = validateUrl(url);

  let redirectCount = 0;
  let currentUrl = validatedUrl.toString();

  while (redirectCount < MAX_REDIRECTS) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      const response = await fetch(currentUrl, {
        ...options,
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'User-Agent': 'SEO-Validation-MCP/1.0',
          ...options.headers,
        },
      });

      // Handle redirects with SSRF check on each hop
      if ([301, 302, 303, 307, 308].includes(response.status)) {
        const location = response.headers.get('location');
        if (!location) throw new Error('Redirect without Location header');

        currentUrl = new URL(location, currentUrl).toString();
        validateUrl(currentUrl); // SSRF check on redirect target
        redirectCount++;
        continue;
      }

      return response;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw new Error(`Too many redirects (max ${MAX_REDIRECTS})`);
}
```

#### 8.3 Modular Validators

```typescript
// Base validator interface
interface Validator<T> {
  validate(data: T): Promise<ValidationResult>;
  name: string;
  category: ValidationCategory;
}

type ValidationCategory = 'technical' | 'performance' | 'accessibility' | 'content';

interface ValidationResult {
  passed: boolean;
  issues: ValidationIssue[];
  warnings: ValidationIssue[];
  score: number; // 0-100
  recommendations: Recommendation[];
}

interface ValidationIssue {
  severity: 'critical' | 'warning' | 'info';
  message: string;
  element?: string;
  line?: number;
}

interface Recommendation {
  priority: 'high' | 'medium' | 'low';
  category: ValidationCategory;
  message: string;
  impact: string;
  howToFix: string;
}

// Chain validators together
async function runValidationPipeline<T>(
  data: T,
  validators: Validator<T>[]
): Promise<ValidationResult> {
  const results = await Promise.all(
    validators.map(v => v.validate(data))
  );

  return aggregateResults(results);
}
```

#### 8.4 Caching Validation Results

```typescript
interface CacheEntry {
  data: ValidationResult;
  timestamp: number;
  ttl: number;
}

async function getCachedValidation(
  env: Env,
  url: string
): Promise<ValidationResult | null> {
  const cached = await env.VALIDATION_CACHE.get(`validation:${url}`);
  if (!cached) return null;

  const entry: CacheEntry = JSON.parse(cached);
  if (Date.now() > entry.timestamp + entry.ttl) {
    await env.VALIDATION_CACHE.delete(`validation:${url}`);
    return null;
  }

  return entry.data;
}

async function setCachedValidation(
  env: Env,
  url: string,
  result: ValidationResult,
  ttl: number = 3600000 // 1 hour cache
): Promise<void> {
  const entry: CacheEntry = {
    data: result,
    timestamp: Date.now(),
    ttl,
  };
  await env.VALIDATION_CACHE.put(
    `validation:${url}`,
    JSON.stringify(entry),
    { expirationTtl: ttl / 1000 }
  );
}

// Cache TTL strategy:
// - Meta tags: 1 hour (frequent updates)
// - Structured data: 1 hour
// - Technical audit: 6 hours (slower changes)
// - Performance: 1 hour (Core Web Vitals fluctuate)
// - Accessibility: 6 hours (content rarely changes)
```

#### 8.5 Framework Detection

```typescript
async function detectFramework(html: string): Promise<Framework> {
  // Check for framework signatures in rendered HTML
  if (html.includes('__NEXT_DATA__') || html.includes('/_next/')) return 'nextjs';
  if (html.includes('__NUXT__') || html.includes('/_nuxt/')) return 'nuxt';
  if (html.includes('__SVELTEKIT__')) return 'sveltekit';
  if (html.includes('data-reactroot') || html.includes('__REACT_')) return 'react';
  if (html.includes('data-v-') || html.includes('data-vue')) return 'vue';
  if (html.includes('ng-version') || html.includes('ng-app')) return 'angular';
  if (html.includes('__GATSBY')) return 'gatsby';
  if (html.includes('__REMIX')) return 'remix';

  return 'generic';
}

type Framework =
  | 'nextjs' | 'nuxt' | 'sveltekit' | 'react'
  | 'vue' | 'angular' | 'gatsby' | 'remix' | 'generic';
```

#### 8.6 Rate Limiting with Standard Headers

```typescript
interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetTime: number; // Unix timestamp in seconds
}

async function checkRateLimit(
  env: Env,
  clientId: string,
  limit: number = 60,
  windowMs: number = 60_000
): Promise<RateLimitResult> {
  const key = `ratelimit:${clientId}`;
  const entry = await env.RATE_LIMITS.get(key);
  const now = Date.now();

  if (!entry) {
    const resetTime = Math.ceil((now + windowMs) / 1000);
    await env.RATE_LIMITS.put(key, JSON.stringify({
      count: 1,
      resetTime: now + windowMs,
    }), { expirationTtl: Math.ceil(windowMs / 1000) });

    return { allowed: true, limit, remaining: limit - 1, resetTime };
  }

  const data = JSON.parse(entry);

  if (now > data.resetTime) {
    const resetTime = Math.ceil((now + windowMs) / 1000);
    await env.RATE_LIMITS.put(key, JSON.stringify({
      count: 1,
      resetTime: now + windowMs,
    }), { expirationTtl: Math.ceil(windowMs / 1000) });

    return { allowed: true, limit, remaining: limit - 1, resetTime };
  }

  if (data.count >= limit) {
    return {
      allowed: false,
      limit,
      remaining: 0,
      resetTime: Math.ceil(data.resetTime / 1000),
    };
  }

  data.count++;
  await env.RATE_LIMITS.put(key, JSON.stringify(data));

  return {
    allowed: true,
    limit,
    remaining: limit - data.count,
    resetTime: Math.ceil(data.resetTime / 1000),
  };
}

// Apply rate limit headers to response
function applyRateLimitHeaders(
  response: Response,
  rateLimit: RateLimitResult
): Response {
  const headers = new Headers(response.headers);
  headers.set('X-RateLimit-Limit', String(rateLimit.limit));
  headers.set('X-RateLimit-Remaining', String(rateLimit.remaining));
  headers.set('X-RateLimit-Reset', String(rateLimit.resetTime));

  if (!rateLimit.allowed) {
    headers.set('Retry-After', String(rateLimit.resetTime - Math.ceil(Date.now() / 1000)));
  }

  return new Response(response.body, {
    status: rateLimit.allowed ? response.status : 429,
    headers,
  });
}
```

#### 8.7 Error Handling with Sentry

```typescript
async function withSentryCapture<T>(
  validationType: string,
  url: string,
  fn: () => Promise<T>
): Promise<T> {
  return Sentry.startSpan(
    {
      op: "seo.validation",
      name: validationType,
    },
    async () => {
      Sentry.setTags({
        validation_type: validationType,
        url_domain: new URL(url).hostname,
      });

      try {
        const result = await fn();

        // Track validation score as custom metric
        if (result && typeof result === 'object' && 'score' in result) {
          Sentry.metrics.gauge(
            "validation_score",
            (result as any).score,
            {
              tags: {
                type: validationType,
                passed: String((result as any).passed),
              },
            }
          );
        }

        return result;
      } catch (error) {
        Sentry.captureException(error, {
          tags: {
            operation: validationType,
          },
          contexts: {
            validation: {
              type: validationType,
              url: url,
            },
          },
        });
        throw error;
      }
    }
  );
}
```

---

## 9. Tool Implementations (Priority Order)

### Tool 1: Meta Tags Validator

```typescript
server.tool(
  "validate_meta_tags",
  "Validate and analyze meta tags including title, description, Open Graph, Twitter Cards, and viewport. Provides framework-specific recommendations.",
  {
    url: z.string().url().describe("URL to validate"),
    framework: z.enum(["nextjs", "nuxt", "react", "vue", "sveltekit", "auto"]).default("auto")
      .describe("Framework for specific recommendations (auto-detect or specify)"),
  },
  async ({ url, framework }) => {
    return withSentryCapture("validate_meta_tags", url, async () => {
      // Fetch HTML with SSRF protection
      const response = await safeFetch(url);
      const html = await response.text();

      // Detect framework if auto
      const detectedFramework = framework === 'auto'
        ? await detectFramework(html)
        : framework;

      // Run validators
      const checks = await Promise.all([
        validateTitleTag(html),
        validateDescriptionTag(html),
        validateOpenGraph(html),
        validateTwitterCards(html),
        validateViewport(html),
        validateCanonical(html, url),
      ]);

      // Get framework-specific recommendations
      const frameworkRecs = getFrameworkRecommendations(detectedFramework, html);

      const result = {
        url,
        framework: detectedFramework,
        overall_score: calculateMetaScore(checks),
        checks,
        recommendations: [...checks.flatMap(c => c.recommendations), ...frameworkRecs],
      };

      return {
        content: [
          { type: "text", text: formatMetaValidationReport(result) },
          { type: "text", text: JSON.stringify(result, null, 2) },
        ],
      };
    });
  },
);
```

### Tool 2: Structured Data Validator

```typescript
server.tool(
  "validate_structured_data",
  "Validate JSON-LD and Schema.org structured data for rich snippet eligibility. Checks required properties, data types, and Google Rich Results compatibility.",
  {
    url: z.string().url().describe("URL to validate"),
    checkRichSnippets: z.boolean().default(true)
      .describe("Test eligibility for Google rich results"),
  },
  async ({ url, checkRichSnippets }) => {
    return withSentryCapture("validate_structured_data", url, async () => {
      const response = await safeFetch(url);
      const html = await response.text();

      const jsonLdResults = await validateJsonLd(html);
      const schemaResults = await validateSchemaOrg(html);
      const schemaTypes = extractSchemaTypes(html);

      let richSnippetTests = null;
      if (checkRichSnippets) {
        richSnippetTests = await testRichSnippetEligibility(html, schemaTypes);
      }

      const result = {
        url,
        hasStructuredData: jsonLdResults.found || schemaResults.found,
        jsonLd: jsonLdResults,
        schemaOrg: schemaResults,
        schemaTypes,
        richSnippetTests,
        overall_score: calculateStructuredDataScore(jsonLdResults, schemaResults),
        recommendations: [
          ...jsonLdResults.recommendations,
          ...schemaResults.recommendations,
          ...(richSnippetTests?.recommendations || []),
        ],
      };

      return {
        content: [
          { type: "text", text: formatStructuredDataReport(result) },
          { type: "text", text: JSON.stringify(result, null, 2) },
        ],
      };
    });
  },
);
```

### Tool 3: Technical SEO Auditor

```typescript
server.tool(
  "technical_seo_audit",
  "Comprehensive technical SEO audit including robots.txt, sitemap, canonicals, HTTP headers, hreflang, and HTTPS validation.",
  {
    url: z.string().url().describe("URL to audit"),
    checkRobots: z.boolean().default(true).describe("Check robots.txt"),
    checkSitemap: z.boolean().default(true).describe("Check sitemap.xml"),
    checkCanonicals: z.boolean().default(true).describe("Check canonical URLs"),
    checkHeaders: z.boolean().default(true).describe("Check HTTP headers"),
    checkHreflang: z.boolean().default(false).describe("Check hreflang tags"),
  },
  async ({ url, checkRobots, checkSitemap, checkCanonicals, checkHeaders, checkHreflang }) => {
    return withSentryCapture("technical_seo_audit", url, async () => {
      const checks = [];

      // Note: mind the 50 subrequest limit per Cloudflare Workers invocation
      if (checkRobots) checks.push(await checkRobotsTxt(url));
      if (checkSitemap) checks.push(await checkSitemapXml(url));
      if (checkCanonicals) checks.push(await checkCanonicalUrls(url));
      if (checkHeaders) checks.push(await checkHttpHeaders(url));
      if (checkHreflang) checks.push(await checkHreflangTags(url));

      // Always check these
      checks.push(await checkHttps(url));
      checks.push(await checkMobileReadiness(url));

      const result = {
        url,
        timestamp: new Date().toISOString(),
        overall_score: calculateTechnicalSEOScore(checks),
        checks,
        critical_issues: checks.filter(c => c.severity === 'critical'),
        warnings: checks.filter(c => c.severity === 'warning'),
        recommendations: checks.flatMap(c => c.recommendations),
      };

      return {
        content: [
          { type: "text", text: formatTechnicalAuditReport(result) },
          { type: "text", text: JSON.stringify(result, null, 2) },
        ],
      };
    });
  },
);
```

### Tool 4: Performance & Core Web Vitals

```typescript
server.tool(
  "validate_performance",
  "Analyze Core Web Vitals (LCP, INP, CLS, TTFB) using PageSpeed Insights API. Provides optimization recommendations for both mobile and desktop.",
  {
    url: z.string().url().describe("URL to analyze"),
    strategy: z.enum(["mobile", "desktop"]).default("mobile")
      .describe("Google PageSpeed strategy (mobile recommended - Google uses mobile-first indexing)"),
  },
  async ({ url, strategy }) => {
    return withSentryCapture("validate_performance", url, async () => {
      // Use PageSpeed Insights API (free, no API key required)
      const psiResults = await fetchPageSpeedInsights(url, strategy);

      // Analyze Core Web Vitals (INP replaced FID in March 2024)
      const cwv = {
        lcp: analyzeLCP(psiResults),
        inp: analyzeINP(psiResults),
        cls: analyzeCLS(psiResults),
        ttfb: analyzeTTFB(psiResults),
      };

      const recommendations = generatePerformanceRecommendations(psiResults, cwv);

      const result = {
        url,
        strategy,
        coreWebVitals: cwv,
        scores: {
          performance: psiResults.lighthouseResult?.categories?.performance?.score || 0,
          seo: psiResults.lighthouseResult?.categories?.seo?.score || 0,
          accessibility: psiResults.lighthouseResult?.categories?.accessibility?.score || 0,
          bestPractices: psiResults.lighthouseResult?.categories?.['best-practices']?.score || 0,
        },
        opportunities: psiResults.lighthouseResult?.audits || [],
        recommendations,
      };

      return {
        content: [
          { type: "text", text: formatPerformanceReport(result) },
          { type: "text", text: JSON.stringify(result, null, 2) },
        ],
      };
    });
  },
);
```

### Tool 5: Accessibility Checker

```typescript
server.tool(
  "validate_accessibility",
  "WCAG 2.1 accessibility audit including semantic HTML, ARIA attributes, heading structure, alt text, form labels, and link text.",
  {
    url: z.string().url().describe("URL to validate"),
    wcagLevel: z.enum(["AA", "AAA"]).default("AA")
      .describe("WCAG conformance level to check against"),
  },
  async ({ url, wcagLevel }) => {
    return withSentryCapture("validate_accessibility", url, async () => {
      const response = await safeFetch(url);
      const html = await response.text();

      const checks = await Promise.all([
        checkSemanticHTML(html),
        checkARIALandmarks(html),
        checkAltText(html),
        checkFormLabels(html),
        checkHeadingStructure(html),
        checkLinkText(html),
        checkLanguageAttribute(html),
      ]);

      const result = {
        url,
        wcagLevel,
        overall_score: calculateAccessibilityScore(checks),
        checks,
        critical_issues: checks.filter(c => c.severity === 'critical'),
        warnings: checks.filter(c => c.severity === 'warning'),
        recommendations: checks.flatMap(c => c.recommendations),
      };

      return {
        content: [
          { type: "text", text: formatAccessibilityReport(result) },
          { type: "text", text: JSON.stringify(result, null, 2) },
        ],
      };
    });
  },
);
```

### Tool 6: Full SEO Audit (Comprehensive)

> **Note**: Due to Cloudflare Workers' 50 subrequest limit, this tool fetches HTML once and reuses it across validators. For very thorough audits, consider running individual tools separately.

```typescript
server.tool(
  "full_seo_audit",
  "Run a comprehensive SEO audit combining meta tags, structured data, technical SEO, performance, and accessibility. Returns prioritized recommendations. For thorough audits, consider running individual tools separately.",
  {
    url: z.string().url().describe("URL to audit"),
    includePerformance: z.boolean().default(true).describe("Include Core Web Vitals (uses PageSpeed Insights)"),
    includeAccessibility: z.boolean().default(true).describe("Include WCAG accessibility check"),
    includeTechnical: z.boolean().default(true).describe("Include robots.txt, sitemap, canonical checks"),
    includeContent: z.boolean().default(true).describe("Include content analysis"),
  },
  async ({ url, includePerformance, includeAccessibility, includeTechnical, includeContent }) => {
    return withSentryCapture("full_seo_audit", url, async () => {
      // Fetch HTML once and reuse (conserves subrequests)
      const response = await safeFetch(url);
      const html = await response.text();
      const framework = await detectFramework(html);

      const results = [];

      // Always run (no extra fetch needed - reuses html)
      results.push(await validateMetaTags(html, url));
      results.push(await validateStructuredData(html));

      if (includeTechnical) {
        // These require separate fetches (robots.txt, sitemap.xml)
        results.push(await checkRobotsTxt(url));
        results.push(await checkSitemapXml(url));
        results.push(await checkCanonicalUrls(html, url));
        results.push(await checkHttpHeaders(response.headers));
      }

      if (includePerformance) {
        // PageSpeed Insights API call (1 subrequest)
        results.push(await validatePerformance(url, 'mobile'));
      }

      if (includeAccessibility) {
        results.push(await validateAccessibility(html));
      }

      if (includeContent) {
        results.push(await validateContentSEO(html));
      }

      const audit = {
        url,
        framework,
        timestamp: new Date().toISOString(),
        overall_score: calculateOverallAuditScore(results),
        categories: {
          technical: results.filter(r => r.category === 'technical'),
          performance: results.filter(r => r.category === 'performance'),
          accessibility: results.filter(r => r.category === 'accessibility'),
          content: results.filter(r => r.category === 'content'),
        },
        critical_issues: results.flatMap(r => r.critical_issues || []),
        prioritized_recommendations: prioritizeByImpact(
          results.flatMap(r => r.recommendations)
        ),
      };

      return {
        content: [
          { type: "text", text: formatFullAuditReport(audit) },
          { type: "text", text: JSON.stringify(audit, null, 2) },
        ],
      };
    });
  },
);
```

---

## 10. SEO Best Practices Guide

These guides are served as **MCP Resources** so LLMs can reference them during conversations.

### 10.1 Meta Tags Best Practices

#### Title Tags

```
Length: 50-60 characters (displayed fully in Google)
Format: Primary Keyword | Secondary Keywords - Brand
Example: "SEO Best Practices for Modern Frameworks | YourBrand"

Dos:
- Include primary keyword at the beginning
- Make each page's title unique
- Include brand name for homepage only
- Use title case for readability

Don'ts:
- Don't duplicate title tags on multiple pages
- Don't stuff with keywords
- Don't use default titles like "Untitled" or "Home"
- Don't exceed 60 characters
```

#### Meta Description

```
Length: 150-160 characters (optimal for display)
Purpose: Encourage click-throughs from search results

Dos:
- Include primary keyword naturally
- Write for users, not search engines
- Include call-to-action when appropriate
- Make each page's description unique
- Match page content accurately

Don'ts:
- Don't use generic descriptions
- Don't stuff with keywords
- Don't duplicate across pages
- Don't exceed 160 characters
```

#### Open Graph Tags

```
Required Tags:
- og:title - Same as page title
- og:description - Brief description (2-4 sentences)
- og:type - website, article, video, etc.
- og:image - High-quality image (1200x630px minimum)
- og:url - Canonical URL

Recommended Tags:
- og:site_name - Brand/site name
- og:locale - Content language (en_US)
- article:author - For articles only
- article:published_time - For articles only

Dos:
- Use absolute URLs
- Test with Facebook Sharing Debugger
- Keep images under 5MB
- Use proper aspect ratio (1.91:1)
```

---

### 10.2 Structured Data Best Practices

```
JSON-LD and Schema.org Guidelines

When to Use:
- Products (e-commerce)
- Articles/Blog Posts
- Local Business
- Events
- Recipes
- Reviews/Ratings
- FAQs
- Videos
- How-To guides
- Breadcrumbs

Best Practices:
- Use JSON-LD format (Google's preferred format)
- Validate with Google Rich Results Test
- Keep data current and accurate
- Use most specific schema type available
- Include ALL required properties for your type
- Don't include misleading or fake structured data

Common Mistakes to Avoid:
- Missing required properties
- Incorrect data types (strings for dates, etc.)
- Duplicate structured data on same page
- Misleading information (fake reviews, wrong prices)
- Using deprecated schema types
```

---

### 10.3 Core Web Vitals Best Practices (Updated for INP)

```
Core Web Vitals Targets (2024+)

LCP (Largest Contentful Paint): < 2.5s (good), < 1.8s (excellent)
- Images: Use next-gen formats (WebP/AVIF), lazy load, preload critical
- Fonts: Preload critical fonts, use font-display: swap
- JavaScript: Reduce blocking scripts, code split, defer non-critical

INP (Interaction to Next Paint): < 200ms (good), < 100ms (excellent)
- Replaced FID in March 2024
- Measures responsiveness across ALL interactions, not just the first
- Break up long JavaScript tasks (> 50ms)
- Use web workers for heavy computation
- Minimize main thread work
- Use requestIdleCallback for non-critical work

CLS (Cumulative Layout Shift): < 0.1 (good), < 0.05 (excellent)
- Reserve space for images and ads (width/height attributes)
- Avoid injecting content above existing content
- Use CSS aspect-ratio for media
- Avoid dynamically injected banners/notifications

TTFB (Time to First Byte): < 800ms (good), < 400ms (excellent)
- Use CDN for static assets
- Enable HTTP/2 or HTTP/3
- Optimize server configuration
- Cache at edge (Cloudflare, Vercel, etc.)
```

---

### 10.4 E-E-A-T Guidelines (Experience, Expertise, Authoritativeness, Trustworthiness)

```
Google's Quality Rater Guidelines emphasize E-E-A-T for content quality.

Experience:
- First-hand experience with the topic
- Personal insights and original perspective
- Evidence of actual use/testing (for reviews)

Expertise:
- Author credentials visible on page
- Proper author bio with relevant qualifications
- Content demonstrates deep subject knowledge

Authoritativeness:
- Backlinks from authoritative sources
- Mentions and citations from industry leaders
- Clear "About" page with organizational details

Trustworthiness:
- HTTPS enabled
- Clear privacy policy and terms of service
- Contact information readily available
- Transparent about AI-generated content
- No misleading ads or dark patterns
- Factual, well-sourced content

Technical Implementation:
- Add author structured data (Person schema)
- Add Organization schema with logo
- Implement proper about/contact pages
- Use rel="author" for author attribution
```

---

### 10.5 Mobile-First Indexing

```
Google uses mobile version of pages for indexing and ranking.

Requirements:
- Responsive design (viewport meta tag required)
- Same content on mobile and desktop
- Same structured data on mobile and desktop
- Same meta tags (title, description) on mobile and desktop
- Images accessible on mobile with proper alt text
- Touch targets minimum 48x48px (Google recommends)
- No horizontal scrolling required
- Text readable without zooming (16px minimum)

Common Issues:
- Lazy-loaded content that doesn't load on mobile
- Mobile pages with less content than desktop
- Different URLs for mobile (m.example.com) without proper canonicalization
- Interstitials blocking mobile content
```

---

### 10.6 Framework-Specific Best Practices

#### Next.js

```
Metadata API (App Router):
- Use static metadata export for static pages
- Use generateMetadata() for dynamic routes
- Configure metadataBase in layout.ts for absolute URLs
- Use generateStaticParams() for static generation of dynamic routes

Image Optimization:
- Use next/image component (automatic WebP/AVIF)
- Set width/height to prevent CLS
- Use priority prop for above-the-fold images

Sitemap Generation:
- Use app/sitemap.ts for dynamic sitemaps
- Or use next-sitemap package

Don'ts:
- Don't use client-side only rendering for important pages
- Don't forget to add metadataBase
- Don't skip generateStaticParams for static pages
```

#### Nuxt

```
useHead / useSeoMeta composable:
- Use useSeoMeta() for type-safe meta tags
- Use useHead() for full head control
- Configure in nuxt.config.ts for global defaults

Key Modules:
- @nuxtjs/seo - all-in-one SEO module
- @nuxtjs/sitemap - automatic sitemap generation
- @nuxtjs/robots - robots.txt management
- nuxt-og-image - dynamic OG image generation

Don'ts:
- Don't forget to configure robots and sitemap modules
- Don't skip useSeoMeta for dynamic pages
```

---

### 10.7 Technical SEO Best Practices

#### Robots.txt

```
Purpose: Direct search engine crawlers

Best Practices:
- Place in root domain (example.com/robots.txt)
- Use proper syntax (robots.txt standard)
- Test with Google Robots Testing Tool
- Disallow admin areas and duplicates
- Always include Sitemap directive

Example:
  User-agent: *
  Allow: /
  Disallow: /admin/
  Disallow: /private/
  Disallow: /search?
  Sitemap: https://example.com/sitemap.xml
```

#### XML Sitemap

```
Best Practices:
- Keep under 50MB uncompressed
- Max 50,000 URLs per sitemap
- Use absolute URLs
- Include lastmod and changefreq
- Compress with gzip for large sitemaps
- List in robots.txt
- Submit to Google Search Console
```

#### Canonical URLs

```
Purpose: Prevent duplicate content issues

When to Use:
- Similar content at different URLs
- HTTP/HTTPS duplicates
- URL parameters create duplicates
- AMP pages
- Paginated content

Best Practices:
- Use absolute canonical URLs
- Self-referencing for canonical page
- Canonicalize to final URL after redirects
- Use HTTP 301 for permanently moved content
```

---

### 10.8 Accessibility Best Practices

```
WCAG 2.1 Guidelines for SEO

Why it Matters for SEO:
- Google considers accessibility in ranking
- Better UX = higher engagement metrics
- Screen readers parse semantic HTML for SEO

1. Semantic HTML:
- Use proper heading hierarchy (H1-H6)
- Use landmark roles (nav, main, article, footer)
- Use semantic elements (article, section, nav, aside)

2. Color Contrast:
- AA: 4.5:1 ratio minimum
- AAA: 7:1 ratio (strict)
- Test with contrast checker tools

3. Keyboard Accessibility:
- All interactive elements keyboard accessible
- Visible focus indicators
- Logical tab order
- Skip to main content link

4. ARIA Attributes:
- aria-label for form inputs
- aria-describedby for complex elements
- aria-hidden for decorative content
- role attributes for non-semantic elements
```

---

## 11. Deployment Strategy

### Cloudflare Workers Deployment

```bash
# Build project
npm run build

# Deploy to Cloudflare Workers
wrangler deploy

# Deploy to specific environment
wrangler deploy --env production
wrangler deploy --env staging
```

### Environment Configuration

```toml
# wrangler.toml
[env.production]
name = "seo-validation-production"
routes = [
  { pattern = "https://seo.yourdomain.com/*", zone_name = "your-domain" }
]

[env.staging]
name = "seo-validation-staging"
routes = [
  { pattern = "https://seo-staging.yourdomain.com/*", zone_name = "staging-domain" }
]
```

### Secrets Management

```bash
# Set secrets (never commit to code)
wrangler secret put SENTRY_DSN
wrangler secret put API_AUTH_KEY

# Set for specific environment
wrangler secret put SENTRY_DSN --env production
```

### Cron Triggers for Scheduled Tasks

```toml
# wrangler.toml
[triggers]
crons = ["0 */6 * * *"]  # Every 6 hours - refresh cached validations
```

```typescript
export default {
  async scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(refreshExpiredCaches(env));
  },

  async fetch(request: Request, env: Env, ctx: ExecutionContext) {
    // MCP server handler
  },
};
```

---

## 12. Publishing to MCP Registry

### Step 1: Create NPM Package

```json
{
  "name": "@your-org/seo-validation-server",
  "version": "1.0.0",
  "description": "Comprehensive SEO validation and analysis MCP server",
  "main": "dist/index.js",
  "type": "module",
  "scripts": {
    "build": "tsc",
    "dev": "wrangler dev",
    "deploy": "wrangler deploy",
    "test": "vitest run",
    "test:watch": "vitest",
    "lint": "eslint src/",
    "type-check": "tsc --noEmit"
  },
  "repository": {
    "type": "git",
    "url": "https://github.com/your-org/seo-validation-server.git"
  },
  "files": ["dist"]
}
```

### Step 2: Create server.json

```json
{
  "$schema": "https://static.modelcontextprotocol.io/schemas/server.schema.json",
  "name": "io.github.your-org/seo-validation-tools",
  "description": "SEO validation and analysis MCP server providing comprehensive audit tools, best practices documentation, and actionable recommendations",
  "version": "1.0.0",
  "repository": {
    "url": "https://github.com/your-org/seo-validation-server.git",
    "source": "github"
  },
  "packages": [
    {
      "registryType": "npm",
      "identifier": "@your-org/seo-validation-server",
      "version": "1.0.0",
      "transport": {
        "type": "streamablehttp"
      },
      "environmentVariables": [
        {
          "name": "SENTRY_DSN",
          "description": "Sentry DSN for error tracking and performance monitoring",
          "isRequired": false,
          "isSecret": true,
          "format": "string"
        }
      ]
    }
  ]
}
```

> **Note**: No external API keys required. All SEO validation uses free APIs (PageSpeed Insights) and direct HTML analysis.

### Step 3: Build, Publish, Register

```bash
# Build
npm run build

# Publish to NPM
npm publish --access public

# Install MCP Registry publisher
npm install -g @modelcontextprotocol/publisher

# Login and publish
mcp-publisher login github
mcp-publisher publish
```

---

## 13. Testing Strategy

### Testing Framework Setup

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'miniflare', // Cloudflare Workers test environment
    globals: true,
  },
});
```

### Unit Tests

```typescript
// tests/unit/validators/meta-tags.test.ts
import { describe, it, expect } from 'vitest';
import { validateTitleTag, validateDescriptionTag } from '../../../src/tools/meta-tags';

describe('Meta Tags Validator', () => {
  it('should pass for valid title tag', async () => {
    const html = '<html><head><title>SEO Best Practices Guide | YourBrand</title></head></html>';
    const result = await validateTitleTag(html);
    expect(result.passed).toBe(true);
    expect(result.score).toBeGreaterThan(80);
  });

  it('should fail for missing title tag', async () => {
    const html = '<html><head></head></html>';
    const result = await validateTitleTag(html);
    expect(result.passed).toBe(false);
    expect(result.issues).toHaveLength(1);
    expect(result.issues[0].severity).toBe('critical');
  });

  it('should warn for too-long title', async () => {
    const html = '<html><head><title>' + 'A'.repeat(70) + '</title></head></html>';
    const result = await validateTitleTag(html);
    expect(result.warnings).toHaveLength(1);
  });
});
```

### Security Tests

```typescript
// tests/unit/security.test.ts
import { describe, it, expect } from 'vitest';
import { validateUrl, SSRFError } from '../../src/lib/security';

describe('SSRF Protection', () => {
  it('should block localhost', () => {
    expect(() => validateUrl('http://localhost/admin')).toThrow(SSRFError);
  });

  it('should block private IPs', () => {
    expect(() => validateUrl('http://192.168.1.1')).toThrow(SSRFError);
    expect(() => validateUrl('http://10.0.0.1')).toThrow(SSRFError);
    expect(() => validateUrl('http://172.16.0.1')).toThrow(SSRFError);
  });

  it('should block metadata endpoints', () => {
    expect(() => validateUrl('http://169.254.169.254')).toThrow(SSRFError);
  });

  it('should block non-HTTP protocols', () => {
    expect(() => validateUrl('file:///etc/passwd')).toThrow(SSRFError);
    expect(() => validateUrl('ftp://example.com')).toThrow(SSRFError);
  });

  it('should allow valid HTTPS URLs', () => {
    expect(() => validateUrl('https://example.com')).not.toThrow();
  });
});
```

### Integration Tests

```typescript
// tests/integration/tools.test.ts
import { describe, it, expect } from 'vitest';

describe('MCP Tool Integration', () => {
  it('should return valid MCP response for meta tag validation', async () => {
    const result = await callTool('validate_meta_tags', {
      url: 'https://example.com',
    });

    expect(result.content).toBeDefined();
    expect(result.content[0].type).toBe('text');
    expect(result.isError).toBeUndefined();
  });
});
```

### Testing Scenarios

1. **Valid Website**: Test with well-optimized website (should pass most checks)
2. **Broken Website**: Test with intentionally broken pages (should catch issues)
3. **Framework-Specific**: Test Next.js, Nuxt, React sites separately
4. **Performance Edge Cases**: Test very slow and very fast sites
5. **Accessibility Failures**: Test sites with missing alt text, poor heading structure
6. **Duplicate Content**: Test canonical and duplicate content detection
7. **SSRF Attempts**: Test with private IPs, localhost, metadata endpoints
8. **Rate Limiting**: Test with rapid sequential requests

### Testing with MCP Inspector

```bash
# Install MCP Inspector
npm install -g @modelcontextprotocol/inspector

# Connect to local server
mcp-inspector --transport streamablehttp --url http://localhost:8787/mcp
```

---

## 14. CI/CD Pipeline

### GitHub Actions: CI (Pull Requests)

```yaml
# .github/workflows/ci.yml
name: CI

on:
  pull_request:
    branches: [main]

jobs:
  lint-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - run: npm ci

      - name: Type check
        run: npm run type-check

      - name: Lint
        run: npm run lint

      - name: Unit tests
        run: npm run test

      - name: Security audit
        run: npm audit --audit-level=high
```

### GitHub Actions: Deploy to Staging

```yaml
# .github/workflows/deploy-staging.yml
name: Deploy to Staging

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - run: npm ci
      - run: npm run build
      - run: npm test

      - name: Deploy to Staging
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          command: deploy --env staging

      - name: Smoke test staging
        run: curl -f https://seo-staging.yourdomain.com/health || exit 1
```

### GitHub Actions: Deploy to Production

```yaml
# .github/workflows/deploy-prod.yml
name: Deploy to Production

on:
  workflow_dispatch:  # Manual trigger only

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production  # Requires approval
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - run: npm ci
      - run: npm run build
      - run: npm test

      - name: Deploy to Production
        uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          command: deploy --env production

      - name: Smoke test production
        run: curl -f https://seo.yourdomain.com/health || exit 1

      - name: Notify Sentry of release
        uses: getsentry/action-release@v1
        env:
          SENTRY_AUTH_TOKEN: ${{ secrets.SENTRY_AUTH_TOKEN }}
          SENTRY_ORG: your-org
          SENTRY_PROJECT: seo-validation-server
        with:
          environment: production
```

---

## 15. Cost Optimization

### Zero-Cost Core Approach

**Key Advantage**: This server validates websites directly using free APIs and standards:
- **Zero API costs** for core functionality
- **Uses free services**: PageSpeed Insights (free, no key required), direct HTML analysis
- **Caching reduces bandwidth**: Cache validation results in KV
- **Edge computing**: Fast validation globally

### Estimated Monthly Costs

| Service | Usage | Monthly Cost |
|----------|---------|--------------|
| Cloudflare Workers | Free tier: 100K req/day | $0 |
| Cloudflare Workers | Paid: ~10M requests | $5 |
| KV Storage | ~1M reads + 100K writes | ~$0.50 |
| Sentry | Free tier (5K errors/mo) | $0 |
| Sentry | Team plan (if needed) | ~$25/month |
| **Total (free tier)** | | **$0.50/month** |
| **Total (paid)** | | **$5-30/month** |

### Cost Optimization Strategies

1. **Aggressive Caching**: 1-6 hour TTL for validation results
2. **Smart Fetching**: Only fetch necessary resources (HTML, not all assets)
3. **Reuse Fetched HTML**: Fetch once, run multiple validators on same HTML
4. **Rate Limiting**: Prevent abuse and unnecessary processing
5. **Free Tier Monitoring**: Monitor usage to stay within Cloudflare free limits
6. **Batch Validators**: Run all validators on single HTML fetch instead of separate requests

---

## 16. Security Best Practices

### SSRF Protection (Critical)

Since this server fetches arbitrary user-provided URLs:
- **Block private IP ranges**: 10.x.x.x, 172.16-31.x.x, 192.168.x.x
- **Block localhost**: 127.0.0.1, ::1, localhost
- **Block cloud metadata**: 169.254.169.254, metadata.google.internal
- **Block non-HTTP protocols**: file://, ftp://, data://, javascript://
- **Validate redirect targets**: Re-check SSRF rules on each redirect hop
- **Limit redirects**: Maximum 5 redirects
- **Timeout requests**: 10 second timeout per fetch

See Section 8.2 for full implementation.

### Input Validation

- Validate all URLs with Zod schemas + custom SSRF checks
- Limit URL length to 2048 characters
- Sanitize all inputs before processing
- Use TypeScript strict mode for compile-time safety

### Authentication

- **Phase 1 (MVP)**: API key-based authentication via `Authorization: Bearer <key>` header
- **Phase 2**: OAuth 2.1 flow for enterprise clients
- All API keys stored as Cloudflare Workers secrets (`wrangler secret put`)
- Rotate keys every 90 days
- Use different keys for dev/staging/production

### Rate Limiting

- Per-IP rate limiting: 60 requests/minute
- Per-API-key rate limiting: 120 requests/minute
- Cloudflare KV for distributed rate limit tracking
- Standard headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, `Retry-After`
- Return 429 status when limit exceeded

### Privacy

- Don't store full HTML content (only validation results)
- Don't log user URLs in plain text (hash domains for Sentry tags)
- Use Sentry's PII filtering
- Clear development logs before production deployment
- Respect robots.txt when crawling (honor noindex/nofollow for content analysis)

---

## 17. Monitoring & Observability

### Key Metrics to Track

1. **Validation Success Rate**: % of validations completed successfully
2. **Validation Types**: Breakdown by meta tags, technical, performance, accessibility
3. **Framework Detection**: Most common frameworks validated
4. **Common Issues**: Most frequent SEO issues found
5. **Response Time**: P50, P95, P99 latency
6. **Cache Hit Rate**: % of requests served from cache
7. **SSRF Blocks**: Number of blocked requests (potential abuse)

### Sentry Custom Metrics

```typescript
// Track business metrics
Sentry.metrics.increment("seo_validations_total", 1, {
  tags: {
    tool: "validate_meta_tags",
    cached: "false",
    framework: "nextjs",
  },
});

Sentry.metrics.timing("validation_duration", duration, {
  tags: {
    tool: "technical_seo_audit",
  },
});

Sentry.metrics.gauge("cache_hit_rate", hitRate, {
  tags: {
    cache_type: "kv",
  },
});

Sentry.metrics.gauge("validation_score", score, {
  tags: {
    tool: "full_seo_audit",
    category: "performance",
  },
});
```

### Sentry Dashboards

1. **Error Rate**: Errors per minute/hour/day
2. **Tool Usage**: Calls per validation type
3. **Performance Metrics**: Average validation time per tool
4. **Framework Distribution**: Next.js vs React vs Nuxt vs Vue
5. **Cache Performance**: Hit rate, miss rate, TTL effectiveness

### Alerts

| Alert | Threshold | Action |
|-------|-----------|--------|
| Error rate | > 5% | Investigate immediately |
| P95 latency | > 5s | Performance degradation |
| Cache hit rate | < 30% | Review caching strategy |
| SSRF blocks | > 100/hour | Possible abuse |
| Validation failures | > 10% | Check validation logic |

### Health Check Endpoint

```typescript
if (url.pathname === "/health") {
  return new Response(JSON.stringify({
    status: "healthy",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  }), {
    headers: { "Content-Type": "application/json" },
  });
}
```

---

## 18. Implementation Checklist

### Phase 0: Pre-Development

- [ ] Set up Cloudflare account and Workers
- [ ] Install Wrangler CLI and authenticate
- [ ] Set up Sentry project and get DSN
- [ ] Create GitHub repository
- [ ] Set up npm account and scope
- [ ] Initialize TypeScript project with correct configuration
- [ ] Set up CI/CD pipeline (GitHub Actions)

### Phase 1: Core Infrastructure

- [ ] Implement Cloudflare Workers entry point with Sentry wrapper
- [ ] Set up Streamable HTTP transport for MCP
- [ ] Implement SSRF protection module (`src/lib/security.ts`)
- [ ] Implement safe fetch utility (`src/lib/fetch.ts`)
- [ ] Implement caching layer with KV storage (`src/lib/cache.ts`)
- [ ] Implement rate limiting with standard headers (`src/lib/rate-limiter.ts`)
- [ ] Implement structured error responses (`src/lib/errors.ts`)
- [ ] Implement API key authentication (`src/middleware/auth.ts`)
- [ ] Set up HTML parsing (HTMLRewriter + cheerio)
- [ ] Write security unit tests (SSRF, input validation)

### Phase 2: SEO Validation Tools (Priority Order)

- [ ] Implement meta tags validator (`validate_meta_tags`)
- [ ] Implement structured data validator (`validate_structured_data`)
- [ ] Implement technical SEO auditor (`technical_seo_audit`)
- [ ] Implement performance validator (`validate_performance`) - PageSpeed Insights
- [ ] Implement accessibility checker (`validate_accessibility`)
- [ ] Implement content analyzer (readability, keyword density, E-E-A-T)
- [ ] Implement framework detection logic
- [ ] Implement full comprehensive audit tool (`full_seo_audit`)
- [ ] Write unit tests for each validator
- [ ] Write integration tests with fixture HTML

### Phase 3: MCP Resources & Prompts

- [ ] Register best practices as MCP Resources
- [ ] Write meta tags best practices guide
- [ ] Write structured data best practices guide
- [ ] Write Core Web Vitals guide (with INP, not FID)
- [ ] Write E-E-A-T assessment guide
- [ ] Write mobile-first indexing guide
- [ ] Write framework-specific SEO guides (Next.js, Nuxt, React, Vue, SvelteKit)
- [ ] Register SEO audit prompts as MCP Prompts
- [ ] Create full audit prompt template
- [ ] Create quick-check prompt template

### Phase 4: Testing & QA

- [ ] Unit tests for each validator (>80% coverage)
- [ ] Integration tests with mock HTML fixtures
- [ ] SSRF protection tests
- [ ] Rate limiting tests
- [ ] Test framework detection with real site HTML
- [ ] Test caching TTL and invalidation
- [ ] Test with MCP Inspector
- [ ] Test with real websites (various frameworks)
- [ ] Verify Sentry integration end-to-end

### Phase 5: Deployment

- [ ] Configure production environment variables / secrets
- [ ] Deploy to staging environment
- [ ] Run smoke tests on staging
- [ ] Verify staging deployment health
- [ ] Deploy to production
- [ ] Configure custom domain
- [ ] Test production deployment end-to-end
- [ ] Set up Sentry dashboards and alerts

### Phase 6: Publishing & Post-Launch

- [ ] Publish to NPM registry
- [ ] Create server.json for MCP Registry
- [ ] Publish to MCP Registry
- [ ] Verify MCP Registry listing
- [ ] Monitor initial traffic and errors
- [ ] Document validation types and scores in README
- [ ] Create user-facing documentation

### Phase 7: Enhancements (Post-MVP)

- [ ] Add OAuth 2.1 authentication
- [ ] Add international SEO validation (hreflang)
- [ ] Add content gap analysis
- [ ] Add internal link graph analysis
- [ ] Add competitor comparison tool
- [ ] Add scheduled re-validation via cron triggers
- [ ] Add webhook notifications for monitoring

---

## Appendix A: Quick Reference

### MCP Documentation Links

- Official Documentation: https://modelcontextprotocol.io
- Build Server Guide: https://modelcontextprotocol.io/docs/develop/build-server.md
- TypeScript SDK: https://github.com/modelcontextprotocol/typescript-sdk
- Reference Servers: https://github.com/modelcontextprotocol/servers
- MCP Registry: https://registry.modelcontextprotocol.io
- Streamable HTTP Transport: https://modelcontextprotocol.io/docs/concepts/transports

### Cloudflare Workers Links

- Official Documentation: https://developers.cloudflare.com/workers
- Wrangler CLI: https://developers.cloudflare.com/workers/wrangler/
- HTMLRewriter: https://developers.cloudflare.com/workers/runtime-apis/html-rewriter/
- Limits: https://developers.cloudflare.com/workers/platform/limits/

### Sentry Links

- Cloudflare Workers Guide: https://docs.sentry.io/platforms/javascript/guides/cloudflare/

### SEO Reference Links

- Google Search Central: https://developers.google.com/search
- PageSpeed Insights API: https://developers.google.com/speed/docs/insights/v5/get-started
- Schema.org: https://schema.org
- WCAG 2.1: https://www.w3.org/WAI/WCAG21/quickref/
- Core Web Vitals (INP): https://web.dev/articles/inp

---

## Appendix B: Package Dependencies

### Production Dependencies

```json
{
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "zod": "^3.22.0",
    "@sentry/cloudflare": "^8.0.0",
    "cheerio": "^1.0.0"
  }
}
```

### Development Dependencies

```json
{
  "devDependencies": {
    "typescript": "^5.5.0",
    "wrangler": "^3.0.0",
    "@cloudflare/workers-types": "^4.0.0",
    "vitest": "^2.0.0",
    "miniflare": "^3.0.0",
    "eslint": "^9.0.0",
    "prettier": "^3.0.0"
  }
}
```

---

## Appendix C: Versioning Strategy

### Server Versioning

- Follow semantic versioning (SemVer): `MAJOR.MINOR.PATCH`
- **MAJOR**: Breaking changes to tool schemas or response formats
- **MINOR**: New tools, new validators, new MCP resources
- **PATCH**: Bug fixes, validation logic improvements
- Track version via `CF_VERSION_METADATA` in Sentry releases
- MCP server reports version in `initialize` response

### Tool Versioning

Tools themselves are versioned with the server. If a tool's input/output schema changes:
1. Add new tool with version suffix (e.g., `validate_meta_tags_v2`)
2. Deprecate old tool (keep working for 2 releases)
3. Remove deprecated tool in next major version

---

**Document Version**: 2.0.0
**Last Updated**: February 13, 2026
**Status**: Ready for Implementation
