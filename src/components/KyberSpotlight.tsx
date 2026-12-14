import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { ArrowRight, ArrowUpRight, ChevronDown, FileLock2, FileSignature, KeyRound, ShieldCheck } from 'lucide-react';
import Link from '@/components/LocalizedLink';
import { useT } from '@/i18n/context';
import { migrationGuidance, type presentAgents } from '@/lib/kyber';
import lattice from '@/assets/kyber-lattice.svg';
import './KyberSpotlight.css';

const icons = { keys: KeyRound, encryption: FileLock2, signatures: FileSignature };

export function KyberLink() {
  const copy = useT().tlamatini.agents.kyber;
  return (
    <Link className="kyber-link" to="/tlamatini#kyber">
      <ShieldCheck size={19} aria-hidden="true" />
      <span><strong>Kyber</strong> · {copy.short}</span>
      <ArrowRight size={16} aria-hidden="true" />
    </Link>
  );
}

type KyberProps = {
  featured: ReturnType<typeof presentAgents>['featured'];
  preview?: { expanded: boolean; toggle: () => void };
};

export default function KyberSpotlight({ featured, preview }: KyberProps) {
  const copy = useT().tlamatini.agents.kyber;
  const panel = useRef<HTMLElement>(null);
  const { hash, key } = useLocation();
  const panelId = preview ? 'kyber-preview' : 'kyber';
  const expanded = preview?.expanded ?? true;
  const Title = preview ? 'h2' : 'h3';
  const TaskTitle = preview ? 'h3' : 'h4';

  useEffect(() => {
    if (hash !== '#' + panelId || !panel.current) return;
    panel.current.focus({ preventScroll: true });
    panel.current.scrollIntoView({ behavior: 'instant' });
  }, [hash, key, panelId]);

  return (
    <article
      ref={panel}
      id={panelId}
      tabIndex={-1}
      className={preview ? 'kyber kyber-preview' : 'kyber'}
      aria-labelledby="kyber-title"
    >
      <header className="kyber-intro">
        <div>
          <p className="kyber-label"><strong>Kyber</strong> {copy.label}</p>
          <Title id="kyber-title">{copy.title}</Title>
          <p>{preview ? copy.summary : copy.intro}</p>
          {preview && (
            <div className="kyber-actions">
              <button type="button" aria-expanded={expanded} aria-controls="kyber-details" onClick={preview.toggle}>
                {expanded ? copy.hide : copy.explore}
                <ChevronDown size={17} aria-hidden="true" />
              </button>
              <Link className="kyber-link" to="/tlamatini#kyber">
                {copy.catalog}<ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
        <img src={lattice} width="400" height="200" alt="" />
      </header>
      <div id="kyber-details">
        <div className="kyber-tasks">
          {featured.map(({ task, agents }) => {
            const Icon = icons[task];
            return (
              <section key={task}>
                <TaskTitle><Icon size={21} aria-hidden="true" />{copy[task]}</TaskTitle>
                {expanded && agents.map(agent => (
                  <div key={agent.name}>
                    <code>{agent.name}</code>
                    <p>{agent.desc}</p>
                  </div>
                ))}
              </section>
            );
          })}
        </div>
        {expanded && (
          <footer className="kyber-guidance">
            <p>{copy.guidance}<time dateTime="2026-12">{copy.date}</time></p>
            {(['NSA', 'NIST'] as const).map(source => (
              <a key={source} href={migrationGuidance[source]} target="_blank" rel="noopener noreferrer">
                <strong>{source}<ArrowUpRight size={15} aria-hidden="true" /></strong>
                {copy[source]}
              </a>
            ))}
          </footer>
        )}
      </div>
    </article>
  );
}
