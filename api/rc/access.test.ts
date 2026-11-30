// Real router/HTTP authorization, isolated memory persistence; no Google sign-in is simulated as acceptance.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Hono } from "hono";
import type { User } from "../../db/schema";
import { env } from "../lib/env";
import { rcAccessRouter } from "../rc-access-router";
import { rcRouter } from "../rc-router";
import { rcCommandRouter } from "../rc-command-router";
import { registerRcRoutes } from "./http";
import { createMemoryRcStore } from "./memory-store";
import { getRcStore, setRcStore } from "./store";
import { createMemoryRcCommandStore } from "./memory-command-store";
import { setRcCommandStore } from "./command-store";
import { createMemoryRcAccessStore } from "./memory-access-store";
import { setRcAccessStore, type RcAccessStore, memberLimit } from "./access-store";
import { checkedGoogleProfile, hasAuthoritativeEmail } from "../kimi/google-identity";
import { RC_LIMITS } from "@contracts/rc";

const origin = env.publicBaseUrl ? new URL(env.publicBaseUrl).origin : "http://localhost";
const date = new Date();
const user = (id: number, email: string, role: User["role"] = "user"): User => ({
  id, unionId: `google-${id}`, email, name: email.split("@")[0], role, avatar: null,
  createdAt: date, updatedAt: date, lastSignInAt: date,
});
const admin = user(1, "owner@example.test", "admin");
const alice = user(2, "alice@xaiht.org");
const bob = user(3, "bob@xaiht.org");
const context = (who: User, from = origin) => ({ user: who, resHeaders: new Headers(),
  req: new Request(`${origin}/api/trpc`, { method: "POST", headers: { origin: from } }) });
const access = (who = admin) => rcAccessRouter.createCaller(context(who));
const rc = (who = alice) => rcRouter.createCaller(context(who));
const commands = (who = alice) => rcCommandRouter.createCaller(context(who));
let store: RcAccessStore;
beforeEach(() => {
  store = createMemoryRcAccessStore([admin, alice, bob]); setRcAccessStore(store);
  setRcStore(createMemoryRcStore()); setRcCommandStore(createMemoryRcCommandStore());
});
afterEach(() => { setRcAccessStore(null); setRcStore(null); setRcCommandStore(null); });
async function approve(who = alice) {
  await store.verifiedLogin(who, true);
  await access().invite({ email: who.email! });
}
function app() { const app = new Hono(); registerRcRoutes(app, { checkEveryMs: 10 }); return app; }
const request = (computerId: number) => ({ computerId, requestId: "1".repeat(32), operation: "accounts.list" as const, payload: {} });
const bearer = (key: string) => ({ authorization: `Bearer ${key}`, "x-tlachihuani-command-protocol": "1" });

describe("approved RC membership", () => {
  it("allows existing administrators but does not grandfather ordinary sessions", async () => {
    expect(await access().status()).toMatchObject({ status: "approved", isAdmin: true });
    expect(await access(alice).status()).toMatchObject({ status: "pending", requiresSignIn: true });
    await expect(rc().addComputer({ name: "Alice" })).rejects.toThrow("approval");
    await expect(access(alice).requestAccess()).rejects.toThrow("Google again");
  });
  it("records a verified request without granting access", async () => {
    await store.verifiedLogin(alice, true);
    const member = await access(alice).requestAccess();
    expect(member).toMatchObject({ email: "alice@xaiht.org", status: "pending", googleSubBound: true });
    expect(member.requestedAt).toBeInstanceOf(Date);
    await expect(rc().computers()).rejects.toThrow("approval");
    await access().setStatus({ id: member.id, status: "approved" });
    expect((await access(alice).status()).status).toBe("approved");
  });
  it("binds an email invitation only after verified Google sign-in", async () => {
    const invited = await access().invite({ email: " ALICE@xaiht.org " });
    expect(invited).toMatchObject({ status: "approved", googleSubBound: false });
    expect((await access(alice).status()).status).toBe("pending");
    await store.verifiedLogin(alice, true);
    expect((await access(alice).status()).status).toBe("approved");
  });
  it("requires manual bound-identity approval when Google is not authoritative for the email", async () => {
    await access().invite({ email: alice.email! });
    await store.verifiedLogin(alice, false);
    expect((await access(alice).status()).status).toBe("pending");
  });
  it("never transfers a bound invitation to another Google subject", async () => {
    await approve();
    await expect(store.verifiedLogin({ ...bob, email: alice.email }, true)).rejects.toThrow("different Google account");
    expect((await access(bob).status()).status).toBe("pending");
  });
  it("keeps identity stable when its verified email changes", async () => {
    await approve(); await store.verifiedLogin({ ...alice, email: "alice-new@xaiht.org" }, true);
    expect(await access(alice).status()).toMatchObject({ status: "approved", email: "alice-new@xaiht.org" });
  });
  it("denies non-admin member listings, invitations and approval mutations", async () => {
    await approve();
    await expect(access(alice).members()).rejects.toThrow();
    await expect(access(alice).invite({ email: bob.email! })).rejects.toThrow();
    await expect(access(alice).setStatus({ id: 1, status: "approved" })).rejects.toThrow();
  });
  it("rejects cross-origin administration and computer creation", async () => {
    const cross = rcAccessRouter.createCaller(context(admin, "https://evil.test"));
    await expect(cross.invite({ email: alice.email! })).rejects.toThrow("signed-in page");
    await approve();
    await expect(rcRouter.createCaller(context(alice, "https://evil.test")).addComputer({ name: "Bad" })).rejects.toThrow("signed-in page");
  });
  it("admits exactly the configured membership capacity under simultaneous invitations", async () => {
    const result = await Promise.allSettled(Array.from({ length: memberLimit() + 5 }, (_, i) => access().invite({ email: `member${i}@example.test` })));
    expect(result.filter(row => row.status === "fulfilled")).toHaveLength(memberLimit());
    expect(result.filter(row => row.status === "rejected")).toHaveLength(5);
  });
  it("allows idempotent approval at capacity and makes a revoked seat available", async () => {
    const member = await access().invite({ email: alice.email! });
    for (let i = 1; i < memberLimit(); i++) await access().invite({ email: `user${i}@example.test` });
    await access().setStatus({ id: member.id, status: "approved" });
    await access().setStatus({ id: member.id, status: "revoked" });
    await expect(access().invite({ email: bob.email! })).resolves.toMatchObject({ status: "approved" });
  });
  it("isolates two approved users' machines, commands and history", async () => {
    await approve(); await approve(bob);
    const alicePc = await rc().addComputer({ name: "Alice PC" });
    const bobPc = await rc(bob).addComputer({ name: "Bob PC" });
    const sent = await commands().send(request(alicePc.computer.id));
    expect((await rc(bob).computers()).map(row => row.id)).toEqual([bobPc.computer.id]);
    await expect(commands(bob).send(request(alicePc.computer.id))).rejects.toThrow("your account");
    expect(await commands(bob).get({ computerId: alicePc.computer.id, requestId: sent.requestId })).toBeNull();
    await expect(rc(bob).removeComputer({ id: alicePc.computer.id })).rejects.toThrow("your account");
  });
  it("revokes browser access, waiting polls, acknowledgements and result upload", async () => {
    await approve(); const pc = await rc().addComputer({ name: "Alice PC" }); const hono = app();
    const pending = hono.request("/api/rc/poll?wait=1", { headers: bearer(pc.key) });
    await new Promise(resolve => setTimeout(resolve, 20));
    await access().setStatus({ id: (await store.member(alice.id))!.id, status: "revoked" });
    const response = await pending; expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: "rc_access_revoked" });
    await expect(rc().computers()).rejects.toThrow("revoked");
    await expect(commands().send(request(pc.computer.id))).rejects.toThrow("revoked");
    for (const path of ["ack", "result"]) expect((await hono.request(`/api/rc/${path}`, { method: "POST", headers: bearer(pc.key), body: "{}" })).status).toBe(403);
  });
  it("never resurrects old computer keys or queued work after reapproval", async () => {
    await approve(); const pc = await rc().addComputer({ name: "Old PC" });
    await commands().send(request(pc.computer.id));
    const member = (await store.member(alice.id))!;
    await access().setStatus({ id: member.id, status: "revoked" });
    await access().setStatus({ id: member.id, status: "approved" });
    expect((await app().request("/api/rc/poll?wait=0", { headers: bearer(pc.key) })).status).toBe(403);
    expect((await rc().computers())[0].accessRevoked).toBe(true);
    await expect(commands().send(request(pc.computer.id))).rejects.toThrow("authorization was revoked");
    const fresh = await rc().addComputer({ name: "New PC" });
    const response = await app().request("/api/rc/poll?wait=0", { headers: bearer(fresh.key) });
    expect(response.status).toBe(200); expect(await response.json()).toMatchObject({ commands: [], owner: { email: alice.email } });
  });
  it("does not deliver already-leased work if revocation happens during the final heartbeat write", async () => {
    await approve(); const pc = await rc().addComputer({ name: "Alice PC" });
    await commands().send(request(pc.computer.id));
    const computers = getRcStore(); const originalTouch = computers.touchComputer;
    let touches = 0;
    computers.touchComputer = async (...args) => {
      await originalTouch(...args);
      if (++touches === 2) await access().setStatus({ id: (await store.member(alice.id))!.id, status: "revoked" });
    };
    const response = await app().request("/api/rc/poll?wait=0", { headers: bearer(pc.key) });
    expect(response.status).toBe(403);
    expect(await response.json()).toMatchObject({ error: "rc_access_revoked" });
  });
  it("does not let revoked users reset their own status by requesting or signing in", async () => {
    await approve(); await access().setStatus({ id: (await store.member(alice.id))!.id, status: "revoked" });
    await access(alice).requestAccess(); await store.verifiedLogin(alice, true);
    expect((await access(alice).status()).status).toBe("revoked");
  });
  it("does not remove the administrator through the member panel", async () => {
    await store.verifiedLogin(admin, true);
    await expect(access().setStatus({ id: (await store.member(admin.id))!.id, status: "revoked" })).rejects.toThrow("Administrator");
    await expect(access().invite({ email: admin.email! })).rejects.toThrow("Administrator");
    expect(await access().members()).toEqual([]);
  });
  it("enforces the computer quota under concurrent additions", async () => {
    await approve();
    const attempts = await Promise.allSettled(Array.from({ length: RC_LIMITS.computersPerUser + 5 }, (_, index) => rc().addComputer({ name: `PC ${index}` })));
    expect(attempts.filter(item => item.status === "fulfilled")).toHaveLength(RC_LIMITS.computersPerUser);
    expect(attempts.filter(item => item.status === "rejected")).toHaveLength(5);
  });
  it("does not consume a member seat when an approved user becomes an administrator", async () => {
    await approve();
    await store.verifiedLogin({ ...alice, role: "admin" }, true);
    for (let i = 0; i < memberLimit(); i++) await access().invite({ email: `invite-${i}@example.test` });
    expect(await access().members()).toHaveLength(memberLimit());
    await expect(access().invite({ email: "one-too-many@example.test" })).rejects.toThrow("limit");
  });
});

describe("Google identity requirements", () => {
  it.each([undefined, false, "true", 1])("rejects email_verified=%s", value => {
    expect(() => checkedGoogleProfile({ sub: "subject", email: "alice@xaiht.org", email_verified: value })).toThrow("verified");
  });
  it("distinguishes Google-authoritative email from third-party mailbox claims", () => {
    expect(hasAuthoritativeEmail(checkedGoogleProfile({ sub: "one", email: "alice@gmail.com", email_verified: true }))).toBe(true);
    expect(hasAuthoritativeEmail(checkedGoogleProfile({ sub: "two", email: "alice@xaiht.org", email_verified: true, hd: "xaiht.org" }))).toBe(true);
    expect(hasAuthoritativeEmail(checkedGoogleProfile({ sub: "three", email: "alice@example.test", email_verified: true }))).toBe(false);
  });
  it.each([{}, { sub: 12, email: "alice@gmail.com", email_verified: true }, { sub: "a", email: "bad", email_verified: true }])("rejects malformed identity %j", value => {
    expect(() => checkedGoogleProfile(value)).toThrow();
  });
});
