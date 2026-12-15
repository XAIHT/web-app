// The Google Analytics Data API client behind the owner-only /visits page.
// Google is never called here: a fake answers in its place.
import { createVerify, generateKeyPairSync } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createGaClient, decodeServiceAccountKey, GA_DATA_API, REALTIME_TABLES, REPORT_TABLES, requestBody, signAssertion } from "./ga-data";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const account = {
  type: "service_account",
  client_email: "reader@example.iam.gserviceaccount.com",
  private_key: privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
};
const keyBase64 = Buffer.from(JSON.stringify(account)).toString("base64");
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const PROPERTY = "532415983";

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

const oneRow = () =>
  json({
    rows: [{ dimensionValues: [{ value: "0" }], metricValues: [{ value: "3" }, { value: "7" }] }],
    rowCount: 1,
    metadata: { timeZone: "America/Mexico_City", subjectToThresholding: true },
    propertyQuota: { tokensPerDay: { consumed: 1, remaining: 199999 } },
  });

/** A fake Google: gives a token, answers every report with `answer`, records every request. */
function fakeGoogle(answer: () => Response = oneRow) {
  const calls: Array<{ url: string; headers: Record<string, string>; body: string }> = [];
  const fetchImpl = async (input: string, init?: RequestInit) => {
    calls.push({ url: input, headers: { ...(init?.headers as Record<string, string>) }, body: String(init?.body ?? "") });
    return input === TOKEN_URL ? json({ access_token: "token-1", expires_in: 3600 }) : answer();
  };
  const data = () => calls.filter((call) => call.url !== TOKEN_URL);
  const tokens = () => calls.filter((call) => call.url === TOKEN_URL);
  return { calls, data, tokens, fetchImpl };
}

describe("requestBody", () => {
  it("asks the realtime report without dates", () => {
    expect(requestBody(REALTIME_TABLES[0])).toEqual({
      metrics: [{ name: "activeUsers" }, { name: "screenPageViews" }, { name: "eventCount" }, { name: "keyEvents" }],
      limit: 250,
      returnPropertyQuota: true,
    });
  });

  it("asks a processed report for the chosen days, newest first", () => {
    const byDate = REPORT_TABLES.find((table) => table.id === "by_date");
    expect(byDate).toBeDefined();
    expect(requestBody(byDate!, "7days")).toMatchObject({
      dateRanges: [{ startDate: "6daysAgo", endDate: "today" }],
      dimensions: [{ name: "date" }],
      orderBys: [{ dimension: { dimensionName: "date" }, desc: true }],
      limit: 100,
      returnPropertyQuota: true,
    });
  });

  it("gives every table its own name", () => {
    const ids = [...REALTIME_TABLES, ...REPORT_TABLES].map((table) => table.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(REALTIME_TABLES.every((table) => table.method === "runRealtimeReport")).toBe(true);
    expect(REPORT_TABLES.every((table) => table.method === "runReport")).toBe(true);
  });
});

describe("the service account key", () => {
  it("is read from base64 and refused when it is not a key", () => {
    expect(decodeServiceAccountKey(keyBase64)?.client_email).toBe(account.client_email);
    expect(decodeServiceAccountKey("not a key")).toBeNull();
    expect(decodeServiceAccountKey(Buffer.from(JSON.stringify({ client_email: "a@b.c" })).toString("base64"))).toBeNull();
  });

  it("signs a request that Google can verify", () => {
    const [header, claims, signature] = signAssertion(account, 1_800_000_000).split(".");
    expect(JSON.parse(Buffer.from(header, "base64url").toString())).toEqual({ alg: "RS256", typ: "JWT" });
    expect(JSON.parse(Buffer.from(claims, "base64url").toString())).toEqual({
      iss: account.client_email,
      scope: "https://www.googleapis.com/auth/analytics.readonly",
      aud: TOKEN_URL,
      iat: 1_800_000_000,
      exp: 1_800_003_600,
    });
    expect(createVerify("RSA-SHA256").update(`${header}.${claims}`).verify(publicKey, Buffer.from(signature, "base64url"))).toBe(true);
  });
});

describe("createGaClient", () => {
  it("does not call Google when it is not configured", async () => {
    const google = fakeGoogle();
    const report = await createGaClient({ propertyId: "", keyBase64: "", fetch: google.fetchImpl }).realtime();
    expect(report).toMatchObject({ configured: false, problem: "not-configured", tables: [] });
    expect(google.calls).toHaveLength(0);
  });

  it("refuses a key that is not a service account key", async () => {
    const google = fakeGoogle();
    const report = await createGaClient({ propertyId: PROPERTY, keyBase64: "abc", fetch: google.fetchImpl }).realtime();
    expect(report).toMatchObject({ configured: false, problem: "credentials" });
    expect(google.calls).toHaveLength(0);
  });

  it("reads the last 30 minutes as tables", async () => {
    const google = fakeGoogle();
    const client = createGaClient({ propertyId: PROPERTY, keyBase64, measurementId: "G-VBMHN6ZXM0", fetch: google.fetchImpl });
    const report = await client.realtime();
    expect(report).toMatchObject({
      configured: true, problem: "", reason: "", api: GA_DATA_API, propertyId: PROPERTY, measurementId: "G-VBMHN6ZXM0", serviceAccount: account.client_email,
    });
    expect(report.tables.map((table) => table.id)).toEqual(REALTIME_TABLES.map((table) => table.id));
    expect(report.tables[1]).toMatchObject({
      id: "realtime_by_minute", method: "runRealtimeReport", rows: [["0", "3", "7"]], rowCount: 1, timeZone: "America/Mexico_City", thresholded: true, error: "",
    });
    expect(report.tables[1].request).toEqual(requestBody(REALTIME_TABLES[1]));
    expect(report.quota).toEqual([{ name: "tokensPerDay", consumed: 1, remaining: 199999 }]);
    expect(google.tokens()).toHaveLength(1);
    expect(google.data()).toHaveLength(REALTIME_TABLES.length);
    for (const call of google.data()) {
      expect(call.url).toBe(`${GA_DATA_API}/properties/${PROPERTY}:runRealtimeReport`);
      expect(call.headers.Authorization).toBe("Bearer token-1");
    }
  });

  it("reads the processed days for the chosen range", async () => {
    const google = fakeGoogle();
    const report = await createGaClient({ propertyId: PROPERTY, keyBase64, fetch: google.fetchImpl }).reports("yesterday");
    expect(report.tables.map((table) => table.id)).toEqual(REPORT_TABLES.map((table) => table.id));
    expect(google.data()).toHaveLength(REPORT_TABLES.length);
    for (const call of google.data()) {
      expect(call.url).toBe(`${GA_DATA_API}/properties/${PROPERTY}:runReport`);
      expect(JSON.parse(call.body).dateRanges).toEqual([{ startDate: "yesterday", endDate: "yesterday" }]);
    }
  });

  it("says when the service account has no access to the property", async () => {
    const google = fakeGoogle(() => json({ error: { code: 403, message: "User does not have sufficient permissions for this property.", status: "PERMISSION_DENIED" } }, 403));
    const report = await createGaClient({ propertyId: PROPERTY, keyBase64, fetch: google.fetchImpl }).realtime();
    expect(report.problem).toBe("access");
    expect(report.reason).toContain("sufficient permissions");
    expect(report.tables.every((table) => table.error !== "" && table.rows.length === 0)).toBe(true);
  });

  it("says when the Data API is switched off", async () => {
    const google = fakeGoogle(() =>
      json({ error: { code: 403, message: "Google Analytics Data API has not been used in project 1 before or it is disabled.", status: "PERMISSION_DENIED", details: [{ reason: "SERVICE_DISABLED" }] } }, 403),
    );
    const report = await createGaClient({ propertyId: PROPERTY, keyBase64, fetch: google.fetchImpl }).realtime();
    expect(report.problem).toBe("api-disabled");
  });

  it("says when Google refuses the key", async () => {
    const calls: string[] = [];
    const fetchImpl = async (input: string) => {
      calls.push(input);
      return json({ error: "invalid_grant", error_description: "Invalid JWT Signature." }, 400);
    };
    const report = await createGaClient({ propertyId: PROPERTY, keyBase64, fetch: fetchImpl }).realtime();
    expect(report.problem).toBe("credentials");
    expect(report.reason).toContain("invalid_grant");
    expect(calls).toEqual([TOKEN_URL]);
  });

  it("asks Google again only after the answer is 20 seconds old, with the same token", async () => {
    const google = fakeGoogle();
    let now = 1_800_000_000_000;
    const client = createGaClient({ propertyId: PROPERTY, keyBase64, fetch: google.fetchImpl, now: () => now });
    await client.realtime();
    await client.realtime();
    expect(google.data()).toHaveLength(REALTIME_TABLES.length);
    now += 21_000;
    await client.realtime();
    expect(google.data()).toHaveLength(REALTIME_TABLES.length * 2);
    expect(google.tokens()).toHaveLength(1);
  });

  it("asks again sooner after a failure", async () => {
    let fail = true;
    const google = fakeGoogle(() => (fail ? json({ error: { code: 403, message: "No access.", status: "PERMISSION_DENIED" } }, 403) : oneRow()));
    let now = 1_800_000_000_000;
    const client = createGaClient({ propertyId: PROPERTY, keyBase64, fetch: google.fetchImpl, now: () => now, reportTtlMs: 300_000 });
    expect((await client.reports("today")).problem).toBe("access");
    await new Promise((resolve) => setTimeout(resolve, 0));
    fail = false;
    now += 11_000;
    expect((await client.reports("today")).problem).toBe("");
  });
});
