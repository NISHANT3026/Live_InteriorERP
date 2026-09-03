# Production Readiness Checklist

## Passed Locally

- Core MVP modules are present: auth/RBAC, dashboard, leads, clients, quotations, quotation PDF, projects, tasks, invoices, payments, labour attendance, files, and notifications.
- PostgreSQL starts with `docker compose up -d postgres`.
- Prisma client generation passes.
- Backend and frontend builds pass.
- Backend tests pass.
- Playwright E2E passes.
- `npm audit --audit-level=high` passes.
- No high or critical npm vulnerabilities remain in the verified state.
- Generated/heavy folders are ignored: `node_modules`, `.next`, `dist`, `coverage`, `test-results`, `playwright-report`, `uploads`, logs, backups, and archives.

## Requires Live Verification

- AWS S3 upload/download with real bucket and IAM credentials.
- Razorpay payment flow and webhook verification with real credentials.
- Google OAuth login with real Google client ID/secret and production callback URL.
- Sentry event capture with a real DSN and dashboard confirmation.
- Backup and restore drill against a production-like database.
- Production deployment with domain, SSL, environment variables, and smoke testing.

## Known Dependency Note

`npm audit --audit-level=high` passes. Full `npm audit` may still report two moderate Next.js/PostCSS advisories. The automated forced fix attempts an unsafe downgrade to an old Next.js line, so it is intentionally not applied. Track upstream safe patches and retest before launch.

## Honest Readiness

9/10 production-code ready; live verification required for 10/10 real company use.
