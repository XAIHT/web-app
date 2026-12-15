import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value && process.env.NODE_ENV === "production") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value ?? "";
}

export const env = {
  // Used to sign the session JWT. Keep stable — rotating logs everyone out.
  appSecret: required("APP_SECRET"),
  isProduction: process.env.NODE_ENV === "production",
  databaseUrl: required("DATABASE_URL"),

  // Google OAuth 2.0 — credentials from GCP Console > APIs & Services > Credentials
  googleClientId: required("GOOGLE_CLIENT_ID"),
  googleClientSecret: required("GOOGLE_CLIENT_SECRET"),

  // ── C-1 FIX: PUBLIC_BASE_URL is now required in production ──────────
  // Previously this was optional and the OAuth redirect URI fell back to
  // the inbound Host header, enabling Host Header Injection attacks.
  // Now the app will refuse to start in production without it.
  publicBaseUrl: required("PUBLIC_BASE_URL"),

  // Google "sub" of the account that should auto-promote to admin on first sign-in.
  // Find it by signing in once and looking at the row inserted in the users table,
  // or by decoding any id_token from this account at https://jwt.io.
  // The DB column is called `unionId` for legacy reasons but stores the Google sub.
  ownerUnionId: process.env.OWNER_GOOGLE_SUB ?? "",

  // Google Analytics 4 measurement ID ("G-XXXXXXXXXX"). Optional: when it is
  // empty or malformed the site loads no analytics and shows no cookie banner.
  gaMeasurementId: (process.env.GA_MEASUREMENT_ID ?? "").trim(),

  // Optional read-only GitHub token. Without it the download counts still work
  // under GitHub's anonymous limit (60 requests per hour per server address).
  githubToken: (process.env.GITHUB_TOKEN ?? "").trim(),

  // Owner-only /visits page. The folder with the web server's access log
  // (nginx "combined" format); the container must be able to read it.
  accessLogDir: (process.env.ACCESS_LOG_DIR ?? "").trim() || "/var/log/nginx",

  // Optional, for the Google Analytics section of /visits: the numeric GA4
  // property ID and the base64 of a read-only service account's JSON key.
  gaPropertyId: (process.env.GA_PROPERTY_ID ?? "").trim(),
  gaServiceAccountKeyB64: (process.env.GA_SERVICE_ACCOUNT_KEY_B64 ?? "").trim(),
};
