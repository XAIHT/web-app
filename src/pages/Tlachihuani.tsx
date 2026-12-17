import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router';
import { ArrowDown, ArrowUpRight, Download, ShieldCheck } from 'lucide-react';
import { HandGILanguage, HandGIWalkthrough } from '@/components/HandGIShowcase';
import { HandGITwoHands, ResizeTour } from '@/components/HandGIResize';
import { handgiCopy } from '@/i18n/handgi';
import { AnalyticsConsentBanner } from '@/components/AnalyticsConsent';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import Link from '@/components/LocalizedLink';
import { CompanionConnection, CompanionFeatures, XtMark } from '@/components/TlachihuaniShowcase';
import { useLanguage } from '@/i18n/context';
import { tlachihuaniCopy } from '@/i18n/tlachihuani';
import { tlachihuaniRelease } from '@/lib/tlachihuani-release';

export default function Tlachihuani() {
  const { lang } = useLanguage();
  const { hash } = useLocation();
  const navigation = useNavigationType();
  const c = tlachihuaniCopy[lang];
  const h = handgiCopy[lang];
  useEffect(() => {
    const target = ['#handgi', '#two-hands', '#gesture-studio', '#setup', '#capabilities'].includes(hash) ? document.getElementById(hash.slice(1)) : null;
    // Avoid animating past a direct link as the inline consent card loads above it.
    if (target) target.scrollIntoView({ behavior: navigation === 'POP' ? 'instant' : 'auto' });
    else window.scrollTo(0, 0);
  }, [hash, navigation]);
  return (
    <div className="xt-page">
      <Navigation dark />
      <main>
        <section className="xt-hero hg-hero" id="handgi" aria-labelledby="xt-page-title">
          <div className="xt-shell">
            <div className="hg-mast">
              <header className="hg-heading">
                <div className="xt-product-label"><XtMark />{c.title} <small>v{tlachihuaniRelease.version}</small></div>
                <h1 id="xt-page-title">Hand<span>GI</span></h1>
                <h2>{h.tagline}</h2>
                <p>{h.intro}</p>
              </header>
              <ResizeTour />
              <div className="hg-links">
                <div className="xt-actions">
                  <a href={tlachihuaniRelease.downloadUrl} className="xaiht-btn xaiht-btn-filled" target="_blank" rel="noopener noreferrer" data-track="download" data-version={`v${tlachihuaniRelease.version}`}>
                    {h.get}<ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                  <Link className="xt-text-link" to={tlachihuaniRelease.guideUrl}>{c.guide}</Link>
                </div>
                <Link className="hg-new" to="/tlachihuani#two-hands">
                  <ArrowDown size={16} aria-hidden="true" />{h.twoHands.link}
                </Link>
              </div>
            </div>
            <AnalyticsConsentBanner />
            <HandGILanguage />
          </div>
        </section>

        <HandGITwoHands />

        <HandGIWalkthrough />

        <section id="capabilities" className="xt-section" aria-labelledby="xt-benefits-title">
          <div className="xt-shell">
            <header className="xt-section-heading">
              <span className="section-label">{c.label}</span>
              <h2 id="xt-benefits-title">{c.benefitsTitle}</h2>
              <p>{c.benefitsIntro}</p>
              <ul className="xt-badges" aria-label={c.label}>{c.badges.map((badge) => <li key={badge}>{badge}</li>)}</ul>
            </header>
            <CompanionFeatures />
          </div>
        </section>

        <section id="setup" className="xt-section xt-setup" aria-labelledby="xt-setup-title">
          <div className="xt-shell">
            <div className="xt-hero-grid">
              <header className="xt-section-heading">
                <span className="section-label">{c.setup.label}</span>
                <h2 id="xt-setup-title">{c.setup.title}</h2>
                <p>{c.setup.intro}</p>
                <div className="xt-actions">
                  <a href={tlachihuaniRelease.downloadUrl} className="xaiht-btn xaiht-btn-filled" target="_blank" rel="noopener noreferrer" data-track="download" data-version={`v${tlachihuaniRelease.version}`}><Download size={17} aria-hidden="true" />{c.download}</a>
                  <a href={tlachihuaniRelease.checksumUrl} className="xt-text-link" download>SHA-256 · v{tlachihuaniRelease.version}</a>
                </div>
                <p className="xt-requirement"><ShieldCheck size={16} aria-hidden="true" />{c.requirement}</p>
              </header>
              <CompanionConnection />
            </div>
            <ol className="xt-steps">
              {c.setup.steps.map((step) => <li key={step.title}><h3>{step.title}</h3><p>{step.desc}</p></li>)}
            </ol>
            <div className="xt-actions">
              <Link to="/tlamatini-rc" className="xaiht-btn xaiht-btn-outline">{c.openRemote}</Link>
            </div>
          </div>
        </section>

        <section className="xt-section" aria-labelledby="xt-faq-title">
          <div className="xt-shell xt-faq-layout">
            <header className="xt-section-heading"><h2 id="xt-faq-title">{c.faq.title}</h2></header>
            <div className="xt-faq">
              {c.faq.items.map(({ question, answer }) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="xt-closing" aria-labelledby="xt-closing-title">
          <div className="xt-shell">
            <XtMark />
            <h2 id="xt-closing-title">{c.closing.title}</h2>
            <p>{c.closing.desc}</p>
            <div className="xt-actions">
              <a href={tlachihuaniRelease.downloadUrl} className="xaiht-btn xaiht-btn-filled" target="_blank" rel="noopener noreferrer" data-track="download" data-version={`v${tlachihuaniRelease.version}`}><Download size={17} aria-hidden="true" />{c.download}</a>
              <a href={tlachihuaniRelease.releaseUrl} className="xt-text-link" target="_blank" rel="noopener noreferrer">{c.releases}</a>
              <a href={tlachihuaniRelease.repoUrl} className="xt-text-link" target="_blank" rel="noopener noreferrer">{c.repository}</a>
            </div>
            <p className="xt-requirement">{c.closing.note}</p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
