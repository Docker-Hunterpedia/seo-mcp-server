# SEO Validation MCP Server

A comprehensive SEO validation and analysis server built on the [Model Context Protocol (MCP)](https://modelcontextprotocol.io/). It gives LLMs powerful tools to validate, analyze, and optimize websites for search engines -- returning actionable, prioritized recommendations.

Built on Cloudflare Workers for global edge deployment with integrated caching, rate limiting, and error tracking via Sentry.

## Features

### Tools (6 validation tools)

| Tool                       | Description                                                              | Key Parameters                                                                           |
| -------------------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------- |
| `validate_meta_tags`       | Analyze title, description, Open Graph, Twitter Cards, viewport          | `url`, `framework`                                                                       |
| `validate_structured_data` | Validate JSON-LD and Schema.org for rich snippet eligibility             | `url`, `checkRichSnippets`                                                               |
| `technical_seo_audit`      | Technical SEO audit (robots.txt, sitemap, canonicals, headers, hreflang) | `url`, `checkRobots`, `checkSitemap`, `checkCanonicals`, `checkHeaders`, `checkHreflang` |
| `validate_performance`     | Core Web Vitals (LCP, INP, CLS, TTFB) via PageSpeed Insights            | `url`, `strategy` (mobile/desktop)                                                       |
| `validate_accessibility`   | WCAG 2.1 accessibility audit                                            | `url` or `html`, `wcagLevel`                                                             |
| `full_seo_audit`           | Comprehensive SEO audit with prioritized recommendations                 | `url`, `includePerformance`, `includeAccessibility`, `includeTechnical`                   |

### Resources (6 best practices guides)

| Resource              | URI                                    | Description                                              |
| --------------------- | -------------------------------------- | -------------------------------------------------------- |
| Meta Tags Guide       | `seo://best-practices/meta-tags`       | Complete meta tags optimization guide                    |
| Structured Data Guide | `seo://best-practices/structured-data` | Schema.org and JSON-LD implementation                    |
| Technical SEO Guide   | `seo://best-practices/technical-seo`   | Technical SEO best practices                             |
| Performance Guide     | `seo://best-practices/performance`     | Core Web Vitals optimization                             |
| Accessibility Guide   | `seo://best-practices/accessibility`   | WCAG compliance guidelines                               |
| E-E-A-T Guide         | `seo://best-practices/eat-guide`       | Experience, Expertise, Authoritativeness, Trustworthiness |

### Prompts (3 audit templates)

| Prompt                | Parameters | Description                          |
| --------------------- | ---------- | ------------------------------------ |
| `full_seo_audit`      | `url`      | Run comprehensive SEO audit on a URL |
| `quick_seo_check`     | `url`      | Fast SEO health check                |
| `technical_seo_audit` | `url`      | Technical-focused SEO audit          |

## Quick Start

### Prerequisites

- Node.js v18+
- [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/) (Cloudflare Workers)
- Cloudflare account (free tier works)

### Installation

```bash
git clone https://github.com/Docker-Hunterpedia/seo-mcp-server.git
cd seo-mcp-server
npm install
```

### Configuration

#### 1. Create KV namespaces

```bash
wrangler login
npx wrangler kv:namespace create VALIDATION_CACHE
npx wrangler kv:namespace create RATE_LIMITS
```

Update `wrangler.toml` with the returned namespace IDs and your Cloudflare `account_id`.

#### 2. Set secrets

```bash
# Sentry DSN for error tracking
npx wrangler secret put SENTRY_DSN

# Optional: Google PageSpeed Insights API key
# Without it the API still works but with lower rate limits.
# Get a free key at https://developers.google.com/speed/docs/insights/v5/get-started
npx wrangler secret put PAGESPEED_API_KEY
```

### Development

```bash
npm run dev          # Start local dev server
npm test             # Run tests
npm run test:coverage # Tests with coverage
npm run typecheck    # Type check
npm run lint         # Lint
npm run format       # Format code
```

### Deployment

```bash
npx wrangler deploy --env staging     # Staging
npx wrangler deploy --env production  # Production
npx wrangler tail --env production    # View logs
```

## Using with MCP Clients

Add the server to your MCP client configuration (Claude Desktop, Cursor, Windsurf, etc.):

```json
{
  "mcpServers": {
    "seo-validation": {
      "url": "https://your-worker.your-subdomain.workers.dev/mcp"
    }
  }
}
```

Then ask your AI assistant things like:

- "Run a full SEO audit on https://example.com"
- "Check the meta tags on my website"
- "Validate the structured data on this page"
- "How are the Core Web Vitals for my site?"
- "Check the accessibility of this page"

## PageSpeed Insights API Key

The `validate_performance` tool uses Google's [PageSpeed Insights API](https://developers.google.com/speed/docs/insights/v5/get-started). It works without an API key (with lower rate limits).

To get a free key:

1. Go to the [Google Cloud Console](https://console.cloud.google.com/)
2. Create or select a project
3. Enable the **PageSpeed Insights API**
4. Create an API key under **APIs & Services > Credentials**
5. Set it as a Cloudflare Worker secret:

```bash
npx wrangler secret put PAGESPEED_API_KEY
```

## Architecture

```
src/
  index.ts              # Cloudflare Workers entry point
  server.ts             # MCP server setup + tool registration
  tools/                # Validation tool implementations
    meta-tags.ts        #   Meta tag validation
    structured-data.ts  #   JSON-LD / Schema.org validation
    technical-seo.ts    #   Technical SEO audit
    performance.ts      #   Core Web Vitals (PageSpeed Insights)
    accessibility.ts    #   WCAG accessibility audit
    full-audit.ts       #   Aggregated full audit
  lib/                  # Shared utilities
    cache.ts            #   KV-based result caching
    errors.ts           #   Error types + MCP error formatting
    fetch.ts            #   Safe fetch with SSRF protection
    rate-limiter.ts     #   IP-based rate limiting
    security.ts         #   URL validation + SSRF protection
    validators/         #   HTML parsing + framework detection
  middleware/
    sentry.ts           # Sentry error tracking
  resources/            # Best practices docs (MCP Resources)
  prompts/              # Audit templates (MCP Prompts)
  types/                # TypeScript type definitions
```

### Key Design Decisions

- **Cloudflare Workers** -- global edge deployment, low latency
- **HTMLRewriter + regex** -- efficient HTML analysis without heavy DOM libraries
- **KV caching** -- results cached with TTL to reduce redundant validations
- **IP-based rate limiting** -- standard `X-RateLimit-*` headers
- **Framework detection** -- auto-detects Next.js, Nuxt, React, Vue, Angular, SvelteKit, Gatsby, Remix
- **SSRF protection** -- blocks private IPs, metadata endpoints, non-HTTP protocols
- **Sentry** -- production error tracking and performance monitoring

## Contributing

Contributions are welcome. Please open an issue first to discuss what you'd like to change.

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/my-feature`)
3. Make your changes
4. Run tests (`npm test`) and type checking (`npm run typecheck`)
5. Commit and push
6. Open a Pull Request

## License

[MIT](LICENSE)

## Security

See [SECURITY.md](SECURITY.md) for reporting vulnerabilities.
