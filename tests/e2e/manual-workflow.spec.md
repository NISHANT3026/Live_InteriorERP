# InteriorERP Manual E2E Workflow Spec

Run after PostgreSQL is started, migrations are applied, and demo data is seeded.

## Admin Core Workflow

1. Login as `admin@interiorerp.com` / `Admin@12345`.
2. Confirm dashboard summary loads without API errors.
3. Create a lead with email, phone, project scope, estimated value, and follow-up date.
4. Move the lead status through the pipeline.
5. Convert the lead to a client and confirm the lead becomes `WON`.
6. Create a quotation for the converted client with at least two line items.
7. Change quotation status to `APPROVED`.
8. Download the quotation PDF.
9. Create a project from the approved quotation and confirm a duplicate project is not created on a second click.
10. Create a task for the project.
11. Update task status and priority.
12. Create an invoice for the project.
13. Add a partial payment and confirm invoice status becomes `PARTIALLY_PAID`.
14. Add the remaining payment and confirm invoice status becomes `PAID`.
15. Try an overpayment and confirm the API blocks it.
16. Add a labour record.
17. Mark labour attendance.
18. Upload a PDF or image file under 10 MB.
19. Download the uploaded file.
20. Open notifications, mark one as read, then mark all as read.
21. Logout.

## Role Access Workflow

1. Login as `accountant@interiorerp.com`; confirm invoices/payments are available and projects/labour/settings are blocked.
2. Login as `supervisor@interiorerp.com`; confirm projects/tasks are available and billing/settings are blocked.
3. Login as `labourmanager@interiorerp.com`; confirm labour/attendance are available and billing/projects/settings are blocked.
4. Login as `staff@interiorerp.com`; confirm leads/clients/quotations are available and billing/admin settings are blocked.

## Mobile Smoke Test

1. Open the frontend at 390px width.
2. Confirm desktop sidebar is hidden and bottom navigation is visible.
3. Confirm dashboard, lead drawer, quotation drawer, billing forms, files upload, and notifications are usable without horizontal overflow.
