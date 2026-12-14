// Google Analytics 4 for xaiht.org — XAIHT.
// Nothing is loaded, measured or stored in a cookie until the visitor accepts.
// With no measurement ID configured on the server, this module does nothing.

import { isValidMeasurementId } from '@contracts/analytics';

export type ConsentDecision = 'granted' | 'denied';

export const CONSENT_STORAGE_KEY = 'xaiht-analytics-consent';
export const CONSENT_VERSION = 1;
/** A recorded choice is asked again after about 13 months. */
export const CONSENT_MAX_AGE_MS = 395 * 24 * 60 * 60 * 1000;
/** Analytics cookies expire after about 13 months instead of Google's default 2 years. */
export const COOKIE_LIFETIME_SECONDS = 395 * 24 * 60 * 60;

export { isValidMeasurementId };

export function serializeConsent(decision: ConsentDecision, at: Date = new Date()): string {
  return JSON.stringify({ v: CONSENT_VERSION, decision, at: at.toISOString() });
}

export function parseStoredConsent(raw: string | null, now: number = Date.now()): ConsentDecision | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as { v?: unknown; decision?: unknown; at?: unknown };
    if (!value || value.v !== CONSENT_VERSION) return null;
    if (value.decision !== 'granted' && value.decision !== 'denied') return null;
    const at = typeof value.at === 'string' ? Date.parse(value.at) : Number.NaN;
    if (!Number.isFinite(at) || now - at > CONSENT_MAX_AGE_MS || at - now > 24 * 60 * 60 * 1000) return null;
    return value.decision;
  } catch {
    return null;
  }
}

// ── Which links count as downloads and which as visits to GitHub ───────────

export type DownloadType = 'installer' | 'source' | 'release_page';

export type TrackedLink =
  | {
    event: 'download_click';
    params: {
      product: 'tlamatini' | 'tlachihuani';
      edition: 'en' | 'es' | 'companion';
      version: string;
      file_name: string;
      download_type: DownloadType;
      link_url: string;
    };
  }
  | {
    event: 'github_click';
    params: { repository: string; link_kind: string; link_url: string };
  };

const XAIHT_REPOSITORIES: Record<string, { product: 'tlamatini' | 'tlachihuani'; edition: 'en' | 'es' | 'companion' }> = {
  tlamatini: { product: 'tlamatini', edition: 'en' },
  'tlamatini-spanish': { product: 'tlamatini', edition: 'es' },
  tlachihuani: { product: 'tlachihuani', edition: 'companion' },
};

export interface LinkHint {
  /** `data-track="download"` marks a link that starts a download from a release page. */
  track?: string | null;
  version?: string | null;
}

function linkKind(rest: string[]): string {
  if (rest.length === 0) return 'repository';
  if (rest[0] === 'releases') return 'releases';
  if (rest[0] === 'issues') return 'issues';
  if (rest[0] === 'blob' || rest[0] === 'tree' || rest[0] === 'wiki') return 'docs';
  return 'other';
}

export function classifyLink(href: string, hint: LinkHint = {}): TrackedLink | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.hostname.toLowerCase() !== 'github.com') return null;
  const parts = url.pathname.split('/').filter(Boolean).map((part) => {
    try { return decodeURIComponent(part); } catch { return part; }
  });
  // Query strings and fragments are dropped: they are not needed and could carry personal data.
  const linkUrl = `${url.origin}${url.pathname}`;
  const owner = parts[0] ?? '';
  const repository = parts[1] ?? '';
  const rest = parts.slice(2);
  const known = owner.toLowerCase() === 'xaiht' ? XAIHT_REPOSITORIES[repository.toLowerCase()] : undefined;

  if (known) {
    if (rest[0] === 'releases' && rest[1] === 'download' && rest.length >= 4) {
      return {
        event: 'download_click',
        params: { ...known, version: rest[2], file_name: rest[rest.length - 1], download_type: 'installer', link_url: linkUrl },
      };
    }
    if (rest[0] === 'archive' && rest[1] === 'refs' && rest[2] === 'tags' && rest[3]) {
      return {
        event: 'download_click',
        params: {
          ...known,
          version: rest[3].replace(/\.(zip|tar\.gz)$/i, ''),
          file_name: rest[3],
          download_type: 'source',
          link_url: linkUrl,
        },
      };
    }
    if (hint.track === 'download') {
      return {
        event: 'download_click',
        params: {
          ...known,
          version: (hint.version ?? '').slice(0, 40),
          file_name: '',
          download_type: 'release_page',
          link_url: linkUrl,
        },
      };
    }
  }

  return {
    event: 'github_click',
    params: {
      repository: [owner, repository].filter(Boolean).join('/') || 'github.com',
      link_kind: owner ? linkKind(rest) : 'other',
      link_url: linkUrl,
    },
  };
}

// ── Shared state, read by React through useSyncExternalStore ──────────────

export interface AnalyticsState {
  /** The validated measurement ID, or null when analytics is not configured. */
  measurementId: string | null;
  /** The visitor's choice; null until they choose. */
  decision: ConsentDecision | null;
  /** True after the visitor reopens the choice from "Cookie settings". */
  settingsOpen: boolean;
  privacyOpen: boolean;
}

let state: AnalyticsState = { measurementId: null, decision: null, settingsOpen: false, privacyOpen: false };
const listeners = new Set<() => void>();

function setState(patch: Partial<AnalyticsState>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

export function subscribeAnalytics(listener: () => void): () => void {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function getAnalyticsState(): AnalyticsState {
  return state;
}

export function shouldShowConsentBanner(current: AnalyticsState = state): boolean {
  return current.measurementId !== null && (current.decision === null || current.settingsOpen);
}

// ── Browser side ───────────────────────────────────────────────────────────

type Gtag = (...args: unknown[]) => void;
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: Gtag };

let loadedId: string | null = null;
let lastPagePath: string | null = null;
let currentLanguage = '';

function browser(): AnalyticsWindow | null {
  return typeof window === 'undefined' ? null : (window as AnalyticsWindow);
}

function readStoredDecision(): ConsentDecision | null {
  try {
    return parseStoredConsent(browser()?.localStorage.getItem(CONSENT_STORAGE_KEY) ?? null);
  } catch {
    return null;
  }
}

function storeDecision(decision: ConsentDecision) {
  try {
    browser()?.localStorage.setItem(CONSENT_STORAGE_KEY, serializeConsent(decision));
  } catch {
    // Storage can be blocked; the choice then lasts for this page only.
  }
}

function globalPrivacyControl(): boolean {
  const nav = browser()?.navigator as (Navigator & { globalPrivacyControl?: boolean }) | undefined;
  return nav?.globalPrivacyControl === true;
}

function setDisabledFlag(id: string, disabled: boolean) {
  const w = browser();
  if (w) (w as unknown as Record<string, unknown>)[`ga-disable-${id}`] = disabled;
}

function gtag(...args: unknown[]) {
  browser()?.gtag?.(...args);
}

function loadGtag(id: string) {
  const w = browser();
  if (!w || typeof document === 'undefined') return;
  setDisabledFlag(id, false);
  if (loadedId === id) {
    gtag('consent', 'update', { analytics_storage: 'granted' });
    return;
  }
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() {
    // gtag.js reads the Arguments object itself; an array copy is ignored.
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'granted',
  });
  gtag('js', new Date());
  gtag('config', id, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    cookie_expires: COOKIE_LIFETIME_SECONDS,
  });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
  loadedId = id;
}

/** Expires the _ga cookies on this host and every parent domain Google may have used. */
export function deleteAnalyticsCookies() {
  const w = browser();
  if (!w || typeof document === 'undefined') return;
  const names = document.cookie.split(';')
    .map((entry) => entry.split('=')[0]?.trim() ?? '')
    .filter((name) => /^_ga(_|$)/.test(name));
  if (names.length === 0) return;
  const labels = w.location.hostname.split('.');
  const domains = [''];
  for (let i = 0; i < labels.length - 1; i += 1) domains.push(`;domain=.${labels.slice(i).join('.')}`);
  for (const name of names) {
    for (const domain of domains) {
      document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;max-age=0;path=/${domain}`;
    }
  }
}

function isActive(): boolean {
  return loadedId !== null && loadedId === state.measurementId && state.decision === 'granted';
}

/** Called once the server has said which measurement ID to use (or none). */
export function configureAnalytics(measurementId: string | null) {
  const id = isValidMeasurementId(measurementId) ? measurementId : null;
  if (id === state.measurementId && (id === null || state.decision !== null)) return;
  if (!id) {
    setState({ measurementId: null, settingsOpen: false });
    return;
  }
  const decision = readStoredDecision() ?? (globalPrivacyControl() ? 'denied' : null);
  setState({ measurementId: id, decision });
  if (decision === 'granted') loadGtag(id);
}

export function grantConsent() {
  storeDecision('granted');
  setState({ decision: 'granted', settingsOpen: false });
  if (state.measurementId) loadGtag(state.measurementId);
}

export function denyConsent() {
  storeDecision('denied');
  if (loadedId) {
    gtag('consent', 'update', { analytics_storage: 'denied' });
    setDisabledFlag(loadedId, true);
  }
  lastPagePath = null;
  deleteAnalyticsCookies();
  setState({ decision: 'denied', settingsOpen: false });
}

export function openCookieSettings() {
  setState({ settingsOpen: true, privacyOpen: false });
}

export function closeCookieSettings() {
  setState({ settingsOpen: false });
}

export function setPrivacyNoticeOpen(open: boolean) {
  setState({ privacyOpen: open });
}

export function setAnalyticsLanguage(language: string) {
  currentLanguage = language;
}

/** Sends one page_view per page; repeated calls for the same page are ignored. */
export function trackPageView(path: string, title: string = typeof document === 'undefined' ? '' : document.title): boolean {
  const w = browser();
  if (!w || !isActive() || path === lastPagePath) return false;
  lastPagePath = path;
  const pageLocation = `${w.location.origin}${path}`;
  gtag('set', { page_location: pageLocation, page_title: title });
  gtag('event', 'page_view', { page_location: pageLocation, page_title: title, site_language: currentLanguage });
  return true;
}

export function trackEvent(name: string, params: Record<string, string | number> = {}): boolean {
  if (!isActive()) return false;
  gtag('event', name, { ...params, site_language: currentLanguage });
  return true;
}

export function trackLinkClick(href: string, hint: LinkHint = {}): boolean {
  const link = classifyLink(href, hint);
  return link ? trackEvent(link.event, link.params) : false;
}
