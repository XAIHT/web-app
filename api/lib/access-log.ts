// Reads the web server's access log for the owner-only /visits page — XAIHT.
//
// The log is written by nginx, in front of this app, in its "combined" format.
// It records every request that reaches the server: people, robots and scanners,
// whether or not they accepted analytics. Nothing here is sent anywhere.
import { promises as fs } from "node:fs";
import path from "node:path";
import { gunzipSync } from "node:zlib";
import {
  SITE_PAGES,
  SITE_TIME_ZONE,
  type AccessClient,
  type AccessCounters,
  type AccessDay,
  type AccessHit,
  type AccessKind,
  type AccessLogFile,
  type AccessReport,
  type AccessVisitor,
} from "@contracts/analytics";

export const ACCESS_LOG_FORMAT =
  '$remote_addr - $remote_user [$time_local] "$request" $status $body_bytes_sent "$http_referer" "$http_user_agent"';

const LOG_FILE = /^access\.log(\.\d+)?(\.gz)?$/;
const LINE = /^(\S+) \S+ \S+ \[([^\]]+)\] "([^"]*)" (\d{3}) (\d+|-) "([^"]*)" "([^"]*)"/;
const TIME = /^(\d{2})\/([A-Za-z]{3})\/(\d{4}):(\d{2}):(\d{2}):(\d{2}) ([+-])(\d{2})(\d{2})$/;
const MONTHS: Record<string, number> = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
const MAX_FILE_BYTES = 64 * 1024 * 1024;
const MAX_TEXT = 300;

/** Successful refreshes of /visits itself: counted apart so the page does not inflate its own numbers. */
const OWN_POLL = /^\/api\/trpc\/[^?]*analytics\.(accesses|googleRealtime|googleReports)/;
const SECRET_PARAM = /([?&](?:code|state|token|access_token|id_token|key|secret|password|passwd|pwd|session|sig|signature|auth)=)[^&#]*/gi;
const PAGES = new Set<string>(SITE_PAGES);
const WELL_KNOWN = new Set([
  "/favicon.ico", "/robots.txt", "/sitemap.xml", "/ads.txt", "/security.txt", "/humans.txt",
  "/apple-touch-icon.png", "/apple-touch-icon-precomposed.png", "/site.webmanifest", "/manifest.json",
]);
const ROBOT =
  /bot\b|crawl|spider|slurp|indexer|preview|facebookexternalhit|curl\/|wget|python|go-http-client|okhttp|java\/|libwww|httpclient|axios|node-fetch|undici|headless|phantomjs|scrapy|censys|zgrab|masscan|nmap|nuclei|expanse|internet-measurement|l9explore|leakix|semrush|ahrefs|mj12|dataforseo|uptime|monitor|pingdom|statuscake|lighthouse|inspectiontool|googleother|mediapartners|feedfetcher|scan|fetch|probe|research|ia_archiver|httpx|restsharp|ruby|perl|postman|insomnia/i;

export interface LogLine {
  /** Seconds since 1970-01-01 UTC. */
  t: number;
  ip: string;
  method: string;
  path: string;
  status: number;
  bytes: number;
  referer: string;
  agent: string;
  protocol: string;
  kind: AccessKind;
  /** A call to this site's own API: proof that a browser ran the site's code. */
  trpc: boolean;
  ownPoll: boolean;
}

function shorten(value: string): string {
  return value.length > MAX_TEXT ? `${value.slice(0, MAX_TEXT)}…` : value;
}

/** The path as shown to the owner: no query on API calls, no secret-looking values anywhere. */
export function cleanPath(raw: string): string {
  if (raw.startsWith("/api/")) {
    const query = raw.indexOf("?");
    return shorten(query >= 0 ? `${raw.slice(0, query)}?…` : raw);
  }
  return shorten(raw.replace(SECRET_PARAM, "$1…"));
}

function cleanReferer(raw: string): string {
  const scheme = raw.indexOf("://");
  const pathStart = scheme >= 0 ? raw.indexOf("/", scheme + 3) : -1;
  if (pathStart >= 0 && raw.startsWith("/api/", pathStart)) {
    const query = raw.indexOf("?", pathStart);
    return shorten(query >= 0 ? `${raw.slice(0, query)}?…` : raw);
  }
  return shorten(raw.replace(SECRET_PARAM, "$1…"));
}

/** What a request asked for. Anything this site does not have is a probe. */
export function kindOf(method: string, rawPath: string, status: number): AccessKind {
  if (!/^(GET|HEAD|POST|OPTIONS)$/.test(method) || !rawPath.startsWith("/")) return "probe";
  const pathOnly = rawPath.split(/[?#]/, 1)[0];
  if (pathOnly.startsWith("/api/")) return status === 404 ? "probe" : "api";
  if (pathOnly.startsWith("/assets/") || pathOnly.startsWith("/images/")) return "asset";
  const page = pathOnly.length > 1 ? pathOnly.replace(/\/+$/, "") : pathOnly;
  if (PAGES.has(page)) return method === "GET" || method === "HEAD" ? "page" : "probe";
  if (WELL_KNOWN.has(pathOnly) || pathOnly.startsWith("/.well-known/")) return "other";
  return "probe";
}

function parseTime(value: string): number | null {
  const match = TIME.exec(value);
  if (!match) return null;
  const month = MONTHS[match[2]];
  if (month === undefined) return null;
  const utc = Date.UTC(Number(match[3]), month, Number(match[1]), Number(match[4]), Number(match[5]), Number(match[6])) / 1000;
  const offset = (Number(match[8]) * 60 + Number(match[9])) * 60;
  return match[7] === "+" ? utc - offset : utc + offset;
}

export function parseLine(line: string): LogLine | null {
  const match = LINE.exec(line);
  if (!match) return null;
  const t = parseTime(match[2]);
  if (t === null) return null;
  const request = match[3];
  const parts = request.split(" ");
  let method = "-";
  let rawPath = request;
  let protocol = "";
  if (parts.length >= 3 && /^[A-Z]{3,10}$/.test(parts[0]) && /^HTTP\/\d/.test(parts[parts.length - 1])) {
    method = parts[0];
    protocol = parts[parts.length - 1];
    rawPath = parts.slice(1, -1).join(" ");
  }
  const status = Number(match[4]);
  const kind = kindOf(method, rawPath, status);
  const trpc = kind === "api" && rawPath.startsWith("/api/trpc/");
  return {
    t,
    ip: match[1],
    method,
    path: cleanPath(rawPath),
    status,
    bytes: match[5] === "-" ? 0 : Number(match[5]),
    referer: match[6] === "-" ? "" : cleanReferer(match[6]),
    agent: match[7] === "-" ? "" : shorten(match[7]),
    protocol,
    kind,
    trpc,
    ownPoll: trpc && status === 200 && OWN_POLL.test(rawPath),
  };
}

/** True for declared robots, command-line tools and anything that is not a browser. */
export function isRobot(agent: string): boolean {
  return !agent || !/^(Mozilla|Opera)\//.test(agent) || ROBOT.test(agent);
}

/** True for the Tlachihuani desktop program, which polls this site for remote control. */
export function isApp(agent: string): boolean {
  return agent.startsWith("Tlachihuani/");
}

function major(agent: string, token: RegExp): string {
  const match = token.exec(agent);
  return match ? ` ${match[1]}` : "";
}

/** Browser, operating system and kind of device, read from the User-Agent text. */
export function describeAgent(agent: string): { browser: string; os: string; device: string } {
  if (isApp(agent)) return { browser: agent, os: "Windows", device: "Program" };
  let browser = "Other";
  if (/Claude\//.test(agent)) browser = `Claude app${major(agent, /Claude\/(\d+)/)}`;
  else if (/Edg(?:A|iOS)?\//.test(agent)) browser = `Edge${major(agent, /Edg(?:A|iOS)?\/(\d+)/)}`;
  else if (/OPR\//.test(agent)) browser = `Opera${major(agent, /OPR\/(\d+)/)}`;
  else if (/SamsungBrowser\//.test(agent)) browser = `Samsung Internet${major(agent, /SamsungBrowser\/(\d+)/)}`;
  else if (/Firefox\/|FxiOS\//.test(agent)) browser = `Firefox${major(agent, /(?:Firefox|FxiOS)\/(\d+)/)}`;
  else if (/Chrome\/|CriOS\//.test(agent)) browser = `Chrome${major(agent, /(?:Chrome|CriOS)\/(\d+)/)}`;
  else if (/Safari\//.test(agent) && /Version\//.test(agent)) browser = `Safari${major(agent, /Version\/(\d+)/)}`;

  let os = "Other";
  if (/Windows NT/.test(agent)) os = "Windows";
  else if (/Android/.test(agent)) os = "Android";
  else if (/iPhone|iPad|iPod/.test(agent)) os = "iOS";
  else if (/Mac OS X/.test(agent)) os = "macOS";
  else if (/CrOS/.test(agent)) os = "ChromeOS";
  else if (/Linux/.test(agent)) os = "Linux";

  let device = "Computer";
  if (/iPad|Tablet/.test(agent) || (/Android/.test(agent) && !/Mobi/.test(agent))) device = "Tablet";
  else if (/Mobi|iPhone|iPod/.test(agent)) device = "Phone";
  return { browser, os, device };
}

// ── Time zone ────────────────────────────────────────────────────────────────

const zoneFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: SITE_TIME_ZONE,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});
const zoneOffsets = new Map<number, number>();

/** Seconds to add to UTC to get the wall clock of SITE_TIME_ZONE at that moment. */
export function zoneOffsetSeconds(t: number): number {
  const hour = Math.floor(t / 3600);
  let offset = zoneOffsets.get(hour);
  if (offset === undefined) {
    const parts: Record<string, number> = {};
    for (const part of zoneFormat.formatToParts(new Date(hour * 3_600_000))) {
      if (part.type !== "literal") parts[part.type] = Number(part.value);
    }
    offset = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute) / 1000 - hour * 3600;
    if (zoneOffsets.size > 5000) zoneOffsets.clear();
    zoneOffsets.set(hour, offset);
  }
  return offset;
}

/** The calendar day (YYYY-MM-DD) of a moment, in SITE_TIME_ZONE. */
export function siteDay(t: number): string {
  return new Date((t + zoneOffsetSeconds(t)) * 1000).toISOString().slice(0, 10);
}

// ── Files ────────────────────────────────────────────────────────────────────

interface ParsedFile {
  info: AccessLogFile;
  lines: LogLine[];
  unparsed: number;
}

/** Rotated files never change, so each is parsed once; the live file is parsed again when it grows. */
const fileCache = new Map<string, ParsedFile>();

export function parseLogText(text: string): { lines: LogLine[]; unparsed: number } {
  const lines: LogLine[] = [];
  let unparsed = 0;
  for (const raw of text.split("\n")) {
    if (!raw) continue;
    const line = parseLine(raw);
    if (line) lines.push(line);
    else unparsed += 1;
  }
  return { lines, unparsed };
}

async function readFiles(directory: string): Promise<ParsedFile[]> {
  const names = (await fs.readdir(directory)).filter((name) => LOG_FILE.test(name));
  const prefix = path.join(directory, "access.log");
  const seen = new Set<string>();
  const files: ParsedFile[] = [];
  for (const name of names) {
    const full = path.join(directory, name);
    const stat = await fs.stat(full);
    if (!stat.isFile()) continue;
    const key = `${full}|${stat.size}|${stat.mtimeMs}`;
    seen.add(key);
    let parsed = fileCache.get(key);
    if (!parsed) {
      const info: AccessLogFile = { name, bytes: stat.size, modified: stat.mtime.toISOString(), lines: 0 };
      if (stat.size > MAX_FILE_BYTES) {
        parsed = { info, lines: [], unparsed: 0 };
      } else {
        const raw = await fs.readFile(full);
        const result = parseLogText((name.endsWith(".gz") ? gunzipSync(raw) : raw).toString("utf8"));
        info.lines = result.lines.length + result.unparsed;
        parsed = { info, lines: result.lines, unparsed: result.unparsed };
      }
      fileCache.set(key, parsed);
    }
    files.push(parsed);
  }
  for (const key of [...fileCache.keys()]) {
    if (key.startsWith(prefix) && !seen.has(key)) fileCache.delete(key);
  }
  // Oldest first: each file continues where the previous one stopped.
  return files.sort((a, b) => (a.lines[0]?.t ?? Infinity) - (b.lines[0]?.t ?? Infinity) || a.info.modified.localeCompare(b.info.modified));
}

// ── Counting ─────────────────────────────────────────────────────────────────

const clientKey = (line: LogLine) => `${line.ip}\n${line.agent}`;

/** Decides, for one day, who each address + browser was. */
export function classifyClients(lines: LogLine[]): Map<string, AccessClient> {
  const seen = new Map<string, { agent: string; trpc: boolean; probe: boolean }>();
  for (const line of lines) {
    const key = clientKey(line);
    let entry = seen.get(key);
    if (!entry) seen.set(key, (entry = { agent: line.agent, trpc: false, probe: false }));
    if (line.trpc) entry.trpc = true;
    if (line.kind === "probe") entry.probe = true;
  }
  const clients = new Map<string, AccessClient>();
  for (const [key, entry] of seen) {
    clients.set(key, isApp(entry.agent) ? "app" : isRobot(entry.agent) ? "robot" : entry.trpc ? "human" : entry.probe ? "scanner" : "unknown");
  }
  return clients;
}

export function emptyCounters(): AccessCounters {
  return {
    requests: 0, pageOpens: 0, humanPageOpens: 0, humans: 0, uniqueIps: 0, humanRequests: 0, appRequests: 0,
    robotRequests: 0, scannerRequests: 0, unknownRequests: 0, apiCalls: 0, probes: 0, errors4xx: 0, errors5xx: 0, bytes: 0,
  };
}

export function countLines(lines: LogLine[], clients: Map<string, AccessClient>): AccessCounters {
  const counters = emptyCounters();
  const ips = new Set<string>();
  const humans = new Set<string>();
  for (const line of lines) {
    const key = clientKey(line);
    const client = clients.get(key) ?? "unknown";
    counters.requests += 1;
    counters.bytes += line.bytes;
    ips.add(line.ip);
    if (line.kind === "page") {
      counters.pageOpens += 1;
      if (client === "human") counters.humanPageOpens += 1;
    } else if (line.kind === "api") counters.apiCalls += 1;
    else if (line.kind === "probe") counters.probes += 1;
    if (line.status >= 500) counters.errors5xx += 1;
    else if (line.status >= 400) counters.errors4xx += 1;
    if (client === "human") {
      counters.humanRequests += 1;
      humans.add(key);
    } else if (client === "app") counters.appRequests += 1;
    else if (client === "robot") counters.robotRequests += 1;
    else if (client === "scanner") counters.scannerRequests += 1;
    else counters.unknownRequests += 1;
  }
  counters.uniqueIps = ips.size;
  counters.humans = humans.size;
  return counters;
}

function refererParts(referer: string): { host: string; path: string; query: string } | null {
  const match = /^https?:\/\/([^/?#]+)([^?#]*)(\?[^#]*)?/i.exec(referer);
  return match ? { host: match[1].toLowerCase(), path: match[2] || "/", query: match[3] ?? "" } : null;
}

function sitePage(pathOnly: string): string | null {
  const page = pathOnly.length > 1 ? pathOnly.replace(/\/+$/, "") : pathOnly;
  return PAGES.has(page) ? page : null;
}

function languageOf(text: string): string {
  const match = /[?&]lang=(en|es)\b/.exec(text);
  return match ? match[1] : "";
}

interface VisitorDraft extends AccessVisitor {
  seenPages: Set<string>;
  firstPath: string;
}

export function summarizeVisitors(
  lines: LogLine[],
  clients: Map<string, AccessClient>,
  agentIndex: (agent: string) => number,
  siteHosts: ReadonlySet<string>,
  limit = 3000,
): AccessVisitor[] {
  const drafts = new Map<string, VisitorDraft>();
  for (const line of lines) {
    const key = clientKey(line);
    let visitor = drafts.get(key);
    if (!visitor) {
      visitor = {
        ip: line.ip, a: agentIndex(line.agent), client: clients.get(key) ?? "unknown", ...describeAgent(line.agent),
        first: line.t, last: line.t, requests: 0, pageOpens: 0, apiCalls: 0, probes: 0, bytes: 0,
        entry: "", from: "", pages: [], lang: "", seenPages: new Set(), firstPath: line.path,
      };
      drafts.set(key, visitor);
    }
    visitor.last = line.t;
    visitor.requests += 1;
    visitor.bytes += line.bytes;
    const referer = line.referer ? refererParts(line.referer) : null;
    const sameSite = referer !== null && siteHosts.has(referer.host);
    if (line.kind === "page") {
      visitor.pageOpens += 1;
      const [pathOnly] = line.path.split(/[?#]/, 1);
      const page = sitePage(pathOnly);
      if (page) visitor.seenPages.add(page);
      if (!visitor.entry) visitor.entry = line.path;
      if (!visitor.from && referer && !sameSite) visitor.from = line.referer;
      visitor.lang = languageOf(line.path) || visitor.lang;
    } else if (line.kind === "api") visitor.apiCalls += 1;
    else if (line.kind === "probe") visitor.probes += 1;
    if (referer && sameSite) {
      const page = sitePage(referer.path);
      if (page) visitor.seenPages.add(page);
      visitor.lang = languageOf(referer.query) || visitor.lang;
    }
  }
  return [...drafts.values()]
    .sort((a, b) => b.last - a.last)
    .slice(0, limit)
    .map(({ seenPages, firstPath, ...visitor }) => ({ ...visitor, entry: visitor.entry || firstPath, pages: [...seenPages].slice(0, 20) }));
}

// ── The report ───────────────────────────────────────────────────────────────

export interface AccessReportOptions {
  directory: string;
  /** YYYY-MM-DD in SITE_TIME_ZONE; today when omitted. */
  day?: string;
  /** Milliseconds since 1970; the clock when omitted. */
  now?: number;
  /** Host names of this site, to tell its own pages from outside addresses in the Referer. */
  siteHosts?: string[];
  maxHits?: number;
  liveMinutes?: number;
}

export async function readAccessReport(options: AccessReportOptions): Promise<AccessReport> {
  const now = Math.floor((options.now ?? Date.now()) / 1000);
  const liveMinutes = options.liveMinutes ?? 60;
  const maxHits = options.maxHits ?? 20_000;
  const today = siteDay(now);
  const day = options.day && /^\d{4}-\d{2}-\d{2}$/.test(options.day) ? options.day : today;
  const siteHosts = new Set((options.siteHosts ?? []).map((host) => host.toLowerCase()));
  const report: AccessReport = {
    available: false,
    reason: "",
    source: { directory: options.directory, format: ACCESS_LOG_FORMAT, files: [], unparsedLines: 0 },
    timeZone: SITE_TIME_ZONE,
    readAt: new Date(now * 1000).toISOString(),
    days: [],
    day,
    hits: [],
    hitsOmitted: 0,
    visitors: [],
    live: [],
    liveMinutes,
    agents: [],
    referers: [],
  };

  let files: ParsedFile[];
  try {
    files = await readFiles(options.directory);
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? String((error as { code: unknown }).code) : "ERROR";
    report.reason = `${code}: the access log directory ${options.directory} cannot be read by the site.`;
    return report;
  }
  if (files.length === 0) {
    report.reason = `No access.log files in ${options.directory}.`;
    return report;
  }
  report.available = true;
  report.source.files = files.map((file) => file.info).sort((a, b) => b.modified.localeCompare(a.modified));
  report.source.unparsedLines = files.reduce((sum, file) => sum + file.unparsed, 0);

  const byDay = new Map<string, LogLine[]>();
  const ownPolls = new Map<string, number>();
  for (const file of files) {
    for (const line of file.lines) {
      const lineDay = siteDay(line.t);
      if (line.ownPoll) {
        ownPolls.set(lineDay, (ownPolls.get(lineDay) ?? 0) + 1);
        continue;
      }
      let list = byDay.get(lineDay);
      if (!list) byDay.set(lineDay, (list = []));
      list.push(line);
    }
  }
  if (!byDay.has(today)) byDay.set(today, []);

  const clientsByDay = new Map<string, Map<string, AccessClient>>();
  const days: AccessDay[] = [];
  for (const [dayName, lines] of byDay) {
    const clients = classifyClients(lines);
    clientsByDay.set(dayName, clients);
    days.push({ day: dayName, ...countLines(lines, clients), ownPolls: ownPolls.get(dayName) ?? 0 });
  }
  report.days = days.sort((a, b) => b.day.localeCompare(a.day));

  const agents = new Map<string, number>();
  const referers = new Map<string, number>();
  const indexIn = (table: Map<string, number>) => (value: string) => {
    let index = table.get(value);
    if (index === undefined) table.set(value, (index = table.size));
    return index;
  };
  const agentIndex = indexIn(agents);
  const refererIndex = indexIn(referers);
  const toHit = (line: LogLine, clients: Map<string, AccessClient> | undefined): AccessHit => ({
    t: line.t,
    ip: line.ip,
    m: line.method,
    p: line.path,
    s: line.status,
    b: line.bytes,
    r: line.referer ? refererIndex(line.referer) : -1,
    a: agentIndex(line.agent),
    k: line.kind,
    c: clients?.get(clientKey(line)) ?? "unknown",
    h: line.protocol,
  });

  const dayLines = byDay.get(day) ?? [];
  const dayClients = clientsByDay.get(day) ?? new Map<string, AccessClient>();
  report.hitsOmitted = Math.max(0, dayLines.length - maxHits);
  report.hits = dayLines.slice(report.hitsOmitted).map((line) => toHit(line, dayClients));
  report.visitors = summarizeVisitors(dayLines, dayClients, agentIndex, siteHosts);

  const liveFrom = now - liveMinutes * 60;
  for (const liveDay of new Set([siteDay(liveFrom), today])) {
    const clients = clientsByDay.get(liveDay);
    for (const line of byDay.get(liveDay) ?? []) {
      if (line.t >= liveFrom) report.live.push(toHit(line, clients));
    }
  }
  report.agents = [...agents.keys()];
  report.referers = [...referers.keys()];
  return report;
}
