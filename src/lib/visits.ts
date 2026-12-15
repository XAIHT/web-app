// Counting helpers for the owner-only /visits page — XAIHT.
import type { AccessClient, AccessHit, AccessKind, AccessVisitor } from '@contracts/analytics';

export type Period = 'day' | 'hour' | 'quarter' | 'minute';

export const PERIOD_SECONDS: Record<Exclude<Period, 'day'>, number> = { hour: 3600, quarter: 900, minute: 60 };

export interface Bucket {
  /** Start of the period, seconds since 1970-01-01 UTC. */
  start: number;
  requests: number;
  pageOpens: number;
  humanPageOpens: number;
  humans: number;
  ips: number;
  human: number;
  app: number;
  robot: number;
  scanner: number;
  unknown: number;
  api: number;
  probes: number;
  errors: number;
  bytes: number;
}

export interface Count {
  key: string;
  count: number;
  /** A second number for the same key, when the table has one (for example, opens by people). */
  extra: number;
}

/** Seconds to add to UTC to get the wall clock of a time zone at that moment. */
export function zoneOffsetSeconds(t: number, timeZone: string): number {
  const parts: Record<string, number> = {};
  const format = new Intl.DateTimeFormat('en-CA', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  for (const part of format.formatToParts(new Date(t * 1000))) {
    if (part.type !== 'literal') parts[part.type] = Number(part.value);
  }
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) / 1000 - t;
}

/** Groups requests into periods of `seconds`, newest first. */
export function bucketHits(hits: AccessHit[], seconds: number, offset: number, fillGaps = false): Bucket[] {
  const buckets = new Map<number, Bucket & { humanSet: Set<string>; ipSet: Set<string> }>();
  const make = (start: number) => ({
    start, requests: 0, pageOpens: 0, humanPageOpens: 0, humans: 0, ips: 0, human: 0, app: 0, robot: 0, scanner: 0, unknown: 0,
    api: 0, probes: 0, errors: 0, bytes: 0, humanSet: new Set<string>(), ipSet: new Set<string>(),
  });
  for (const hit of hits) {
    const start = Math.floor((hit.t + offset) / seconds) * seconds - offset;
    let bucket = buckets.get(start);
    if (!bucket) buckets.set(start, (bucket = make(start)));
    bucket.requests += 1;
    bucket.bytes += hit.b;
    bucket[hit.c] += 1;
    bucket.ipSet.add(hit.ip);
    if (hit.c === 'human') bucket.humanSet.add(`${hit.ip}\n${hit.a}`);
    if (hit.k === 'page') {
      bucket.pageOpens += 1;
      if (hit.c === 'human') bucket.humanPageOpens += 1;
    } else if (hit.k === 'api') bucket.api += 1;
    else if (hit.k === 'probe') bucket.probes += 1;
    if (hit.s >= 400) bucket.errors += 1;
  }
  if (fillGaps && buckets.size > 1) {
    const starts = [...buckets.keys()];
    const first = Math.min(...starts);
    const last = Math.max(...starts);
    for (let start = first; start < last; start += seconds) {
      if (!buckets.has(start)) buckets.set(start, make(start));
    }
  }
  return [...buckets.values()]
    .sort((a, b) => b.start - a.start)
    .map(({ humanSet, ipSet, ...bucket }) => ({ ...bucket, humans: humanSet.size, ips: ipSet.size }));
}

/** The totals of a list of requests, as one period. */
export function summarize(hits: AccessHit[]): Bucket {
  return (
    bucketHits(hits, 4_000_000_000, 0)[0] ?? {
      start: 0, requests: 0, pageOpens: 0, humanPageOpens: 0, humans: 0, ips: 0, human: 0, app: 0, robot: 0, scanner: 0, unknown: 0,
      api: 0, probes: 0, errors: 0, bytes: 0,
    }
  );
}

/** One entry per minute for the last `minutes`, oldest first. */
export function minuteSeries(hits: AccessHit[], now: number, minutes: number): { minutesAgo: number; requests: number; human: number }[] {
  const series = Array.from({ length: minutes }, (_, index) => ({ minutesAgo: minutes - 1 - index, requests: 0, human: 0 }));
  for (const hit of hits) {
    const ago = Math.floor((now - hit.t) / 60);
    if (ago < 0 || ago >= minutes) continue;
    const entry = series[minutes - 1 - ago];
    entry.requests += 1;
    if (hit.c === 'human') entry.human += 1;
  }
  return series;
}

/** Counts items by key, most frequent first. */
export function countBy<T>(items: readonly T[], key: (item: T) => string | null, extra?: (item: T) => boolean, limit = 40): Count[] {
  const counts = new Map<string, Count>();
  for (const item of items) {
    const name = key(item);
    if (name === null) continue;
    let entry = counts.get(name);
    if (!entry) counts.set(name, (entry = { key: name, count: 0, extra: 0 }));
    entry.count += 1;
    if (extra?.(item)) entry.extra += 1;
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.key.localeCompare(b.key)).slice(0, limit);
}

const pathOnly = (path: string) => path.split(/[?#]/, 1)[0];

function refererHost(referer: string): string {
  const match = /^https?:\/\/([^/?#]+)/i.exec(referer);
  return match ? match[1].toLowerCase() : '';
}

export interface Breakdowns {
  pages: Count[];
  referrers: Count[];
  statuses: Count[];
  methods: Count[];
  kinds: Count[];
  clients: Count[];
  probes: Count[];
  robots: Count[];
  ips: Count[];
  browsers: Count[];
  systems: Count[];
  devices: Count[];
  languages: Count[];
  entries: Count[];
}

/** Every "top" table of the chosen day. `extra` is the part done by real browsers. */
export function breakdowns(hits: AccessHit[], visitors: AccessVisitor[], agents: string[], referers: string[], siteHosts: string[]): Breakdowns {
  const own = new Set(siteHosts.map((host) => host.toLowerCase()));
  const isHuman = (hit: AccessHit) => hit.c === 'human';
  const people = visitors.filter((visitor) => visitor.client === 'human');
  return {
    pages: countBy(hits, (hit) => (hit.k === 'page' ? pathOnly(hit.p) : null), isHuman),
    referrers: countBy(hits, (hit) => {
      if (hit.r < 0) return null;
      const referer = referers[hit.r] ?? '';
      const host = refererHost(referer);
      return host && !own.has(host) ? referer : null;
    }, isHuman),
    statuses: countBy(hits, (hit) => String(hit.s), isHuman),
    methods: countBy(hits, (hit) => hit.m, isHuman),
    kinds: countBy(hits, (hit) => hit.k, isHuman),
    clients: countBy(hits, (hit) => hit.c),
    probes: countBy(hits, (hit) => (hit.k === 'probe' ? `${hit.m} ${hit.p}` : null)),
    robots: countBy(hits, (hit) => (hit.c === 'robot' ? agents[hit.a] || '(no user agent)' : null)),
    ips: countBy(hits, (hit) => hit.ip, isHuman),
    browsers: countBy(people, (visitor) => visitor.browser),
    systems: countBy(people, (visitor) => visitor.os),
    devices: countBy(people, (visitor) => visitor.device),
    languages: countBy(people, (visitor) => visitor.lang || '(not seen)'),
    entries: countBy(people, (visitor) => pathOnly(visitor.entry)),
  };
}

export interface HitFilter {
  client: AccessClient | 'all';
  kind: AccessKind | 'all';
  /** 'all', or the first digit of the status ('2', '3', '4', '5'). */
  status: string;
  /** Text looked for in the address, path, referrer and user agent. */
  text: string;
}

export function filterHits(hits: AccessHit[], filter: HitFilter, agents: string[], referers: string[]): AccessHit[] {
  const text = filter.text.trim().toLowerCase();
  return hits.filter((hit) => {
    if (filter.client !== 'all' && hit.c !== filter.client) return false;
    if (filter.kind !== 'all' && hit.k !== filter.kind) return false;
    if (filter.status !== 'all' && String(hit.s)[0] !== filter.status) return false;
    if (!text) return true;
    return (
      hit.ip.toLowerCase().includes(text) ||
      hit.p.toLowerCase().includes(text) ||
      String(hit.s) === text ||
      (agents[hit.a] ?? '').toLowerCase().includes(text) ||
      (hit.r >= 0 && (referers[hit.r] ?? '').toLowerCase().includes(text))
    );
  });
}

function csvCell(value: string | number): string {
  const text = String(value);
  // A leading =, +, - or @ would run as a formula when the file is opened in a spreadsheet.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

/** The requests as a CSV file (UTC time, one line per request). */
export function hitsToCsv(hits: AccessHit[], agents: string[], referers: string[]): string {
  const lines = ['time_utc,ip,client,kind,method,path,status,bytes,protocol,referer,user_agent'];
  for (const hit of hits) {
    lines.push([
      new Date(hit.t * 1000).toISOString(), hit.ip, hit.c, hit.k, hit.m, hit.p, hit.s, hit.b, hit.h,
      hit.r >= 0 ? referers[hit.r] ?? '' : '', agents[hit.a] ?? '',
    ].map(csvCell).join(','));
  }
  return `${lines.join('\r\n')}\r\n`;
}

/** The tRPC error code of a failed query ("FORBIDDEN", "UNAUTHORIZED" …), or "". */
export function trpcErrorCode(error: unknown): string {
  if (!error || typeof error !== 'object' || !('data' in error)) return '';
  const data = (error as { data?: unknown }).data;
  if (!data || typeof data !== 'object' || !('code' in data)) return '';
  const code = (data as { code?: unknown }).code;
  return typeof code === 'string' ? code : '';
}

/** The names a site answers to: its host with and without "www.". */
export function siteHostNames(hostname: string): string[] {
  const bare = hostname.toLowerCase().replace(/^www\./, '');
  return [bare, `www.${bare}`];
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB', 'TB'];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${value >= 100 ? value.toFixed(0) : value.toFixed(1)} ${units[unit]}`;
}
