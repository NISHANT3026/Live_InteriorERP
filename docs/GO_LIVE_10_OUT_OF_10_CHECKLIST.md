# Go-Live 10/10 Checklist

The project is currently 9/10 production-code ready. Complete every item below before calling it 10/10 live-company ready.

## Credentials

- Configure production backend `.env`.
- Configure production frontend `.env`.
- Rotate all default/demo secrets.
- Confirm no real secrets are committed.

## Infrastructure

- Deploy backend to production.
- Deploy frontend to production.
- Configure production PostgreSQL.
- Configure domain.
- Configure SSL.
- Configure CORS for final domain only.

## Integrations

- Verify AWS S3 upload and download with real bucket.
- Verify Razorpay payment creation, success callback, and webhook signature.
- Verify Google OAuth login with production callback URL.
- Verify Sentry receives backend and frontend events.

## Operations

- Run backup.
- Restore backup into a test database.
- Configure scheduled backups.
- Configure monitoring and alert routing.
- Document incident contact and rollback steps.

## Final Test Run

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

## Launch Rule

Do not mark 10/10 until all commands pass and every live integration is verified against the production environment.

## Current Status

The project is 9/10 production-code ready. Live S3, Razorpay, Google OAuth, Sentry dashboard capture, backup/restore, domain/SSL, and production smoke/E2E evidence are still required for 10/10 real company use.
