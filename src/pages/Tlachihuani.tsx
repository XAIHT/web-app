import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { Download, ShieldCheck } from 'lucide-react';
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
  const c = tlachihuaniCopy[lang];
  useEffect(() => {
    const target = hash === '#setup' || hash === '#capabilities' ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [hash]);
  return (
    <div className="xt-page">
      <Navigation dark />
      <main>
        <section className="xt-hero" aria-labelledby="xt-page-title">
          <div className="xt-shell xt-hero-grid">
            <header className="xt-heading">
              <div className="xt-product-label"><XtMark /><span>{c.title} <small>v{tlachihuaniRelease.version}</small></span></div>
              <span className="section-label">{c.label}</span>
              <h1 id="xt-page-title">{c.headline}</h1>
              <p>{c.intro}</p>
              <ul className="xt-badges" aria-label={c.label}>{c.badges.map((badge) => <li key={badge}>{badge}</li>)}</ul>
              <div className="xt-actions">
                <a href={tlachihuaniRelease.downloadUrl} className="xaiht-btn xaiht-btn-filled" target="_blank" rel="noopener noreferrer"><Download size={17} aria-hidden="true" />{c.download}</a>
                <Link to={tlachihuaniRelease.guideUrl} className="xt-text-link">{c.guide}</Link>
              </div>
              <p className="xt-requirement"><ShieldCheck size={16} aria-hidden="true" />{c.requirement}</p>
            </header>
            <CompanionConnection />
          </div>
        </section>

        <section id="capabilities" className="xt-section" aria-labelledby="xt-benefits-title">
          <div className="xt-shell">
            <header className="xt-section-heading">
              <h2 id="xt-benefits-title">{c.benefitsTitle}</h2>
              <p>{c.benefitsIntro}</p>
            </header>
            <CompanionFeatures />
          </div>
        </section>

        <section id="setup" className="xt-section xt-setup" aria-labelledby="xt-setup-title">
          <div className="xt-shell">
            <header className="xt-section-heading">
              <span className="section-label">{c.setup.label}</span>
              <h2 id="xt-setup-title">{c.setup.title}</h2>
              <p>{c.setup.intro}</p>
            </header>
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
              <a href={tlachihuaniRelease.downloadUrl} className="xaiht-btn xaiht-btn-filled" target="_blank" rel="noopener noreferrer"><Download size={17} aria-hidden="true" />{c.download}</a>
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
