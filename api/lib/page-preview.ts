import type { Hono } from "hono";
import type { HttpBindings } from "@hono/node-server";
import { isLang, type Lang } from "../../src/i18n/editions";
import {
  pageMeta,
  sitePageFor,
  type SitePage,
} from "../../src/i18n/page-meta";

type App = Hono<{ Bindings: HttpBindings }>;

export const SITE_ORIGIN = "https://xaiht.org";

// Not every chat app reads WebP, so the preview pictures are JPEG files in
// public/og, made by scripts/build-preview-images.mjs.
export const PREVIEW_IMAGE = {
  width: 1200,
  height: 630,
  type: "image/jpeg",
} as const;

/** The picture a link preview shows for a page, with its description. */
export function previewPicture(
  page: SitePage,
  lang: Lang
): { path: string; alt: string } {
  if (page === "/tlachihuani") {
    return {
      path: "/og/tlachihuani.jpg",
      alt:
        lang === "es"
          ? "Tlachihuani HandGI: dos manos enmarcan las esquinas de una ventana."
          : "Tlachihuani HandGI: two hands frame the corners of a window.",
    };
  }
  if (page === "/tlamatini" || page === "/launch") {
    return {
      path: "/og/tlamatini.jpg",
      alt:
        lang === "es"
          ? "Tlamatini: pirámides escalonadas unidas por circuitos luminosos."
          : "Tlamatini: stepped pyramids joined by glowing circuits.",
    };
  }
  return {
    path: "/og/xaiht.jpg",
    alt:
      lang === "es"
        ? "XAIHT: una piedra del sol tallada e iluminada por circuitos."
        : "XAIHT: a carved sun stone lit by circuits.",
  };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function meta(attribute: "name" | "property", key: string, content: string) {
  return `<meta ${attribute}="${key}" content="${escapeHtml(content)}" />`;
}

/**
 * Writes a page's own title, text and picture into the app shell.
 *
 * A chat app reads these tags to build a link preview. It never runs the
 * app's JavaScript, so the text the browser sets later is invisible to it.
 */
export function renderPagePreview(
  shell: string,
  options: { page: SitePage; lang?: string | null; origin: string }
): string {
  if (!/<\/head>/i.test(shell)) return shell;

  const requested = options.lang ?? null;
  const lang: Lang = isLang(requested) ? requested : "en";
  const origin = options.origin.replace(/\/+$/, "");
  const text = pageMeta(options.page, lang);
  const picture = previewPicture(options.page, lang);
  // A link without "?lang=" stays without it: that is the address people share.
  const url = `${origin}${options.page}${isLang(requested) ? `?lang=${lang}` : ""}`;

  const head = [
    `<title>${escapeHtml(text.title)}</title>`,
    meta("name", "description", text.description),
    meta("property", "og:type", "website"),
    meta("property", "og:site_name", "XAIHT"),
    meta("property", "og:locale", lang === "es" ? "es_MX" : "en_US"),
    meta("property", "og:locale:alternate", lang === "es" ? "en_US" : "es_MX"),
    meta("property", "og:title", text.title),
    meta("property", "og:description", text.description),
    meta("property", "og:url", url),
    meta("property", "og:image", `${origin}${picture.path}`),
    meta("property", "og:image:type", PREVIEW_IMAGE.type),
    meta("property", "og:image:width", String(PREVIEW_IMAGE.width)),
    meta("property", "og:image:height", String(PREVIEW_IMAGE.height)),
    meta("property", "og:image:alt", picture.alt),
    meta("name", "twitter:card", "summary_large_image"),
  ]
    .map(line => `    ${line}`)
    .join("\n");

  const title = /[ \t]*<title>[\s\S]*?<\/title>[ \t]*\r?\n?/i;
  const page = shell
    .replace(
      /(<html\b[^>]*\blang=")[^"]*(")/i,
      (_match, before: string, after: string) => `${before}${lang}${after}`
    )
    .replace(/[ \t]*<meta\s+name="description"[^>]*>[ \t]*\r?\n?/i, "");

  // The tags take the place of the shell's own title, near the top of the
  // page: some chat apps read only the first part of it.
  return title.test(page)
    ? page.replace(title, () => `${head}\n`)
    : page.replace(/[ \t]*<\/head>/i, end => `${head}\n${end}`);
}

/**
 * Answers every page of the site with the app shell, for every client.
 *
 * A browser asks for "text/html"; a chat app building a link preview often
 * does not. Both get the same page, already carrying its preview tags. Any
 * other address is left to the routes registered after this one.
 */
export function registerPagePreviews(
  app: App,
  options: { shell: () => string; origin: string }
) {
  app.get("*", async (c, next) => {
    const page = sitePageFor(c.req.path);
    if (!page) return next();
    return c.html(
      renderPagePreview(options.shell(), {
        page,
        lang: c.req.query("lang"),
        origin: options.origin,
      })
    );
  });
}
