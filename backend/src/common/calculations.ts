import { InvoiceStatus, Prisma } from "@prisma/client";

export function calculateQuotationTotals(input: {
  taxPercent: number;
  discountAmount: number;
  items: Array<{ description: string; quantity: number; rate: number }>;
}) {
  const taxPercent = new Prisma.Decimal(input.taxPercent || 0);
  const discountAmount = new Prisma.Decimal(input.discountAmount || 0);
  const items = input.items.map((item) => {
    const quantity = new Prisma.Decimal(item.quantity);
    const rate = new Prisma.Decimal(item.rate);
    return {
      description: item.description,
      quantity,
      rate,
      amount: quantity.mul(rate)
    };
  });
  const subTotal = items.reduce((sum, item) => sum.plus(item.amount), new Prisma.Decimal(0));
  const taxAmount = subTotal.mul(taxPercent).div(100);
  const grandTotal = subTotal.plus(taxAmount).minus(discountAmount);
  return { items, taxPercent, discountAmount, subTotal, taxAmount, grandTotal };
}

export function calculateInvoicePaymentState(input: {
  invoiceAmount: Prisma.Decimal;
  paidAmount: Prisma.Decimal;
  dueDate: Date;
  now?: Date;
}) {
  const pendingRaw = input.invoiceAmount.minus(input.paidAmount);
  const pendingAmount = pendingRaw.lt(0) ? new Prisma.Decimal(0) : pendingRaw;
  let status: InvoiceStatus = InvoiceStatus.UNPAID;

  if (input.paidAmount.lte(0)) status = InvoiceStatus.UNPAID;
  if (input.paidAmount.gt(0) && input.paidAmount.lt(input.invoiceAmount)) status = InvoiceStatus.PARTIALLY_PAID;
  if (input.paidAmount.gte(input.invoiceAmount)) status = InvoiceStatus.PAID;
  if (input.dueDate < (input.now || new Date()) && pendingAmount.gt(0)) status = InvoiceStatus.OVERDUE;

  return { pendingAmount, status };
}
