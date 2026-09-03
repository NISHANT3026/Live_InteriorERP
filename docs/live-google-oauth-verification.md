# Live Google OAuth Verification

## What Works Locally

Email/password login works and is covered by backend tests plus Playwright E2E.

## What Works With Credentials

`npm run verify:google-oauth` validates that Google OAuth variables are present and that the callback route shape is correct. A real browser OAuth login still requires Google Cloud credentials and an allowed redirect URI.

## Environment Variables

- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `GOOGLE_CALLBACK_URL`
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`
- `NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED=true`

## Command

```bash
npm run verify:google-oauth
```

## Expected Result

- With config: `Google OAuth: Pending Live Test` with a login URL/callback.
- Without config: `Google OAuth: Config Missing`.

## Evidence To Capture

Save command output and capture a successful browser login/callback in staging before marking OAuth live-complete.
