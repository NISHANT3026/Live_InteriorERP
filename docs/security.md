# Security

## Implemented

- bcrypt password hashing.
- Strong password validation for signup and reset.
- JWT access token and refresh token flow.
- Refresh token hash storage.
- Secure logout by revoking stored refresh token hash.
- Lightweight failed-login delay and temporary lockout after repeated failures.
- Role-based access control with ADMIN full-access bypass.
- Company-scoped APIs using JWT `companyId`.
- List APIs consistently exclude soft-deleted records and update/delete paths reject archived records.
- DTO validation through Nest global `ValidationPipe`.
- Positive amount validation for money-bearing DTOs.
- Helmet security headers.
- Rate limiting through `@nestjs/throttler`.
- JSON and URL-encoded request body limits.
- Consistent API error response shape without production stack trace leakage.
- Prisma ORM for SQL injection protection.
- CORS origin controlled through environment variables.
- Local file upload type/extension/size validation.
- No committed real `.env` secrets.
- No guest bypass or hardcoded personal credentials.

## Remaining Production Tasks

- Rotate strong production JWT secrets.
- Terminate HTTPS at reverse proxy/load balancer.
- Add CSP tuned for final frontend assets.
- Replace in-memory login throttling with Redis/database-backed lockout for multi-instance deployments.
- Add Sentry SDK.
- Add production audit retention policy.
- Add daily managed cloud backups and restore drills.
- Add malware scanning before production object storage.
- Complete external penetration/security review.

## Role Permission Matrix

| Role | Allowed Areas |
| --- | --- |
| ADMIN | Full access to all modules. |
| STAFF | Leads, clients, quotation read/create, assigned work. |
| ACCOUNTANT | Dashboard billing summary, invoices, payments. |
| SITE_SUPERVISOR | Projects, site status, tasks. |
| LABOUR_MANAGER | Labour records and attendance. |

Notifications are available to all protected roles. Files are available to ADMIN, STAFF, and SITE_SUPERVISOR for controlled project-document collaboration.

## Secret Management

Use deployment platform secret managers. Never commit `.env`, API keys, JWT secrets, AWS credentials, Razorpay secrets, or database passwords.
