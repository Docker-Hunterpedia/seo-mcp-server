# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.x     | ✅ Yes             |

## Reporting a Vulnerability

If you discover a security vulnerability in this project, please report it responsibly.

**⚠️ Do not open a public GitHub issue for security vulnerabilities.**

### How to Report

Please use one of the following methods to report security issues:

1. **📧 Email the maintainer directly:**  
   [contact@oday-bakkour.com](mailto:contact@oday-bakkour.com)

2. **🔒 Use GitHub's private vulnerability reporting:**
   - Go to the repository's **Security** tab
   - Click **Report a vulnerability**
   - Provide a description of the vulnerability, steps to reproduce, and any potential impact

### Response Timeline

- **Acknowledgment:** Within 48 hours of report
- **Initial Assessment:** Within 72 hours
- **Fix for Critical Issues:** Within 7 days
- **Fix for High Severity:** Within 14 days
- **Fix for Medium/Low Severity:** Within 30 days

We will keep you informed throughout the process and credit you in the security advisory (unless you prefer to remain anonymous).

## Security Measures

This project includes multiple layers of built-in security protections:

### 🛡️ SSRF (Server-Side Request Forgery) Protection

All outbound requests are validated against:

- **Private IP Ranges (RFC 1918)**
  - `10.0.0.0/8`
  - `172.16.0.0/12`
  - `192.168.0.0/16`
  - `127.0.0.0/8` (localhost)
  - `169.254.0.0/16` (link-local)
  
- **Cloud Metadata Endpoints**
  - AWS: `169.254.169.254`
  - GCP: `metadata.google.internal`
  - Azure: `169.254.169.254`
  - DigitalOcean: `169.254.169.254`
  
- **Protocol Restrictions**
  - Only `http://` and `https://` allowed
  - Blocks `file://`, `ftp://`, `gopher://`, etc.

### 🚦 Rate Limiting

- **IP-based throttling** — 100 requests per hour per IP address
- **Standard headers** — `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- **Cloudflare KV Storage** — Distributed rate limit tracking across edge locations
- **Automatic reset** — Sliding window with automatic hourly reset

### ✅ Input Validation

- **Zod schemas** — All tool inputs validated with TypeScript-first schema validation
- **URL length limits** — Maximum 2048 characters to prevent abuse
- **Framework validation** — Allowed frameworks: `nextjs`, `nuxt`, `react`, `vue`, `angular`, `svelte`, `gatsby`, `remix`, `astro`, `11ty`
- **Type safety** — Full TypeScript coverage prevents type-related vulnerabilities

### 🔒 Safe Fetch Wrapper

Custom fetch implementation with multiple safety layers:

- **Timeout enforcement** — 10 second timeout on all requests
- **Redirect limits** — Maximum 5 redirects with re-validation on each hop
- **SSRF recheck** — Every redirect target validated against SSRF rules
- **Size limits** — Maximum 5MB response size
- **Error handling** — Graceful degradation instead of exposing internal errors

### 🔑 Secrets Management

- **No secrets in code** — All API keys stored as Cloudflare Worker secrets
- **Environment variables** — Secure secret injection at runtime
- **No git exposure** — Secrets never committed to version control
- **Rotation support** — Secrets can be updated without redeployment

### 📊 Error Tracking & Monitoring

- **Sentry integration** — Real-time error tracking and alerting
- **Performance monitoring** — Distributed tracing for performance insights
- **Privacy-aware** — No PII logged unless explicitly configured
- **Structured logging** — Consistent log format for security analysis

## Scope

### ✅ In Scope

The following vulnerabilities are in scope for security reports:

- **SSRF bypass** — Circumventing URL validation or private IP blocking
- **Rate limit bypass** — Techniques to exceed rate limits
- **Input validation bypass** — Malformed inputs leading to injection attacks
- **Information disclosure** — Unintended exposure of sensitive data
- **Denial of Service (DoS)** — Methods to crash or significantly degrade service
- **Authentication/Authorization issues** — Though this server has no auth, report if you find weaknesses
- **Cross-Site Scripting (XSS)** — If reflected in responses
- **Server-Side Injection** — Command injection, code injection, etc.
- **Logic flaws** — Business logic vulnerabilities leading to security issues

### ❌ Out of Scope

The following are **not** eligible for security reports:

- **Third-party dependencies** — Report directly to the upstream project (but let us know so we can update)
- **Social engineering attacks** — Phishing, pretexting, etc.
- **Physical attacks** — Requiring physical access to infrastructure
- **DDoS attacks** — We rely on Cloudflare's DDoS protection
- **Brute-forcing rate limits** — Rate limits are intentional, not a vulnerability
- **Outdated browsers** — We support modern browsers only
- **Self-XSS** — Requiring user to paste malicious code into console
- **Clickjacking on non-sensitive pages**
- **Absence of security headers** — We implement standard headers, but report missing critical ones

## Security Best Practices for Users

If you're deploying your own instance:

1. **Rotate secrets regularly** — Update API keys every 90 days
2. **Monitor Sentry alerts** — Set up notifications for critical errors
3. **Review rate limits** — Adjust based on your traffic patterns
4. **Keep dependencies updated** — Run `npm audit` regularly
5. **Use environment isolation** — Separate staging and production secrets
6. **Enable Cloudflare security features** — WAF, bot protection, DDoS mitigation
7. **Audit KV namespace access** — Ensure only your worker can access KV stores
8. **Implement IP allowlists** — If serving private/internal use cases

## Contact

- **Email:** [contact@oday-bakkour.com](mailto:contact@oday-bakkour.com)
- **Website:** [oday-bakkour.com](https://oday-bakkour.com/)
- **Twitter/X:** [@Oday_Hunter](https://x.com/Oday_Hunter)
- **LinkedIn:** [Oday Bakkour](https://www.linkedin.com/in/oday-bakkour/)
- **GitHub:** [@Docker-Hunterpedia](https://github.com/Docker-Hunterpedia)

---

**Thank you for helping keep this project secure! 🙏**
