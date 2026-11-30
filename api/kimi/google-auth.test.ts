// OAuth handler and actual RSA signature checks with local keys; no external Google account is used.
import { beforeAll, beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { Hono } from "hono";
import { generateKeyPair, SignJWT } from "jose";
import type { User } from "../../db/schema";
import { env } from "../lib/env";
import { Paths, Session } from "@contracts/constants";
const key = vi.hoisted(() => ({ value: undefined as unknown }));
const persistence = vi.hoisted(() => ({ find: vi.fn(), save: vi.fn() }));
vi.mock("jose", async importOriginal => {
  const actual = await importOriginal<typeof import("jose")>();
  return { ...actual, createRemoteJWKSet: () => async () => key.value };
});
vi.mock("../queries/users", () => ({ findUserByUnionId: persistence.find, upsertUser: persistence.save }));
import { verifyGoogleIdentity } from "./google-identity";
import { createOAuthStartHandler, createOAuthCallbackHandler } from "./auth";
import { createMemoryRcAccessStore } from "../rc/memory-access-store";
import { setRcAccessStore } from "../rc/access-store";

let pair: Awaited<ReturnType<typeof generateKeyPair>>;
const original = { client: env.googleClientId, origin: env.publicBaseUrl, secret: env.appSecret };
const who: User = { id: 81, unionId: "google-alice", email: "alice@xaiht.org", name: "Alice", avatar: null,
  role: "user", createdAt: new Date(), updatedAt: new Date(), lastSignInAt: new Date() };
beforeAll(async () => { pair = await generateKeyPair("RS256"); key.value = pair.publicKey; });
beforeEach(() => {
  env.googleClientId = "qa.apps.googleusercontent.com"; env.publicBaseUrl = "http://localhost:8095"; env.appSecret = "qa-session-secret-with-at-least-32-characters";
  persistence.find.mockResolvedValue(who); persistence.save.mockResolvedValue(undefined);
  setRcAccessStore(createMemoryRcAccessStore([who]));
});
afterEach(() => {
  env.googleClientId = original.client; env.publicBaseUrl = original.origin; env.appSecret = original.secret;
  vi.unstubAllGlobals(); vi.clearAllMocks(); setRcAccessStore(null);
});
function app() { const app = new Hono(); app.get(Paths.oauthStart, createOAuthStartHandler()); app.get(Paths.oauthCallback, createOAuthCallbackHandler()); return app; }
async function token(nonce = "nonce", extra: Record<string, unknown> = {}) {
  return new SignJWT({ sub: who.unionId, email: who.email, email_verified: true, hd: "xaiht.org", nonce, ...extra })
    .setProtectedHeader({ alg: "RS256" }).setIssuer("https://accounts.google.com")
    .setAudience(env.googleClientId).setIssuedAt().setExpirationTime("1h").sign(pair.privateKey);
}
function startCookies(response: Response) {
  return response.headers.getSetCookie().map(value => value.split(";", 1)[0]).join("; ");
}

describe("Google OAuth identity boundary", () => {
  it("validates a real signature with the configured issuer, audience and nonce", async () => {
    expect(await verifyGoogleIdentity(await token(), "nonce")).toMatchObject({ sub: "google-alice", email: "alice@xaiht.org" });
    await expect(verifyGoogleIdentity(await token(), "other-nonce")).rejects.toThrow("nonce");
  });
  it("rejects an identity signed for another OAuth client", async () => {
    const signed = await token(); env.googleClientId = "another.apps.googleusercontent.com";
    await expect(verifyGoogleIdentity(signed, "nonce")).rejects.toThrow();
  });
  it("rejects wrong issuer, expired tokens and a conflicting authorized party", async () => {
    const base = { sub: who.unionId, email: who.email, email_verified: true, nonce: "nonce" };
    const forgedIssuer = await new SignJWT(base).setProtectedHeader({ alg: "RS256" }).setIssuer("https://evil.test")
      .setAudience(env.googleClientId).setIssuedAt().setExpirationTime("1h").sign(pair.privateKey);
    await expect(verifyGoogleIdentity(forgedIssuer, "nonce")).rejects.toThrow();
    const expired = await new SignJWT(base).setProtectedHeader({ alg: "RS256" }).setIssuer("https://accounts.google.com")
      .setAudience(env.googleClientId).setIssuedAt().setExpirationTime(1).sign(pair.privateKey);
    await expect(verifyGoogleIdentity(expired, "nonce")).rejects.toThrow();
    await expect(verifyGoogleIdentity(await token("nonce", { azp: "attacker" }), "nonce")).rejects.toThrow("authorized party");
  });
  it("uses PKCE and a cookie-bound nonce for each authorization attempt", async () => {
    const response = await app().request(Paths.oauthStart, { headers: { host: "localhost:8095" } });
    const location = new URL(response.headers.get("location")!);
    expect(location.origin).toBe("https://accounts.google.com");
    expect(location.searchParams.get("code_challenge_method")).toBe("S256");
    expect(location.searchParams.get("code_challenge")).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(location.searchParams.get("nonce")).toHaveLength(43);
    expect(response.headers.getSetCookie()).toHaveLength(2);
    expect(response.headers.getSetCookie().every(value => value.includes("HttpOnly") && value.includes("SameSite=Lax"))).toBe(true);
  });
  it("refuses state or redirect tampering before any token exchange", async () => {
    const hono = app(); const started = await hono.request(Paths.oauthStart, { headers: { host: "localhost:8095" } });
    const location = new URL(started.headers.get("location")!);
    const state = JSON.parse(Buffer.from(location.searchParams.get("state")!, "base64url").toString());
    state.redirectUri = "https://evil.test/callback";
    const fetchSpy = vi.fn(); vi.stubGlobal("fetch", fetchSpy);
    const reply = await hono.request(`${Paths.oauthCallback}?code=qa-code&state=${Buffer.from(JSON.stringify(state)).toString("base64url")}`,
      { headers: { host: "localhost:8095", cookie: startCookies(started) } });
    expect(reply.status).toBe(403); expect(fetchSpy).not.toHaveBeenCalled();
  });
  it("binds a signed Google identity, sends PKCE verifier and redirects to RC", async () => {
    const hono = app(); const started = await hono.request(Paths.oauthStart, { headers: { host: "localhost:8095" } });
    const location = new URL(started.headers.get("location")!);
    const signed = await token(location.searchParams.get("nonce")!);
    const fetchSpy = vi.fn().mockResolvedValue(new Response(JSON.stringify({ access_token: "unused", id_token: signed }), { status: 200 }));
    vi.stubGlobal("fetch", fetchSpy);
    const reply = await hono.request(`${Paths.oauthCallback}?code=qa-code&state=${location.searchParams.get("state")}`,
      { headers: { host: "localhost:8095", cookie: startCookies(started) } });
    expect(reply.status).toBe(302); expect(reply.headers.get("location")).toBe("/tlamatini-rc");
    expect(new URLSearchParams(fetchSpy.mock.calls[0][1].body).get("code_verifier")).toHaveLength(43);
    expect(persistence.save).toHaveBeenCalledWith(expect.objectContaining({ unionId: who.unionId, email: who.email }));
    expect(reply.headers.getSetCookie().some(value => value.includes(`Max-Age=${Session.maxAgeMs / 1000}`))).toBe(true);
  });
});
