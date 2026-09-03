const crypto = require("node:crypto");
const { loadLocalEnv, missingVars, printResult, result } = require("./verify-utils");

async function verify() {
  loadLocalEnv();
  const required = ["RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET"];
  const missing = missingVars(required);
  if (missing.length) {
    return result(
      "Razorpay",
      "Config Missing",
      `Missing env vars: ${missing.join(", ")}`,
      "Set PAYMENT_GATEWAY=razorpay, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET, and NEXT_PUBLIC_RAZORPAY_KEY_ID, then run npm run verify:razorpay."
    );
  }

  try {
    const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64");
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        amount: 100,
        currency: "INR",
        receipt: `interiorerp_${Date.now()}`,
        notes: { source: "interiorerp-live-readiness" }
      })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error?.description || `Razorpay returned HTTP ${response.status}`);
    if (!data.id || data.amount !== 100 || data.currency !== "INR") throw new Error("Razorpay order response was incomplete.");

    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const webhookStatus = webhookSecret
      ? crypto.createHmac("sha256", webhookSecret).update(JSON.stringify({ order_id: data.id })).digest("hex")
      : "RAZORPAY_WEBHOOK_SECRET missing; webhook signature test skipped";

    return result("Razorpay", "Verified", "Created a small test-mode order successfully without exposing the secret.", "Use Razorpay dashboard test mode to confirm the order and then verify webhook delivery.", { orderId: data.id, webhookSignatureCheck: webhookSecret ? "local HMAC generated" : webhookStatus });
  } catch (error) {
    return result("Razorpay", "Failed", error.message, "Confirm Razorpay test credentials, account mode, and network access.");
  }
}

if (require.main === module) {
  verify().then((item) => {
    printResult(item);
    process.exit(item.status === "Failed" ? 1 : 0);
  });
}

module.exports = { verify };
