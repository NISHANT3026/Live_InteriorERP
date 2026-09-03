# Live Sentry Verification

## What Works Locally

Sentry verification is gated behind environment variables. The test endpoint is disabled unless `ENABLE_SENTRY_TEST_ENDPOINT=true`.

## What Works With DSN

`npm run verify:sentry` sends a safe backend verification event directly to Sentry ingest and prints an event ID. It does not include passwords, cookies, authorization headers, JWTs, payment secrets, or AWS secrets.

## Environment Variables

- `SENTRY_DSN`
- `NEXT_PUBLIC_SENTRY_DSN`
- `SENTRY_ENVIRONMENT`
- `SENTRY_RELEASE`
- `ENABLE_SENTRY_TEST_ENDPOINT=true` only in local/staging

## Commands

```bash
npm run verify:sentry
curl http://localhost:3001/health/sentry-test
```

## Expected Result

- With DSN: `Sentry: Verified` and an event ID.
- Without DSN: `Sentry: Config Missing`.

## Evidence To Capture

Confirm the event ID appears in Sentry dashboard before marking monitoring live-complete.
