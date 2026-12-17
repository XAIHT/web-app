import { Hono } from "hono";
import { describe, expect, it, vi } from "vitest";
import { editions } from "@/i18n/editions";
import { tlachihuaniRelease } from "@/lib/tlachihuani-release";
import { registerInstallerChecksums } from "./installer-checksums";

const { en, es } = editions;
const digest = "aB09".repeat(16);

function release(edition: Pick<typeof en, "tag" | "installerName" | "installerUrl"> = en, hash = digest) {
  return {
    tag_name: edition.tag,
    published_at: "2026-12-17T12:00:00Z",
    draft: false,
    prerelease: false,
    assets: [{
      name: edition.installerName,
      browser_download_url: edition.installerUrl,
      size: 1_500_000_000,
      state: "uploaded",
      digest: `sha256:${hash}`,
    }],
  };
}

function server() {
  const app = new Hono();
  const request = vi.fn<typeof fetch>();
  let time = 0;
  registerInstallerChecksums(app, { fetch: request, token: "test-token", now: () => time });
  return { app, request, advance: (ms: number) => { time += ms; } };
}

describe("Windows installer checksums", () => {
  it("serves the exact checksum bytes for each edition from its own tagged release", async () => {
    const { app, request } = server();
    for (const [edition, hash] of [[en, digest], [es, "f".repeat(64)], [tlachihuaniRelease, "9".repeat(64)]] as const) {
      const metadata = release(edition, hash);
      request.mockResolvedValueOnce(Response.json({
        ...metadata, assets: [{ name: edition.installerName + ".sha256" }, ...metadata.assets],
      }));
      const response = await app.request(edition.checksumUrl + "?url=https://example.org");
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toMatch(/^text\/plain/);
      expect(response.headers.get("content-disposition")).toBe(`attachment; filename="${edition.installerName}.sha256"`);
      expect(response.headers.get("cache-control")).toBe("no-store");
      expect(response.headers.get("x-content-type-options")).toBe("nosniff");
      expect(await response.text()).toBe(`${hash.toLowerCase()}  ${edition.installerName}\n`);
      expect(request).toHaveBeenLastCalledWith(
        `https://api.github.com/repos/XAIHT/${edition.repository}/releases/tags/${edition.tag}`,
        expect.objectContaining({
          redirect: "error", signal: expect.any(AbortSignal),
          headers: expect.objectContaining({ Authorization: "Bearer test-token" }),
        }),
      );
      const head = await app.request(edition.checksumUrl, { method: "HEAD" });
      expect(head.status).toBe(200);
      expect(await head.text()).toBe("");
    }
    expect(request).toHaveBeenCalledTimes(3);
  });

  it("rejects a Tlamatini ZIP for the companion and returns a localized error", async () => {
    const { app, request } = server();
    request.mockResolvedValueOnce(Response.json({ ...release(), tag_name: tlachihuaniRelease.tag }));
    const response = await app.request(tlachihuaniRelease.checksumUrl, { headers: { "Accept-Language": "es-MX" } });
    expect(response.status).toBe(503);
    expect(response.headers.get("content-disposition")).toBeNull();
    expect(await response.text()).toContain("Vuelve a intentarlo");
  });

  it("never proxies unlisted filenames or writes", async () => {
    const { app, request } = server();
    expect((await app.request("/api/downloads/other.zip.sha256")).status).toBe(404);
    expect((await app.request(en.checksumUrl, { method: "POST" })).status).toBe(404);
    expect(request).not.toHaveBeenCalled();
  });

  const valid = release();
  const asset = valid.assets[0];
  it.each([
    ["wrong tag", { tag_name: "v0.0.0" }],
    ["draft", { draft: true }],
    ["prerelease", { prerelease: true }],
    ["unpublished", { published_at: null }],
    ["missing ZIP", { assets: [] }],
    ["different name", { assets: [{ ...asset, name: es.installerName }] }],
    ["different URL", { assets: [{ ...asset, browser_download_url: es.installerUrl }] }],
    ["ambiguous ZIP", { assets: [asset, asset] }],
    ["empty ZIP", { assets: [{ ...asset, size: 0 }] }],
    ["unfinished upload", { assets: [{ ...asset, state: "starter" }] }],
    ["missing digest", { assets: [{ ...asset, digest: null }] }],
    ["wrong algorithm", { assets: [{ ...asset, digest: `sha512:${digest}` }] }],
    ["short hash", { assets: [{ ...asset, digest: "sha256:aa" }] }],
    ["malformed hash", { assets: [{ ...asset, digest: `sha256:${"x".repeat(64)}` }] }],
  ] as const)("rejects %s without downloading an error as a checksum", async (_, changes) => {
    const { app, request } = server();
    request.mockResolvedValueOnce(Response.json({ ...valid, ...changes }));
    const response = await app.request(en.checksumUrl);
    expect(response.status).toBe(503);
    expect(response.headers.get("content-disposition")).toBeNull();
    expect(response.headers.get("retry-after")).toBe("180");
    expect(await response.text()).toContain("Please try again");
  });

  it("coalesces requests and recovers without serving expired or failed responses as files", async () => {
    const { app, request, advance } = server();
    request.mockResolvedValueOnce(Response.json(release(es)))
      .mockRejectedValueOnce(new Error("network error"))
      .mockResolvedValueOnce(new Response("bad json"))
      .mockResolvedValueOnce(new Response("rate limited", { status: 429 }))
      .mockResolvedValueOnce(Response.json(release(es, "c".repeat(64))));
    const get = () => app.request(es.checksumUrl);
    const responses = await Promise.all([get(), get(), get()]);
    expect(responses.map(r => r.status)).toEqual([200, 200, 200]);
    advance(299_999);
    expect((await get()).status).toBe(200);
    expect(request).toHaveBeenCalledTimes(1);
    advance(1);
    for (let i = 2; i <= 4; ++i) {
      const response = await get();
      expect(response.status).toBe(503);
      expect(await response.text()).toContain("Vuelve a intentarlo");
      advance(179_999);
      expect((await get()).status).toBe(503);
      expect(request).toHaveBeenCalledTimes(i);
      advance(1);
    }
    expect(await (await get()).text()).toBe(`${"c".repeat(64)}  ${es.installerName}\n`);
  });
});
