import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Navigation from '@/components/Navigation';
import KyberSpotlight, { KyberLink } from '@/components/KyberSpotlight';
import { presentAgents } from '@/lib/kyber';
import SetupVideo from '@/components/SetupVideo';
import Footer from '@/components/Footer';
import TerminaterShowcase from '@/components/TerminaterShowcase';
import LiveEditorShowcase from '@/components/LiveEditorShowcase';
import VoiceModeShowcase from '@/components/VoiceModeShowcase';
import { developerInstallation, installationSteps } from '@/i18n/installation';
import CompanionDownload from '@/components/CompanionDownload';
import EditionDetails, { EditionLabel } from '@/components/EditionDetails';
import { useEdition, useLanguage, useT } from '@/i18n/context';

gsap.registerPlugin(ScrollTrigger);

export default function Tlamatini() {
  return (
    <div className="min-h-screen" style={{ background: '#0a0a0a' }}>
      <Navigation dark />
      <TlamatiniHero />
      <VoiceModeShowcase />
      <LiveEditorShowcase />
      <TerminaterShowcase />
      <TlamatiniPresence />
      <TlamatiniOverview />
      <TlamatiniFeatures />
      <TlamatiniInstallation />
      <TlamatiniAgents />
      <TlamatiniTechStack />
      <Footer />
    </div>
  );
}

/* ─────────────────── Hero ─────────────────── */

function TlamatiniHero() {
  const t = useT();
  const h = t.tlamatini.hero;
  return (
    <section
      className="relative min-h-[70vh] flex items-center justify-center overflow-hidden"
      style={{ background: '#000' }}
    >
      <img
        src="/images/tlamatini/realistic-tlamatini.webp"
        alt="Tlamatini"
        className="absolute inset-0 w-full h-full object-cover opacity-50"
      />
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to bottom, rgba(0,0,0,0.3) 0%, rgba(10,10,10,0.95) 100%)',
        }}
      />
      <div className="relative z-10 text-center px-6 max-w-3xl mx-auto pt-20">
        <span className="section-label block mb-4" style={{ color: '#c9a96e' }}>
          {h.label}
        </span>
        <div className="flex justify-center"><EditionLabel /></div>
        <h1
          className="font-extrabold mb-4"
          style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', lineHeight: 0.95 }}
        >
          TLAMATINI
        </h1>
        <p className="text-xl text-[#bbb] mb-2 font-light">
          {h.subtitle}
        </p>
        <p className="text-[#aaa] max-w-xl mx-auto" style={{ fontSize: '0.9375rem', lineHeight: 1.6 }}>
          {h.desc}
        </p>
        <div className="mt-5 mb-6 flex flex-wrap justify-center gap-3">
          <SetupVideo />
          <KyberLink />
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── Presence ─────────────────── */

function TlamatiniPresence() {
  const sectionRef = useRef<HTMLElement>(null);
  const t = useT();
  const p = t.tlamatini.presence;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const items = el.querySelectorAll('.reveal-item');
    gsap.to(items, {
      opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 80%' },
    });
    return () => {
      ScrollTrigger.getAll().forEach(t => {
        if (t.trigger === el) t.kill();
      });
    };
  }, []);

  const panelMedia: Record<string, { type: 'image' | 'video'; src: string }> = {
    friendly: { type: 'image', src: '/images/tlamatini/shoulders-tlamatini.webp' },
    control: { type: 'video', src: '/images/tlamatini/lets-make-magic.mp4' },
    machines: { type: 'video', src: '/images/tlamatini/tlamatini-and-kyber.mp4' },
  };
  const panels = p.panels.map((panel) => ({ ...panel, ...panelMedia[panel.id] }));

  return (
    <section
      ref={sectionRef}
      style={{ background: '#0a0a0a', padding: 'clamp(80px, 10vh, 120px) 0' }}
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="section-label reveal-item block mb-4">{p.label}</span>
          <h2
            className="reveal-item font-bold mb-4"
            style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)', lineHeight: 1.12 }}
          >
            {p.title}
          </h2>
          <p className="reveal-item text-[#888] mx-auto" style={{ fontSize: '1rem', lineHeight: 1.65 }}>
            {p.desc}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] gap-8 items-stretch">
          <div className="reveal-item xaiht-card overflow-hidden min-w-0" style={{ padding: 0 }}>
            <img
              src="/images/tlamatini/hi-i-am-tlamatini.webp"
              alt={p.spotlight.title}
              className="w-full object-cover"
              style={{ height: 'clamp(280px, 42vw, 520px)', borderBottom: '1px solid #222' }}
            />
            <div className="p-6">
              <span className="font-mono text-[10px] uppercase tracking-wider block mb-3" style={{ color: '#c9a96e' }}>
                {p.spotlight.kicker}
              </span>
              <h3 className="text-xl font-semibold mb-3" style={{ color: '#f0f0f0' }}>
                {p.spotlight.title}
              </h3>
              <p className="text-[#888]" style={{ fontSize: '0.9375rem', lineHeight: 1.6 }}>
                {p.spotlight.desc}
              </p>
              <div className="flex flex-wrap gap-2 mt-5">
                {p.chips.map((chip) => (
                  <span
                    key={chip}
                    className="font-mono text-[10px] uppercase tracking-wider px-2 py-1 rounded"
                    style={{ color: '#c9a96e', background: '#c9a96e15', border: '1px solid #c9a96e30' }}
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 min-w-0">
            {panels.map((panel) => (
              <div key={panel.id} className="reveal-item xaiht-card overflow-hidden min-w-0" style={{ padding: 0 }}>
                {panel.type === 'image' ? (
                  <img
                    src={panel.src}
                    alt={panel.title}
                    className="w-full h-44 object-cover"
                    style={{ borderBottom: '1px solid #222' }}
                  />
                ) : (
                  <video
                    src={panel.src}
                    className="w-full h-44 object-cover"
                    style={{ borderBottom: '1px solid #222' }}
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="metadata"
                  />
                )}
                <div className="p-5">
                  <h3 className="text-base font-semibold mb-2" style={{ color: '#f0f0f0' }}>
                    {panel.title}
                  </h3>
                  <p className="text-[#888]" style={{ fontSize: '0.875rem', lineHeight: 1.55 }}>
                    {panel.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── Overview ─────────────────── */

function TlamatiniOverview() {
  const sectionRef = useRef<HTMLElement>(null);
  const t = useT();
  const o = t.tlamatini.overview;
  const edition = useEdition();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const items = el.querySelectorAll('.reveal-item');
    gsap.to(items, {
      opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 80%' },
    });
    return () => {
      ScrollTrigger.getAll().forEach(t => {
        if (t.trigger === el) t.kill();
      });
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="overview"
      className="max-w-[1200px] mx-auto px-6"
      style={{ padding: 'clamp(80px, 10vh, 120px) 1.5rem' }}
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div>
          <span className="section-label reveal-item block mb-4">{o.label}</span>
          <h2
            className="reveal-item font-bold mb-6"
            style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)' }}
          >
            {o.title}
          </h2>
          <p className="reveal-item text-[#888] mb-4" style={{ fontSize: '1rem', lineHeight: 1.65 }}>
            <strong style={{ color: '#f0f0f0' }}>{o.p1Strong}</strong>{o.p1Rest}
          </p>
          <p className="reveal-item text-[#888] mb-6" style={{ fontSize: '1rem', lineHeight: 1.65 }}>
            {o.p2}
          </p>
          <div className="reveal-item flex items-center gap-4 flex-wrap">
            <a
              href={edition.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="xaiht-btn xaiht-btn-filled"
            >
              <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
              </svg>
              {t.edition.source}
            </a>
          </div>
        </div>
        <div className="reveal-item">
          <img
            src="/images/tlamatini/realistic-tlamatini.webp"
            alt="Tlamatini RAG System"
            width={2816}
            height={1536}
            className="w-full rounded-lg object-cover"
            style={{ border: '1px solid #222', maxHeight: '400px' }}
          />
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── Features ─────────────────── */

function TlamatiniFeatures() {
  const sectionRef = useRef<HTMLElement>(null);
  const t = useT();
  const f = t.tlamatini.features;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const items = el.querySelectorAll('.reveal-item');
    gsap.to(items, {
      opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 80%' },
    });
    return () => {
      ScrollTrigger.getAll().forEach(t => {
        if (t.trigger === el) t.kill();
      });
    };
  }, []);

  const featureImages: Record<string, string> = {
    security: '/images/tlamatini/realistic-tlamatini.webp',
    netspeed: '/images/tlamatini/tlamatini-drawings.webp',
    creative_engines: '/images/tlamatini/agentic-advisor.mp4',
    embedded: '/images/tlamatini/lets-make-magic.mp4',
    voice_vision: '/images/tlamatini/torso-tlamatini.webp',
    documents: '/images/tlamatini/tlamatini-and-kyber.mp4',
    multi_turn: '/images/feature-chat.webp',
    visual_workflows: '/images/feature-workflow.webp',
    external_mcps: '/images/feature-agents.webp',
    acpx_skills: '/images/feature-agents.webp',
    research_rag: '/images/artifact-rag.webp',
    database: '/images/feature-chat.webp',
    windows_delivery: '/images/feature-agents.webp',
    torrenter: '/images/feature-workflow.webp',
  };
  const features = f.items.map((item) => ({ ...item, image: featureImages[item.id] }));

  return (
    <section
      ref={sectionRef}
      id="features"
      style={{ background: '#0d0d0d', padding: 'clamp(80px, 10vh, 120px) 0' }}
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <span className="section-label reveal-item block mb-4">{f.label}</span>
        <h2
          className="reveal-item font-bold mb-10"
          style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)' }}
        >
          {f.title}
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {features.map((feature) => (
            <div key={feature.id} className="reveal-item xaiht-card overflow-hidden" style={{ padding: 0 }}>
              {feature.image.endsWith('.mp4') ? (
                <video
                  src={feature.image}
                  className="w-full h-48 object-cover"
                  style={{ borderBottom: '1px solid #222' }}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                />
              ) : (
                <img
                  src={feature.image}
                  alt={feature.title}
                  className="w-full h-48 object-cover"
                  style={{ borderBottom: '1px solid #222' }}
                />
              )}
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-2" style={{ color: '#f0f0f0' }}>
                  {feature.title}
                </h3>
                <p className="text-[#888]" style={{ fontSize: '0.9375rem', lineHeight: 1.6 }}>
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── Installation ─────────────────── */

function InstallationText({ children }: { children: string }) {
  return (
    <div className="min-w-0 text-sm leading-relaxed text-[#aaa] [overflow-wrap:anywhere]">
      <ReactMarkdown components={{
        p: ({ children }) => <p className="mb-4 last:mb-0">{children}</p>,
        ol: ({ children }) => <ol className="list-decimal pl-5 space-y-3 mb-4">{children}</ol>,
        strong: ({ children }) => <strong className="font-medium text-[#f0f0f0]">{children}</strong>,
        a: ({ children, href }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-[#c9a96e] underline underline-offset-4 hover:text-[#e0c998] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#40c4b4]">{children}</a>,
        pre: ({ children }) => <pre className="my-4 p-4 rounded-lg overflow-x-auto border border-[#222] bg-[#0d0d0d] text-[#c9a96e] text-xs sm:text-sm leading-relaxed">{children}</pre>,
        code: ({ children }) => <code className="font-mono">{children}</code>,
      }}>{children}</ReactMarkdown>
    </div>
  );
}

function TlamatiniInstallation() {
  const sectionRef = useRef<HTMLElement>(null);
  const t = useT();
  const inst = t.tlamatini.installation;
  const { lang } = useLanguage();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const items = el.querySelectorAll('.reveal-item');
    gsap.to(items, {
      opacity: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 80%' },
    });
    return () => {
      ScrollTrigger.getAll().forEach(t => {
        if (t.trigger === el) t.kill();
      });
    };
  }, []);

  const stepCode = installationSteps(lang);
  const steps = inst.steps.map((step) => ({ ...step, code: stepCode[step.id] }));

  return (
    <section
      ref={sectionRef}
      id="installation"
      className="max-w-[1200px] mx-auto px-6"
      style={{ padding: 'clamp(80px, 10vh, 120px) 1.5rem' }}
    >
      <span className="section-label reveal-item block mb-4">{inst.label}</span>
      <h2
        className="reveal-item font-bold mb-8"
        style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)' }}
      >
        {inst.title}
      </h2>
      <p className="reveal-item text-[#888] mb-8 max-w-2xl" style={{ fontSize: '1rem', lineHeight: 1.65 }}>
        {inst.desc}
      </p>
      <SetupVideo featured />
      <EditionDetails />
      <CompanionDownload />
      <div className="space-y-8">
        {steps.map((step, i) => (
          <div key={step.id} className="reveal-item">
            <div className="flex items-center gap-3 mb-2">
              <span
                className="font-mono text-xs font-medium w-6 h-6 rounded-full flex items-center justify-center"
                style={{ background: '#c9a96e20', color: '#c9a96e' }}
              >
                {i + 1}
              </span>
              <span className="text-sm font-medium" style={{ color: '#f0f0f0' }}>
                {step.label}
              </span>
            </div>
            <div className="ml-9 min-w-0"><InstallationText>{step.code}</InstallationText></div>
          </div>
        ))}
      </div>
      <div className="mt-8 space-y-4">
        <details className="border-t border-[#222] pt-4">
          <summary className="cursor-pointer text-sm text-[#c9a96e] py-2">{inst.developer}</summary>
          <div className="mt-3"><InstallationText>{developerInstallation(lang)}</InstallationText></div>
        </details>
        <details className="border-t border-[#222] pt-4">
          <summary className="cursor-pointer text-sm text-[#c9a96e] py-2">{inst.optionalTorrenter}</summary>
          <div className="mt-3"><InstallationText>{stepCode.configure_torrenter}</InstallationText></div>
        </details>
      </div>
    </section>
  );
}

/* ─────────────────── Agents ─────────────────── */

function TlamatiniAgents() {
  const sectionRef = useRef<HTMLElement>(null);
  const t = useT();
  const ag = t.tlamatini.agents;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const items = el.querySelectorAll('.reveal-item');
    gsap.to(items, {
      opacity: 1, y: 0, duration: 0.6, stagger: 0.05, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 75%' },
    });
    return () => {
      ScrollTrigger.getAll().forEach(t => {
        if (t.trigger === el) t.kill();
      });
    };
  }, []);

  const groupColors = [
    '#c9a96e', '#7a9e8e', '#9e9e9e', '#8a9ec7', '#7a9e8e',
    '#c9a96e', '#c79e7a', '#b08cc7', '#c9a96e',
  ];
  const { featured, groups } = presentAgents(ag);
  const agentGroups = groups.map((group, index) => ({
    ...group,
    color: groupColors[index] ?? '#9e9e9e',
  }));

  return (
    <section
      ref={sectionRef}
      id="agents"
      style={{ background: '#0d0d0d', padding: 'clamp(80px, 10vh, 120px) 0' }}
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <span className="section-label reveal-item block mb-4">{ag.label}</span>
        <h2
          className="reveal-item font-bold mb-4"
          style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)' }}
        >
          {ag.title}
        </h2>
        <KyberSpotlight featured={featured} />
        <p className="reveal-item text-[#888] mb-10 max-w-2xl" style={{ fontSize: '1rem', lineHeight: 1.65 }}>
          {ag.desc}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agentGroups.map((group, index) => (
            <div key={index} className="reveal-item xaiht-card" style={{ padding: '1.5rem' }}>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-2 h-2 rounded-full" style={{ background: group.color }} />
                <h3 className="text-sm font-semibold" style={{ color: '#f0f0f0' }}>
                  {group.category}
                </h3>
              </div>
              <div className="space-y-2">
                {group.agents.map((agent) => (
                  <div
                    key={agent.name}
                    className="flex flex-wrap items-start gap-x-2 gap-y-0.5"
                  >
                    <code
                      className="text-[11px] shrink-0 mt-0.5"
                      style={{
                        color: group.color,
                        fontFamily: "'IBM Plex Mono', monospace",
                      }}
                    >
                      {agent.name}
                    </code>
                    <span className="min-w-0 grow basis-32 text-[11px] text-[#aaa] [overflow-wrap:anywhere]">{agent.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────── Tech Stack ─────────────────── */

function TlamatiniTechStack() {
  const sectionRef = useRef<HTMLElement>(null);
  const tech = useT().tlamatini.techStack;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const items = el.querySelectorAll('.reveal-item');
    gsap.to(items, {
      opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 80%' },
    });
    return () => {
      ScrollTrigger.getAll().forEach(t => {
        if (t.trigger === el) t.kill();
      });
    };
  }, []);

  const stack = tech.groups;

  return (
    <section
      ref={sectionRef}
      className="max-w-[1200px] mx-auto px-6"
      style={{ padding: 'clamp(80px, 10vh, 120px) 1.5rem' }}
    >
      <span className="section-label reveal-item block mb-4">{tech.label}</span>
      <h2
        className="reveal-item font-bold mb-8"
        style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)' }}
      >
        {tech.title}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {stack.map((group, index) => (
          <div key={index} className="reveal-item xaiht-card" style={{ padding: '1.5rem' }}>
            <h3 className="text-sm font-semibold mb-3" style={{ color: '#c9a96e' }}>
              {group.category}
            </h3>
            <ul className="space-y-1.5">
              {group.items.map((item) => (
                <li key={item} className="text-[#888] text-sm flex items-center gap-2">
                  <span className="w-1 h-1 rounded-full bg-[#444]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
