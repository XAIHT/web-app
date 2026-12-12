import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { ArrowRight, ArrowUpRight, FileLock2, FileSignature, KeyRound, ShieldCheck } from 'lucide-react';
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

export default function KyberSpotlight({ featured }: Pick<ReturnType<typeof presentAgents>, 'featured'>) {
  const copy = useT().tlamatini.agents.kyber;
  const panel = useRef<HTMLElement>(null);
  const { hash, key } = useLocation();

  useEffect(() => {
    if (hash !== '#kyber' || !panel.current) return;
    panel.current.focus({ preventScroll: true });
    panel.current.scrollIntoView({ behavior: 'instant' });
  }, [hash, key]);

  return (
    <article ref={panel} id="kyber" tabIndex={-1} className="kyber" aria-labelledby="kyber-title">
      <header className="kyber-intro">
        <div>
          <p className="kyber-label"><strong>Kyber</strong> {copy.label}</p>
          <h3 id="kyber-title">{copy.title}</h3>
          <p>{copy.intro}</p>
        </div>
        <img src={lattice} width="400" height="200" alt="" />
      </header>
      <div className="kyber-tasks">
        {featured.map(({ task, agents }) => {
          const Icon = icons[task];
          return (
            <section key={task}>
              <h4><Icon size={21} aria-hidden="true" />{copy[task]}</h4>
              {agents.map(agent => (
                <div key={agent.name}>
                  <code>{agent.name}</code>
                  <p>{agent.desc}</p>
                </div>
              ))}
            </section>
          );
        })}
      </div>
      <footer className="kyber-guidance">
        <p>{copy.guidance}<time dateTime="2026-12">{copy.date}</time></p>
        {(['NSA', 'NIST'] as const).map(source => (
          <a key={source} href={migrationGuidance[source]} target="_blank" rel="noopener noreferrer">
            <strong>{source}<ArrowUpRight size={15} aria-hidden="true" /></strong>
            {copy[source]}
          </a>
        ))}
      </footer>
    </article>
  );
}
