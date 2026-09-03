import assert from "node:assert/strict";
import { calculateQuotationTotals } from "../src/common/calculations";

const totals = calculateQuotationTotals({
  taxPercent: 18,
  discountAmount: 100,
  items: [
    { description: "Woodwork", quantity: 2, rate: 1000 },
    { description: "Paint", quantity: 1, rate: 500 }
  ]
});

assert.equal(totals.subTotal.toNumber(), 2500);
assert.equal(totals.taxAmount.toNumber(), 450);
assert.equal(totals.grandTotal.toNumber(), 2850);

console.log("quotation.spec.ts passed");
