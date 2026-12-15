// Asks the Google Analytics Data API for the owner-only /visits page — XAIHT.
//
// Google Analytics has no single screen with "everything up to this minute", but
// its Data API answers both halves: the last 30 minutes (runRealtimeReport) and
// the processed days (runReport). This file signs in as a read-only service
// account and returns each answer as a table, with the request that produced it.
import { createSign } from "node:crypto";
import type { GaQuota, GaRange, GaReport, GaTable } from "@contracts/analytics";

export const GA_DATA_API = "https://analyticsdata.googleapis.com/v1beta";
const TOKEN_URI = "https://oauth2.googleapis.com/token";
const SCOPE = "https://www.googleapis.com/auth/analytics.readonly";
const REQUEST_TIMEOUT_MS = 20_000;
const FAILURE_TTL_MS = 10_000;
const PARALLEL_REQUESTS = 5;

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;
type Problem = GaReport["problem"];

interface ServiceAccountKey {
  client_email: string;
  private_key: string;
}

interface TableSpec {
  id: string;
  method: GaTable["method"];
  dimensions: string[];
  metrics: string[];
  order?: { dimension?: string; metric?: string; desc: boolean; numeric?: boolean };
  limit?: number;
}

/** The last 30 minutes, as Google's Realtime report sees them. */
export const REALTIME_TABLES: TableSpec[] = [
  { id: "realtime_totals", method: "runRealtimeReport", dimensions: [], metrics: ["activeUsers", "screenPageViews", "eventCount", "keyEvents"] },
  {
    id: "realtime_by_minute", method: "runRealtimeReport", dimensions: ["minutesAgo"], metrics: ["activeUsers", "screenPageViews", "eventCount"],
    order: { dimension: "minutesAgo", desc: false, numeric: true }, limit: 60,
  },
  { id: "realtime_pages", method: "runRealtimeReport", dimensions: ["unifiedScreenName"], metrics: ["screenPageViews", "activeUsers"], order: { metric: "screenPageViews", desc: true } },
  { id: "realtime_events", method: "runRealtimeReport", dimensions: ["eventName"], metrics: ["eventCount", "activeUsers"], order: { metric: "eventCount", desc: true } },
  { id: "realtime_places", method: "runRealtimeReport", dimensions: ["country", "city"], metrics: ["activeUsers", "screenPageViews"], order: { metric: "activeUsers", desc: true } },
  { id: "realtime_devices", method: "runRealtimeReport", dimensions: ["deviceCategory", "platform"], metrics: ["activeUsers", "screenPageViews"], order: { metric: "activeUsers", desc: true } },
];

/** Processed data. Google fills these in hours after the visit, not at once. */
export const REPORT_TABLES: TableSpec[] = [
  {
    id: "by_date", method: "runReport", dimensions: ["date"],
    metrics: ["activeUsers", "newUsers", "sessions", "engagedSessions", "screenPageViews", "eventCount", "userEngagementDuration"],
    order: { dimension: "date", desc: true }, limit: 100,
  },
  { id: "by_hour", method: "runReport", dimensions: ["dateHour"], metrics: ["activeUsers", "sessions", "screenPageViews", "eventCount"], order: { dimension: "dateHour", desc: true }, limit: 700 },
  { id: "pages", method: "runReport", dimensions: ["pagePath", "pageTitle"], metrics: ["screenPageViews", "activeUsers", "eventCount", "userEngagementDuration"], order: { metric: "screenPageViews", desc: true } },
  { id: "events", method: "runReport", dimensions: ["eventName"], metrics: ["eventCount", "totalUsers", "eventCountPerUser"], order: { metric: "eventCount", desc: true } },
  { id: "landing_pages", method: "runReport", dimensions: ["landingPagePlusQueryString"], metrics: ["sessions", "activeUsers", "engagedSessions", "engagementRate"], order: { metric: "sessions", desc: true } },
  {
    id: "traffic_sources", method: "runReport", dimensions: ["sessionDefaultChannelGroup", "sessionSource", "sessionMedium"],
    metrics: ["sessions", "activeUsers", "engagedSessions"], order: { metric: "sessions", desc: true },
  },
  { id: "referrers", method: "runReport", dimensions: ["pageReferrer"], metrics: ["screenPageViews", "activeUsers"], order: { metric: "screenPageViews", desc: true } },
  { id: "geography", method: "runReport", dimensions: ["country", "region", "city"], metrics: ["activeUsers", "sessions", "screenPageViews"], order: { metric: "activeUsers", desc: true } },
  { id: "technology", method: "runReport", dimensions: ["deviceCategory", "operatingSystem", "browser"], metrics: ["activeUsers", "sessions", "screenPageViews"], order: { metric: "activeUsers", desc: true } },
  { id: "language_screen", method: "runReport", dimensions: ["language", "screenResolution"], metrics: ["activeUsers", "sessions"], order: { metric: "activeUsers", desc: true } },
];

const DATE_RANGES: Record<GaRange, { startDate: string; endDate: string }> = {
  today: { startDate: "today", endDate: "today" },
  yesterday: { startDate: "yesterday", endDate: "yesterday" },
  "7days": { startDate: "6daysAgo", endDate: "today" },
  "28days": { startDate: "27daysAgo", endDate: "today" },
};

/** The JSON body sent to Google for one table. */
export function requestBody(spec: TableSpec, range?: GaRange): Record<string, unknown> {
  const body: Record<string, unknown> = {};
  if (spec.method === "runReport") body.dateRanges = [DATE_RANGES[range ?? "today"]];
  if (spec.dimensions.length) body.dimensions = spec.dimensions.map((name) => ({ name }));
  body.metrics = spec.metrics.map((name) => ({ name }));
  if (spec.order) {
    body.orderBys = [
      spec.order.dimension
        ? { dimension: { dimensionName: spec.order.dimension, ...(spec.order.numeric ? { orderType: "NUMERIC" } : {}) }, desc: spec.order.desc }
        : { metric: { metricName: spec.order.metric }, desc: spec.order.desc },
    ];
  }
  body.limit = spec.limit ?? 250;
  body.returnPropertyQuota = true;
  return body;
}

/** Reads the service account key from its base64 form. Returns null when it is not one. */
export function decodeServiceAccountKey(keyBase64: string): ServiceAccountKey | null {
  try {
    const parsed: unknown = JSON.parse(Buffer.from(keyBase64, "base64").toString("utf8"));
    if (!parsed || typeof parsed !== "object") return null;
    const { client_email: email, private_key: privateKey } = parsed as Record<string, unknown>;
    if (typeof email !== "string" || typeof privateKey !== "string" || !email.includes("@") || !privateKey.includes("PRIVATE KEY")) return null;
    return { client_email: email, private_key: privateKey };
  } catch {
    return null;
  }
}

const base64Url = (value: string | Buffer) => Buffer.from(value).toString("base64url");

/** The signed request a service account sends to Google to get an access token. */
export function signAssertion(key: ServiceAccountKey, nowSeconds: number): string {
  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64Url(JSON.stringify({ iss: key.client_email, scope: SCOPE, aud: TOKEN_URI, iat: nowSeconds, exp: nowSeconds + 3600 }));
  const signature = createSign("RSA-SHA256").update(`${header}.${claims}`).sign(key.private_key);
  return `${header}.${claims}.${base64Url(signature)}`;
}

function googleError(status: number, body: unknown): { problem: Problem; message: string } {
  const error = body && typeof body === "object" ? (body as { error?: unknown }).error : undefined;
  let message = `HTTP ${status}`;
  let reason = "";
  if (error && typeof error === "object") {
    const detail = error as { message?: unknown; status?: unknown; details?: unknown };
    if (typeof detail.message === "string") message = `HTTP ${status} ${typeof detail.status === "string" ? detail.status : ""}: ${detail.message}`.replace("  ", " ");
    if (Array.isArray(detail.details)) {
      for (const item of detail.details) {
        if (item && typeof item === "object" && typeof (item as { reason?: unknown }).reason === "string") reason = (item as { reason: string }).reason;
      }
    }
  } else if (typeof error === "string") {
    const description = (body as { error_description?: unknown }).error_description;
    message = `HTTP ${status} ${error}${typeof description === "string" ? `: ${description}` : ""}`;
  }
  let problem: Problem = "other";
  if (reason === "SERVICE_DISABLED" || /has not been used in project|is disabled/i.test(message)) problem = "api-disabled";
  else if (status === 403) problem = "access";
  else if (status === 401) problem = "credentials";
  return { problem, message: message.slice(0, 600) };
}

function cell(value: unknown): string {
  return value && typeof value === "object" && typeof (value as { value?: unknown }).value === "string" ? (value as { value: string }).value : "";
}

interface TableResult {
  table: GaTable;
  problem: Problem;
  quota: GaQuota[];
}

function emptyTable(spec: TableSpec, request: unknown): GaTable {
  return { id: spec.id, method: spec.method, dimensions: spec.dimensions, metrics: spec.metrics, request, rows: [], rowCount: 0, timeZone: "", thresholded: false, dataLoss: false, error: "" };
}

function readQuota(body: Record<string, unknown>): GaQuota[] {
  const quota = body.propertyQuota;
  if (!quota || typeof quota !== "object") return [];
  const result: GaQuota[] = [];
  for (const [name, value] of Object.entries(quota)) {
    if (value && typeof value === "object") {
      const { consumed, remaining } = value as { consumed?: unknown; remaining?: unknown };
      result.push({ name, consumed: Number(consumed ?? 0), remaining: Number(remaining ?? 0) });
    }
  }
  return result;
}

export interface GaClientOptions {
  propertyId: string;
  /** Base64 of the service account's JSON key file. */
  keyBase64: string;
  measurementId?: string;
  fetch?: FetchLike;
  /** Milliseconds since 1970. */
  now?: () => number;
  realtimeTtlMs?: number;
  reportTtlMs?: number;
}

export interface GaClient {
  realtime(): Promise<GaReport>;
  reports(range: GaRange): Promise<GaReport>;
}

export function createGaClient(options: GaClientOptions): GaClient {
  const request: FetchLike = options.fetch ?? ((input, init) => fetch(input, init));
  const now = options.now ?? Date.now;
  const propertyId = /^\d{4,20}$/.test(options.propertyId) ? options.propertyId : "";
  const key = options.keyBase64 ? decodeServiceAccountKey(options.keyBase64) : null;
  let token: { value: string; expires: number } | null = null;
  const cache = new Map<string, { until: number; report: Promise<GaReport> }>();

  const describe = (): GaReport => ({
    configured: Boolean(propertyId && key),
    reason: "",
    problem: "",
    api: GA_DATA_API,
    propertyId,
    measurementId: options.measurementId ?? "",
    serviceAccount: key?.client_email ?? "",
    fetchedAt: new Date(now()).toISOString(),
    tables: [],
    quota: [],
  });

  async function accessToken(account: ServiceAccountKey): Promise<string> {
    if (token && token.expires - 60_000 > now()) return token.value;
    const response = await request(TOKEN_URI, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: signAssertion(account, Math.floor(now() / 1000)) }).toString(),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    const body: unknown = await response.json().catch(() => null);
    const value = body && typeof body === "object" ? (body as { access_token?: unknown }).access_token : undefined;
    if (!response.ok || typeof value !== "string") throw new Error(googleError(response.status, body).message);
    const seconds = Number((body as { expires_in?: unknown }).expires_in) || 3600;
    token = { value, expires: now() + seconds * 1000 };
    return value;
  }

  async function fetchTable(spec: TableSpec, range: GaRange | undefined, bearer: string): Promise<TableResult> {
    const body = requestBody(spec, range);
    const table = emptyTable(spec, body);
    try {
      const response = await request(`${GA_DATA_API}/properties/${propertyId}:${spec.method}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${bearer}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      const answer: unknown = await response.json().catch(() => null);
      if (!response.ok || !answer || typeof answer !== "object") {
        const failure = googleError(response.status, answer);
        return { table: { ...table, error: failure.message }, problem: failure.problem, quota: [] };
      }
      const data = answer as Record<string, unknown>;
      const rows = Array.isArray(data.rows) ? data.rows : [];
      table.rows = rows.map((row) => {
        const { dimensionValues, metricValues } = row as { dimensionValues?: unknown; metricValues?: unknown };
        return [...(Array.isArray(dimensionValues) ? dimensionValues : []), ...(Array.isArray(metricValues) ? metricValues : [])].map(cell);
      });
      table.rowCount = Number(data.rowCount ?? table.rows.length) || 0;
      const metadata = data.metadata && typeof data.metadata === "object" ? (data.metadata as Record<string, unknown>) : {};
      table.timeZone = typeof metadata.timeZone === "string" ? metadata.timeZone : "";
      table.thresholded = metadata.subjectToThresholding === true;
      table.dataLoss = metadata.dataLossFromOtherRow === true;
      return { table, problem: "", quota: readQuota(data) };
    } catch (error) {
      return { table: { ...table, error: error instanceof Error ? error.message : "The request to Google failed." }, problem: "other", quota: [] };
    }
  }

  async function load(specs: TableSpec[], range?: GaRange): Promise<GaReport> {
    const report = describe();
    if (!propertyId || !options.keyBase64) {
      return { ...report, problem: "not-configured", reason: "GA_PROPERTY_ID and GA_SERVICE_ACCOUNT_KEY_B64 are not set on the server." };
    }
    if (!key) return { ...report, problem: "credentials", reason: "GA_SERVICE_ACCOUNT_KEY_B64 is not a service account key." };
    let bearer: string;
    try {
      bearer = await accessToken(key);
    } catch (error) {
      return { ...report, problem: "credentials", reason: error instanceof Error ? error.message : "Google refused the service account." };
    }
    const results: TableResult[] = [];
    for (let index = 0; index < specs.length; index += PARALLEL_REQUESTS) {
      results.push(...(await Promise.all(specs.slice(index, index + PARALLEL_REQUESTS).map((spec) => fetchTable(spec, range, bearer)))));
    }
    report.tables = results.map((result) => result.table);
    report.quota = [...results].reverse().find((result) => result.quota.length)?.quota ?? [];
    const failed = results.filter((result) => result.problem);
    if (failed.length === results.length && failed.length > 0) {
      report.problem = failed[0].problem;
      report.reason = failed[0].table.error;
    }
    report.fetchedAt = new Date(now()).toISOString();
    return report;
  }

  function cached(name: string, ttl: number, produce: () => Promise<GaReport>): Promise<GaReport> {
    const hit = cache.get(name);
    if (hit && hit.until > now()) return hit.report;
    const report = produce();
    const entry = { until: now() + ttl, report };
    cache.set(name, entry);
    // A failure is kept only briefly, so a fix (for example, granting access) shows at once.
    void report.then((value) => {
      if (value.problem) entry.until = Math.min(entry.until, now() + FAILURE_TTL_MS);
    });
    return report;
  }

  return {
    realtime: () => cached("realtime", options.realtimeTtlMs ?? 20_000, () => load(REALTIME_TABLES)),
    reports: (range) => cached(`reports:${range}`, options.reportTtlMs ?? 300_000, () => load(REPORT_TABLES, range)),
  };
}
