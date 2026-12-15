// Who may read the /visits data: only the site's owner. Real router, no sign-in simulated as acceptance.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { SITE_PAGES } from "@contracts/analytics";
import type { User } from "../db/schema";
import { analyticsRouter } from "./analytics-router";
import { authRouter } from "./auth-router";
import { env } from "./lib/env";

const OWNER_SUB = "google-owner";
const date = new Date();
const user = (id: number, unionId: string, role: User["role"]): User => ({
  id, unionId, email: `user${id}@example.test`, name: `user${id}`, role, avatar: null,
  createdAt: date, updatedAt: date, lastSignInAt: date,
});
const owner = user(1, OWNER_SUB, "admin");
const otherAdmin = user(2, "google-other-admin", "admin");
const member = user(3, "google-member", "user");
const context = (who?: User) => ({ user: who, resHeaders: new Headers(), req: new Request("http://localhost/api/trpc/analytics.accesses") });
const caller = (who?: User) => analyticsRouter.createCaller(context(who));

/** The three procedures that carry visit data, called as `who`. */
const everyCall = (who?: User) => [
  () => caller(who).accesses(),
  () => caller(who).accesses({ day: "2026-12-14" }),
  () => caller(who).googleRealtime(),
  () => caller(who).googleReports({ range: "today" }),
];

let savedOwner = "";
let savedDirectory = "";
beforeEach(() => {
  savedOwner = env.ownerUnionId;
  savedDirectory = env.accessLogDir;
  env.ownerUnionId = OWNER_SUB;
  env.accessLogDir = path.join(os.tmpdir(), "xaiht-no-such-access-log-folder");
});
afterEach(() => {
  env.ownerUnionId = savedOwner;
  env.accessLogDir = savedDirectory;
});

describe("visit data is for the owner only", () => {
  it("refuses a visitor who is not signed in", async () => {
    for (const call of everyCall()) await expect(call()).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("refuses a signed-in user who is not an administrator", async () => {
    for (const call of everyCall(member)) await expect(call()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("refuses another administrator", async () => {
    for (const call of everyCall(otherAdmin)) await expect(call()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("refuses every administrator when the owner is not named on the server", async () => {
    env.ownerUnionId = "";
    for (const call of everyCall(owner)) await expect(call()).rejects.toMatchObject({ code: "FORBIDDEN" });
    for (const call of everyCall(user(4, "", "admin"))) await expect(call()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("answers the owner, and tells browsers not to keep the answer", async () => {
    const ctx = context(owner);
    const report = await analyticsRouter.createCaller(ctx).accesses();
    expect(report.available).toBe(false);
    expect(report.reason).toContain("ENOENT");
    expect(report.timeZone).toBe("America/Mexico_City");
    expect(ctx.resHeaders.get("cache-control")).toBe("no-store");
  });

  it("refuses a day or a range that is not well formed", async () => {
    await expect(caller(owner).accesses({ day: "14/12/2026" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(caller(owner).googleReports({ range: "century" as never })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});

describe("the Visits link in the site menu", () => {
  const me = (who: User) => authRouter.createCaller(context(who)).me();

  it("is offered to the owner and to nobody else", async () => {
    expect((await me(owner)).isOwner).toBe(true);
    expect((await me(otherAdmin)).isOwner).toBe(false);
    expect((await me(member)).isOwner).toBe(false);
    expect((await me(user(5, OWNER_SUB, "user"))).isOwner).toBe(false);
  });

  it("is offered to nobody when the owner is not named on the server", async () => {
    env.ownerUnionId = "";
    expect((await me(owner)).isOwner).toBe(false);
    expect((await me(user(4, "", "admin"))).isOwner).toBe(false);
  });

  it("is drawn only behind that answer, in both languages", () => {
    const read = (file: string) => readFileSync(new URL(file, import.meta.url), "utf8");
    expect(read("../src/components/Navigation.tsx")).toContain('{user?.isOwner && <Link to="/visits"');
    const texts = read("../src/i18n/translations.ts");
    expect(texts).toContain("visits: 'Visits',");
    expect(texts).toContain("visits: 'Visitas',");
  });
});

describe("the pages the log reader knows", () => {
  it("are the pages the site really has", () => {
    const app = readFileSync(new URL("../src/App.tsx", import.meta.url), "utf8");
    const routes = [...app.matchAll(/<Route path="([^"]+)"/g)].map((match) => match[1]).filter((route) => route !== "*");
    expect(routes.length).toBeGreaterThan(0);
    expect([...routes].sort()).toEqual([...SITE_PAGES].sort());
  });
});
