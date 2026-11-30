// Verify Google's signed identity, not an email supplied by the browser.
import { createRemoteJWKSet, jwtVerify } from "jose";
import { env } from "../lib/env";
import type { GoogleUserProfile } from "./types";
const googleKeys = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

export function checkedGoogleProfile(value: unknown): GoogleUserProfile {
  const profile = value as Partial<GoogleUserProfile> | null;
  if (!profile || typeof profile.sub !== "string" || !profile.sub || profile.sub.length > 255 ||
      typeof profile.email !== "string" || profile.email.length > 320 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email) || profile.email_verified !== true)
    throw new Error("Google must provide a verified email and stable subject.");
  return { sub: profile.sub, email: profile.email.trim().toLowerCase(), email_verified: true,
    ...(typeof profile.name === "string" ? { name: profile.name.slice(0, 255) } : {}),
    ...(typeof profile.picture === "string" ? { picture: profile.picture } : {}),
    ...(typeof profile.hd === "string" && profile.hd ? { hd: profile.hd } : {}),
  };
}
export function hasAuthoritativeEmail(profile: GoogleUserProfile): boolean {
  return profile.email_verified === true && (profile.email?.toLowerCase().endsWith("@gmail.com") === true || Boolean(profile.hd));
}
export async function verifyGoogleIdentity(token: string, nonce: string): Promise<GoogleUserProfile> {
  const { payload } = await jwtVerify(token, googleKeys, {
    issuer: ["https://accounts.google.com", "accounts.google.com"], audience: env.googleClientId,
    algorithms: ["RS256"], requiredClaims: ["sub", "exp", "iat", "nonce", "email", "email_verified"],
  });
  if (payload.nonce !== nonce || (payload.azp !== undefined && payload.azp !== env.googleClientId))
    throw new Error("Google identity nonce or authorized party did not match.");
  return checkedGoogleProfile(payload);
}
