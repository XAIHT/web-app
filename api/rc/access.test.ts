// Tlamatini-RC — Angela López Mendoza · XAIHT
//
// Who may use Tlamatini-RC: the address rules, the decision, claiming an
// invitation, the gate on every call from the page, the computers of people
// who are not (or no longer) invited, what a key reveals about its owner, and
// the administrator's list.
//
// Every address here is made up. example.test is reserved for tests; the few
// gmail.com ones exist only to exercise Gmail's address rules, and nothing is
// ever sent to any of them.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Hono } from "hono";
import type { User } from "../../db/schema";
import { RC_ACCESS_LIMITS, RC_TERMS_VERSION } from "@contracts/rc";
import { env } from "../lib/env";
import { rcAdminRouter } from "../rc-admin-router";
import { rcRouter } from "../rc-router";
import {
  claimAtSignIn, decide, emailKey, maskEmail, normalizeEmail, ownerName, resolveAccess, setRcAccessStore,
  type RcAccess,
} from "./access";
import { registerRcRoutes } from "./http";
import { newComputerKey } from "./keys";
import { admitMember, createMemoryRcAccessStore, type MemoryRcAccessStore } from "./memory-access-store";
import { createMemoryRcStore } from "./memory-store";
import { setRcStore } from "./store";

const origin = env.publicBaseUrl ? new URL(env.publicBaseUrl).origin : "http://localhost";
const MINUTE = 60_000;

function person(id: number, email: string | null, extra: Partial<User> = {}): User {
  const now = new Date();
  return {
    id, unionId: `google-${id}`, name: `Member ${id}`, email, avatar: null, role: "user",
    createdAt: now, updatedAt: now, lastSignInAt: now, ...extra,
  };
}

// As the browser sends it: mutations are POSTs that carry this site's Origin.
function request(method: "GET" | "POST" = "POST", from = origin) {
  return new Request(`${origin}/api/trpc`, { method, headers: { origin: from } });
}

const rc = (who: User, req = request()) => rcRouter.createCaller({ req, resHeaders: new Headers(), user: who });
const admin = (who: User, req = request()) => rcAdminRouter.createCaller({ req, resHeaders: new Headers(), user: who });

function app(checkEveryMs = 50) {
  const hono = new Hono();
  registerRcRoutes(hono, { checkEveryMs });
  return hono;
}

type PollBody = {
  messages: { id: number }[];
  owner: { user_id: number; display_name: string | null; email_hint: string | null };
  account: { status: string; admitted: boolean };
  features: string[];
};

async function poll(hono: Hono, key: string, wait = 0) {
  const response = await hono.request(`/api/rc/poll?wait=${wait}`, { headers: { authorization: `Bearer ${key}` } });
  return { status: response.status, body: (await response.json()) as PollBody };
}

const boss = person(99, "boss@example.test", { role: "admin", name: "The Administrator" });
let access: MemoryRcAccessStore;

beforeEach(() => {
  setRcStore(createMemoryRcStore());
  access = createMemoryRcAccessStore();
  setRcAccessStore(access);
});
afterEach(() => {
  setRcStore(null);
  setRcAccessStore(null);
});

describe("addresses", () => {
  it("normalizes an email and refuses what is not one", () => {
    expect(normalizeEmail("  Jane.Doe@Example.Test ")).toBe("jane.doe@example.test");
    for (const bad of ["", "jane", "jane@", "@example.test", "jane doe@example.test", "jane@example", "a@b.c"]) {
      expect(normalizeEmail(bad)).toBeNull();
    }
    expect(normalizeEmail(`${"x".repeat(RC_ACCESS_LIMITS.email)}@example.test`)).toBeNull();
    expect(normalizeEmail(null)).toBeNull();
    expect(normalizeEmail(undefined)).toBeNull();
  });

  it("treats the Gmail spellings of one mailbox as the same account", () => {
    expect(emailKey("Jane.Doe+rc@gmail.com")).toBe("janedoe@gmail.com");
    expect(emailKey("janedoe@googlemail.com")).toBe("janedoe@gmail.com");
    // Other domains, Google Workspace included, compare exactly.
    expect(emailKey("jane.doe@example.test")).toBe("jane.doe@example.test");
    expect(emailKey("jane.doe+rc@example.test")).toBe("jane.doe+rc@example.test");
    expect(emailKey("+rc@gmail.com")).toBeNull();
    expect(emailKey("not an email")).toBeNull();
  });

  it("shows the computer only a masked email and a clean name", () => {
    expect(maskEmail("Jane.Doe@Example.Test")).toBe("j•••@example.test");
    expect(maskEmail("jd@example.test")).toBe("•••@example.test");
    expect(maskEmail("j@example.test")).toBe("•••@example.test");
    expect(maskEmail(null)).toBeNull();
    // Hidden and direction-changing characters could make a name read differently.
    expect(ownerName("  Ana ‮evil‬  Torres​ ")).toBe("Ana evil Torres");
    expect([...(ownerName("😀".repeat(80)) ?? "")]).toHaveLength(RC_ACCESS_LIMITS.displayName);
    expect(ownerName("​‎")).toBeNull();
    expect(ownerName(null)).toBeNull();
  });
});

describe("the decision", () => {
  function invitation(changes: Partial<RcAccess> = {}): RcAccess {
    const at = new Date();
    return {
      id: 1, email: "member@example.test", status: "active", note: null, addedBy: null, userId: 7,
      termsVersion: RC_TERMS_VERSION, consentedAt: at, createdAt: at, updatedAt: at, ...changes,
    };
  }

  it("admits only the account that claimed an active invitation", () => {
    const member = { id: 7, role: "user" as const };
    expect(decide(null, null)).toMatchObject({ status: "not_invited", admitted: false, ready: false });
    expect(decide(member, null)).toMatchObject({ status: "not_invited", admitted: false, ready: false });
    expect(decide({ id: 8, role: "user" }, invitation())).toMatchObject({ status: "not_invited", admitted: false });
    expect(decide(member, invitation({ status: "suspended" }))).toMatchObject({ status: "suspended", admitted: false, ready: false });
    expect(decide(member, invitation({ termsVersion: null, consentedAt: null })))
      .toMatchObject({ status: "needs_consent", admitted: true, ready: false });
    expect(decide(member, invitation({ termsVersion: "2000-01-01" })))
      .toMatchObject({ status: "needs_consent", admitted: true, ready: false });
    expect(decide(member, invitation())).toMatchObject({ status: "active", admitted: true, ready: true, admin: false });
    expect(decide({ id: 9, role: "admin" }, null)).toMatchObject({ status: "active", admitted: true, ready: true, admin: true });
  });
});

describe("claiming an invitation", () => {
  it("happens at a sign-in whose verified email names the invited mailbox", async () => {
    const invite = await access.add("janedoe@gmail.com", null, boss.id, new Date(Date.now() - MINUTE));
    const jane = person(3, "Jane.Doe@gmail.com");
    access.putAccount(jane);
    await claimAtSignIn(jane);
    expect((await access.get(invite.id))?.userId).toBe(jane.id);
    expect(await resolveAccess(jane)).toMatchObject({ status: "needs_consent", admitted: true, ready: false });
  });

  it("never moves an invitation to another account", async () => {
    const invite = await access.add("shared@example.test", null, null, new Date(Date.now() - MINUTE));
    const first = person(3, "shared@example.test");
    const second = person(4, "shared@example.test");
    await claimAtSignIn(first);
    await claimAtSignIn(second);
    expect((await access.get(invite.id))?.userId).toBe(first.id);
    expect((await resolveAccess(second)).status).toBe("not_invited");
  });

  it("happens on the page when the last sign-in came after the invitation", async () => {
    const invite = await access.add("page@example.test", null, null, new Date(Date.now() - MINUTE));
    const member = person(3, "page@example.test");
    expect((await resolveAccess(member)).status).toBe("needs_consent");
    expect((await access.get(invite.id))?.userId).toBe(member.id);
  });

  it("needs a new sign-in when the invitation was added after the last one", async () => {
    const member = person(3, "later@example.test", { lastSignInAt: new Date(Date.now() - 60 * MINUTE) });
    const invite = await access.add("later@example.test", null, null, new Date());
    // The stored address was verified before the invitation existed.
    expect((await resolveAccess(member)).status).toBe("not_invited");
    expect((await access.get(invite.id))?.userId).toBeNull();
    // Signing out and in again: Google verifies the address once more.
    await claimAtSignIn(member);
    expect((await resolveAccess(member)).status).toBe("needs_consent");
  });

  it("is never made by an administrator or by an account without an email", async () => {
    const invite = await access.add("boss@example.test", null, null, new Date(Date.now() - MINUTE));
    await claimAtSignIn(boss);
    await claimAtSignIn(person(6, null));
    expect((await access.get(invite.id))?.userId).toBeNull();
  });
});

describe("the Tlamatini-RC page", () => {
  it("tells everyone where they stand and refuses work to people who are not invited", async () => {
    const stranger = person(3, "stranger@example.test");
    expect(await rc(stranger).access()).toMatchObject({
      status: "not_invited", ready: false, email: "stranger@example.test", termsVersion: RC_TERMS_VERSION,
    });
    await expect(rc(stranger).computers()).rejects.toMatchObject({ code: "FORBIDDEN", message: expect.stringContaining("by invitation") });
    await expect(rc(stranger).messages()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(rc(stranger).addComputer({ name: "Laptop" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(rc(stranger).consent({ termsVersion: RC_TERMS_VERSION })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("asks an invited member to accept the terms, then lets them in", async () => {
    const member = person(3, "member@example.test");
    access.putAccount(member);
    await access.add("member@example.test", null, boss.id, new Date(Date.now() - MINUTE));
    await claimAtSignIn(member);
    expect((await rc(member).access()).status).toBe("needs_consent");
    await expect(rc(member).computers()).rejects.toMatchObject({ code: "FORBIDDEN", message: expect.stringContaining("terms") });
    // Agreeing changes state, so only a POST from this website counts.
    await expect(rc(member, request("GET")).consent({ termsVersion: RC_TERMS_VERSION }))
      .rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(rc(member, request("POST", "https://elsewhere.example")).consent({ termsVersion: RC_TERMS_VERSION }))
      .rejects.toMatchObject({ code: "FORBIDDEN" });
    const older = "2000-01-01" as string;
    await expect(rc(member).consent({ termsVersion: older as typeof RC_TERMS_VERSION }))
      .rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(await rc(member).consent({ termsVersion: RC_TERMS_VERSION })).toEqual({ ready: true });
    expect(await rc(member).access()).toMatchObject({ status: "active", ready: true, admin: false });
    expect(await rc(member).computers()).toEqual([]);
  });

  it("pauses a suspended member and asks again when the terms change", async () => {
    const member = person(3, "member@example.test");
    const invite = await admitMember(access, member);
    await access.update(invite.id, { status: "suspended" }, new Date());
    await expect(rc(member).computers()).rejects.toMatchObject({ code: "FORBIDDEN", message: expect.stringContaining("paused") });
    await expect(rc(member).consent({ termsVersion: RC_TERMS_VERSION })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await access.update(invite.id, { status: "active" }, new Date());
    await access.consent(invite.id, "2000-01-01", new Date());
    expect((await rc(member).access()).status).toBe("needs_consent");
  });

  it("lets an administrator in without an invitation", async () => {
    expect(await rc(boss).access()).toMatchObject({ status: "active", ready: true, admin: true });
    expect(await rc(boss).computers()).toEqual([]);
    expect(await rc(boss).consent({ termsVersion: RC_TERMS_VERSION })).toEqual({ ready: true });
  });
});

describe("computers of people who may not use Tlamatini-RC", () => {
  async function memberWithQueuedMessage() {
    const member = person(3, "ana.torres@example.test", { name: "Ana Torres" });
    const invite = await admitMember(access, member);
    const added = await rc(member).addComputer({ name: "Ana's desktop" });
    const sent = await rc(member).send({
      computerId: added.computer.id, target: "tlamatini", type: "text", level: "info", subject: "", message: "hello", ttlMinutes: 60,
    });
    return { member, invite, added, sent };
  }

  it("stay connected but receive nothing while the owner is paused", async () => {
    const { member, invite, added, sent } = await memberWithQueuedMessage();
    await admin(boss).update({ id: invite.id, status: "suspended" });
    const hono = app();
    const held = await poll(hono, added.key);
    // 200, not 401 or 403: Tlachihuani reads those as a bad key or a firewall.
    expect(held.status).toBe(200);
    expect(held.body.messages).toEqual([]);
    expect(held.body.account).toEqual({ status: "suspended", admitted: false });
    expect(held.body.owner).toEqual({ user_id: member.id, display_name: "Ana Torres", email_hint: "a•••@example.test" });
    await admin(boss).update({ id: invite.id, status: "active" });
    // Nothing was taken from the queue while the owner was paused.
    expect((await rc(member).messages())[0].status).toBe("queued");
    const delivered = await poll(hono, added.key);
    expect(delivered.body.messages.map((message) => message.id)).toEqual([sent.id]);
    expect(delivered.body.account).toEqual({ status: "active", admitted: true });
  });

  it("receive the held work as soon as the administrator resumes the owner", async () => {
    const { invite, added } = await memberWithQueuedMessage();
    await admin(boss).update({ id: invite.id, status: "suspended" });
    // Checking only every 5 s: an answer within moments proves the change woke the request.
    const hono = app(5000);
    const started = Date.now();
    const waiting = poll(hono, added.key, 10);
    await new Promise((resolve) => setTimeout(resolve, 150));
    await admin(boss).update({ id: invite.id, status: "active" });
    const got = await waiting;
    expect(got.body.messages).toHaveLength(1);
    expect(Date.now() - started).toBeLessThan(3000);
  });

  it("receive nothing once the owner is removed from the list", async () => {
    const { member, invite, added } = await memberWithQueuedMessage();
    await admin(boss).remove({ id: invite.id });
    const held = await poll(app(), added.key);
    expect(held.status).toBe(200);
    expect(held.body.messages).toEqual([]);
    expect(held.body.account).toEqual({ status: "not_invited", admitted: false });
    await expect(rc(member).computers()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});

describe("whoami", () => {
  it("names the owner of a key without changing anything", async () => {
    const member = person(3, "ana.torres@example.test", { name: "Ana Torres" });
    await admitMember(access, member);
    const added = await rc(member).addComputer({ name: "Ana's desktop" });
    const hono = app();
    const unknown = await hono.request("/api/rc/whoami", { headers: { authorization: `Bearer ${newComputerKey().key}` } });
    expect(unknown.status).toBe(401);
    const response = await hono.request("/api/rc/whoami", { headers: { authorization: `Bearer ${added.key}` } });
    expect(response.status).toBe(200);
    const body = (await response.json()) as PollBody & { computer: unknown };
    expect(body).toMatchObject({
      computer: { id: added.computer.id, name: "Ana's desktop", user_id: member.id },
      owner: { user_id: member.id, display_name: "Ana Torres", email_hint: "a•••@example.test" },
      account: { status: "active", admitted: true },
    });
    expect(body.features).toContain("whoami");
    // Never the full address.
    expect(JSON.stringify(body)).not.toContain("ana.torres@");
    // Asking is not connecting: the computer has still never been seen.
    expect((await rc(member).computers())[0]).toMatchObject({ everConnected: false });
  });
});

describe("the administrator's list", () => {
  it("is closed to everyone else", async () => {
    const member = person(3, "member@example.test");
    await admitMember(access, member);
    await expect(admin(member).list()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(admin(member).add({ email: "someone@example.test" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(admin(member).remove({ id: 1 })).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("changes only from this website's own page", async () => {
    expect((await admin(boss, request("GET")).list()).invitations).toEqual([]);
    await expect(admin(boss, request("GET")).add({ email: "someone@example.test" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(admin(boss, request("POST", "https://elsewhere.example")).add({ email: "someone@example.test" }))
      .rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(await access.list()).toEqual([]);
  });

  it("adds a person by email, once", async () => {
    const added = await admin(boss).add({ email: "  Jane.Doe@GMAIL.com ", note: "  Tester  " });
    expect(added).toMatchObject({ email: "jane.doe@gmail.com", status: "active", note: "Tester", member: null, consent: "none" });
    await expect(admin(boss).add({ email: "jane.doe@gmail.com" }))
      .rejects.toMatchObject({ code: "CONFLICT", message: "That email is already on the list." });
    // The same Gmail mailbox written another way.
    await expect(admin(boss).add({ email: "janedoe+rc@googlemail.com" }))
      .rejects.toMatchObject({ code: "CONFLICT", message: expect.stringContaining("jane.doe@gmail.com") });
    await expect(admin(boss).add({ email: "not an email" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect((await access.list()).map((row) => row.addedBy)).toEqual([boss.id]);
  });

  it("holds at most the documented number of people", async () => {
    for (let i = 0; i < RC_ACCESS_LIMITS.invitations; i++) await access.add(`member-${i}@example.test`, null, null, new Date());
    await expect(admin(boss).add({ email: "one-more@example.test" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("shows who signed in, whether they agreed, and their computers, never their keys", async () => {
    const added = await admin(boss).add({ email: "ana.torres@example.test" });
    expect((await admin(boss).list()).invitations[0])
      .toMatchObject({ id: added.id, member: null, consent: "none", computers: { count: 0, online: 0 } });
    const ana = person(3, "ana.torres@example.test", { name: "Ana Torres" });
    access.putAccount(ana);
    await claimAtSignIn(ana);
    await rc(ana).consent({ termsVersion: RC_TERMS_VERSION });
    const computer = await rc(ana).addComputer({ name: "Ana's desktop" });
    await poll(app(), computer.key);
    const list = await admin(boss).list();
    expect(list).toMatchObject({ limit: RC_ACCESS_LIMITS.invitations, termsVersion: RC_TERMS_VERSION });
    expect(list.invitations[0]).toMatchObject({
      member: { id: ana.id, name: "Ana Torres", email: "ana.torres@example.test" },
      consent: "current",
      computers: { count: 1, online: 1 },
    });
    expect(JSON.stringify(list)).not.toContain(computer.key);
  });

  it("pauses, resumes, annotates and removes a person", async () => {
    const ana = person(3, "ana@example.test");
    const invite = await admitMember(access, ana);
    expect(await admin(boss).update({ id: invite.id, status: "suspended", note: "  away  " }))
      .toMatchObject({ status: "suspended", note: "away" });
    expect((await rc(ana).access()).status).toBe("suspended");
    expect(await admin(boss).update({ id: invite.id, status: "active", note: "" })).toMatchObject({ status: "active", note: null });
    expect((await rc(ana).access()).status).toBe("active");
    await expect(admin(boss).update({ id: 999, status: "active" })).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(await admin(boss).remove({ id: invite.id })).toEqual({ removed: true });
    await expect(admin(boss).remove({ id: invite.id })).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect((await rc(ana).access()).status).toBe("not_invited");
  });
});
