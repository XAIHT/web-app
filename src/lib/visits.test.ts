// The counting helpers of the owner-only /visits page.
import { describe, expect, it } from 'vitest';
import type { AccessHit, AccessVisitor } from '@contracts/analytics';
import {
  breakdowns, bucketHits, countBy, filterHits, formatBytes, hitsToCsv, minuteSeries, siteHostNames, summarize, trpcErrorCode, zoneOffsetSeconds,
} from './visits';

const BASE = Date.UTC(2026, 11, 14, 18, 0, 0) / 1000; // 12:00 in Mexico City
const MEXICO = -6 * 3600;
const AGENTS = ['Mozilla/5.0 Chrome/142', 'Googlebot/2.1', 'Tlachihuani/1.5.2'];
const REFERERS = ['https://www.google.com/', 'https://xaiht.org/'];

const hit = (over: Partial<AccessHit> = {}): AccessHit => ({
  t: BASE, ip: '203.0.113.7', m: 'GET', p: '/', s: 200, b: 100, r: -1, a: 0, k: 'page', c: 'human', h: 'HTTP/2.0', ...over,
});

const visitor = (over: Partial<AccessVisitor> = {}): AccessVisitor => ({
  ip: '203.0.113.7', a: 0, client: 'human', browser: 'Chrome 142', os: 'Windows', device: 'Computer', first: BASE, last: BASE,
  requests: 1, pageOpens: 1, apiCalls: 0, probes: 0, bytes: 100, entry: '/', from: '', pages: ['/'], lang: '', ...over,
});

describe('zoneOffsetSeconds', () => {
  it('gives the distance from UTC at that moment', () => {
    expect(zoneOffsetSeconds(BASE, 'America/Mexico_City')).toBe(MEXICO);
    expect(zoneOffsetSeconds(BASE, 'UTC')).toBe(0);
  });
});

describe('bucketHits', () => {
  it('groups requests by period, newest first', () => {
    const buckets = bucketHits([hit(), hit({ t: BASE + 1800 }), hit({ t: BASE + 3600 })], 3600, MEXICO);
    expect(buckets.map((bucket) => [bucket.start, bucket.requests])).toEqual([[BASE + 3600, 1], [BASE, 2]]);
  });

  it('starts each period on the local clock, also where the zone is half an hour off', () => {
    // 18:00 UTC is 23:30 in a +05:30 zone: the hour began at 23:00 there, 17:30 UTC.
    expect(bucketHits([hit()], 3600, 19800)[0].start).toBe(BASE - 1800);
  });

  it('counts each kind of request once', () => {
    const [bucket] = bucketHits([
      hit(),
      hit({ p: '/tlamatini' }),
      hit({ k: 'api', p: '/api/trpc/auth.me' }),
      hit({ ip: '203.0.113.8', c: 'human' }),
      hit({ ip: '198.51.100.2', a: 2, c: 'app', k: 'api', p: '/api/rc/poll' }),
      hit({ ip: '192.0.2.9', a: 1, c: 'robot' }),
      hit({ ip: '192.0.2.66', c: 'scanner', k: 'probe', p: '/.env', s: 404 }),
      hit({ ip: '192.0.2.77', c: 'unknown', k: 'api', s: 500 }),
    ], 3600, MEXICO);
    expect(bucket).toEqual({
      start: BASE, requests: 8, pageOpens: 4, humanPageOpens: 3, humans: 2, ips: 6, human: 4, app: 1, robot: 1, scanner: 1, unknown: 1,
      api: 3, probes: 1, errors: 2, bytes: 800,
    });
  });

  it('can fill the quiet periods in between', () => {
    const buckets = bucketHits([hit(), hit({ t: BASE + 3 * 3600 })], 3600, MEXICO, true);
    expect(buckets.map((bucket) => bucket.requests)).toEqual([1, 0, 0, 1]);
    expect(bucketHits([hit(), hit({ t: BASE + 3 * 3600 })], 3600, MEXICO)).toHaveLength(2);
  });
});

describe('summarize', () => {
  it('adds a list up as one period', () => {
    expect(summarize([])).toMatchObject({ requests: 0, humans: 0, bytes: 0 });
    expect(summarize([hit(), hit({ t: BASE + 90_000, b: 50 })])).toMatchObject({ requests: 2, pageOpens: 2, humans: 1, ips: 1, bytes: 150 });
  });
});

describe('minuteSeries', () => {
  it('gives one entry per minute, oldest first, and leaves older requests out', () => {
    const now = BASE + 600;
    const series = minuteSeries([hit({ t: now - 30 }), hit({ t: now - 90, c: 'robot' }), hit({ t: BASE }), hit({ t: now + 5 })], now, 10);
    expect(series).toHaveLength(10);
    expect(series[0].minutesAgo).toBe(9);
    expect(series[9]).toEqual({ minutesAgo: 0, requests: 1, human: 1 });
    expect(series[8]).toEqual({ minutesAgo: 1, requests: 1, human: 0 });
    expect(series.reduce((sum, entry) => sum + entry.requests, 0)).toBe(2);
  });
});

describe('countBy', () => {
  it('counts by key, most frequent first, then by name', () => {
    const counts = countBy(['b', 'a', 'b', 'c', 'a', 'skip'], (item) => (item === 'skip' ? null : item), (item) => item === 'a');
    expect(counts).toEqual([{ key: 'a', count: 2, extra: 2 }, { key: 'b', count: 2, extra: 0 }, { key: 'c', count: 1, extra: 0 }]);
    expect(countBy(['b', 'a', 'b', 'c'], (item) => item, undefined, 1)).toEqual([{ key: 'b', count: 2, extra: 0 }]);
  });
});

describe('breakdowns', () => {
  const hits = [
    hit({ p: '/?lang=es', r: 0 }),
    hit({ p: '/tlamatini', r: 1 }),
    hit({ p: '/', c: 'robot', a: 1, ip: '192.0.2.9' }),
    hit({ p: '/api/trpc/auth.me', k: 'api', r: 1 }),
    hit({ p: '/.env', k: 'probe', s: 404, c: 'scanner', ip: '192.0.2.66' }),
    hit({ p: '/.env', k: 'probe', s: 404, c: 'scanner', ip: '192.0.2.66', m: 'POST' }),
  ];
  const tables = breakdowns(hits, [visitor({ lang: 'es' }), visitor({ client: 'robot', browser: 'Other' })], AGENTS, REFERERS, ['xaiht.org', 'www.xaiht.org']);

  it('counts pages without their query, and how many opens were by people', () => {
    expect(tables.pages).toEqual([{ key: '/', count: 2, extra: 1 }, { key: '/tlamatini', count: 1, extra: 1 }]);
  });

  it('lists only referrers from outside the site', () => {
    expect(tables.referrers).toEqual([{ key: 'https://www.google.com/', count: 1, extra: 1 }]);
  });

  it('counts answers, probes, robots and addresses', () => {
    expect(tables.statuses).toEqual([{ key: '200', count: 4, extra: 3 }, { key: '404', count: 2, extra: 0 }]);
    expect(tables.probes).toEqual([{ key: 'GET /.env', count: 1, extra: 0 }, { key: 'POST /.env', count: 1, extra: 0 }]);
    expect(tables.robots).toEqual([{ key: 'Googlebot/2.1', count: 1, extra: 0 }]);
    expect(tables.ips[0]).toEqual({ key: '203.0.113.7', count: 3, extra: 3 });
    expect(tables.clients.map((entry) => entry.key).sort()).toEqual(['human', 'robot', 'scanner']);
  });

  it('describes only the people', () => {
    expect(tables.browsers).toEqual([{ key: 'Chrome 142', count: 1, extra: 0 }]);
    expect(tables.languages).toEqual([{ key: 'es', count: 1, extra: 0 }]);
    expect(tables.entries).toEqual([{ key: '/', count: 1, extra: 0 }]);
  });
});

describe('filterHits', () => {
  const hits = [
    hit({ r: 0 }),
    hit({ ip: '192.0.2.9', a: 1, c: 'robot' }),
    hit({ ip: '192.0.2.66', c: 'scanner', k: 'probe', p: '/.env', s: 404 }),
    hit({ k: 'api', p: '/api/trpc/notes.list', s: 500 }),
  ];
  const all = { client: 'all', kind: 'all', status: 'all', text: '' } as const;
  const paths = (filter: Parameters<typeof filterHits>[1]) => filterHits(hits, filter, AGENTS, REFERERS).map((entry) => entry.p);

  it('keeps everything when nothing is asked, in a new list', () => {
    const result = filterHits(hits, all, AGENTS, REFERERS);
    expect(result).toEqual(hits);
    expect(result).not.toBe(hits);
  });

  it('filters by who, what and answer', () => {
    expect(paths({ ...all, client: 'robot' })).toEqual(['/']);
    expect(paths({ ...all, kind: 'probe' })).toEqual(['/.env']);
    expect(paths({ ...all, status: '5' })).toEqual(['/api/trpc/notes.list']);
    expect(paths({ ...all, client: 'human', kind: 'page' })).toEqual(['/']);
  });

  it('searches the address, the path, the answer, the browser and the referrer', () => {
    expect(paths({ ...all, text: '192.0.2.66' })).toEqual(['/.env']);
    expect(paths({ ...all, text: ' NOTES ' })).toEqual(['/api/trpc/notes.list']);
    expect(paths({ ...all, text: '404' })).toEqual(['/.env']);
    expect(paths({ ...all, text: 'googlebot' })).toEqual(['/']);
    expect(filterHits(hits, { ...all, text: 'google.com' }, AGENTS, REFERERS)).toEqual([hits[0]]);
    expect(paths({ ...all, text: 'nothing like this' })).toEqual([]);
  });
});

describe('hitsToCsv', () => {
  it('writes one line per request, in UTC, safe to open in a spreadsheet', () => {
    const csv = hitsToCsv([
      hit({ r: 0 }),
      hit({ p: '/a,b"c', a: 1 }),
      hit({ p: '=cmd|calc', k: 'probe', c: 'scanner', s: 400 }),
    ], AGENTS, REFERERS);
    expect(csv.split('\r\n')).toEqual([
      'time_utc,ip,client,kind,method,path,status,bytes,protocol,referer,user_agent',
      '2026-12-14T18:00:00.000Z,203.0.113.7,human,page,GET,/,200,100,HTTP/2.0,https://www.google.com/,Mozilla/5.0 Chrome/142',
      '2026-12-14T18:00:00.000Z,203.0.113.7,human,page,GET,"/a,b""c",200,100,HTTP/2.0,,Googlebot/2.1',
      "2026-12-14T18:00:00.000Z,203.0.113.7,scanner,probe,GET,'=cmd|calc,400,100,HTTP/2.0,,Mozilla/5.0 Chrome/142",
      '',
    ]);
  });
});

describe('small helpers', () => {
  it('reads the code of a refused request', () => {
    expect(trpcErrorCode({ data: { code: 'FORBIDDEN' } })).toBe('FORBIDDEN');
    expect(trpcErrorCode(new Error('offline'))).toBe('');
    expect(trpcErrorCode(null)).toBe('');
  });

  it('names the site with and without www', () => {
    expect(siteHostNames('www.XAIHT.org')).toEqual(['xaiht.org', 'www.xaiht.org']);
    expect(siteHostNames('localhost')).toEqual(['localhost', 'www.localhost']);
  });

  it('writes sizes for people', () => {
    expect(formatBytes(512)).toBe('512 B');
    expect(formatBytes(1536)).toBe('1.5 KB');
    expect(formatBytes(150 * 1024 * 1024)).toBe('150 MB');
  });
});
