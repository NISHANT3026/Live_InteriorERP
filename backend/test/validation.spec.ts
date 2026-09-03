import assert from "node:assert/strict";
import { validate } from "class-validator";
import { SignupDto } from "../src/auth/dto";
import { ClientDto, LeadDto, PaymentDto } from "../src/common/business.dto";

async function main() {
  const lead = Object.assign(new LeadDto(), {
    leadName: "Test Lead",
    projectScope: "Residential",
    estimatedValue: 100000,
    source: "Website"
  });

  const client = Object.assign(new ClientDto(), {
    fullName: "Test Client",
    email: "client@example.com",
    phone: "+91 9999999999"
  });

  assert.equal((await validate(lead)).length, 0);
  assert.equal((await validate(client)).length, 0);

  const invalidClient = Object.assign(new ClientDto(), {
    fullName: "Invalid Client",
    email: "not-an-email",
    phone: "+91 9999999999"
  });

  assert.ok((await validate(invalidClient)).length > 0);

  const weakSignup = Object.assign(new SignupDto(), {
    companyName: "Weak Co",
    fullName: "Weak User",
    businessEmail: "weak@example.com",
    password: "password"
  });
  assert.ok((await validate(weakSignup)).length > 0);

  const invalidPayment = Object.assign(new PaymentDto(), {
    invoiceId: "invoice-id",
    amount: -1,
    paymentMode: "UPI"
  });
  assert.ok((await validate(invalidPayment)).length > 0);

  console.log("validation.spec.ts passed");
}

main();
