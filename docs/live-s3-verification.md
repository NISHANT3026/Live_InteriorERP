# Live S3 Verification

## What Works Locally

The MVP local file upload/download path works and is covered by Playwright E2E.

## What Works With Credentials

`npm run verify:s3` uploads, downloads, validates, and deletes a small test object from the configured S3 bucket.

## Environment Variables

- `STORAGE_DRIVER=s3`
- `AWS_REGION`
- `AWS_S3_BUCKET`
- `AWS_ACCESS_KEY_ID`
- `AWS_SECRET_ACCESS_KEY`

## Command

```bash
npm run verify:s3
```

## Expected Result

- With credentials: `AWS S3: Verified`.
- Without credentials: `AWS S3: Config Missing` with the exact missing variables.

## Evidence To Capture

Save the command output and confirm the temporary object is deleted from the bucket.
