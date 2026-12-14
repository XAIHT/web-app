import { isValidMeasurementId, type AnalyticsConfig } from "@contracts/analytics";
import { adminQuery, createRouter, publicQuery } from "./middleware";
import { env } from "./lib/env";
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

const downloadStats = createDownloadStatsSource({ token: env.githubToken || undefined });

export const analyticsRouter = createRouter({
  // Public: the site asks this once per visit to know whether to offer analytics.
  config: publicQuery.query((): AnalyticsConfig => ({ measurementId: publicMeasurementId(env.gaMeasurementId) })),

  // Administrators only: completed downloads as counted by GitHub.
  downloads: adminQuery.query(async ({ ctx }) => {
    ctx.resHeaders.set("Cache-Control", "no-store");
    return downloadStats.get();
  }),
});
