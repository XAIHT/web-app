import { describe, expect, it } from 'vitest';
import { editions } from '@/i18n/editions';
import {
  CONSENT_MAX_AGE_MS,
  classifyLink,
  configureAnalytics,
  denyConsent,
  getAnalyticsState,
  grantConsent,
  isValidMeasurementId,
  openCookieSettings,
  parseStoredConsent,
  serializeConsent,
  shouldShowConsentBanner,
  trackEvent,
  trackLinkClick,
} from './analytics';

// Repository addresses come from the central edition list, as everywhere in src/.
const EN = editions.en.repoUrl;
const ES = editions.es.repoUrl;
const TLACHIHUANI = 'https://github.com/XAIHT/Tlachihuani';

describe('measurement ID', () => {
  it('accepts only GA4 measurement IDs', () => {
    expect(isValidMeasurementId('G-ABC123XYZ9')).toBe(true);
    expect(isValidMeasurementId('G-TEST1234')).toBe(true);
    expect(isValidMeasurementId('')).toBe(false);
    expect(isValidMeasurementId('UA-12345-1')).toBe(false);
    expect(isValidMeasurementId('g-abc123xyz9')).toBe(false);
    expect(isValidMeasurementId('G-ABC"><script>')).toBe(false);
    expect(isValidMeasurementId(null)).toBe(false);
    expect(isValidMeasurementId(42)).toBe(false);
  });
});

describe('stored consent', () => {
  const now = Date.parse('2026-12-14T12:00:00Z');

  it('reads back a recorded choice', () => {
    expect(parseStoredConsent(serializeConsent('granted', new Date(now)), now)).toBe('granted');
    expect(parseStoredConsent(serializeConsent('denied', new Date(now)), now)).toBe('denied');
  });

  it('asks again once the choice is about 13 months old', () => {
    const old = new Date(now - CONSENT_MAX_AGE_MS - 1000);
    expect(parseStoredConsent(serializeConsent('granted', old), now)).toBeNull();
  });

  it('ignores missing, broken, foreign or future values', () => {
    expect(parseStoredConsent(null, now)).toBeNull();
    expect(parseStoredConsent('not json', now)).toBeNull();
    expect(parseStoredConsent('"granted"', now)).toBeNull();
    expect(parseStoredConsent(JSON.stringify({ v: 99, decision: 'granted', at: new Date(now).toISOString() }), now)).toBeNull();
    expect(parseStoredConsent(JSON.stringify({ v: 1, decision: 'maybe', at: new Date(now).toISOString() }), now)).toBeNull();
    expect(parseStoredConsent(JSON.stringify({ v: 1, decision: 'granted' }), now)).toBeNull();
    const future = new Date(now + 3 * 24 * 60 * 60 * 1000);
    expect(parseStoredConsent(serializeConsent('granted', future), now)).toBeNull();
  });
});

describe('link classification', () => {
  it('counts the installer of each edition as a download try', () => {
    for (const [lang, edition] of [['en', editions.en], ['es', editions.es]] as const) {
      expect(classifyLink(edition.installerUrl)).toEqual({
        event: 'download_click',
        params: {
          product: 'tlamatini',
          edition: lang,
          version: edition.installerTag,
          file_name: edition.installerName,
          download_type: 'installer',
          link_url: edition.installerUrl,
        },
      });
    }
  });

  it('knows the source archives', () => {
    const link = classifyLink(editions.es.sourceUrl);
    expect(link?.event).toBe('download_click');
    expect(link?.params).toMatchObject({
      product: 'tlamatini', edition: 'es', version: editions.es.tag, download_type: 'source', file_name: `${editions.es.tag}.zip`,
    });
  });

  it('counts a Tlachihuani download button only when the page marks it', () => {
    const url = `${TLACHIHUANI}/releases/tag/v1.10.0`;
    expect(classifyLink(url, { track: 'download', version: 'v1.10.0' })).toMatchObject({
      event: 'download_click',
      params: { product: 'tlachihuani', edition: 'companion', version: 'v1.10.0', download_type: 'release_page' },
    });
    expect(classifyLink(url)).toMatchObject({ event: 'github_click', params: { repository: 'XAIHT/Tlachihuani', link_kind: 'releases' } });
  });

  it('counts other GitHub links as visits to GitHub', () => {
    expect(classifyLink(EN)).toMatchObject({ event: 'github_click', params: { link_kind: 'repository' } });
    expect(classifyLink(editions.en.issuesUrl)).toMatchObject({ event: 'github_click', params: { link_kind: 'issues' } });
    expect(classifyLink(editions.es.docsUrl)).toMatchObject({ event: 'github_click', params: { link_kind: 'docs' } });
    expect(classifyLink('https://github.com/')).toMatchObject({ event: 'github_click', params: { repository: 'github.com', link_kind: 'other' } });
  });

  it('never sends query strings or fragments', () => {
    const link = classifyLink(`${ES}/issues/new?title=private&body=secret#top`);
    expect(link?.params.link_url).toBe(`${ES}/issues/new`);
  });

  it('does not count checksum requests as installer downloads', () => {
    for (const edition of Object.values(editions)) {
      expect(classifyLink(new URL(edition.checksumUrl, 'https://xaiht.org').href)).toBeNull();
    }
  });

  it('ignores every other link', () => {
    expect(classifyLink('https://xaiht.org/tlamatini')).toBeNull();
    expect(classifyLink('/tlachihuani')).toBeNull();
    expect(classifyLink(EN.replace('https:', 'http:'))).toBeNull();
    expect(classifyLink(EN.replace('github.com', 'github.com.evil.example'))).toBeNull();
    expect(classifyLink('mailto:someone@example.com')).toBeNull();
  });
});

describe('consent state', () => {
  it('does nothing until a measurement ID is configured', () => {
    configureAnalytics(null);
    expect(getAnalyticsState().measurementId).toBeNull();
    expect(shouldShowConsentBanner()).toBe(false);
    configureAnalytics('not-an-id');
    expect(getAnalyticsState().measurementId).toBeNull();
  });

  it('shows the banner until the visitor chooses, and again from Cookie settings', () => {
    configureAnalytics('G-TEST123456');
    expect(getAnalyticsState().decision).toBeNull();
    expect(shouldShowConsentBanner()).toBe(true);
    denyConsent();
    expect(getAnalyticsState().decision).toBe('denied');
    expect(shouldShowConsentBanner()).toBe(false);
    openCookieSettings();
    expect(shouldShowConsentBanner()).toBe(true);
    grantConsent();
    expect(getAnalyticsState()).toMatchObject({ decision: 'granted', settingsOpen: false });
    expect(shouldShowConsentBanner()).toBe(false);
  });

  it('sends nothing while Google Analytics is not loaded', () => {
    expect(trackEvent('test_event')).toBe(false);
    expect(trackLinkClick(EN)).toBe(false);
  });
});
