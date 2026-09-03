# Production Launch Checklist

## Local Gates

- `docker compose up -d postgres`
- `npm install`
- `npm run prisma:generate`
- `npm run build`
- `npm run test:backend`
- `npm run test:e2e`
- `npm audit --audit-level=high`

## Live Verification Gates

- `npm run verify:s3`
- `npm run verify:razorpay`
- `npm run verify:google-oauth`
- `npm run verify:sentry`
- `npm run verify:deployment`
- `npm run verify:live-readiness`

## Evidence Required

- S3 upload/download/delete success.
- Razorpay test order ID from dashboard.
- Google OAuth staging login screenshot.
- Sentry event ID visible in dashboard.
- HTTPS health endpoint success.
- Backup and restore drill result.
- Production smoke/E2E result.

## Final Rule

Without real credentials, domain, SSL, backup/restore proof, and post-deployment smoke/E2E, readiness remains 9/10 production-code ready, not 10/10 live-company ready.
