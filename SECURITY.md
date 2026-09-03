# Security

## Verified Controls

- Authentication and role-based access checks are covered by backend tests.
- Backend validation, quotation, payment, file validation, labour attendance, workflow, and seed tests are part of `npm run test:backend`.
- Playwright E2E verifies core user flows through the frontend.
- `npm audit --audit-level=high` passes in the final verified state.

## Sensitive Data

Do not commit real `.env`, `.env.local`, production credentials, payment secrets, JWT secrets, AWS keys, OAuth secrets, Sentry DSNs, uploaded files, logs, generated reports, or backup archives.

## Known Residual Risk

Full `npm audit` may report moderate Next.js/PostCSS advisories. A forced downgrade is not acceptable because it would move the frontend to an old unsafe Next.js line and risk breaking the application. Continue tracking safe upstream patches and re-run the final verification command set before go-live.
