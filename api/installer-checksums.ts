import type { Env, Hono } from "hono";
import { z } from "zod";
import { editions } from "@/i18n/editions";
import { tlachihuaniRelease } from "@/lib/tlachihuani-release";
import { githubApiHeaders } from "./lib/github-downloads";

const releaseSchema = z.object({
  tag_name: z.string(),
  draft: z.literal(false),
  prerelease: z.literal(false),
  published_at: z.string().min(1),
  assets: z.array(z.looseObject({ name: z.string() })),
});

const installerSchema = z.object({
  state: z.literal("uploaded"),
  size: z.number().int().positive(),
  browser_download_url: z.string(),
  digest: z.string().regex(/^sha256:[a-fA-F0-9]{64}$/),
});

const CACHE_MS = 5 * 60_000;
const RETRY_SECONDS = 180;

type Options = {
  fetch?: typeof fetch;
  token?: string;
  now?: () => number;
};

export function registerInstallerChecksums<E extends Env>(app: Hono<E>, options: Options = {}) {
  const request = options.fetch ?? fetch;
  const now = options.now ?? Date.now;
  const headers = githubApiHeaders(options.token);

  // The website selects both upstream resources. Visitor input never reaches GitHub.
  for (const [lang, edition] of Object.entries({ ...editions, companion: tlachihuaniRelease })) {
    const { repository, tag, installerName, installerUrl, checksumUrl } = edition;
    const url = `https://api.github.com/repos/XAIHT/${repository}/releases/tags/${tag}`;
    let cached: { digest: string | null; expires: number } | undefined;
    let pending: Promise<string | null> | undefined;

    async function fetchDigest(): Promise<string | null> {
      const response = await request(url, { headers, redirect: "error", signal: AbortSignal.timeout(8000) });
      if (!response.ok) return null;
      const release = releaseSchema.safeParse(await response.json());
      if (!release.success || release.data.tag_name !== tag) return null;
      const matches = release.data.assets.filter(asset => asset.name === installerName);
      if (matches.length !== 1) return null;
      const asset = installerSchema.safeParse(matches[0]);
      if (!asset.success || asset.data.browser_download_url !== installerUrl) return null;
      return asset.data.digest.slice("sha256:".length).toLowerCase();
    }

    // Coalesce simultaneous requests per edition. Never reuse an expired hash on failure.
    async function getDigest() {
      if (cached && cached.expires > now()) return cached.digest;
      pending ??= fetchDigest().catch(() => null).then(digest => {
        cached = { digest, expires: now() + (digest ? CACHE_MS : RETRY_SECONDS * 1000) };
        pending = undefined;
        return digest;
      });
      return pending;
    }

    app.get(checksumUrl, async c => {
      c.header("Cache-Control", "no-store");
      c.header("X-Content-Type-Options", "nosniff");
      const digest = await getDigest();
      if (!digest) {
        c.header("Retry-After", String(RETRY_SECONDS));
        const spanish = lang === "es" || (lang === "companion" && /^es\b/i.test(c.req.header("Accept-Language") ?? ""));
        return c.text(spanish
          ? "No se pudo verificar la huella SHA-256 en GitHub. Vuelve a intentarlo en unos minutos."
          : "The SHA-256 checksum could not be verified on GitHub. Please try again in a few minutes.", 503);
      }
      c.header("Content-Disposition", `attachment; filename="${installerName}.sha256"`);
      return c.text(`${digest}  ${installerName}\n`);
    });
  }
}
