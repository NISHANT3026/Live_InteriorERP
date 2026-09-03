# User Manual

## Login

After seeding, use:

- Email: `admin@interiorerp.com`
- Password: `Admin@12345`

## Dashboard

The dashboard summarizes leads, clients, projects, quotations, invoices, pending payments, revenue, and labour count. Data is scoped to the logged-in user's company.

## Leads

Use Leads Pipeline to add prospects, track project scope, update lead status, and delete stale leads.

## Clients

Use Clients Index to add and manage customer records. Client records are used by quotations and projects.

## Quotations

Create quotations by choosing a client and entering line items with description, quantity, and rate. The backend calculates line amounts, subtotal, tax, discount, and grand total.

## Projects and Tasks

Projects track active interior work for a client. Tasks are attached to projects and can move through todo, in-progress, review, and done states.

## Invoices and Payments

Create invoices from project records. Register payments against invoices from the Invoices or Payments page. Invoice paid amount, pending amount, and status are recalculated automatically.

## Labour

Manage labour records and mark attendance by date. Labour managers can access labour and attendance functions.

## Files

The Files section supports local MVP upload and authenticated download for PDF, PNG, JPG/JPEG, and WEBP files up to 10 MB. AWS S3 object storage remains future-ready and is not implemented as a production signed-upload flow.

## Notifications

Notifications can be reviewed and marked as read.

## Roles

- ADMIN: full access.
- STAFF: leads and clients.
- ACCOUNTANT: dashboard, invoices, and payments.
- SITE_SUPERVISOR: projects and tasks.
- LABOUR_MANAGER: labour and attendance.
