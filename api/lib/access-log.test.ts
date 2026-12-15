// The reader of the web server's access log behind the owner-only /visits page.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import { gzipSync } from "node:zlib";
import {
  classifyClients, cleanPath, countLines, describeAgent, isApp, isRobot, kindOf, parseLine, parseLogText, readAccessReport, siteDay,
} from "./access-log";

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";
const PHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
const GOOGLEBOT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const APP = "Tlachihuani/1.5.2";

/** One line as nginx writes it. `time` is "14/Dec/2026:18:05:09"; the server clock is UTC. */
const line = (ip: string, time: string, request: string, status: number, bytes: number | "-", referer: string, agent: string) =>
  `${ip} - - [${time} +0000] "${request}" ${status} ${bytes} "${referer}" "${agent}"`;

// 14 December 2026 in Mexico City runs from 06:00 UTC that day to 06:00 UTC the next.
const TODAY = [
  line("203.0.113.50", "14/Dec/2026:05:30:00", "GET /launch HTTP/2.0", 200, 800, "-", PHONE), // still 13 December in Mexico City
  line("192.0.2.9", "14/Dec/2026:09:00:00", "GET / HTTP/1.1", 200, 1000, "-", GOOGLEBOT),
  line("192.0.2.9", "14/Dec/2026:09:00:01", "GET /robots.txt HTTP/1.1", 200, 30, "-", GOOGLEBOT),
  line("192.0.2.77", "14/Dec/2026:12:00:00", "GET / HTTP/2.0", 200, 1000, "-", PHONE),
  line("203.0.113.7", "14/Dec/2026:17:40:00", "GET / HTTP/2.0", 200, 1000, "https://www.google.com/", CHROME),
  line("203.0.113.7", "14/Dec/2026:17:40:01", "GET /assets/index-abc.js HTTP/2.0", 200, 5000, "https://xaiht.org/", CHROME),
  line("203.0.113.7", "14/Dec/2026:17:40:02", "GET /api/trpc/auth.me,analytics.config?batch=1&input=%7B%7D HTTP/2.0", 200, 300, "https://xaiht.org/", CHROME),
  line("198.51.100.2", "14/Dec/2026:18:00:00", "GET /api/rc/poll HTTP/1.1", 200, 50, "-", APP),
  line("203.0.113.7", "14/Dec/2026:18:10:00", "GET /tlamatini?lang=es HTTP/2.0", 200, 1000, "https://xaiht.org/", CHROME),
  line("203.0.113.7", "14/Dec/2026:18:10:05", "GET /api/trpc/notes.list?batch=1 HTTP/2.0", 500, 20, "https://xaiht.org/tlamatini?lang=es", CHROME),
  line("192.0.2.66", "14/Dec/2026:18:15:00", "GET /.env HTTP/1.1", 404, 150, "-", CHROME),
  line("192.0.2.66", "14/Dec/2026:18:15:01", "POST /wp-login.php HTTP/1.1", 404, 150, "-", CHROME),
  "this is not a log line",
  line("203.0.113.7", "14/Dec/2026:18:20:00", "GET /api/trpc/analytics.accesses?batch=1&input=%7B%7D HTTP/2.0", 200, 9000, "https://xaiht.org/visits", CHROME),
  line("198.51.100.2", "14/Dec/2026:18:25:00", "GET /api/rc/poll HTTP/1.1", 200, 50, "-", APP),
];
const YESTERDAY = [
  line("203.0.113.9", "13/Dec/2026:20:00:00", "GET / HTTP/2.0", 200, 1000, "-", CHROME),
  line("203.0.113.9", "13/Dec/2026:20:00:01", "GET /api/trpc/auth.me,analytics.config?batch=1 HTTP/2.0", 200, 300, "https://xaiht.org/", CHROME),
];
const OLDER = [line("192.0.2.9", "12/Dec/2026:15:00:00", "GET / HTTP/1.1", 200, 1000, "-", GOOGLEBOT)];

const NOW = Date.UTC(2026, 11, 14, 18, 30, 0); // 12:30 in Mexico City
const SITE = ["xaiht.org", "www.xaiht.org"];

describe("parseLine", () => {
  it("reads every field of a combined-format line", () => {
    const parsed = parseLine(line("203.0.113.7", "14/Dec/2026:18:05:09", "GET /tlamatini?lang=es HTTP/1.1", 200, 5120, "https://www.google.com/", CHROME));
    expect(parsed).toEqual({
      t: Date.UTC(2026, 11, 14, 18, 5, 9) / 1000, ip: "203.0.113.7", method: "GET", path: "/tlamatini?lang=es", status: 200, bytes: 5120,
      referer: "https://www.google.com/", agent: CHROME, protocol: "HTTP/1.1", kind: "page", trpc: false, ownPoll: false,
    });
  });

  it("converts the time zone written in the line to UTC", () => {
    const local = parseLine(`203.0.113.7 - - [14/Dec/2026:12:05:09 -0600] "GET / HTTP/1.1" 200 10 "-" "${CHROME}"`);
    expect(local?.t).toBe(Date.UTC(2026, 11, 14, 18, 5, 9) / 1000);
  });

  it("keeps a request that is not HTTP as a probe, and reads '-' as nothing", () => {
    const parsed = parseLine(line("192.0.2.66", "14/Dec/2026:18:05:09", "\\x16\\x03\\x01\\x02", 400, "-", "-", "-"));
    expect(parsed).toMatchObject({ method: "-", kind: "probe", bytes: 0, referer: "", agent: "", protocol: "" });
  });

  it("returns null for text that is not a log line", () => {
    expect(parseLine("this is not a log line")).toBeNull();
    expect(parseLine(`203.0.113.7 - - [not a date] "GET / HTTP/1.1" 200 10 "-" "-"`)).toBeNull();
  });

  it("counts readable and unreadable lines", () => {
    const { lines, unparsed } = parseLogText(TODAY.join("\n") + "\n");
    expect(lines).toHaveLength(14);
    expect(unparsed).toBe(1);
  });
});

describe("cleanPath", () => {
  it("drops the query of API calls and masks values that look secret", () => {
    expect(cleanPath("/api/trpc/auth.me,analytics.config?batch=1&input=%7B%7D")).toBe("/api/trpc/auth.me,analytics.config?…");
    expect(cleanPath("/login?code=abc123&state=xyz&lang=es")).toBe("/login?code=…&state=…&lang=es");
    expect(cleanPath("/tlamatini?lang=es")).toBe("/tlamatini?lang=es");
  });

  it("cuts very long paths", () => {
    const cut = cleanPath(`/${"a".repeat(500)}`);
    expect(cut).toHaveLength(301);
    expect(cut.endsWith("…")).toBe(true);
  });
});

describe("kindOf", () => {
  it("tells pages, files, API calls and probes apart", () => {
    expect(kindOf("GET", "/", 200)).toBe("page");
    expect(kindOf("GET", "/tlamatini/", 200)).toBe("page");
    expect(kindOf("GET", "/visits", 200)).toBe("page");
    expect(kindOf("HEAD", "/launch?lang=es", 200)).toBe("page");
    expect(kindOf("POST", "/login", 200)).toBe("probe");
    expect(kindOf("GET", "/assets/index-abc.js", 200)).toBe("asset");
    expect(kindOf("GET", "/images/logo.png", 200)).toBe("asset");
    expect(kindOf("GET", "/api/trpc/auth.me", 200)).toBe("api");
    expect(kindOf("GET", "/api/rc/poll", 401)).toBe("api");
    expect(kindOf("GET", "/api/src/.env", 404)).toBe("probe");
    expect(kindOf("GET", "/robots.txt", 200)).toBe("other");
    expect(kindOf("GET", "/.well-known/security.txt", 404)).toBe("other");
    expect(kindOf("GET", "/.env", 404)).toBe("probe");
    expect(kindOf("GET", "/wp-login.php", 200)).toBe("probe");
    expect(kindOf("PROPFIND", "/", 405)).toBe("probe");
    expect(kindOf("-", "\\x16\\x03", 400)).toBe("probe");
  });
});

describe("who made the request", () => {
  it("recognizes robots, the desktop program and browsers", () => {
    expect(isRobot("")).toBe(true);
    expect(isRobot("curl/8.5.0")).toBe(true);
    expect(isRobot(GOOGLEBOT)).toBe(true);
    expect(isRobot(CHROME)).toBe(false);
    expect(isRobot(PHONE)).toBe(false);
    expect(isApp(APP)).toBe(true);
    expect(isApp(CHROME)).toBe(false);
  });

  it("names the browser, the system and the device", () => {
    expect(describeAgent(CHROME)).toEqual({ browser: "Chrome 142", os: "Windows", device: "Computer" });
    expect(describeAgent(PHONE)).toEqual({ browser: "Safari 18", os: "iOS", device: "Phone" });
    expect(describeAgent(APP)).toEqual({ browser: APP, os: "Windows", device: "Program" });
  });

  it("calls a browser a person only when it ran the site's own code", () => {
    const { lines } = parseLogText(TODAY.join("\n"));
    const clients = classifyClients(lines.filter((entry) => siteDay(entry.t) === "2026-12-14" && !entry.ownPoll));
    expect(clients.get(`203.0.113.7\n${CHROME}`)).toBe("human");
    expect(clients.get(`198.51.100.2\n${APP}`)).toBe("app");
    expect(clients.get(`192.0.2.9\n${GOOGLEBOT}`)).toBe("robot");
    expect(clients.get(`192.0.2.66\n${CHROME}`)).toBe("scanner");
    expect(clients.get(`192.0.2.77\n${PHONE}`)).toBe("unknown");
  });

  it("counts one day", () => {
    const { lines } = parseLogText(TODAY.join("\n"));
    const day = lines.filter((entry) => siteDay(entry.t) === "2026-12-14" && !entry.ownPoll);
    expect(countLines(day, classifyClients(day))).toEqual({
      requests: 12, pageOpens: 4, humanPageOpens: 2, humans: 1, uniqueIps: 5, humanRequests: 5, appRequests: 2, robotRequests: 2,
      scannerRequests: 2, unknownRequests: 1, apiCalls: 4, probes: 2, errors4xx: 2, errors5xx: 1, bytes: 9750,
    });
  });
});

describe("siteDay", () => {
  it("uses the calendar of Mexico City, not UTC", () => {
    expect(siteDay(Date.UTC(2026, 11, 14, 5, 59, 59) / 1000)).toBe("2026-12-13");
    expect(siteDay(Date.UTC(2026, 11, 14, 6, 0, 0) / 1000)).toBe("2026-12-14");
  });
});

describe("readAccessReport", () => {
  let directory = "";

  beforeAll(async () => {
    directory = await fs.mkdtemp(path.join(os.tmpdir(), "xaiht-access-"));
    await fs.writeFile(path.join(directory, "access.log"), TODAY.join("\n") + "\n");
    await fs.writeFile(path.join(directory, "access.log.1"), YESTERDAY.join("\n") + "\n");
    await fs.writeFile(path.join(directory, "access.log.2.gz"), gzipSync(OLDER.join("\n") + "\n"));
    await fs.writeFile(path.join(directory, "error.log"), "not an access log\n");
  });

  afterAll(async () => {
    await fs.rm(directory, { recursive: true, force: true });
  });

  it("counts every day in every file, newest day first", async () => {
    const report = await readAccessReport({ directory, now: NOW, siteHosts: SITE });
    expect(report.available).toBe(true);
    expect(report.timeZone).toBe("America/Mexico_City");
    expect(report.day).toBe("2026-12-14");
    expect(report.days.map((day) => day.day)).toEqual(["2026-12-14", "2026-12-13", "2026-12-12"]);
    expect(report.days[0]).toMatchObject({ requests: 12, pageOpens: 4, humanPageOpens: 2, humans: 1, uniqueIps: 5, ownPolls: 1, bytes: 9750 });
    expect(report.days[1]).toMatchObject({ requests: 3, pageOpens: 2, humans: 1, ownPolls: 0 });
    expect(report.days[2]).toMatchObject({ requests: 1, robotRequests: 1 });
    expect(report.source.files.map((file) => file.name).sort()).toEqual(["access.log", "access.log.1", "access.log.2.gz"]);
    expect(report.source.unparsedLines).toBe(1);
  });

  it("lists the requests of the day, oldest first, without the page's own refreshes", async () => {
    const report = await readAccessReport({ directory, now: NOW, siteHosts: SITE });
    expect(report.hits).toHaveLength(12);
    expect(report.hitsOmitted).toBe(0);
    expect(report.hits.map((hit) => hit.t)).toEqual([...report.hits.map((hit) => hit.t)].sort((a, b) => a - b));
    expect(report.hits.some((hit) => hit.p.includes("analytics.accesses"))).toBe(false);
    const first = report.hits.find((hit) => hit.ip === "203.0.113.7");
    expect(first).toMatchObject({ m: "GET", p: "/", s: 200, b: 1000, k: "page", c: "human", h: "HTTP/2.0" });
    expect(report.referers[first!.r]).toBe("https://www.google.com/");
    expect(report.agents[first!.a]).toBe(CHROME);
    expect(report.hits.find((hit) => hit.k === "api" && hit.c === "human")?.p).toBe("/api/trpc/auth.me,analytics.config?…");
  });

  it("keeps the last hour apart", async () => {
    const report = await readAccessReport({ directory, now: NOW, siteHosts: SITE });
    expect(report.liveMinutes).toBe(60);
    expect(report.live).toHaveLength(9);
    expect(report.live.every((hit) => hit.t >= NOW / 1000 - 3600)).toBe(true);
  });

  it("describes each visitor", async () => {
    const report = await readAccessReport({ directory, now: NOW, siteHosts: SITE });
    expect(report.visitors).toHaveLength(5);
    expect(report.visitors[0].client).toBe("app");
    const person = report.visitors.find((visitor) => visitor.client === "human");
    expect(person).toMatchObject({
      ip: "203.0.113.7", browser: "Chrome 142", os: "Windows", device: "Computer", requests: 5, pageOpens: 2, apiCalls: 2, probes: 0,
      entry: "/", from: "https://www.google.com/", pages: ["/", "/tlamatini"], lang: "es",
    });
    expect(report.visitors.find((visitor) => visitor.client === "scanner")).toMatchObject({ probes: 2, entry: "/.env" });
  });

  it("shows another day when asked", async () => {
    const report = await readAccessReport({ directory, now: NOW, siteHosts: SITE, day: "2026-12-13" });
    expect(report.day).toBe("2026-12-13");
    expect(report.hits.map((hit) => hit.p)).toEqual(["/", "/api/trpc/auth.me,analytics.config?…", "/launch"]);
    expect(report.live).toHaveLength(9);
  });

  it("limits the list but not the counters", async () => {
    const report = await readAccessReport({ directory, now: NOW, siteHosts: SITE, maxHits: 5 });
    expect(report.hits).toHaveLength(5);
    expect(report.hitsOmitted).toBe(7);
    expect(report.days[0].requests).toBe(12);
  });

  it("says why when the folder cannot be read", async () => {
    const missing = path.join(directory, "no-such-folder");
    const report = await readAccessReport({ directory: missing, now: NOW });
    expect(report.available).toBe(false);
    expect(report.reason).toContain("ENOENT");
    expect(report.reason).toContain(missing);
    expect(report.days).toEqual([]);
  });

  it("says so when the folder has no access log", async () => {
    const empty = await fs.mkdtemp(path.join(os.tmpdir(), "xaiht-access-empty-"));
    try {
      const report = await readAccessReport({ directory: empty, now: NOW });
      expect(report.available).toBe(false);
      expect(report.reason).toContain("No access.log files");
    } finally {
      await fs.rm(empty, { recursive: true, force: true });
    }
  });
});
