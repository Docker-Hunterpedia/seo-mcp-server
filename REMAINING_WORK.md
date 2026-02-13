# SEO MCP Server — Remaining Work

**Created**: February 13, 2026
**Reference**: `SEO_MCP_SERVER_RESEARCH_PLAN.md` (Sections 8–18)
**Current State**: 94 tests passing, TypeScript compiles clean, 6 tools + 6 resources + 3 prompts implemented

---

## 1. Critical Bug: KV Caching is Non-Functional

**Priority**: HIGH — caching silently does nothing in production

### Problem

`createServer()` in `src/server.ts` takes no arguments, so every tool passes `undefined` as the KV namespace to `getCachedValidation()` / `setCachedValidation()`. The cache functions gracefully return `null` / do nothing when KV is undefined, meaning **no validation results are ever cached**.

### Files to Change

**`src/server.ts`**
- Change `createServer()` to accept `env: Env` parameter
- Pass `env.VALIDATION_CACHE` to all `getCachedValidation` / `setCachedValidation` calls in every tool registration function
- Pass `env` through to each `register*Tool(server, env)` function

**`src/index.ts`**
- Change `createServer()` call on line 131 to `createServer(env)`

### What the Fix Looks Like

```typescript
// src/server.ts
export function createServer(env: Env): McpServer {
  const server = new McpServer({ name: "seo-validation", version: "1.0.0" });

  registerMetaTagsTool(server, env);
  registerStructuredDataTool(server, env);
  // ... etc
  return server;
}

function registerMetaTagsTool(server: McpServer, env: Env): void {
  server.tool("validate_meta_tags", /* ... */, async ({ url, framework }, _extra) => {
    // Now uses real KV:
    const cached = await getCachedValidation(env.VALIDATION_CACHE, url, "validate_meta_tags");
    // ...
    await setCachedValidation(env.VALIDATION_CACHE, url, "validate_meta_tags", result, CACHE_TTL.META_TAGS);
  });
}
```

```typescript
// src/index.ts line 131
const server = createServer(env);
```

---

## 2. Missing Tool: Content Analyzer (`src/tools/content.ts`)

**Priority**: MEDIUM — listed in Phase 2 of the plan

### What It Should Do

Per plan Section 4.3, this tool analyzes content quality:

1. **Readability scoring** — Flesch-Kincaid score (helper already exists in `src/lib/validators/html.ts:calculateReadability`)
2. **Keyword density** — count keyword occurrences / total words, flag if > 3% (stuffing) or < 0.5% (missing)
3. **Content length** — warn if < 300 words, recommend 1000+
4. **Internal linking** — count internal vs external links, check for orphan indicators
5. **E-E-A-T signals** — check for author info, about page links, privacy policy links, contact page links

### Files to Create

**`src/tools/content.ts`**

```typescript
export const contentInputSchema = {
  url: z.string().url().describe("URL to analyze"),
  keyword: z.string().optional().describe("Primary keyword to check density for"),
};

export async function validateContent(input: {
  url: string;
  html: string;
  keyword?: string;
}): Promise<ValidationResult> {
  // 1. Extract visible text from HTML (strip tags)
  // 2. Calculate readability using existing calculateReadability()
  // 3. Count words, check content length
  // 4. If keyword provided, calculate density
  // 5. Check for E-E-A-T signals (author links, about page, privacy policy, etc.)
  // 6. Analyze internal vs external link ratio using existing extractLinks()
}
```

### Files to Modify

**`src/server.ts`** — add `registerContentTool(server, env)` call and import

**`src/tools/full-audit.ts`** — optionally integrate content analysis into full audit (the `includeContent` parameter already exists in the plan's schema but was not implemented)

### Test File to Create

**`tests/unit/validators/content.test.ts`** — test readability, keyword density, E-E-A-T detection, content length warnings

---

## 3. Missing: MCP Tool Annotations

**Priority**: LOW — improves client UX but not required for functionality

### What's Needed

Per plan Section 2 (Tool Annotations), all tools should declare behavioral hints:

```typescript
server.tool(
  "validate_meta_tags",
  {
    description: "Validate and analyze meta tags...",
    annotations: {
      readOnlyHint: true,       // all our tools are read-only
      destructiveHint: false,   // no data modification
      idempotentHint: true,     // same input = same output
      openWorldHint: true,      // accesses external URLs
    },
  },
  metaTagsInputSchema,
  async ({ url, framework }, _extra) => { /* ... */ },
);
```

### Files to Change

**`src/server.ts`** — update all 6 `server.tool()` calls to use the object form with `annotations`

> **Note**: Check the MCP SDK version — the `McpServer.tool()` method signature may need the description + annotations passed as an object rather than a plain string. Verify against `@modelcontextprotocol/sdk` docs.

---

## 4. Missing Tests

### 4a. Rate Limiter Tests

**File**: `tests/unit/rate-limiter.test.ts`

Test cases needed:
- First request is always allowed (remaining = limit - 1)
- Requests within window decrement remaining count
- Request exceeding limit returns `allowed: false`
- Window reset after expiry allows new requests
- `applyRateLimitHeaders` sets correct `X-RateLimit-*` headers
- Returns `429` status and `Retry-After` header when blocked

**Mocking**: Need to mock `KVNamespace` — create a simple in-memory Map-based mock:

```typescript
function createMockKV(): KVNamespace {
  const store = new Map<string, string>();
  return {
    get: async (key: string) => store.get(key) ?? null,
    put: async (key: string, value: string) => { store.set(key, value); },
    delete: async (key: string) => { store.delete(key); },
  } as unknown as KVNamespace;
}
```

### 4b. Cache Tests

**File**: `tests/unit/cache.test.ts`

Test cases needed:
- `getCachedValidation` returns null when KV is undefined
- `getCachedValidation` returns null when key doesn't exist
- `getCachedValidation` returns data when cache is fresh
- `getCachedValidation` returns null and deletes when cache is expired
- `setCachedValidation` stores entry with correct TTL
- `setCachedValidation` does nothing when KV is undefined
- `invalidateCache` deletes the correct key
- Cache key format is `validation:{tool}:{url}`

**Mocking**: Same `createMockKV()` helper as above.

### 4c. Framework Detection Tests

**File**: `tests/unit/validators/framework-detector.test.ts`

Read `src/lib/validators/framework-detector.ts` first to understand the detection signatures.

Test cases needed:
- Detect Next.js (`__NEXT_DATA__`, `/_next/`)
- Detect Nuxt (`__NUXT__`, `/_nuxt/`)
- Detect SvelteKit (`__SVELTEKIT__`)
- Detect React (`data-reactroot`)
- Detect Vue (`data-v-`)
- Detect Angular (`ng-version`)
- Detect Gatsby (`__GATSBY`)
- Detect Remix (`__REMIX`)
- Return `generic` for plain HTML
- Return `generic` for empty string
- `getFrameworkRecommendations` returns non-empty array for each framework

### Existing Fixture Usage

Use existing fixtures:
- `tests/fixtures/nextjs-page.html` — should detect as `nextjs` (has `/_next/` scripts and `next-head-count` meta)
- `tests/fixtures/valid-page.html` — should detect as `generic`
- `tests/fixtures/broken-seo.html` — should detect as `generic`

---

## 5. Missing: `server.json` for MCP Registry

**Priority**: MEDIUM — needed for Phase 6 (publishing)

**File**: `server.json` (project root)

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
      "identifier": "seo-validation-server",
      "version": "1.0.0",
      "transport": {
        "type": "streamablehttp"
      },
      "environmentVariables": [
        {
          "name": "SENTRY_DSN",
          "description": "Sentry DSN for error tracking",
          "isRequired": false,
          "isSecret": true,
          "format": "string"
        },
        {
          "name": "API_AUTH_KEY",
          "description": "Bearer token for API authentication",
          "isRequired": true,
          "isSecret": true,
          "format": "string"
        }
      ]
    }
  ]
}
```

> Update `your-org` with the actual GitHub org/user name.

---

## 6. Missing: `README.md`

**Priority**: MEDIUM — needed for Phase 6

**File**: `README.md` (project root)

Should include:
1. Project overview (1–2 paragraphs)
2. Features list (6 tools, 6 resources, 3 prompts)
3. Quick start (npm install, wrangler secrets, wrangler dev)
4. Tool reference table (name, description, key parameters)
5. Resource reference table (name, URI, description)
6. Prompt reference table (name, parameters)
7. Configuration section (wrangler.toml, env vars, secrets)
8. Deployment instructions (staging + production)
9. Testing instructions (`npm test`, `npm run test:coverage`)
10. Architecture overview (brief)
11. License (MIT)

---

## 7. Optional: Additional MCP Resources

**Priority**: LOW — nice-to-have from the plan

### 7a. Mobile-First Indexing Guide

**File**: `src/resources/mobile-first-guide.ts`

Content from plan Section 10.5 — viewport requirements, same content mobile/desktop, touch targets, no horizontal scroll, etc.

Register in `src/resources/index.ts` with URI `seo://best-practices/mobile-first`.

### 7b. Per-Framework SEO Guides

**Files**:
- `src/resources/nextjs-seo-guide.ts`
- `src/resources/nuxt-seo-guide.ts`

Content from plan Section 10.6 — Metadata API, Image optimization, useSeoMeta, etc.

Register each in `src/resources/index.ts`.

---

## Implementation Order (Recommended)

| # | Task | Effort | Impact |
|---|------|--------|--------|
| 1 | Fix KV caching bug (pass `env` to `createServer`) | 30 min | HIGH — caching is completely broken |
| 2 | Add rate limiter + cache + framework detector tests | 1 hour | MEDIUM — testing gaps |
| 3 | Create content analysis tool (`content.ts`) | 2 hours | MEDIUM — missing planned feature |
| 4 | Add MCP tool annotations | 30 min | LOW — UX improvement |
| 5 | Create `README.md` | 1 hour | MEDIUM — needed for publishing |
| 6 | Create `server.json` | 15 min | MEDIUM — needed for registry |
| 7 | Add optional resource guides | 1 hour | LOW — nice-to-have |

**Total estimated effort**: ~6 hours

---

## Files Summary

### New Files to Create
```
src/tools/content.ts                          # Content analysis tool
tests/unit/rate-limiter.test.ts               # Rate limiter tests
tests/unit/cache.test.ts                      # Cache tests
tests/unit/validators/framework-detector.test.ts  # Framework detection tests
tests/unit/validators/content.test.ts         # Content tool tests
server.json                                   # MCP Registry metadata
README.md                                     # User-facing documentation
src/resources/mobile-first-guide.ts           # (optional) Mobile-first guide
src/resources/nextjs-seo-guide.ts             # (optional) Next.js SEO guide
src/resources/nuxt-seo-guide.ts               # (optional) Nuxt SEO guide
```

### Files to Modify
```
src/server.ts          # Pass env for KV caching + add content tool + add annotations
src/index.ts           # Pass env to createServer()
src/tools/full-audit.ts    # (optional) Wire in content analysis
src/resources/index.ts     # (optional) Register new resource guides
```

---

## What's Already Complete (for reference)

- **Phase 0**: Project setup, configs, CI/CD workflows ✅
- **Phase 1**: All core infrastructure (security, fetch, cache code, rate limiter code, errors, auth, HTML parsing) ✅
- **Phase 2**: 6/7 tools implemented, framework detection, tests ✅
- **Phase 3**: 6 resources, 3 prompts ✅
- **Phase 4**: 94 tests across 6 files (security, meta-tags, structured-data, accessibility, html parsers, full-audit integration) ✅
- **Phase 5**: CI + deploy workflows ready ✅
- **Bugs fixed**: meta-tags HTML parsing bug, full-audit score divide-by-4 bug ✅
