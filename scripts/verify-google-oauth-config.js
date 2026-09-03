const { loadLocalEnv, missingVars, printResult, result } = require("./verify-utils");

function callbackLooksValid(callbackUrl) {
  try {
    const parsed = new URL(callbackUrl);
    return parsed.pathname.includes("/auth/google") || parsed.pathname.includes("/api/auth/google");
  } catch {
    return false;
  }
}

async function verify() {
  loadLocalEnv();
  const required = ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "GOOGLE_CALLBACK_URL", "NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED"];
  const missing = missingVars(required);
  if (missing.length) {
    return result(
      "Google OAuth",
      "Config Missing",
      `Missing env vars: ${missing.join(", ")}`,
      "Create OAuth credentials in Google Cloud, set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_CALLBACK_URL, and NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED=true, then run npm run verify:google-oauth."
    );
  }

  if (process.env.NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED !== "true") {
    return result("Google OAuth", "Pending Live Test", "Frontend Google login flag is present but not true.", "Set NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED=true for staging/live OAuth testing.");
  }
  if (!callbackLooksValid(process.env.GOOGLE_CALLBACK_URL)) {
    return result("Google OAuth", "Failed", "GOOGLE_CALLBACK_URL does not look like a Google auth callback route.", "Use a callback URL ending in /auth/google/callback or the backend route configured for Google OAuth.");
  }

  const loginUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(process.env.GOOGLE_CLIENT_ID)}&redirect_uri=${encodeURIComponent(process.env.GOOGLE_CALLBACK_URL)}&response_type=code&scope=${encodeURIComponent("openid email profile")}`;
  return result("Google OAuth", "Pending Live Test", "Configuration is present and callback route format is valid; browser login still requires real Google credentials.", "Open the generated login URL in staging and confirm callback/login.", { callbackUrl: process.env.GOOGLE_CALLBACK_URL, loginUrl });
}

if (require.main === module) {
  verify().then((item) => {
    printResult(item);
    process.exit(item.status === "Failed" ? 1 : 0);
  });
}

module.exports = { verify };
