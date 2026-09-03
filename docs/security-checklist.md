# Security Checklist

| Item | Status | Notes |
| --- | --- | --- |
| Password hashing | Complete | bcrypt is used for stored passwords. |
| JWT authentication | Complete | Access-token auth protects backend APIs. |
| Refresh/session foundation | Complete | Refresh-token support exists. |
| Role permissions | Complete | Backend guard and frontend restrictions are present. |
| Company scoping | Complete | Business APIs are scoped by authenticated company context. |
| Input validation | Complete | DTO validation and guarded controllers are used. |
| SQL injection protection | Complete | Prisma is used instead of raw SQL for normal app paths. |
| File validation | Complete | Upload validation is covered by backend tests and E2E. |
| Overpayment prevention | Complete | Payment logic is covered by backend tests. |
| Labour attendance persistence | Complete | Backend regression test and Playwright E2E verify persistence. |
| High/critical npm vulnerabilities | Complete | `npm audit --audit-level=high` passes. |
| Moderate npm advisories | Partial | Two moderate Next.js/PostCSS advisories remain; unsafe forced downgrade is not applied. |
| Secrets handling | Complete | `.env` and production secrets are ignored. Use examples only in source. |
| Sentry sensitive data hygiene | Implemented, requires credentials for live verification | Requires DSN and dashboard verification before marking live-complete. |
| HTTPS | Implemented, requires credentials for live verification | Terminate TLS at production proxy/platform. |
| Backups | Implemented, requires credentials for live verification | Scripts/docs exist; production scheduler and restore drill required. |
| Live verification scripts | Complete | Scripts report missing credentials cleanly and avoid printing secrets. |

## Residual Risk

No known high or critical npm vulnerabilities remain after the safe upgrade pass. The remaining moderate advisories should be monitored and patched when a safe upstream Next.js/PostCSS path is available.

## Moderate Audit Advisory

- Package: `postcss <8.5.10`
- Dependency path: `next -> postcss`
- Risk level: moderate
- Why forced fix is unsafe: `npm audit fix --force` attempts to install `next@9.3.3`, a breaking downgrade from the current Next.js 15 line.
- Mitigation: keep high/critical audit gate enforced, do not expose untrusted CSS stringify paths, monitor Next.js safe patches, and retest before production launch.
