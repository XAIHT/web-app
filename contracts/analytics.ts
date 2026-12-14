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
