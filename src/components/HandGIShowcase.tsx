import { ArrowRight, ChevronRight, Languages, Minimize2, ShieldCheck } from 'lucide-react';
import { useLanguage } from '@/i18n/context';
import { handgiCopy } from '@/i18n/handgi';
import { dialogGuide, exampleSigns } from '@/lib/handgi';
import './HandGIShowcase.css';

export function HandGILanguage() {
  const { lang } = useLanguage();
  const t = handgiCopy[lang];
  return (
    <p className="hg-language">
      <Languages size={18} aria-hidden="true" />
      <span><strong>{t.language}</strong> {t.editions}</span>
    </p>
  );
}

export function HandGIExample() {
  const { lang } = useLanguage();
  const t = handgiCopy[lang];
  return (
    <figure className="hg-example">
      <figcaption>
        <span className="hg-kicker">{t.example}</span>
        <strong className="hg-equation">{t.equation}</strong>
        <span className="hg-result"><Minimize2 size={19} aria-hidden="true" />{t.result}</span>
      </figcaption>
      <ol className="hg-portraits">
        {exampleSigns.map(({ id, src }, index) => (
          <li key={id}>
            <img src={src} loading="lazy" width="1448" height="1086" alt="" />
            <span><b>0{index + 1}</b>{t.signs[id]}</span>
            {index < exampleSigns.length - 1 && <ArrowRight className="hg-arrow" aria-hidden="true" />}
          </li>
        ))}
      </ol>
      <p className="hg-credit">{t.photos}</p>
    </figure>
  );
}

export function HandGIWindow() {
  const { lang } = useLanguage();
  const t = handgiCopy[lang];
  const { id, src, width, height } = dialogGuide[0];
  return (
    <figure className="hg-home-window">
      <img src={src} alt={t.dialogs[id].alt} width={width} height={height} loading="lazy" />
      <figcaption className="hg-credit">{t.photos}</figcaption>
    </figure>
  );
}

export function HandGIWalkthrough() {
  const { lang } = useLanguage();
  const t = handgiCopy[lang];
  return (
    <section className="xt-section hg-walk" id="gesture-studio" aria-labelledby="hg-guide">
      <div className="xt-shell">
        <header className="xt-section-heading">
          <span className="hg-kicker" lang="en">HandGI · Quick minimize</span>
          <h2 id="hg-guide">{t.guide}</h2>
          <p className="hg-path">
            <span>{t.path}</span>
            {['Show panel', 'Services…', 'Runtime', 'HandGI', 'Signs…'].map(label => (
              <span lang="en" key={label}><ChevronRight size={15} aria-hidden="true" />{label}</span>
            ))}
          </p>
        </header>
        <HandGIExample />
        {dialogGuide.map(({ id, src, width, height, labels }, index) => {
          const dialog = t.dialogs[id];
          const notes: Record<string, string> = dialog.notes;
          return (
            <article key={id} className="hg-dialog" data-window={id}>
              <header>
                <span className="hg-kicker" aria-hidden="true">0{index + 1} / 04</span>
                <h3>{dialog.title}</h3>
              </header>
              <div className="hg-frame">
                <img src={src} alt={dialog.alt} width={width} height={height} loading="lazy" />
                {labels.map(([label, x, y], i) => (
                  <span key={label} aria-hidden="true" className="hg-pin"
                    style={{ left: x / width * 100 + '%', top: y / height * 100 + '%' }}>{'ABC'[i]}</span>
                ))}
              </div>
              <dl>
                {labels.map(([label], i) => (
                  <div key={label}>
                    <dt lang="en"><span className="hg-key" aria-hidden="true">{'ABC'[i]}</span>{label}</dt>
                    <dd>{notes[label]}</dd>
                  </div>
                ))}
              </dl>
            </article>
          );
        })}
        <p className="hg-privacy"><ShieldCheck size={20} aria-hidden="true" />{t.privacy}</p>
      </div>
    </section>
  );
}
