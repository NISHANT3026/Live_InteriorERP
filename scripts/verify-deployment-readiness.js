const fs = require("node:fs");
const path = require("node:path");
const { loadLocalEnv, missingVars, printResult, result, rootDir } = require("./verify-utils");

async function checkHealth(url) {
  try {
    const response = await fetch(url, { method: "GET" });
    if (!response.ok) return `health returned HTTP ${response.status}`;
    const body = await response.json().catch(() => ({}));
    return body.status === "ok" ? "ok" : "health response missing ok status";
  } catch (error) {
    return `not reachable: ${error.message}`;
  }
}

async function verify() {
  loadLocalEnv();
  const required = ["NODE_ENV", "DATABASE_URL", "CORS_ORIGIN", "NEXT_PUBLIC_API_URL"];
  const missing = missingVars(required);
  const files = {
    backendDockerfile: fs.existsSync(path.join(rootDir, "backend", "Dockerfile")),
    frontendDockerfile: fs.existsSync(path.join(rootDir, "frontend", "Dockerfile")),
    prodCompose: fs.existsSync(path.join(rootDir, "docker-compose.prod.yml")),
    prodEnvExample: fs.existsSync(path.join(rootDir, ".env.production.example"))
  };
  const fileMissing = Object.entries(files).filter(([, exists]) => !exists).map(([name]) => name);
  const healthUrl = process.env.DEPLOYMENT_HEALTH_URL || (process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "")}/health` : "");
  const health = healthUrl ? await checkHealth(healthUrl) : "not checked; set DEPLOYMENT_HEALTH_URL or NEXT_PUBLIC_API_URL";
  const nodeEnvOk = process.env.NODE_ENV === "production";

  if (missing.length || fileMissing.length || !nodeEnvOk) {
    return result(
      "Deployment",
      "Config Missing",
      [
        missing.length ? `Missing env vars: ${missing.join(", ")}` : "",
        fileMissing.length ? `Missing files: ${fileMissing.join(", ")}` : "",
        !nodeEnvOk ? "NODE_ENV is not production" : ""
      ].filter(Boolean).join("; "),
      "Set production env vars, keep demo seed out of production startup, configure domain/SSL, then run npm run verify:deployment.",
      { healthUrl: healthUrl || null, health }
    );
  }

  const httpsReady = /^https:\/\//i.test(process.env.NEXT_PUBLIC_API_URL) && /^https:\/\//i.test(process.env.CORS_ORIGIN);
  return result(
    "Deployment",
    httpsReady ? "Pending Live Test" : "Config Missing",
    httpsReady ? "Production env shape and Docker files are present; live smoke/E2E still required." : "Production URLs are not HTTPS.",
    httpsReady ? "Deploy, verify SSL certificate, then run health and E2E against production URLs." : "Set HTTPS production API and frontend origins after domain/SSL are ready.",
    { healthUrl, health }
  );
}

if (require.main === module) {
  verify().then((item) => {
    printResult(item);
    process.exit(item.status === "Failed" ? 1 : 0);
  });
}

module.exports = { verify };
