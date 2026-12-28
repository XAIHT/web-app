// Shared by the server (which reads GA_MEASUREMENT_ID) and the browser (which loads gtag.js).

/** A Google Analytics 4 measurement ID, for example "G-ABC123XYZ9". */
export const MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]{4,20}$/;

export function isValidMeasurementId(value: unknown): value is string {
  return typeof value === "string" && MEASUREMENT_ID_PATTERN.test(value);
}

export interface AnalyticsConfig {
  /** null when analytics is not configured: no script, no banner, no cookies. */
  measurementId: string | null;
}

// ── Owner-only access report (/visits) ──────────────────────────────────────

/** Days and hours on /visits are counted in this time zone. */
export const SITE_TIME_ZONE = "America/Mexico_City";

/** Addresses the single-page app answers itself. Keep in step with src/App.tsx. */
export const SITE_PAGES = ["/", "/tlamatini", "/tlachihuani", "/launch", "/login", "/tlamatini-rc", "/guide", "/stats", "/visits"] as const;

/** What was asked for: a page, an API call, a file of the site, a well-known file, or something this site does not have. */
export type AccessKind = "page" | "api" | "asset" | "other" | "probe";

/**
 * Who asked: a real browser that ran the site, the Tlachihuani desktop program,
 * a declared robot, a scanner hunting for weak spots, or undetermined.
 */
export type AccessClient = "human" | "app" | "robot" | "scanner" | "unknown";

/** One line of the web server's access log. Short keys, because thousands travel in one answer. */
export interface AccessHit {
  /** Seconds since 1970-01-01 UTC. */
  t: number;
  ip: string;
  /** HTTP method. */
  m: string;
  /** Path. The query of /api/ requests and secret-looking values are removed. */
  p: string;
  /** HTTP status. */
  s: number;
  /** Bytes of the answer body. */
  b: number;
  /** Index into AccessReport.referers, or -1 when the request had none. */
  r: number;
  /** Index into AccessReport.agents. */
  a: number;
  k: AccessKind;
  c: AccessClient;
  /** Protocol, for example "HTTP/1.1". */
  h: string;
}

export interface AccessCounters {
  requests: number;
  /** Page documents asked for, by anyone. */
  pageOpens: number;
  /** Page documents asked for by real browsers. */
  humanPageOpens: number;
  /** Different real browsers (address + browser). */
  humans: number;
  uniqueIps: number;
  humanRequests: number;
  /** Requests by the Tlachihuani desktop program (remote-control polling). */
  appRequests: number;
  robotRequests: number;
  scannerRequests: number;
  unknownRequests: number;
  apiCalls: number;
  probes: number;
  errors4xx: number;
  errors5xx: number;
  bytes: number;
}

export interface AccessDay extends AccessCounters {
  /** YYYY-MM-DD in SITE_TIME_ZONE. */
  day: string;
  /** Successful refreshes of /visits itself, left out of every other number. */
  ownPolls: number;
}

/** Everything one address + browser did in the chosen day. */
export interface AccessVisitor {
  ip: string;
  /** Index into AccessReport.agents. */
  a: number;
  client: AccessClient;
  browser: string;
  os: string;
  device: string;
  /** First and last request, seconds since 1970-01-01 UTC. */
  first: number;
  last: number;
  requests: number;
  pageOpens: number;
  apiCalls: number;
  probes: number;
  bytes: number;
  /** First path asked for. */
  entry: string;
  /** Outside address that sent the visitor, or "". */
  from: string;
  /** Pages of the site seen: documents asked for plus the Referer of the files each page loads. */
  pages: string[];
  /** "en", "es" or "" (from ?lang= in the addresses). */
  lang: string;
}

export interface AccessLogFile {
  name: string;
  bytes: number;
  /** ISO time of the last write. */
  modified: string;
  lines: number;
}

export interface AccessReport {
  available: boolean;
  /** Why the log could not be read, when available is false. */
  reason: string;
  source: {
    directory: string;
    format: string;
    files: AccessLogFile[];
    /** Lines that did not match the log format. */
    unparsedLines: number;
  };
  timeZone: string;
  /** ISO time the log was read. */
  readAt: string;
  /** Every day found in the log files, newest first. */
  days: AccessDay[];
  /** The day that hits and visitors describe. */
  day: string;
  /** Every request of that day, oldest first. */
  hits: AccessHit[];
  /** Requests of that day left out because there were too many (the oldest ones). */
  hitsOmitted: number;
  visitors: AccessVisitor[];
  /** Requests of the last liveMinutes minutes, whatever the chosen day. */
  live: AccessHit[];
  liveMinutes: number;
  agents: string[];
  referers: string[];
}

// ── Google Analytics Data API answers (/visits) ─────────────────────────────

export type GaRange = "today" | "yesterday" | "7days" | "28days";

export interface GaTable {
  id: string;
  method: "runReport" | "runRealtimeReport";
  /** Dimensions, then metrics: the column names exactly as the API calls them. */
  dimensions: string[];
  metrics: string[];
  /** The JSON body sent to Google for this table. */
  request: unknown;
  /** One array per row: dimension values, then metric values. */
  rows: string[][];
  rowCount: number;
  timeZone: string;
  /** True when Google hid rows to protect visitors' privacy. */
  thresholded: boolean;
  /** True when Google folded rows into "(other)". */
  dataLoss: boolean;
  error: string;
}

export interface GaQuota {
  name: string;
  consumed: number;
  remaining: number;
}

export interface GaReport {
  configured: boolean;
  /** Why Google could not be asked or refused, or "". */
  reason: string;
  /** "access" = the service account is not a Viewer of the property yet. */
  problem: "" | "not-configured" | "access" | "api-disabled" | "credentials" | "other";
  api: string;
  propertyId: string;
  measurementId: string;
  serviceAccount: string;
  /** ISO time Google answered. */
  fetchedAt: string;
  tables: GaTable[];
  quota: GaQuota[];
}
