# Live Razorpay Verification

## What Works Locally

Manual payment workflows and overpayment protection are covered by backend tests and E2E modal checks.

## What Works With Test Credentials

`npm run verify:razorpay` creates a small INR test order through Razorpay and validates the response without printing the secret.

## Environment Variables

- `PAYMENT_GATEWAY=razorpay`
- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`
- `NEXT_PUBLIC_RAZORPAY_KEY_ID`

## Command

```bash
npm run verify:razorpay
```

## Expected Result

- With test credentials: `Razorpay: Verified` and an order ID.
- Without credentials: `Razorpay: Config Missing`.

## Evidence To Capture

Save command output and confirm the order ID appears in Razorpay test dashboard.
