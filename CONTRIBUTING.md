# Contributing to SEO MCP Server

Thank you for your interest in contributing to the SEO MCP Server! This document provides guidelines and instructions for contributing to this project.

## 🤝 How to Contribute

We welcome contributions from everyone! Whether you're fixing bugs, adding features, improving documentation, or suggesting enhancements, your help is appreciated.

## 📋 Code of Conduct

- Be respectful and constructive in all interactions
- Focus on the issue, not the person
- Welcome newcomers and help them get started
- Respect different viewpoints and experiences
- Accept constructive criticism gracefully

## 🐛 Reporting Bugs

Before submitting a bug report:
1. **Search existing issues** — Your bug might already be reported
2. **Use the latest version** — Update to the latest release and test again
3. **Isolate the problem** — Create a minimal reproduction case

When submitting a bug report, include:
- **Clear title** — Descriptive and specific
- **Environment details** — Node.js version, OS, browser (if relevant)
- **Steps to reproduce** — Numbered list of exact steps
- **Expected behavior** — What should happen
- **Actual behavior** — What actually happens
- **Screenshots/logs** — If applicable

## ✨ Requesting Features

Have an idea for a new feature? Great! Here's how to propose it:

1. **Check existing issues/discussions** — It might already be planned
2. **Open a GitHub Discussion** — Describe your idea and its use case
3. **Gather feedback** — Community input helps refine the proposal
4. **Create an issue** — Once validated, create a feature request issue

Include in your feature request:
- **Problem statement** — What problem does this solve?
- **Proposed solution** — How would it work?
- **Alternatives considered** — Other approaches you've thought about
- **Examples** — Real-world use cases

## 🚀 Development Setup

### Prerequisites

- Node.js v18+
- Wrangler CLI (`npm install -g wrangler`)
- Git
- Cloudflare account (free tier works)

### Initial Setup

```bash
# Fork the repository on GitHub, then clone your fork
git clone https://github.com/YOUR-USERNAME/seo-mcp-server.git
cd seo-mcp-server

# Add upstream remote
git remote add upstream https://github.com/Docker-Hunterpedia/seo-mcp-server.git

# Install dependencies
npm install

# Login to Cloudflare (if testing deployments)
wrangler login

# Create KV namespaces for local testing
npx wrangler kv:namespace create VALIDATION_CACHE --preview
npx wrangler kv:namespace create RATE_LIMITS --preview
```

### Development Workflow

```bash
# Create a feature branch
git checkout -b feature/your-feature-name

# Start the dev server (with hot reload)
npm run dev

# Run tests in watch mode
npm run test:watch

# Run all quality checks before committing
npm run typecheck  # TypeScript
npm run lint       # ESLint
npm test           # Unit & integration tests
npm run format     # Prettier formatting
```

## 📝 Pull Request Process

### Before Submitting

- [ ] **Tests pass** — `npm test` shows all green
- [ ] **Type checking passes** — `npm run typecheck` has no errors
- [ ] **Linting passes** — `npm run lint` shows no issues
- [ ] **Code is formatted** — `npm run format` has been run
- [ ] **New tests added** — For new features or bug fixes
- [ ] **Documentation updated** — README, inline comments, JSDoc

### Submitting Your PR

1. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

2. **Open a Pull Request** on GitHub
   - Use a clear, descriptive title
   - Reference any related issues (`Fixes #123`, `Closes #456`)
   - Describe what changes you made and why
   - Include screenshots for UI changes
   - List any breaking changes

3. **Respond to feedback**
   - Address review comments promptly
   - Push new commits to the same branch
   - Mark conversations as resolved when addressed

4. **Merge requirements**
   - All checks must pass (tests, linting, type checking)
   - At least one approving review
   - No merge conflicts
   - Branch up to date with `main`

## 🧪 Testing

### Test Structure

```
tests/
├── fixtures/           # Sample HTML files for testing
│   ├── valid-page.html
│   ├── broken-seo.html
│   └── nextjs-page.html
├── unit/               # Unit tests for individual modules
│   ├── cache.test.ts
│   ├── rate-limiter.test.ts
│   └── validators/
└── integration/        # Full audit integration tests
    └── full-audit.test.ts
```

### Writing Tests

Use **Vitest** for all tests:

```typescript
import { describe, it, expect, beforeEach } from 'vitest';
import { validateMetaTags } from '../src/tools/meta-tags';

describe('validateMetaTags', () => {
  it('should detect missing meta description', async () => {
    const result = await validateMetaTags({
      url: 'https://example.com',
      html: '<html><head><title>Test</title></head></html>'
    });
    
    expect(result.issues).toContainEqual(
      expect.objectContaining({
        severity: 'critical',
        category: 'meta-tags',
        issue: expect.stringContaining('meta description')
      })
    );
  });
});
```

### Running Tests

```bash
npm test              # Run once
npm run test:watch    # Watch mode
npm run test:coverage # With coverage report
```

## 🎨 Code Style

### TypeScript Guidelines

- **Use TypeScript fully** — No `any` types without justification
- **Export types** — Use `export type` for type-only exports
- **Interface vs Type** — Prefer `type` for unions, `interface` for objects
- **Zod for validation** — Use Zod schemas for runtime validation

### Formatting

- **Prettier** — Run `npm run format` before committing
- **2 spaces** — Indentation
- **Single quotes** — For strings (Prettier default)
- **Trailing commas** — Always (Prettier default)
- **Semicolons** — Always (TypeScript convention)

### Naming Conventions

```typescript
// Functions: camelCase
function validateMetaTags() {}

// Constants: UPPER_SNAKE_CASE
const MAX_RETRIES = 3;

// Types/Interfaces: PascalCase
type ValidationResult = { ... };
interface MetaTagsInput { ... }

// Variables: camelCase
const userAgent = 'seo-bot/1.0';

// Files: kebab-case
// meta-tags.ts, rate-limiter.ts, framework-detector.ts
```

### Comments

```typescript
/**
 * Validates meta tags on a webpage for SEO compliance.
 * 
 * @param input - URL or HTML content to validate
 * @param input.url - The webpage URL
 * @param input.html - Optional: Pre-fetched HTML content
 * @param input.framework - Optional: Framework hint (nextjs, nuxt, etc.)
 * @returns Validation result with issues and recommendations
 * 
 * @example
 * const result = await validateMetaTags({
 *   url: 'https://example.com',
 *   framework: 'nextjs'
 * });
 */
export async function validateMetaTags(input: MetaTagsInput): Promise<ValidationResult> {
  // Implementation
}
```

## 📚 Documentation

### README Updates

Update the README when:
- Adding a new tool or feature
- Changing configuration options
- Adding new dependencies
- Modifying API responses

### Inline Documentation

- **JSDoc comments** — For all exported functions
- **Parameter descriptions** — Use `@param` tags
- **Return value descriptions** — Use `@returns` tags
- **Examples** — Use `@example` tags for complex functions
- **Complex logic** — Explain "why", not "what" (code shows "what")

## 🔍 Code Review Guidelines

When reviewing PRs:

- **Be constructive** — Suggest improvements, don't just criticize
- **Ask questions** — "Could you help me understand why...?"
- **Offer alternatives** — "What about doing it this way?"
- **Acknowledge good work** — Point out clever solutions
- **Focus on important issues** — Don't nitpick minor style differences

## 🏗️ Architecture Decisions

When making significant architectural changes:

1. **Open a discussion** — Propose the change first
2. **Explain the rationale** — Why is this needed?
3. **Consider alternatives** — What other approaches exist?
4. **Assess impact** — Breaking changes? Performance implications?
5. **Document the decision** — Update architecture docs

## 📦 Adding Dependencies

Before adding a new dependency:

- **Is it necessary?** — Can we solve this without a new dependency?
- **Is it maintained?** — Active development, recent releases?
- **Is it secure?** — Check npm audit, Snyk, GitHub Security
- **Is it lightweight?** — Bundle size impact on Workers runtime
- **Is it compatible?** — Works with Cloudflare Workers?

## 🚀 Release Process

(For maintainers)

1. **Update version** — `npm version patch|minor|major`
2. **Update CHANGELOG.md** — List all changes since last release
3. **Create git tag** — `git tag v1.x.x`
4. **Push with tags** — `git push --follow-tags`
5. **Create GitHub Release** — With changelog notes
6. **Deploy to production** — `npm run deploy:production`

## 💡 Contribution Ideas

Not sure where to start? Here are some ideas:

### Good First Issues
- Fix typos in documentation
- Add more test cases
- Improve error messages
- Add code comments

### Intermediate
- Add new framework detection (Qwik, Solid, etc.)
- Improve accessibility validator
- Add image optimization checks
- Enhance structured data validation

### Advanced
- Implement content quality scoring
- Add browser rendering support (Puppeteer)
- Build competitive analysis features
- Create historical tracking system

## 📞 Getting Help

Need help contributing?

- **GitHub Discussions** — Ask questions, share ideas
- **GitHub Issues** — Report bugs, request features
- **Email** — [contact@oday-bakkour.com](mailto:contact@oday-bakkour.com)
- **Twitter/X** — [@Oday_Hunter](https://x.com/Oday_Hunter)
- **LinkedIn** — [Oday Bakkour](https://www.linkedin.com/in/oday-bakkour/)
- **Documentation** — Read the README thoroughly

## 🙏 Recognition

All contributors will be:
- Listed in the project contributors on GitHub
- Mentioned in release notes for their contributions
- Credited in the CHANGELOG.md

Significant contributors may be invited to become maintainers.

---

**Thank you for contributing to making the web more SEO-friendly! 🎉**
