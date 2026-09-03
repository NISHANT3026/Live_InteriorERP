const checks = [
  require("./verify-s3"),
  require("./verify-razorpay"),
  require("./verify-google-oauth-config"),
  require("./verify-sentry-config"),
  require("./verify-deployment-readiness")
];

function pad(value, length) {
  return String(value).padEnd(length, " ");
}

async function main() {
  const results = [];
  for (const check of checks) {
    try {
      results.push(await check.verify());
    } catch (error) {
      results.push({
        service: "Unknown",
        status: "Failed",
        reason: error.message,
        nextAction: "Inspect the verification script error."
      });
    }
  }

  const widths = {
    service: Math.max("Service".length, ...results.map((item) => item.service.length)),
    status: Math.max("Status".length, ...results.map((item) => item.status.length)),
    reason: Math.max("Reason".length, ...results.map((item) => item.reason.length)),
    nextAction: Math.max("Next Action".length, ...results.map((item) => item.nextAction.length))
  };

  console.log([pad("Service", widths.service), pad("Status", widths.status), pad("Reason", widths.reason), pad("Next Action", widths.nextAction)].join(" | "));
  console.log([ "-".repeat(widths.service), "-".repeat(widths.status), "-".repeat(widths.reason), "-".repeat(widths.nextAction)].join(" | "));
  for (const item of results) {
    console.log([pad(item.service, widths.service), pad(item.status, widths.status), pad(item.reason, widths.reason), pad(item.nextAction, widths.nextAction)].join(" | "));
  }

  process.exit(results.some((item) => item.status === "Failed") ? 1 : 0);
}

main();
