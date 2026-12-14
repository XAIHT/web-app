import { useSyncExternalStore } from 'react';
import { getAnalyticsState, subscribeAnalytics, type AnalyticsState } from '@/lib/analytics';

/** The visitor's analytics choice and whether analytics is configured at all. */
export function useAnalyticsState(): AnalyticsState {
  return useSyncExternalStore(subscribeAnalytics, getAnalyticsState, getAnalyticsState);
}
