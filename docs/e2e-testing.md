# E2E Testing

Playwright is committed at the project root.

## Commands

```bash
npm run test:e2e
npm run test:e2e:headed
npm run test:e2e:ui
```

## Covered Flow

- Admin login.
- Dashboard opens.
- Lead modal opens.
- Labour page opens.
- Attendance checkbox toggles.
- Attendance state persists after reopening the page.
- Quotations page opens.
- Quotation modal opens.
- Quotation PDF download action does not crash.
- Projects page and modal open.
- Tasks page and modal open.
- Invoice and payment modals open.
- File upload works.
- Uploaded file entry appears.
- File download works.
- Logout returns to the public login page.

## Notes

The E2E suite seeds the database before running. It uses `E2E_FRONTEND_URL` and `E2E_BACKEND_URL` when provided, otherwise it targets local frontend/backend ports.
