const fs = require("node:fs");
const path = require("node:path");

const rootDir = path.resolve(__dirname, "..");

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}

function loadLocalEnv() {
  [
    ".env",
    ".env.local",
    "backend/.env",
    "frontend/.env.local"
  ].forEach((relativePath) => loadEnvFile(path.join(rootDir, relativePath)));
}

function missingVars(names) {
  return names.filter((name) => !process.env[name] || !String(process.env[name]).trim());
}

function result(service, status, reason, nextAction, details = {}) {
  return { service, status, reason, nextAction, details };
}

function printResult(item) {
  console.log(`${item.service}: ${item.status}`);
  console.log(`Reason: ${item.reason}`);
  console.log(`Next Action: ${item.nextAction}`);
  if (item.details && Object.keys(item.details).length) {
    console.log(`Details: ${JSON.stringify(item.details, null, 2)}`);
  }
}

function parseSentryDsn(dsn) {
  try {
    const parsed = new URL(dsn);
    const publicKey = parsed.username;
    const projectId = parsed.pathname.replace(/^\/+/, "").split("/").pop();
    const origin = `${parsed.protocol}//${parsed.host}`;
    if (!publicKey || !projectId || !origin) return null;
    return { publicKey, projectId, origin };
  } catch {
    return null;
  }
}

module.exports = {
  rootDir,
  loadLocalEnv,
  missingVars,
  result,
  printResult,
  parseSentryDsn
};
