# Environment Variables

Use `.env.example` files as templates only. Never commit real production secrets.

## Backend

| Variable | Purpose | Status |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL connection string | Required |
| `JWT_SECRET` | JWT signing secret | Required |
| `JWT_REFRESH_SECRET` | Refresh token secret | Required |
| `FRONTEND_URL` | Allowed frontend origin | Required |
| `PORT` | Backend port, default `3001` | Required |
| `STORAGE_DRIVER` | `local` or cloud-backed storage mode | Implemented, live verification required |
| `AWS_ACCESS_KEY_ID` | S3 access key | Live credential required |
| `AWS_SECRET_ACCESS_KEY` | S3 secret key | Live credential required |
| `AWS_REGION` | S3 region | Live credential required |
| `AWS_S3_BUCKET` | S3 bucket | Live credential required |
| `RAZORPAY_KEY_ID` | Razorpay key ID | Live credential required |
| `RAZORPAY_KEY_SECRET` | Razorpay secret | Live credential required |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay webhook validation | Live credential required |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | Live credential required |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | Live credential required |
| `GOOGLE_CALLBACK_URL` | Google OAuth backend callback URL | Live credential required |
| `SENTRY_DSN` | Backend Sentry DSN | Live credential required |
| `SENTRY_ENVIRONMENT` | Sentry environment tag | Optional |
| `SENTRY_TRACES_SAMPLE_RATE` | Sentry tracing sample rate | Optional |
| `SENTRY_RELEASE` | Sentry release tag | Optional |

## Frontend

| Variable | Purpose | Status |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend API URL | Required |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google OAuth browser client ID | Live credential required |
| `NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED` | Shows/enables Google login in frontend | Live credential required |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Razorpay browser key | Live credential required |
| `NEXT_PUBLIC_SENTRY_DSN` | Frontend Sentry DSN | Live credential required |

## Verification Commands

| Command | Purpose | Missing-Credential Behavior |
| --- | --- | --- |
| `npm run verify:s3` | Upload/download/delete S3 test object | Reports exact missing AWS vars |
| `npm run verify:razorpay` | Create Razorpay test order | Reports exact missing Razorpay vars |
| `npm run verify:google-oauth` | Validate OAuth config/callback | Reports exact missing Google vars |
| `npm run verify:sentry` | Send safe Sentry test event | Reports missing DSN |
| `npm run verify:deployment` | Check deployment env/domain/health readiness | Reports missing production/domain vars |
| `npm run verify:live-readiness` | Runs all safe live-readiness checks | Prints service status table |

## E2E

| Variable | Purpose |
| --- | --- |
| `E2E_FRONTEND_URL` | Defaults to `http://localhost:3000` |
| `E2E_BACKEND_URL` | Defaults to `http://localhost:3001` |
