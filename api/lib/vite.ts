import type { Hono } from "hono";
import type { HttpBindings } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import fs from "fs";
import path from "path";
import { env } from "./env";
import { registerPagePreviews, SITE_ORIGIN } from "./page-preview";

type App = Hono<{ Bindings: HttpBindings }>;

export function serveStaticFiles(app: App) {
  const distPath = path.resolve(import.meta.dirname, "../dist/public");
  const indexPath = path.resolve(distPath, "index.html");
  let shell: string | undefined;
  const appShell = () => (shell ??= fs.readFileSync(indexPath, "utf-8"));

  // Registered before the static files, so "/" carries its preview tags too.
  registerPagePreviews(app, {
    shell: appShell,
    origin: env.publicBaseUrl || SITE_ORIGIN,
  });

  app.use("*", serveStatic({ root: "./dist/public" }));

  app.notFound((c) => {
    const accept = c.req.header("accept") ?? "";
    if (!accept.includes("text/html")) {
      return c.json({ error: "Not Found" }, 404);
    }
    return c.html(appShell());
  });
}
