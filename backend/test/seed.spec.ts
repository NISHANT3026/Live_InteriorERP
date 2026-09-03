import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const seed = readFileSync("prisma/seed.ts", "utf8");

[
  "auditLog.deleteMany",
  "notification.deleteMany",
  "fileAsset.deleteMany",
  "labourAttendance.deleteMany",
  "labour.deleteMany",
  "payment.deleteMany",
  "invoiceItem.deleteMany",
  "invoice.deleteMany",
  "task.deleteMany",
  "project.deleteMany",
  "quotationItem.deleteMany",
  "quotation.deleteMany",
  "communicationNote.deleteMany",
  "client.deleteMany",
  "lead.deleteMany",
  "passwordResetToken.deleteMany",
  "refreshToken.deleteMany",
  "user.deleteMany",
  "companySetting.deleteMany",
  "company.deleteMany"
].forEach((operation) => assert.ok(seed.includes(operation), `${operation} missing from seed cleanup`));

console.log("seed.spec.ts passed");
