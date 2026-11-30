// Isolated visible RC acceptance — Angela López Mendoza · XAIHT
// This entry point is never imported by production. Identity fixtures replace
// Google sign-in ONLY; the shipped routers, access policy and HTTP routes run.
import fs from "node:fs";
import path from "node:path";
import { parse, serialize } from "cookie";
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import type { User } from "../db/schema";
import { authRouter } from "../api/auth-router";
import { createRouter, publicQuery } from "../api/middleware";
import { rcRouter } from "../api/rc-router";
import { rcCommandRouter } from "../api/rc-command-router";
import { rcAccessRouter } from "../api/rc-access-router";
import { registerRcRoutes } from "../api/rc/http";
import { createMemoryRcStore } from "../api/rc/memory-store";
import { setRcStore } from "../api/rc/store";
import { createMemoryRcCommandStore } from "../api/rc/memory-command-store";
import { setRcCommandStore } from "../api/rc/command-store";
import { createMemoryRcAccessStore } from "../api/rc/memory-access-store";
import { setRcAccessStore } from "../api/rc/access-store";
import { env } from "../api/lib/env";

const port = Number(process.argv[2] ?? "8097");
if (process.env.RC_LOCAL_FIXTURE !== "1" || process.env.NODE_ENV === "production"
    || !Number.isInteger(port) || port < 1024 || port > 65535 || [8000, 8052, 12064, 3000].includes(port)) {
  throw new Error("Use RC_LOCAL_FIXTURE=1 in a visible development console and an isolated test port.");
}
const root = path.resolve(import.meta.dirname, "..");
const publicDir = path.join(root, "dist/public");
const index = path.join(publicDir, "index.html");
if (!fs.existsSync(index)) throw new Error("Build the current website assets visibly before this check.");
const now = new Date();
function person(id: number, name: string, role: "user" | "admin"): User {
  return { id, unionId: `isolated-google-sub-${id}`, name: `${name} (identity fixture)`,
    email: `${name.toLowerCase()}@qa.example.test`, avatar: null, role,
    createdAt: now, updatedAt: now, lastSignInAt: now };
}
const people = { admin: person(9101, "Angela", "admin"), alice: person(9102, "Alice", "user"),
  bob: person(9103, "Bob", "user") };
const access = createMemoryRcAccessStore(Object.values(people), [people.bob.id]);
await access.verifiedLogin(people.alice, true);
await access.verifiedLogin(people.bob, true);
setRcAccessStore(access);
setRcStore(createMemoryRcStore());
setRcCommandStore(createMemoryRcCommandStore());
env.publicBaseUrl = `http://127.0.0.1:${port}`;
env.databaseUrl = "";
const router = createRouter({ ping: publicQuery.query(() => ({ fixture: true })), auth: authRouter,
  rc: rcRouter, rcCommands: rcCommandRouter, rcAccess: rcAccessRouter });
const cookieName = "rc-local-fixture-persona";
const app = new Hono();
app.use("*", async (c, next) => {
  c.header("Cache-Control", "no-store");
  c.header("X-RC-Acceptance", "isolated-memory-and-identity-fixtures");
  await next();
});
app.get("/__qa/health", c => c.json({ fixture: true, identities: Object.keys(people), database: "memory" }));
app.get("/__qa/persona/:name", c => {
  const name = c.req.param("name");
  if (name !== "anonymous" && !Object.hasOwn(people, name)) return c.json({ error: "Unknown fixture" }, 400);
  c.header("Set-Cookie", serialize(cookieName, name, { httpOnly: true, sameSite: "strict", path: "/" }));
  const lang = c.req.query("lang") === "es" ? "es" : "en";
  return c.redirect(`/tlamatini-rc?lang=${lang}`);
});
app.use("/api/trpc/*", c => fetchRequestHandler({ endpoint: "/api/trpc", req: c.req.raw, router,
  createContext: ({ req, resHeaders }) => {
    const name = parse(req.headers.get("cookie") ?? "")[cookieName];
    const user = name && Object.hasOwn(people, name) ? people[name as keyof typeof people] : undefined;
    return { req, resHeaders, user };
  },
}));
registerRcRoutes(app);
app.all("/api/*", c => c.json({ error: "This isolated check does not contact Google or a production server." }, 404));
const html = () => fs.readFileSync(index, "utf-8").replace("<body>",
  '<body><aside id="rc-fixture-banner" style="position:fixed;bottom:0;left:0;right:0;z-index:99999;background:#102f2b;color:#fff;padding:5px 12px;font:12px system-ui">LOCAL QA · fixture identities and memory data · actual RC policy/router/UI · no Google sign-in</aside>');
app.get("/", c => c.html(html()));
app.get("/tlamatini-rc", c => c.html(html()));
app.get("/login", c => c.html(html()));
app.use("*", serveStatic({ root: path.relative(process.cwd(), publicDir) || "." }));
app.notFound(c => c.html(html()));
serve({ fetch: app.fetch, port, hostname: "127.0.0.1" }, () => {
  console.log(`VISIBLE RC QA: http://127.0.0.1:${port}/tlamatini-rc — actual routers/UI; fixture Google identities; memory stores; no production database.`);
});
