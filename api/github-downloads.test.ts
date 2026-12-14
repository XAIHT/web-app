import { describe, expect, it } from 'vitest';
import { createDownloadStatsSource, parseNextLink, summarizeReleases } from './lib/github-downloads';
import { analyticsCopy } from '@/i18n/analytics';

const API = 'https://api.github.com/repos/XAIHT';

function release(tag: string, publishedAt: string, assets: Array<[string, number]>, extra: Record<string, unknown> = {}) {
  return {
    tag_name: tag,
    name: `Release ${tag}`,
    published_at: publishedAt,
    html_url: `https://github.com/XAIHT/Tlamatini/releases/tag/${tag}`,
    prerelease: false,
    draft: false,
    assets: assets.map(([name, download_count]) => ({ name, download_count })),
    ...extra,
  };
}

function json(body: unknown, init: ResponseInit = {}) {
  return new Response(JSON.stringify(body), { status: 200, ...init, headers: { 'content-type': 'application/json', ...(init.headers ?? {}) } });
}

/** A fake GitHub: answers each address from `routes`, records every request. */
function fakeGithub(routes: Record<string, () => Response>) {
  const calls: Array<{ url: string; headers: Record<string, string> }> = [];
  const fetchImpl = (async (input: string | URL | Request, init?: RequestInit) => {
    const url = String(input);
    calls.push({ url, headers: { ...(init?.headers as Record<string, string>) } });
    const route = routes[url];
    return route ? route() : json([]);
  }) as typeof fetch;
  return { calls, fetchImpl };
}

describe('summarizeReleases', () => {
  it('adds up every file of every published release and skips drafts', () => {
    const summary = summarizeReleases([
      release('v2.1.0', '2026-12-12T10:00:00Z', [['a.zip', 10], ['b.zip', 5]]),
      release('v2.2.0', '2026-12-14T10:00:00Z', [['a.zip', 7]]),
      release('v2.2.1-beta.1', '2026-12-15T10:00:00Z', [['a.zip', 3]], { prerelease: true }),
      release('v9.9.9', '2026-12-15T10:00:00Z', [['a.zip', 1000]], { draft: true }),
      { tag_name: '', assets: [] },
      'not a release',
    ]);
    expect(summary.totalDownloads).toBe(25);
    expect(summary.releases.map((item) => item.tag)).toEqual(['v2.2.1-beta.1', 'v2.2.0', 'v2.1.0']);
    expect(summary.releases[2]).toMatchObject({ downloads: 15, assets: [{ name: 'a.zip', downloads: 10 }, { name: 'b.zip', downloads: 5 }] });
    // The latest release is the newest one that is not a pre-release.
    expect(summary.latest?.tag).toBe('v2.2.0');
  });

  it('treats strange counts as zero and an unexpected answer as no releases', () => {
    expect(summarizeReleases([release('v1', '2026-01-01T00:00:00Z', [['a.zip', -4]])]).totalDownloads).toBe(0);
    expect(summarizeReleases({ message: 'Not Found' })).toEqual({ releases: [], totalDownloads: 0, latest: null });
  });
});

describe('parseNextLink', () => {
  it('follows only GitHub API pages', () => {
    expect(parseNextLink(`<${API}/Tlamatini/releases?per_page=100&page=2>; rel="next", <${API}/Tlamatini/releases?per_page=100&page=3>; rel="last"`))
      .toBe(`${API}/Tlamatini/releases?per_page=100&page=2`);
    expect(parseNextLink('<https://evil.example/steal>; rel="next"')).toBeNull();
    expect(parseNextLink(`<${API}/Tlamatini/releases?page=1>; rel="prev"`)).toBeNull();
    expect(parseNextLink(null)).toBeNull();
  });
});

describe('createDownloadStatsSource', () => {
  const page1 = `${API}/Tlamatini/releases?per_page=100`;
  const page2 = `${API}/Tlamatini/releases?per_page=100&page=2`;

  it('reads every page, every repository, and sends the token', async () => {
    const github = fakeGithub({
      [page1]: () => json([release('v2.2.0', '2026-12-14T10:00:00Z', [['a.zip', 4]])], { headers: { link: `<${page2}>; rel="next"` } }),
      [page2]: () => json([release('v2.1.0', '2026-12-12T10:00:00Z', [['a.zip', 6]])]),
    });
    const source = createDownloadStatsSource({ fetch: github.fetchImpl, token: 'test-token-123', now: () => 1_000_000 });
    const stats = await source.get();
    expect(stats.stale).toBe(false);
    expect(stats.repositories.map((repo) => repo.repository)).toEqual(['Tlamatini', 'Tlamatini-Spanish', 'Tlachihuani']);
    expect(stats.repositories[0]).toMatchObject({ totalDownloads: 10, error: null, url: 'https://github.com/XAIHT/Tlamatini' });
    expect(github.calls.map((call) => call.url)).toContain(page2);
    expect(github.calls).toHaveLength(4);
    expect(github.calls.every((call) => call.headers.Authorization === 'Bearer test-token-123')).toBe(true);
  });

  it('sends no Authorization header without a token', async () => {
    const github = fakeGithub({});
    await createDownloadStatsSource({ fetch: github.fetchImpl, now: () => 0 }).get();
    expect(github.calls.every((call) => !('Authorization' in call.headers))).toBe(true);
  });

  it('asks GitHub again only after 15 minutes', async () => {
    let time = 0;
    const github = fakeGithub({});
    const source = createDownloadStatsSource({ fetch: github.fetchImpl, now: () => time });
    await source.get();
    time = 14 * 60 * 1000;
    await source.get();
    expect(github.calls).toHaveLength(3);
    time = 16 * 60 * 1000;
    await source.get();
    expect(github.calls).toHaveLength(6);
  });

  it('asks GitHub once when several requests arrive together', async () => {
    const github = fakeGithub({});
    const source = createDownloadStatsSource({ fetch: github.fetchImpl, now: () => 0 });
    await Promise.all([source.get(), source.get(), source.get()]);
    expect(github.calls).toHaveLength(3);
  });

  it('keeps the previous numbers and says why when GitHub refuses', async () => {
    let time = 0;
    let limited = false;
    const github = fakeGithub({
      [page1]: () => (limited
        ? json({ message: 'API rate limit exceeded' }, { status: 403, headers: { 'x-ratelimit-remaining': '0' } })
        : json([release('v2.2.0', '2026-12-14T10:00:00Z', [['a.zip', 8]])])),
    });
    const source = createDownloadStatsSource({ fetch: github.fetchImpl, token: 'test-token-123', now: () => time });
    await source.get();
    limited = true;
    time = 20 * 60 * 1000;
    const stats = await source.get();
    expect(stats.stale).toBe(true);
    expect(stats.repositories[0].totalDownloads).toBe(8);
    expect(stats.repositories[0].error).toMatch(/GITHUB_TOKEN/);
    expect(JSON.stringify(stats)).not.toContain('test-token-123');
    // During the one-minute cool-down GitHub is not asked again.
    const callsAfterFailure = github.calls.length;
    time += 30 * 1000;
    await source.get();
    expect(github.calls).toHaveLength(callsAfterFailure);
  });

  it('reports a network failure without throwing', async () => {
    const failing = (async () => { throw new TypeError('fetch failed'); }) as unknown as typeof fetch;
    const stats = await createDownloadStatsSource({ fetch: failing, now: () => 0 }).get();
    expect(stats.stale).toBe(true);
    expect(stats.repositories.every((repo) => repo.error?.startsWith('GitHub could not be reached'))).toBe(true);
    expect(stats.repositories.every((repo) => repo.fetchedAt === null && repo.totalDownloads === 0)).toBe(true);
  });
});

describe('analytics texts', () => {
  function shape(value: unknown): unknown {
    if (Array.isArray(value)) return value.map(shape);
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)]));
    }
    return typeof value;
  }

  it('says the same things in English and Spanish', () => {
    expect(shape(analyticsCopy.es)).toEqual(shape(analyticsCopy.en));
  });

  it('never asks visitors to write to a private address', () => {
    const text = JSON.stringify(analyticsCopy);
    expect(text).not.toMatch(/@[a-z0-9-]+\.[a-z]/i);
    expect(text).toContain('https://github.com/XAIHT/Tlamatini/issues');
  });
});
