# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.x     | Yes                |

## Reporting a Vulnerability

If you discover a security vulnerability in this project, please report it responsibly.

**Do not open a public GitHub issue for security vulnerabilities.**

Instead, please email the maintainer directly or use GitHub's private vulnerability reporting feature:

1. Go to the repository's **Security** tab
2. Click **Report a vulnerability**
3. Provide a description of the vulnerability, steps to reproduce, and any potential impact

We will acknowledge receipt within 48 hours and aim to provide a fix or mitigation within 7 days for critical issues.

## Security Measures

This project includes several built-in security protections:

- **SSRF Protection** -- All outbound requests are validated against private IP ranges, metadata endpoints, and non-HTTP protocols
- **Rate Limiting** -- IP-based rate limiting to prevent abuse
- **Input Validation** -- All tool inputs are validated using Zod schemas
- **URL Length Limits** -- Maximum 2048 characters to prevent abuse
- **Safe Fetch** -- Custom fetch wrapper with timeout, redirect limits, and SSRF checks on every hop
- **No Secrets in Code** -- API keys and credentials are stored as Cloudflare Worker secrets

## Scope

The following are in scope for security reports:

- SSRF bypass in URL validation
- Rate limit bypass
- Input validation bypass leading to injection
- Information disclosure
- Denial of service vulnerabilities

The following are out of scope:

- Issues in third-party dependencies (report to the upstream project)
- Issues requiring physical access
- Social engineering
