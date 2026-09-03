# InteriorERP

InteriorERP is a company-use ERP source package for interior workflow management. It contains a NestJS backend, Next.js frontend, Prisma/PostgreSQL data layer, documentation, scripts, and committed Playwright E2E coverage.

## Current Status

- Core MVP modules are implemented and locally verified: auth/RBAC, dashboard, leads, clients, quotations with PDF download, projects, tasks, invoices, payments, labour attendance, files, and notifications.
- Local PostgreSQL, Prisma generation, full build, backend tests, Playwright E2E, and high-severity npm audit checks pass in the final verified project state.
- AWS S3, Razorpay, Google OAuth, Sentry, backup/restore, and production deployment are treated as implemented integration areas that still require real credentials, domain, SSL, and live verification before 10/10 production launch.
- Known dependency note: `npm audit --audit-level=high` passes. A full `npm audit` can still report moderate Next.js/PostCSS advisories; the suggested forced downgrade is not safe for this project.

## Main Commands

```bash
docker compose up -d postgres
npm install
npm run prisma:generate
npm run build
npm run test:backend
npm run test:e2e
npm audit --audit-level=high
npm run verify:live-readiness
```

## Development

```bash
npm run dev:backend
npm run dev:frontend
```

Default local URLs:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:3001`

## E2E Configuration

Playwright supports:

- `E2E_FRONTEND_URL`
- `E2E_BACKEND_URL`

Scripts:

- `npm run test:e2e`
- `npm run test:e2e:headed`
- `npm run test:e2e:ui`

## Live Readiness Checks

- `npm run verify:s3`
- `npm run verify:razorpay`
- `npm run verify:google-oauth`
- `npm run verify:sentry`
- `npm run verify:deployment`
- `npm run verify:live-readiness`

When credentials are missing, these commands report `Config Missing` with exact next actions instead of failing harshly or claiming live success.
