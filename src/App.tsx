import { useEffect, useRef } from 'react';
import { Routes, Route, useLocation, useNavigationType } from 'react-router';
import Home from './pages/Home';
import Tlamatini from './pages/Tlamatini';
import Tlachihuani from './pages/Tlachihuani';
import Launch from './pages/Launch';
import Login from './pages/Login';
import TlamatiniRC from './pages/TlamatiniRC';
import NotFound from './pages/NotFound';
import DownloadStats from './pages/DownloadStats';
import Visits from './pages/Visits';
import Guide from './pages/Guide';
import AnalyticsConsent from './components/AnalyticsConsent';

// Router links update history without the browser's native fragment scroll.
function useSectionNavigation() {
  const location = useLocation();
  const navigation = useNavigationType();
  const previous = useRef(location);

  useEffect(() => {
    const from = previous.current;
    previous.current = location;
    const { pathname, search, hash } = location;
    const samePage = from.pathname === pathname;
    const queryOnly = samePage && from.hash === hash && from.search !== search;

    if (!hash) {
      if (navigation === 'PUSH' && !queryOnly) window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    // KyberSpotlight manages its own focus and scrolling.
    if (hash === '#kyber' || hash === '#kyber-preview') return;
    const section = document.getElementById(hash.slice(1));
    if (!section?.matches('section')) return;

    // Wait for the destination page's layout effects, including pinned sections.
    let cancelled = false;
    const frame = requestAnimationFrame(async () => {
      if (navigation !== 'PUSH' && document.fonts.status === 'loading') await document.fonts.ready;
      if (cancelled) return;
      const activate = navigation === 'PUSH' && !queryOnly;
      if (activate) {
        if (!section.hasAttribute('tabindex')) section.tabIndex = -1;
        section.focus({ preventScroll: true });
      }
      const smooth = activate && samePage && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      section.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant' });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [location, navigation]);
}

export default function App() {
  useSectionNavigation();
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/tlamatini" element={<Tlamatini />} />
        <Route path="/tlachihuani" element={<Tlachihuani />} />
        <Route path="/launch" element={<Launch />} />
        <Route path="/login" element={<Login />} />
        <Route path="/tlamatini-rc" element={<TlamatiniRC />} />
        <Route path="/guide" element={<Guide />} />
        <Route path="/stats" element={<DownloadStats />} />
        <Route path="/visits" element={<Visits />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <AnalyticsConsent />
    </>
  );
}
