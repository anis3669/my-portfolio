import dotenv from "dotenv";
import path from "node:path";

dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });

const isProduction = process.env.NODE_ENV === "production";

export const sessionCookieSecure =
  process.env.SESSION_COOKIE_SECURE === "true" || isProduction;
const configuredSameSite =
  process.env.SESSION_COOKIE_SAMESITE ?? (sessionCookieSecure ? "none" : "lax");

if (!["lax", "strict", "none"].includes(configuredSameSite)) {
  throw new Error("SESSION_COOKIE_SAMESITE must be lax, strict, or none.");
}

export const sessionSameSite =
  configuredSameSite === "strict" || configuredSameSite === "none"
    ? configuredSameSite
    : "lax";

if (sessionSameSite === "none" && !sessionCookieSecure) {
  throw new Error("SESSION_COOKIE_SAMESITE=none requires SESSION_COOKIE_SECURE=true.");
}

export const sessionCookieName = "connect.sid";
