import assert from "node:assert/strict";
import { InvoiceStatus, Prisma } from "@prisma/client";
import { calculateInvoicePaymentState } from "../src/common/calculations";

const unpaid = calculateInvoicePaymentState({
  invoiceAmount: new Prisma.Decimal(1000),
  paidAmount: new Prisma.Decimal(0),
  dueDate: new Date("2099-01-01")
});

assert.equal(unpaid.status, InvoiceStatus.UNPAID);

const partial = calculateInvoicePaymentState({
  invoiceAmount: new Prisma.Decimal(1000),
  paidAmount: new Prisma.Decimal(400),
  dueDate: new Date("2099-01-01")
});

assert.equal(partial.pendingAmount.toNumber(), 600);
assert.equal(partial.status, InvoiceStatus.PARTIALLY_PAID);

const overdue = calculateInvoicePaymentState({
  invoiceAmount: new Prisma.Decimal(1000),
  paidAmount: new Prisma.Decimal(400),
  dueDate: new Date("2020-01-01"),
  now: new Date("2026-01-01")
});

assert.equal(overdue.status, InvoiceStatus.OVERDUE);

const overpaid = calculateInvoicePaymentState({
  invoiceAmount: new Prisma.Decimal(1000),
  paidAmount: new Prisma.Decimal(1200),
  dueDate: new Date("2099-01-01")
});

assert.equal(overpaid.pendingAmount.toNumber(), 0);
assert.equal(overpaid.status, InvoiceStatus.PAID);

console.log("payment.spec.ts passed");
