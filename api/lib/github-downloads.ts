// GitHub release download counts for the XAIHT products.
// GitHub counts every download of an uploaded release file, wherever the
// visitor came from. Its automatic "Source code" archives are not counted.

export const TRACKED_REPOSITORIES = [
  { repository: "Tlamatini", product: "Tlamatini", edition: "English" },
  { repository: "Tlamatini-Spanish", product: "Tlamatini", edition: "Spanish" },
  { repository: "Tlachihuani", product: "Tlachihuani", edition: "Companion" },
] as const;

export type TrackedRepository = (typeof TRACKED_REPOSITORIES)[number];

export interface AssetSummary {
  name: string;
  downloads: number;
}

export interface ReleaseSummary {
  tag: string;
  name: string;
  publishedAt: string | null;
  prerelease: boolean;
  url: string;
  downloads: number;
  assets: AssetSummary[];
}

export interface RepositorySummary {
  repository: string;
  product: string;
  edition: string;
  url: string;
  totalDownloads: number;
  latest: ReleaseSummary | null;
  releases: ReleaseSummary[];
  /** When this repository's numbers were read from GitHub; null if never. */
  fetchedAt: string | null;
  /** Why the last refresh failed; the numbers shown are then the previous ones. */
  error: string | null;
}

export interface DownloadStats {
  fetchedAt: string;
  /** True when at least one repository shows older numbers because a refresh failed. */
  stale: boolean;
  repositories: RepositorySummary[];
}

const GITHUB_API = "https://api.github.com";
const PER_PAGE = 100;

function toCount(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.floor(value) : 0;
}

function toText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function summarizeReleases(raw: unknown): { releases: ReleaseSummary[]; totalDownloads: number; latest: ReleaseSummary | null } {
  const items = Array.isArray(raw) ? raw : [];
  const releases: ReleaseSummary[] = [];
  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    const release = item as Record<string, unknown>;
    if (release.draft === true) continue;
    const assets = (Array.isArray(release.assets) ? release.assets : [])
      .filter((asset): asset is Record<string, unknown> => !!asset && typeof asset === "object")
      .map((asset) => ({ name: toText(asset.name), downloads: toCount(asset.download_count) }))
      .filter((asset) => asset.name);
    const tag = toText(release.tag_name);
    if (!tag) continue;
    releases.push({
      tag,
      name: toText(release.name) || tag,
      publishedAt: toText(release.published_at) || null,
      prerelease: release.prerelease === true,
      url: toText(release.html_url),
      downloads: assets.reduce((sum, asset) => sum + asset.downloads, 0),
      assets,
    });
  }
  releases.sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  const totalDownloads = releases.reduce((sum, release) => sum + release.downloads, 0);
  const latest = releases.find((release) => !release.prerelease) ?? releases[0] ?? null;
  return { releases, totalDownloads, latest };
}

/** Reads the rel="next" address from GitHub's Link header. */
export function parseNextLink(header: string | null): string | null {
  if (!header) return null;
  for (const part of header.split(",")) {
    const match = /<([^>]+)>\s*;\s*rel="?next"?/i.exec(part.trim());
    if (match) {
      try {
        const url = new URL(match[1]);
        return url.origin === GITHUB_API ? url.toString() : null;
      } catch {
        return null;
      }
    }
  }
  return null;
}

export interface DownloadStatsOptions {
  fetch?: typeof fetch;
  token?: string;
  now?: () => number;
  /** How long fresh numbers are reused before GitHub is asked again. */
  ttlMs?: number;
  /** After a failure, wait this long before asking GitHub again. */
  errorCooldownMs?: number;
  timeoutMs?: number;
  maxPages?: number;
}

class GithubRequestError extends Error {}

function describeFailure(response: Response): string {
  if ((response.status === 403 || response.status === 429) && response.headers.get("x-ratelimit-remaining") === "0") {
    return "GitHub's hourly request limit was reached. Add GITHUB_TOKEN or wait an hour.";
  }
  if (response.status === 404) return "GitHub could not find this repository.";
  return `GitHub answered with status ${response.status}.`;
}

export function githubApiHeaders(token?: string) {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "xaiht-web",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export function createDownloadStatsSource(options: DownloadStatsOptions = {}) {
  const fetchImpl = options.fetch ?? globalThis.fetch.bind(globalThis);
  const now = options.now ?? Date.now;
  const ttlMs = options.ttlMs ?? 15 * 60 * 1000;
  const errorCooldownMs = options.errorCooldownMs ?? 60 * 1000;
  const timeoutMs = options.timeoutMs ?? 10 * 1000;
  const maxPages = options.maxPages ?? 10;

  const headers = githubApiHeaders(options.token);

  let cached: DownloadStats | null = null;
  let cachedAt = Number.NEGATIVE_INFINITY;
  let lastFailureAt = Number.NEGATIVE_INFINITY;
  let inflight: Promise<DownloadStats> | null = null;

  async function getJson(url: string): Promise<{ body: unknown; next: string | null }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      let response: Response;
      try {
        response = await fetchImpl(url, { headers, signal: controller.signal });
      } catch (error) {
        throw new GithubRequestError(
          controller.signal.aborted
            ? `GitHub did not answer within ${Math.round(timeoutMs / 1000)} seconds.`
            : `GitHub could not be reached (${error instanceof Error ? error.name : "network error"}).`,
        );
      }
      if (!response.ok) throw new GithubRequestError(describeFailure(response));
      let body: unknown;
      try {
        body = await response.json();
      } catch {
        throw new GithubRequestError("GitHub sent an answer that is not valid JSON.");
      }
      return { body, next: parseNextLink(response.headers.get("link")) };
    } finally {
      clearTimeout(timer);
    }
  }

  async function readRepository(target: TrackedRepository): Promise<unknown[]> {
    const all: unknown[] = [];
    let url: string | null = `${GITHUB_API}/repos/XAIHT/${target.repository}/releases?per_page=${PER_PAGE}`;
    for (let page = 0; url && page < maxPages; page += 1) {
      const { body, next } = await getJson(url);
      if (!Array.isArray(body)) throw new GithubRequestError("GitHub sent an unexpected answer.");
      all.push(...body);
      url = next;
    }
    return all;
  }

  async function refresh(): Promise<DownloadStats> {
    const fetchedAt = new Date(now()).toISOString();
    const previous = new Map((cached?.repositories ?? []).map((repo) => [repo.repository, repo]));
    let anyFailure = false;
    const repositories = await Promise.all(TRACKED_REPOSITORIES.map(async (target): Promise<RepositorySummary> => {
      try {
        const summary = summarizeReleases(await readRepository(target));
        return {
          ...target,
          url: `https://github.com/XAIHT/${target.repository}`,
          ...summary,
          fetchedAt,
          error: null,
        };
      } catch (error) {
        anyFailure = true;
        const message = error instanceof GithubRequestError ? error.message : "The download counts could not be read.";
        const old = previous.get(target.repository);
        return old
          ? { ...old, error: message }
          : {
            ...target,
            url: `https://github.com/XAIHT/${target.repository}`,
            totalDownloads: 0,
            latest: null,
            releases: [],
            fetchedAt: null,
            error: message,
          };
      }
    }));
    if (anyFailure) lastFailureAt = now();
    const stats: DownloadStats = {
      fetchedAt,
      stale: repositories.some((repo) => repo.error !== null),
      repositories,
    };
    // A failed refresh keeps the old timestamp so the next request may try again
    // once the cool-down has passed.
    if (!anyFailure) cachedAt = now();
    cached = stats;
    return stats;
  }

  return {
    async get(): Promise<DownloadStats> {
      const time = now();
      if (cached && time - cachedAt < ttlMs) return cached;
      if (cached && time - lastFailureAt < errorCooldownMs) return cached;
      if (!inflight) {
        inflight = refresh().finally(() => { inflight = null; });
      }
      return inflight;
    },
  };
}
