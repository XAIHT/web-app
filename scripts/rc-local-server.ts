// Tlamatini-RC local check server — Angela López Mendoza · XAIHT
//
// Runs the real Tlamatini-RC page (built into dist/public by `npx vite build`),
// the real tRPC router and the real /api/rc/poll and /api/rc/ack routes on this
// computer, with memory stores instead of Cloud SQL and one fixed signed-in
// test user instead of Google sign-in. Nothing here is part of the deployed app.
//
//   npx vite build
//   npx tsx --tsconfig tsconfig.server.json scripts/rc-local-server.ts 8095 [member|terms|guest|admin]
//
// The second argument chooses who the test user is:
//   member  (default) invited and has accepted the terms: the full page;
//   terms   invited, has not accepted the terms yet: the terms screen;
//   guest   not invited: the "by invitation" screen;
//   admin   the administrator: the full page plus the invitations page.
import fs from "node:fs";
import path from "node:path";
import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import type { User } from "../db/schema";
import { authRouter } from "../api/auth-router";
import { createRouter, publicQuery } from "../api/middleware";
import { rcRouter } from "../api/rc-router";
import { registerRcRoutes } from "../api/rc/http";
import { createMemoryRcStore } from "../api/rc/memory-store";
import { setRcStore } from "../api/rc/store";
import { rcCommandRouter } from "../api/rc-command-router";
import { rcAdminRouter } from "../api/rc-admin-router";
import { setRcAccessStore } from "../api/rc/access";
import { admitMember, createMemoryRcAccessStore } from "../api/rc/memory-access-store";
import { createMemoryRcCommandStore } from "../api/rc/memory-command-store";
import { setRcCommandStore } from "../api/rc/command-store";
import { env } from "../api/lib/env";

const port = Number.parseInt(process.argv[2] ?? "8095", 10);
if (!Number.isInteger(port) || [8000, 8052, 12064, 3000].includes(port)) {
  console.error(`Refusing port ${process.argv[2]}: choose a free test port such as 8095.`);
  process.exit(2);
}
const modes = ["member", "terms", "guest", "admin"] as const;
const mode = (process.argv[3] ?? "member") as (typeof modes)[number];
if (!modes.includes(mode)) {
  console.error(`Unknown test user ${process.argv[3]}: choose ${modes.join(", ")}.`);
  process.exit(2);
}
const root = path.resolve(import.meta.dirname, "..");
const publicDir = path.join(root, "dist", "public");
if (!fs.existsSync(path.join(publicDir, "index.html"))) {
  console.error("dist/public/index.html is missing. Run `npx vite build` first.");
  process.exit(2);
}

const now = new Date();
// A reserved test address, never a real person's.
const testUser: User = {
  id: 1, unionId: "local-check", name: "Angela López Mendoza (local check)", email: "local-check@example.test",
  avatar: null, role: mode === "admin" ? "admin" : "user", createdAt: now, updatedAt: now, lastSignInAt: now,
};
setRcStore(createMemoryRcStore());
setRcCommandStore(createMemoryRcCommandStore());
const access = createMemoryRcAccessStore();
setRcAccessStore(access);
access.putAccount(testUser);
const admitted = mode === "member" || mode === "terms"
  ? admitMember(access, testUser, { consent: mode === "member" })
  : Promise.resolve();
// Isolated local harness only: production keeps its configured public origin.
env.publicBaseUrl = `http://127.0.0.1:${port}`;

const router = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  rc: rcRouter,
  rcCommands: rcCommandRouter,
  rcAdmin: rcAdminRouter,
});

const app = new Hono();
app.use("/api/trpc/*", (c) => fetchRequestHandler({
  endpoint: "/api/trpc",
  req: c.req.raw,
  router,
  createContext: ({ req, resHeaders }) => ({ req, resHeaders, user: testUser }),
}));
registerRcRoutes(app);
app.all("/api/*", (c) => c.json({ error: "Not Found" }, 404));
app.use("*", serveStatic({ root: path.relative(process.cwd(), publicDir) || "." }));
app.notFound((c) => c.html(fs.readFileSync(path.join(publicDir, "index.html"), "utf-8")));

void admitted.then(() => {
  serve({ fetch: app.fetch, port, hostname: "127.0.0.1" }, () => {
    console.log(`Tlamatini-RC local check server on http://127.0.0.1:${port}/tlamatini-rc (memory stores, test user: ${mode})`);
  });
});
