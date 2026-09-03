const crypto = require("node:crypto");
const { loadLocalEnv, missingVars, parseSentryDsn, printResult, result } = require("./verify-utils");

async function sendSentryEvent(dsn, message) {
  const parsed = parseSentryDsn(dsn);
  if (!parsed) throw new Error("SENTRY_DSN format is invalid.");
  const eventId = crypto.randomUUID().replace(/-/g, "");
  const envelopeHeader = { event_id: eventId, dsn };
  const itemHeader = { type: "event" };
  const event = {
    event_id: eventId,
    timestamp: new Date().toISOString(),
    platform: "node",
    level: "info",
    message,
    environment: process.env.SENTRY_ENVIRONMENT || "development",
    release: process.env.SENTRY_RELEASE || undefined,
    tags: { app: "interiorerp", verification: "live-readiness" }
  };
  const envelope = `${JSON.stringify(envelopeHeader)}\n${JSON.stringify(itemHeader)}\n${JSON.stringify(event)}\n`;
  const response = await fetch(`${parsed.origin}/api/${parsed.projectId}/envelope/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-sentry-envelope",
      "X-Sentry-Auth": `Sentry sentry_version=7, sentry_client=interiorerp-verify/1.0, sentry_key=${parsed.publicKey}`
    },
    body: envelope
  });
  if (!response.ok) throw new Error(`Sentry returned HTTP ${response.status}`);
  return eventId;
}

async function verify() {
  loadLocalEnv();
  const missing = missingVars(["SENTRY_DSN"]);
  if (missing.length) {
    return result(
      "Sentry",
      "Config Missing",
      "SENTRY_DSN is missing.",
      "Set SENTRY_DSN and optionally NEXT_PUBLIC_SENTRY_DSN, SENTRY_ENVIRONMENT, SENTRY_RELEASE, and ENABLE_SENTRY_TEST_ENDPOINT=true in staging."
    );
  }
  try {
    const eventId = await sendSentryEvent(process.env.SENTRY_DSN, "InteriorERP backend Sentry verification event");
    const frontendStatus = process.env.NEXT_PUBLIC_SENTRY_DSN ? "frontend DSN present" : "NEXT_PUBLIC_SENTRY_DSN missing";
    return result("Sentry", "Verified", "Sent a backend verification event to Sentry.", "Confirm the event appears in the Sentry dashboard before marking live monitoring complete.", { eventId, frontendStatus });
  } catch (error) {
    return result("Sentry", "Failed", error.message, "Check the DSN, project ID, organization ingest URL, and network access.");
  }
}

if (require.main === module) {
  verify().then((item) => {
    printResult(item);
    process.exit(item.status === "Failed" ? 1 : 0);
  });
}

module.exports = { verify, sendSentryEvent };
