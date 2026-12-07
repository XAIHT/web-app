import { useEffect, useRef, useState } from 'react';
import {
  AudioLines, Cpu, Crown, Download, Ear, ExternalLink, Hand, MessagesSquare, Mic, Pause, Play,
} from 'lucide-react';
import { useEdition, useT } from '@/i18n/context';
import './VoiceModeShowcase.css';

// Her real front-facing portrait. The stage around it is drawn with CSS only.
const portrait = '/images/tlamatini/shoulders-tlamatini.webp';
const benefitIcons = [AudioLines, Hand, Ear, MessagesSquare, Mic, Cpu];
const barCount = 11;

type StageState = 'listening' | 'speaking' | 'paused' | 'stopped';

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function VoiceModeShowcase() {
  const c = useT().voiceMode;
  const edition = useEdition();
  const script = c.script;
  const [playing, setPlaying] = useState(() => !prefersReducedMotion());
  const [onScreen, setOnScreen] = useState(() => typeof IntersectionObserver === 'undefined');
  const [step, setStep] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);

  // The conversation only moves while the visitor can see it.
  useEffect(() => {
    const node = stageRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.2 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !onScreen) return undefined;
    const line = script[step];
    const hold = line.state === 'stopped' ? 3600 : Math.min(6400, 2400 + line.text.length * 36);
    const timer = window.setTimeout(() => setStep((current) => (current + 1) % script.length), hold);
    return () => window.clearTimeout(timer);
  }, [playing, onScreen, step, script]);

  const state = script[step].state as StageState;
  const guideUrl = `${edition.repoUrl}/blob/main/docs/voice-mode.md`;

  return (
    <section id="voice-mode" className="voice-showcase" aria-labelledby="voice-mode-title">
      <div className="voice-shell">
        <header className="voice-heading">
          <span className="section-label voice-crown"><Crown size={15} aria-hidden="true" />{c.label}</span>
          <h2 id="voice-mode-title">{c.title}</h2>
          <p className="voice-headline">{c.headline}</p>
          <p className="voice-intro">{c.intro}</p>
        </header>

        <div className="voice-stage-grid">
          <div ref={stageRef} className={`voice-stage${playing && onScreen ? ' is-live' : ''}`} data-state={state}>
            <div className="voice-orb">
              <span className="voice-ring" aria-hidden="true" />
              <span className="voice-ring" aria-hidden="true" />
              <span className="voice-ring" aria-hidden="true" />
              <img src={portrait} alt={c.portraitAlt} width="1024" height="1024" loading="lazy" decoding="async" />
            </div>
            <div className="voice-bars" aria-hidden="true">
              {Array.from({ length: barCount }, (_, index) => (
                <span key={index} style={{ animationDelay: `${(index % 5) * 0.11 + Math.floor(index / 5) * 0.07}s` }} />
              ))}
            </div>
            <p className="voice-badge">{c.states[state]}</p>
          </div>

          <div className="voice-conversation">
            <ol className={`voice-script${playing ? '' : ' is-static'}`} aria-label={c.stageLabel}>
              {script.map((line, index) => (
                <li
                  key={line.text}
                  className={`voice-line is-${line.who}${index === step ? ' is-active' : index < step ? ' is-past' : ''}`}
                >
                  <span className="voice-who">{line.who === 'her' ? c.her : c.you}</span>
                  <p>{line.text}</p>
                  <span className="voice-line-note">{line.note}</span>
                </li>
              ))}
            </ol>
            <button type="button" className="voice-play" aria-pressed={!playing} onClick={() => setPlaying((value) => !value)}>
              {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
              <span>{playing ? c.pause : c.play}</span>
            </button>
          </div>
        </div>

        <div className="voice-benefits">
          {c.benefits.map((benefit, index) => {
            const Icon = benefitIcons[index];
            return (
              <div key={benefit.title}>
                <Icon size={22} aria-hidden="true" />
                <h3>{benefit.title}</h3>
                <p>{benefit.desc}</p>
              </div>
            );
          })}
        </div>

        <ul className="voice-keys" aria-label={c.keysLabel}>
          {c.keys.map((item) => (
            <li key={item.key}><kbd>{item.key}</kbd>{item.action}</li>
          ))}
        </ul>

        <div className="voice-actions">
          <a className="xaiht-btn xaiht-btn-filled" href={edition.installerUrl} target="_blank" rel="noopener noreferrer">
            <Download size={16} aria-hidden="true" />{c.download}
          </a>
          <a className="voice-guide" href={guideUrl} target="_blank" rel="noopener noreferrer">
            {c.guide}<ExternalLink size={16} aria-hidden="true" />
          </a>
        </div>
        <p className="voice-requirement">{c.requirement} · {edition.label}</p>
      </div>
    </section>
  );
}
