# SEO Validation MCP Server

A comprehensive SEO validation and analysis MCP (Model Context Protocol) server that provides LLMs with powerful tools to validate, analyze, and optimize websites for search engines. The server combines real-time website validation with best practices documentation to deliver actionable, prioritized recommendations.

Built on Cloudflare Workers for global edge deployment with integrated caching, rate limiting, and error tracking via Sentry.

## Features

### Tools (6 validation tools)

- **validate_meta_tags** - Analyze title, description, Open Graph, Twitter Cards, and viewport meta tags with framework-specific recommendations
- **validate_structured_data** - Validate JSON-LD and Schema.org structured data for rich snippet eligibility
- **technical_seo_audit** - Comprehensive technical SEO audit including robots.txt, sitemap, canonicals, HTTP headers, and hreflang validation
- **validate_performance** - Analyze Core Web Vitals (LCP, INP, CLS, TTFB) using PageSpeed Insights API
- **validate_accessibility** - WCAG 2.1 accessibility audit including semantic HTML, ARIA attributes, heading structure, alt text, and form labels
- **full_seo_audit** - Comprehensive SEO audit combining all tools with prioritized recommendations

### Resources (6 best practices guides)

- **seo://best-practices/meta-tags** - Meta tags optimization guide
- **seo://best-practices/structured-data** - Schema.org and JSON-LD implementation guide
- **seo://best-practices/technical-seo** - Technical SEO best practices
- **seo://best-practices/performance** - Core Web Vitals and performance optimization
- **seo://best-practices/accessibility** - WCAG compliance guide
- **seo://best-practices/eat-guide** - E-E-A-T (Experience, Expertise, Authoritativeness, Trustworthiness) guide

### Prompts (3 audit templates)

- **full_seo_audit** - Run a comprehensive SEO audit with all validation tools
- **quick_seo_check** - Fast SEO health check with critical validations
- **technical_seo_audit** - Technical-focused SEO audit

## Quick Start

### Prerequisites

- Node.js v18 or higher
- Wrangler CLI (Cloudflare Workers)
- Cloudflare account (free tier works)

### Installation

```bash
# Install dependencies
npm install

# Login to Cloudflare
wrangler login

# Set required secrets
npx wrangler secret put SENTRY_DSN
npx wrangler secret put API_AUTH_KEY
```

### Configuration

Edit `wrangler.toml` to configure your deployment:

```toml
name = "seo-validation-server"
main = "src/index.ts"
compatibility_date = "2025-01-01"
compatibility_flags = ["nodejs_compat"]

# Environment variables
[vars]
ENVIRONMENT = "production"

# KV Namespaces (create these first with wrangler kv:namespace create)
[[kv_namespaces]]
binding = "VALIDATION_CACHE"
id = "validation_cache"

[[kv_namespaces]]
binding = "RATE_LIMITS"
id = "rate_limits"

# Sentry configuration
[version_metadata]
binding = "CF_VERSION_METADATA"
```

### Development

```bash
# Start local development server
npm run dev

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Type check
npm run typecheck

# Lint code
npm run lint
```

## Tool Reference

| Tool                     | Description                                                | Key Parameters                                                                           |
| ------------------------ | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| validate_meta_tags       | Analyze meta tags with framework-specific recommendations  | `url`, `framework`                                                                       |
| validate_structured_data | Validate JSON-LD and Schema.org for rich snippets          | `url`, `checkRichSnippets`                                                               |
| technical_seo_audit      | Technical SEO audit (robots, sitemap, canonicals, headers) | `url`, `checkRobots`, `checkSitemap`, `checkCanonicals`, `checkHeaders`, `checkHreflang` |
| validate_performance     | Core Web Vitals analysis via PageSpeed Insights            | `url`, `strategy` (mobile/desktop)                                                       |
| validate_accessibility   | WCAG 2.1 accessibility audit                               | `html`, `wcagLevel`                                                                      |
| full_seo_audit           | Comprehensive SEO audit with prioritized recommendations   | `url`, `includePerformance`, `includeAccessibility`, `includeTechnical`                  |

## Resource Reference

| Resource              | URI                                    | Description                                               |
| --------------------- | -------------------------------------- | --------------------------------------------------------- |
| Meta Tags Guide       | `seo://best-practices/meta-tags`       | Complete meta tags optimization guide                     |
| Structured Data Guide | `seo://best-practices/structured-data` | Schema.org and JSON-LD implementation                     |
| Technical SEO Guide   | `seo://best-practices/technical-seo`   | Technical SEO best practices                              |
| Performance Guide     | `seo://best-practices/performance`     | Core Web Vitals optimization                              |
| Accessibility Guide   | `seo://best-practices/accessibility`   | WCAG compliance guidelines                                |
| E-E-A-T Guide         | `seo://best-practices/eat-guide`       | Experience, Expertise, Authoritativeness, Trustworthiness |

## Prompt Reference

| Prompt              | Parameters | Description                          |
| ------------------- | ---------- | ------------------------------------ |
| full_seo_audit      | `url`      | Run comprehensive SEO audit on a URL |
| quick_seo_check     | `url`      | Fast SEO health check                |
| technical_seo_audit | `url`      | Technical-focused SEO audit          |

## Deployment

### Staging

```bash
# Deploy to staging environment
npx wrangler deploy --env staging

# View logs
npx wrangler tail --env staging
```

### Production

```bash
# Deploy to production
npx wrangler deploy --env production

# View production logs
npx wrangler tail --env production
```

## Testing

```bash
# Run all tests
npm test

# Run tests with coverage report
npm run test:coverage

# Run tests in watch mode
npm test -- --watch
```

## Architecture

The server follows a modular architecture:

- **`src/server.ts`** - MCP server setup, tool registration, request handling
- **`src/tools/`** - Individual SEO validation tools
- **`src/lib/`** - Reusable utilities (caching, rate limiting, HTML parsing, validators)
- **`src/resources/`** - MCP Resources (best practices documentation)
- **`src/prompts/`** - MCP Prompts (audit templates)
- **`src/types/`** - TypeScript type definitions
- **`src/middleware/`** - Authentication and error tracking

### Key Design Patterns

- **Streaming HTML parsing** - Uses Cloudflare HTMLRewriter for efficient, low-memory HTML analysis
- **KV caching** - Results cached with TTL to reduce redundant validations
- **Rate limiting** - Standard rate limit headers with configurable windows
- **Framework detection** - Automatic framework identification (Next.js, Nuxt, React, Vue, Angular, SvelteKit, Gatsby, Remix)
- **Error tracking** - Sentry integration for production monitoring

## License

MIT License - see LICENSE file for details

## Support

For issues, questions, or contributions, please visit the GitHub repository.
