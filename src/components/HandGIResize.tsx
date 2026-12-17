import { useState } from 'react';
import { ArrowDown, LockKeyhole, Scan, MoveDiagonal2, Hand, ScanLine } from 'lucide-react';
import { useLanguage } from '@/i18n/context';
import { handgiCopy } from '@/i18n/handgi';
import './HandGIResize.css';

const portraits = {
  ready: '/images/tlachihuani/handgi-resize-ready.webp',
  grip: '/images/tlachihuani/handgi-resize-grip.webp',
  spread: '/images/tlachihuani/handgi-resize-spread.webp',
  release: '/images/tlachihuani/handgi-resize-release.webp',
  reverse: '/images/tlachihuani/handgi-resize-reverse.webp',
} as const;
const poses = ['ready', 'grip', 'spread', 'release'] as const;
const icons = [ScanLine, Scan, MoveDiagonal2, Hand];
type Pose = typeof poses[number];

function Portrait({ pose, priority = false }: { pose: keyof typeof portraits; priority?: boolean }) {
  const { lang } = useLanguage();
  const t = handgiCopy[lang].twoHands;
  return (
    <div className="hg-shot" data-pose={pose}>
      <img src={portraits[pose]} alt={t.alt[pose]} width="1536" height="1024"
        loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} />
      {(pose === 'grip' || pose === 'spread' || pose === 'reverse') && (
        <div className="hg-grip" aria-hidden="true">
          <span><LockKeyhole /></span><span><LockKeyhole /></span>
        </div>
      )}
    </div>
  );
}

export function ResizeTour() {
  const { lang } = useLanguage();
  const t = handgiCopy[lang].twoHands;
  const [pose, setPose] = useState<Pose>('grip');
  return (
    <figure className="hg-tour" aria-label={t.tour}>
      <Portrait pose={pose} priority />
      <div role="group" aria-label={t.tour} className="hg-choices">
        {poses.map((id, index) => {
          const Icon = icons[index];
          return (
            <button type="button" key={id} aria-pressed={pose === id} onClick={() => setPose(id)}>
              <Icon size={17} aria-hidden="true" />{t.steps[id].label}
            </button>
          );
        })}
      </div>
      <figcaption aria-live="polite" aria-atomic="true">
        <span className="hg-desktop" aria-hidden="true" data-step={pose}>
          <span className="hg-pane"><i /><i /></span>
        </span>
        <span>{t.steps[pose].caption}</span>
      </figcaption>
    </figure>
  );
}

const frames = {
  grip: ['Front Left Hand Frame', 'Back Right Hand Frame'],
  reverse: ['Back Left Hand Frame', 'Front Right Hand Frame'],
} as const;

export function HandGITwoHands() {
  const { lang } = useLanguage();
  const h = handgiCopy[lang];
  const t = h.twoHands;
  const [pair, setPair] = useState<keyof typeof frames>('grip');
  return (
    <section className="xt-section hg-two" id="two-hands" aria-labelledby="hg-two-title">
      <div className="xt-shell">
        <header className="xt-section-heading">
          <span className="hg-kicker" lang="en">HandGI · Dynamics</span>
          <h2 id="hg-two-title">{t.title}</h2>
          <p>{t.intro}</p>
        </header>
        <div className="hg-recipe">
          <figure>
            <div className="hg-choices" role="group" aria-label={t.pairs}>
              {(['grip', 'reverse'] as const).map(id => (
                <button type="button" key={id} aria-pressed={pair === id} onClick={() => setPair(id)}>
                  <span className="hg-diagonal" data-diagonal={id} aria-hidden="true" />{t[id]}
                </button>
              ))}
            </div>
            <Portrait pose={pair} />
            <figcaption>{t.preset}</figcaption>
          </figure>
          <div className="hg-flow">
            <div className="hg-action"><span>{t.action}</span><b lang="en">Resize window</b></div>
            <div className="hg-lanes" aria-live="polite" aria-atomic="true">
              {[t.left, t.right].map((hand, i) => (
                <div key={hand}>
                  <h3>{hand}</h3>
                  <div className="hg-node"><small>{t.start}</small><strong lang="en">Present</strong></div>
                  <ArrowDown size={22} aria-hidden="true" />
                  <div className="hg-node hg-finish">
                    <small>{t.finish}</small>
                    <strong lang="en">{frames[pair][i]}</strong>
                    <p>{t.corners[pair][i]}</p>
                    <span lang="en"><LockKeyhole size={14} aria-hidden="true" />{i === 0 ? 'Left lock' : 'Right lock'}</span>
                  </div>
                </div>
              ))}
            </div>
            <p className="hg-save">{t.save}</p>
          </div>
        </div>
        <div className="hg-notes"><p>{h.capacity}</p><p>{t.credit}</p></div>
      </div>
    </section>
  );
}
