# InteriorERP API Documentation

Base URL: `http://localhost:3001`

Swagger UI: `http://localhost:3001/api/docs`

## Authentication

Protected endpoints require:

```http
Authorization: Bearer <accessToken>
Content-Type: application/json
```

JWT payload includes `userId`, `companyId`, `role`, and `email`. Business APIs derive `companyId` from the token.

## Role Permissions

- ADMIN: full access.
- STAFF: leads, clients, quotation read/create.
- ACCOUNTANT: dashboard, invoices, payments.
- SITE_SUPERVISOR: projects and tasks.
- LABOUR_MANAGER: labour and attendance.
- Notifications are available to all protected roles.
- Files are available to ADMIN, STAFF, and SITE_SUPERVISOR.

## Error Format

```json
{
  "statusCode": 403,
  "message": "Forbidden resource",
  "error": "Forbidden",
  "timestamp": "2026-06-10T00:00:00.000Z",
  "path": "/protected-route"
}
```

## Pagination/Search/Filter/Sort Pattern

List endpoints for leads, clients, quotations, projects, tasks, invoices, payments, labour, files, notifications, and audit logs support:

```http
GET /leads?page=1&limit=10&search=&status=&sortBy=createdAt&sortOrder=desc
```

Response shape:

```json
{
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 1
  }
}
```

## Auth

### POST `/auth/signup`

```json
{
  "companyName": "Acme Interiors",
  "fullName": "Admin User",
  "businessEmail": "admin@example.com",
  "mobileNumber": "+91 9999999999",
  "password": "Admin@12345"
}
```

### POST `/auth/login`

```json
{
  "businessEmail": "admin@interiorerp.com",
  "password": "Admin@12345"
}
```

Response:

```json
{
  "accessToken": "...",
  "refreshToken": "...",
  "user": {
    "id": "...",
    "companyId": "...",
    "role": "ADMIN"
  }
}
```

Other auth endpoints:

- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `POST /auth/google` returns `501 Not Implemented` until real Google ID token verification is configured.

`forgot-password` stores a hashed reset token and returns a dev token only when `NODE_ENV` is not `production`. `reset-password` verifies the token, expiry, and one-time use before updating the password.

## Dashboard

- `GET /dashboard/summary`

Returns counts plus `recentLeads`, `activeProjectsList`, and `pendingPaymentsList`.

## Leads

- `GET /leads`
- `GET /leads/:id`
- `POST /leads`
- `PUT /leads/:id`
- `DELETE /leads/:id`
- `POST /leads/:id/convert-to-client`
- `POST /leads/:id/notes`

Create example:

```json
{
  "leadName": "Harrison Villa",
  "email": "client@example.com",
  "phone": "+91 9000000000",
  "projectScope": "Residential renovation",
  "estimatedValue": 750000,
  "source": "Website",
  "status": "NEW",
  "followUpDate": "2026-06-20"
}
```

## Clients

- `GET /clients`
- `GET /clients/:id`
- `POST /clients`
- `PUT /clients/:id`
- `DELETE /clients/:id`
- `GET /clients/:id/projects`
- `POST /clients/:id/notes`

## Quotations

- `GET /quotations`
- `GET /quotations/:id`
- `POST /quotations`
- `PUT /quotations/:id`
- `DELETE /quotations/:id`
- `GET /quotations/:id/pdf`
- `POST /quotations/:id/create-project`

Create example. Totals are calculated by backend:

```json
{
  "clientId": "client-id",
  "projectScope": "Kitchen and living room renovation",
  "status": "DRAFT",
  "taxPercent": 18,
  "discountAmount": 5000,
  "items": [
    { "description": "Cabinetry", "quantity": 1, "rate": 250000 }
  ]
}
```

## Projects

- `GET /projects`
- `GET /projects/:id`
- `POST /projects`
- `PUT /projects/:id`
- `DELETE /projects/:id`

Includes `siteStatus`, `progressPercentage`, `assignedSupervisor`, and `deadline`.

## Tasks

- `GET /tasks`
- `GET /tasks/:id`
- `POST /tasks`
- `PUT /tasks/:id`
- `DELETE /tasks/:id`

## Invoices

- `GET /invoices`
- `GET /invoices/:id`
- `POST /invoices`
- `PUT /invoices/:id`
- `DELETE /invoices/:id`

## Payments

- `GET /payments`
- `GET /payments/:id`
- `POST /payments`
- `PUT /payments/:id`
- `DELETE /payments/:id`

Creating/updating/deleting payments recalculates the related invoice balance and status.

## Labour

- `GET /labour`
- `GET /labour/:id`
- `POST /labour`
- `PUT /labour/:id`
- `DELETE /labour/:id`
- `GET /labour/attendance`
- `POST /labour/attendance`

## Files

- `GET /files`
- `POST /files`
- `POST /files/upload-target`
- `POST /files/upload`
- `GET /files/:id/download`
- `PUT /files/:id`
- `DELETE /files/:id`

`upload` accepts multipart form data with a `file` field. Local MVP uploads accept PDF, PNG, JPG/JPEG, and WEBP files up to 10 MB, store metadata in `FileAsset`, and support authenticated download. `upload-target` is retained only for future S3 signed-upload planning and does not expose AWS secrets.

## Notifications

- `GET /notifications`
- `POST /notifications`
- `PUT /notifications/:id`
- `PUT /notifications/:id/read`
- `PUT /notifications/mark-all/read`
- `DELETE /notifications/:id`

Socket.io namespace: `/notifications`.

## Settings

- `GET /settings`
- `POST /settings`
- `PUT /settings/:key`
- `DELETE /settings/:key`

## Audit Logs

- `GET /audit-logs`

Admin only.

## Health

- `GET /health`

```json
{
  "status": "ok",
  "database": "ok",
  "timestamp": "2026-06-10T00:00:00.000Z"
}
```
