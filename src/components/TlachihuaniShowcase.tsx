import { Download, Hand, Monitor, Network, ShieldCheck, Smartphone, Workflow } from 'lucide-react';
import { HandGILanguage, HandGIWindow } from './HandGIShowcase';
import Link from '@/components/LocalizedLink';
import { useLanguage } from '@/i18n/context';
import { tlachihuaniCopy, type CompanionFeature } from '@/i18n/tlachihuani';
import './TlachihuaniShowcase.css';

const featureIcons = {
  remote: Smartphone, downloads: Download, flows: Workflow, tray: Monitor, gestures: Hand,
} satisfies Record<CompanionFeature, typeof Smartphone>;

export function XtMark() {
  return <span className="xt-mark" aria-hidden="true"><img src="/images/tlachihuani/xt.webp" width="48" height="48" alt="" /></span>;
}

export function TlachihuaniTeaser() {
  const { lang } = useLanguage();
  const c = tlachihuaniCopy[lang];
  return (
    <aside className="xt-teaser" aria-label={c.title}>
      <div className="xt-shell xt-teaser-inner">
        <XtMark />
        <p>{c.teaser}</p>
        <img className="hg-teaser-art" src="/images/tlachihuani/handgi-resize-grip.webp" width="108" height="72" loading="lazy" alt="" />
        <Link to="/tlachihuani" className="xt-text-link">{c.explore}</Link>
      </div>
    </aside>
  );
}
export function CompanionConnection() {
  const { lang } = useLanguage();
  const c = tlachihuaniCopy[lang].diagram;
  const nodes = [
    { title: c.phone, note: c.phoneNote, Icon: Smartphone },
    { title: c.site, note: c.siteNote, Icon: Network },
    { title: c.pc, note: c.pcNote, Icon: Monitor },
    { title: c.account, note: c.accountNote, Icon: ShieldCheck },
  ];
  return (
    <figure className="xt-connection">
      <div className="xt-connection-heading"><XtMark /><span>{c.label}</span></div>
      <ol className="xt-connection-nodes" aria-label={c.label}>
        {nodes.map(({ title, note, Icon }) => (
          <li key={title}>
            <Icon size={24} aria-hidden="true" />
            <span><strong>{title}</strong><small>{note}</small></span>
          </li>
        ))}
      </ol>
      <figcaption>{c.caption}</figcaption>
    </figure>
  );
}

export function CompanionFeatures({ compact = false }: { compact?: boolean }) {
  const { lang } = useLanguage();
  const c = tlachihuaniCopy[lang];
  const features = compact ? c.features.slice(0, 3) : c.features;
  return (
    <div className={compact ? 'xt-feature-grid is-compact' : 'xt-feature-grid'}>
      {features.map(({ id, name, title, desc }) => {
        const Icon = featureIcons[id];
        return (
          <article className="xt-feature" key={id}>
            <div className="xt-feature-name"><Icon size={22} aria-hidden="true" /><span>{name}</span></div>
            <h3>{title}</h3>
            <p>{desc}</p>
          </article>
        );
      })}
    </div>
  );
}

export default function TlachihuaniShowcase() {
  const { lang } = useLanguage();
  const c = tlachihuaniCopy[lang];
  return (
    <section id="tlachihuani" className="xt-showcase" aria-labelledby="xt-showcase-title">
      <div className="xt-shell">
        <div className="hg-layout">
          <header className="xt-heading">
            <span className="section-label">{c.label}</span>
            <h2 id="xt-showcase-title">{c.headline}</h2>
            <p>{c.intro}</p>
            <HandGILanguage />
            <div className="xt-actions">
              <Link to="/tlachihuani" className="xaiht-btn xaiht-btn-filled">{c.explore}</Link>
              <Link to="/tlamatini-rc" className="xt-text-link">{c.openRemote}</Link>
            </div>
            <p className="xt-requirement">{c.requirement}</p>
          </header>
          <HandGIWindow />
        </div>
        <CompanionFeatures compact />
      </div>
    </section>
  );
}
