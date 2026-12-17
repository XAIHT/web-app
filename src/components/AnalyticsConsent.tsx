// Google Analytics consent banner, privacy notice and page/click measurement — XAIHT.
import { useEffect, useRef } from 'react';
import { useLocation, useMatch } from 'react-router';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAnalyticsState } from '@/hooks/useAnalyticsState';
import { analyticsCopy } from '@/i18n/analytics';
import { useLanguage } from '@/i18n/context';
import {
  closeCookieSettings,
  configureAnalytics,
  denyConsent,
  grantConsent,
  setAnalyticsLanguage,
  setPrivacyNoticeOpen,
  shouldShowConsentBanner,
  trackEvent,
  trackLinkClick,
  trackPageView,
} from '@/lib/analytics';
import { trpc } from '@/lib/trpc';

export default function AnalyticsConsent() {
  const { lang } = useLanguage();
  const { pathname } = useLocation();
  const state = useAnalyticsState();
  const copy = analyticsCopy[lang];
  const config = trpc.analytics.config.useQuery(undefined, {
    staleTime: Infinity,
    retry: 1,
    refetchOnWindowFocus: false,
  });
  const previousLang = useRef(lang);
  const handGI = useMatch('/tlachihuani');
  const measuring = state.decision === 'granted' && state.measurementId !== null;

  // The server decides whether analytics exists at all.
  useEffect(() => {
    if (config.data) configureAnalytics(config.data.measurementId);
    else if (config.isError) configureAnalytics(null);
  }, [config.data, config.isError]);

  useEffect(() => {
    setAnalyticsLanguage(lang);
    if (previousLang.current !== lang) {
      trackEvent('language_change', { from_language: previousLang.current, to_language: lang });
      previousLang.current = lang;
    }
  }, [lang]);

  // One page view per page. The language query (?lang=) does not count as a new page.
  // Deferred so the page title set by the language provider is already in place.
  useEffect(() => {
    if (!measuring) return;
    const timer = window.setTimeout(() => trackPageView(pathname), 0);
    return () => window.clearTimeout(timer);
  }, [pathname, measuring]);

  // Download buttons and GitHub links, wherever they are on the page.
  useEffect(() => {
    if (!measuring) return;
    const onClick = (event: MouseEvent) => {
      if (event.type === 'auxclick' && event.button !== 1) return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      trackLinkClick(link.href, { track: link.dataset.track, version: link.dataset.version });
    };
    document.addEventListener('click', onClick, true);
    document.addEventListener('auxclick', onClick, true);
    return () => {
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('auxclick', onClick, true);
    };
  }, [measuring]);

  return (
    <>
      {/* HandGI places the same prompt after the photo guide for small screens. */}
      {!handGI && <AnalyticsConsentBanner />}

      <Dialog open={state.privacyOpen} onOpenChange={setPrivacyNoticeOpen}>
        <DialogContent
          showCloseButton={false}
          data-testid="analytics-privacy-notice"
          className="max-h-[85vh] overflow-y-auto sm:max-w-2xl"
          style={{ background: '#111', border: '1px solid #2e2e2e', color: '#f0f0f0' }}
        >
          <DialogHeader>
            <DialogTitle>{copy.notice.title}</DialogTitle>
            <DialogDescription className="text-[#b5b5b5]">{copy.notice.intro}</DialogDescription>
          </DialogHeader>
          {copy.notice.sections.map((section) => (
            <section key={section.heading} className="text-sm" style={{ lineHeight: 1.6 }}>
              <h3 className="mb-1 font-semibold text-[#f0f0f0]">{section.heading}</h3>
              <ul className="list-disc space-y-1 pl-5 text-[#b5b5b5]">
                {section.items.map((item) => (
                  <li key={typeof item === 'string' ? item : item.text}>
                    {typeof item === 'string' ? item : (
                      <>
                        {item.text}{' '}
                        <a href={item.href} target="_blank" rel="noopener noreferrer" className="text-[#7ddfcf] underline underline-offset-4 hover:text-[#f0f0f0]">
                          {item.label}
                        </a>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <DialogFooter className="items-center sm:justify-between">
            <span className="font-mono text-[11px] text-[#666]">{copy.notice.updated}</span>
            <button type="button" onClick={() => setPrivacyNoticeOpen(false)} className="xaiht-btn xaiht-btn-outline">
              {copy.notice.close}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function AnalyticsConsentBanner() {
  const { lang } = useLanguage();
  const copy = analyticsCopy[lang];
  const state = useAnalyticsState();
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!state.settingsOpen) return;
    // Only an explicit request from the footer should move focus or scroll.
    const opener = document.activeElement;
    const heading = headingRef.current;
    const card = heading?.closest('section');
    heading?.focus({ preventScroll: true });
    if (!card || getComputedStyle(card).position === 'fixed') return;
    const frame = requestAnimationFrame(() => card.scrollIntoView({ block: 'start', behavior: 'instant' }));
    return () => {
      cancelAnimationFrame(frame);
      if (opener instanceof HTMLButtonElement && opener.isConnected) {
        opener.focus({ preventScroll: true });
        opener.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    };
  }, [state.settingsOpen]);

  if (!shouldShowConsentBanner(state)) return null;

  return (
    <section
      aria-labelledby="analytics-consent-title"
      data-testid="analytics-consent"
      className="analytics-consent fixed inset-x-0 bottom-0 z-40 px-3 pb-3 sm:px-6 sm:pb-6"
    >
      <div
        className="mx-auto flex max-w-[960px] flex-col gap-4 rounded-lg p-5 sm:flex-row sm:items-center sm:gap-6"
        style={{ background: 'rgba(17, 17, 17, 0.97)', border: '1px solid #2e2e2e', boxShadow: '0 12px 40px rgba(0, 0, 0, 0.55)' }}
      >
        <div className="flex-1">
          <h2
            id="analytics-consent-title"
            ref={headingRef}
            tabIndex={-1}
            className="mb-1 font-semibold text-[#f0f0f0] outline-none"
            style={{ fontSize: '1rem' }}
          >
            {copy.banner.title}
          </h2>
          <p className="text-sm text-[#b5b5b5]" style={{ lineHeight: 1.6 }}>{copy.banner.body}</p>
          {state.settingsOpen && state.decision && (
            <p className="mt-1 text-sm text-[#7ddfcf]" data-testid="analytics-current-choice">
              {copy.banner.current[state.decision]}
            </p>
          )}
          <button
            type="button"
            onClick={() => setPrivacyNoticeOpen(true)}
            className="mt-2 text-sm text-[#7ddfcf] underline underline-offset-4 hover:text-[#f0f0f0]"
          >
            {copy.banner.privacy}
          </button>
        </div>
        <div className="analytics-actions flex flex-wrap items-center gap-3">
          <button type="button" onClick={denyConsent} className="xaiht-btn xaiht-btn-outline" data-testid="analytics-decline">
            {copy.banner.decline}
          </button>
          <button type="button" onClick={grantConsent} className="xaiht-btn xaiht-btn-outline" data-testid="analytics-accept">
            {copy.banner.accept}
          </button>
          {state.settingsOpen && state.decision && (
            <button type="button" onClick={closeCookieSettings} className="text-sm text-[#888] hover:text-[#f0f0f0]">
              {copy.banner.keep}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
