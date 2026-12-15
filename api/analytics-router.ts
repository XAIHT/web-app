import { z } from "zod";
import { isValidMeasurementId, type AnalyticsConfig } from "@contracts/analytics";
import { adminQuery, createRouter, ownerQuery, publicQuery } from "./middleware";
import { readAccessReport } from "./lib/access-log";
import { env } from "./lib/env";
import { createGaClient } from "./lib/ga-data";
import { createDownloadStatsSource } from "./lib/github-downloads";

let warnedInvalidId = false;

/** The measurement ID the browser may use, or null when analytics is off. */
export function publicMeasurementId(value: string): string | null {
  if (!value) return null;
  if (isValidMeasurementId(value)) return value;
  if (!warnedInvalidId) {
    warnedInvalidId = true;
    console.warn("[analytics] GA_MEASUREMENT_ID is not a Google Analytics 4 ID (G-XXXXXXXXXX); analytics stays off.");
  }
  return null;
}

/** Host names of this site, to tell its own pages from outside addresses in a Referer. */
export function siteHosts(publicBaseUrl: string, requestUrl: string): string[] {
  const hosts = new Set<string>();
  for (const value of [publicBaseUrl, requestUrl]) {
    try {
      const host = new URL(value).host.toLowerCase();
      if (host) hosts.add(host).add(host.startsWith("www.") ? host.slice(4) : `www.${host}`);
    } catch {
      // Not an address: nothing to add.
    }
  }
  return [...hosts];
}

const downloadStats = createDownloadStatsSource({ token: env.githubToken || undefined });
const googleAnalytics = createGaClient({
  propertyId: env.gaPropertyId,
  keyBase64: env.gaServiceAccountKeyB64,
  measurementId: publicMeasurementId(env.gaMeasurementId) ?? "",
});

export const analyticsRouter = createRouter({
  // Public: the site asks this once per visit to know whether to offer analytics.
  config: publicQuery.query((): AnalyticsConfig => ({ measurementId: publicMeasurementId(env.gaMeasurementId) })),

  // Administrators only: completed downloads as counted by GitHub.
  downloads: adminQuery.query(async ({ ctx }) => {
    ctx.resHeaders.set("Cache-Control", "no-store");
    return downloadStats.get();
  }),

  // Owner only: every request in the web server's access log, counted by day.
  accesses: ownerQuery
    .input(z.object({ day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional() }).optional())
    .query(({ ctx, input }) =>
      readAccessReport({ directory: env.accessLogDir, day: input?.day, siteHosts: siteHosts(env.publicBaseUrl, ctx.req.url) }),
    ),

  // Owner only: Google Analytics, last 30 minutes (Data API runRealtimeReport).
  googleRealtime: ownerQuery.query(() => googleAnalytics.realtime()),

  // Owner only: Google Analytics, processed days (Data API runReport).
  googleReports: ownerQuery
    .input(z.object({ range: z.enum(["today", "yesterday", "7days", "28days"]) }))
    .query(({ input }) => googleAnalytics.reports(input.range)),
});
