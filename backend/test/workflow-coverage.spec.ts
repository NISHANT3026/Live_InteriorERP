import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const files = {
  auth: readFileSync("src/auth/auth.controller.ts", "utf8"),
  leads: readFileSync("src/leads/leads.controller.ts", "utf8"),
  quotations: readFileSync("src/quotations/quotations.controller.ts", "utf8"),
  tasks: readFileSync("src/tasks/tasks.controller.ts", "utf8"),
  invoices: readFileSync("src/invoices/invoices.controller.ts", "utf8"),
  payments: readFileSync("src/payments/payments.controller.ts", "utf8"),
  files: readFileSync("src/files/files.controller.ts", "utf8"),
  notifications: readFileSync("src/notifications/notifications.controller.ts", "utf8")
};

assert.match(files.auth, /@Post\("signup"\)/);
assert.match(files.auth, /@Post\("login"\)/);
assert.match(files.auth, /@Post\("logout"\)/);
assert.match(files.leads, /convert-to-client/);
assert.match(files.quotations, /@Get\(":id\/pdf"\)/);
assert.match(files.quotations, /create-project/);
assert.match(files.tasks, /@Post\(\)/);
assert.match(files.invoices, /@Post\(\)/);
assert.match(files.payments, /assertNoOverpayment/);
assert.match(files.files, /@Post\("upload"\)/);
assert.match(files.files, /@Get\(":id\/download"\)/);
assert.match(files.notifications, /mark-all\/read/);

console.log("workflow-coverage.spec.ts passed");
