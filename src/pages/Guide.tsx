// Phone tutor — Angela López Mendoza · XAIHT
//
// One picture, one order, one button. The page watches the PC's connection and
// moves on by itself; a person confirms only what the website cannot see.
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Volume2 } from 'lucide-react';
import Link from '@/components/LocalizedLink';
import Navigation from '@/components/Navigation';
import RcAccessGate from '@/components/RcAccessGate';
import TutorMoon from '@/components/TutorMoon';
import TutorPicture from '@/components/TutorPicture';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/i18n/context';
import { editions } from '@/i18n/editions';
import { tutorCopy, type StepCopy } from '@/i18n/tutor';
import { delay, newRequestId, object } from '@/lib/remote-chat';
import { tlachihuaniRelease } from '@/lib/tlachihuani-release';
import { trpc } from '@/lib/trpc';
import { livePc, noMarks, oldPcs, readAnswer, tutorStage, tutorStep, type Marks, type PcAnswer, type TutorState, type TutorStep } from '@/lib/tutor';
import { tutorQr } from '@/lib/tutor-qr';
import { Paths } from '@contracts/constants';
import './Guide.css';

const onPhone = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
/** The steps done in a window of the PC, confirmed by the person or seen by the website. */
const inWindow = new Set<TutorStep>(['xt', 'services', 'runtime', 'server', 'account', 'link', 'connect', 'paste', 'accounts', 'tick']);
/** The person may not find these windows; the way back is the XT icon. */
const canBeLost = new Set<TutorStep>(['services', 'runtime', 'server', 'link', 'connect', 'paste', 'accounts', 'tick']);

export default function Guide() {
  const { isAuthenticated, isLoading, user } = useAuth({ redirectOnUnauthenticated: true });
  const { lang } = useLanguage();
  const c = tutorCopy[lang];
  return <div className="guide-page"><Navigation dark />
    {!isLoading && isAuthenticated && user && <RcAccessGate waiting={gate => {
      const copy = gate.revoked ? c.closed : gate.asked ? c.asked : c.ask;
      return <Shell stage={0} copy={copy} rule={copy.go ? c.rule : c.waiting}>
        {!gate.revoked && (gate.signInAgain
          ? <a className="guide-yellow" href={Paths.oauthStart}>{c.ask.go}</a>
          : !gate.asked && <button type="button" className="guide-yellow" disabled={gate.busy} onClick={gate.ask}>{c.ask.go}</button>)}
        {gate.failed && <p role="alert">{c.failed}</p>}
      </Shell>;
    }}><Tutor userId={user.id} /></RcAccessGate>}
  </div>;
}

function Shell({ stage, copy, rule, picture, children }: { stage: number; copy: StepCopy; rule: string; picture?: ReactNode; children?: ReactNode }) {
  const { lang } = useLanguage();
  const c = tutorCopy[lang];
  const speech = 'speechSynthesis' in window;
  useEffect(() => () => { if (speech) window.speechSynthesis.cancel(); }, [speech, copy.say]);
  const read = () => {
    const words = new SpeechSynthesisUtterance([copy.say, copy.help].filter(Boolean).join(' '));
    words.lang = lang === 'es' ? 'es-MX' : 'en-US'; words.rate = 0.9;
    window.speechSynthesis.cancel(); window.speechSynthesis.speak(words);
  };
  return <main className="guide" data-testid="guide">
    <header className="guide-top">
      <TutorMoon lit={(stage + 1) / 5} size={56} />
      <ol className="guide-stages" aria-label={c.stage(stage + 1)}>
        {c.stages.map((name, index) => <li key={name} data-state={index < stage ? 'done' : index === stage ? 'now' : 'later'}
          aria-current={index === stage ? 'step' : undefined}><i>{index < stage ? '✓' : index + 1}</i><span>{name}</span></li>)}
      </ol>
    </header>
    <section className="guide-card">
      <h1 aria-live="polite">{copy.say}</h1>
      {picture}
      <div className="guide-actions">{children}</div>
      {copy.help && <p className="guide-help">{copy.help}</p>}
      <p className="guide-rule">{rule}</p>
      {speech && <button type="button" className="guide-listen" onClick={read}><Volume2 size={20} aria-hidden="true" />{c.listen}</button>}
    </section>
  </main>;
}

/** Asks the connected PC which accounts may answer. One question at a time: an unanswered one is kept, not repeated. */
function usePcAnswer(computerId: number | null, online: boolean): PcAnswer {
  const utils = trpc.useUtils();
  const asked = useRef<{ computerId: number; requestId: string } | null>(null);
  const query = useQuery<PcAnswer>({
    queryKey: ['rcApprovedAccounts', computerId, 'tutor'], enabled: computerId !== null && online, retry: false,
    refetchOnWindowFocus: 'always', refetchInterval: current => current.state.data === 'ready' ? 30_000 : 6000,
    queryFn: async ({ signal }): Promise<PcAnswer> => {
      if (computerId === null) return 'asking';
      if (asked.current?.computerId !== computerId) {
        const requestId = newRequestId();
        await utils.client.rcCommands.send.mutate({ computerId, requestId, operation: 'accounts.list', payload: {} });
        asked.current = { computerId, requestId };
      }
      const until = Date.now() + 15_000;
      while (Date.now() < until) {
        const reply = await utils.client.rcCommands.get.query(asked.current);
        if (reply?.status === 'completed') {
          asked.current = null;
          return reply.response?.ok ? readAnswer(reply.response.result) : 'server-off';
        }
        if (!reply || reply.status === 'expired') { asked.current = null; return 'silent'; }
        if (object(reply.response?.result).relay_state === 'reconnecting') return 'server-off';
        await delay(700, signal);
      }
      return 'silent';
    },
  });
  return query.data ?? (query.isError ? 'silent' : 'asking');
}

function loadMarks(key: string): Marks {
  try {
    const saved = object(JSON.parse(sessionStorage.getItem(key) ?? '{}'));
    return Object.fromEntries(Object.keys(noMarks).map(name => [name, saved[name] === true])) as Marks;
  } catch { return noMarks; }
}

function Tutor({ userId }: { userId: number }) {
  const { lang } = useLanguage();
  const c = tutorCopy[lang];
  const store = `xaiht-tutor-${userId}`;
  const [marks, setMarks] = useState<Marks>(() => loadMarks(store));
  const [phone, setPhone] = useState(onPhone);
  const [made, setMade] = useState<{ id: number; key: string } | null>(null);
  const [byHand, setByHand] = useState(false);
  const [hint, setHint] = useState(false);
  const [spanish, setSpanish] = useState(lang === 'es');
  const utils = trpc.useUtils();
  const computers = trpc.rc.computers.useQuery(undefined, { refetchInterval: 2500, refetchOnWindowFocus: 'always' });
  const pcs = computers.data ?? [];
  const live = livePc(pcs);
  const answer = usePcAnswer(live?.id ?? null, !!live);
  const add = trpc.rc.addComputer.useMutation({
    onSuccess: data => { setMade({ id: data.computer.id, key: data.key }); setByHand(false); void utils.rc.computers.invalidate(); },
  });

  // A finished key must not wait in memory once its PC is connected.
  const key = made && !pcs.find(pc => pc.id === made.id)?.everConnected ? made.key : null;
  const state: TutorState = { phone, pcs, hasKey: key !== null, answer: live ? answer : 'asking', marks };
  const step = tutorStep(state);
  const copy = c.steps[step];
  const mark = useCallback((change: Partial<Marks>) => setMarks(current => ({ ...current, ...change })), []);
  useEffect(() => { try { sessionStorage.setItem(store, JSON.stringify(marks)); } catch { /* The tutor works without it. */ } }, [marks, store]);
  useEffect(() => {
    if (!hint) return;
    const timer = setTimeout(() => setHint(false), 5000);
    return () => clearTimeout(timer);
  }, [hint]);

  if (computers.isPending) return <p role="status" className="guide-loading">{c.loading}</p>;

  const did: Partial<Record<TutorStep, Partial<Marks>>> = {
    xt: { panel: true }, services: { services: true, link: false }, runtime: { link: false }, link: { link: true, connect: false, accounts: false },
    connect: { connect: true }, accounts: { accounts: true }, account: { account: true, empty: false, accounts: false },
    ...(live ? {} : { server: { server: true } }),
  };
  const next = did[step];
  const copyKey = async () => {
    try { await navigator.clipboard.writeText(key ?? ''); setByHand(false); mark({ copied: true }); }
    catch { setByHand(true); }
  };
  const edition = editions[spanish ? 'es' : 'en'];
  const localTlamatini = `http://127.0.0.1:${spanish ? 8052 : 8000}/agent/remote-controller/`;
  const old = oldPcs(pcs, computers.dataUpdatedAt, key ? made?.id : null);
  const watching = !next && !copy.go;

  return <Shell stage={tutorStage(state)} copy={copy}
    rule={inWindow.has(step) ? next ? c.rulePicture : c.ruleWatch : watching ? c.waiting : c.rule}
    picture={inWindow.has(step)
      ? <button type="button" className="guide-picture" aria-label={copy.say} onClick={() => setHint(true)}><TutorPicture step={step} lang={spanish ? 'es' : 'en'} /></button>
      : <div className="guide-picture" aria-hidden="true"><TutorPicture step={step} lang={lang} /></div>}>
    <span hidden data-testid="guide-step">{step}</span>
    {hint && inWindow.has(step) && <p role="status" className="guide-hint">{c.notHere}</p>}

    {step === 'programs' && <>
      <div className="guide-downloads">
        <a className="guide-plain" href={edition.installerUrl}>{c.getTlamatini}</a>
        <a className="guide-plain" href={tlachihuaniRelease.installerUrl}>{c.getTlachihuani}</a>
        <Link className="guide-small" to="/tlachihuani#setup">{c.howInstall}</Link>
      </div>
      <button type="button" className="guide-yellow" onClick={() => mark({ programs: true })}>{copy.go}</button>
    </>}
    {(step === 'account' || step === 'open') && <>
      {!phone && <a className="guide-plain" href={localTlamatini} target="_blank" rel="noopener noreferrer">{c.openTlamatini}</a>}
      {!phone && <button type="button" className="guide-small" onClick={() => setSpanish(value => !value)}>{spanish === (lang === 'es') ? c.otherEdition : `${edition.repository} ✓`}</button>}
    </>}
    {step === 'key' && <button type="button" className="guide-yellow" disabled={add.isPending}
      onClick={() => add.mutate({ name: c.keyName, replaceUnused: true })}>{copy.go}</button>}
    {step === 'key' && add.isError && <p role="alert">{c.failed} {add.error.message}</p>}
    {step === 'copy' && <button type="button" className="guide-yellow" onClick={() => void copyKey()}>{copy.go}</button>}
    {byHand && step === 'copy' && key && <div className="guide-by-hand"><p>{c.keyByHand}</p><code>{key}</code>
      <button type="button" className="guide-green" onClick={() => mark({ copied: true })}>{c.did} ✓</button></div>}
    {step === 'done' && <>
      <Link className="guide-yellow" to="/tlamatini-rc">{copy.go}</Link>
      {!phone && <figure className="guide-qr"><svg viewBox={`-2 -2 ${tutorQr.size + 4} ${tutorQr.size + 4}`} role="img" aria-label={tutorQr.address} shapeRendering="crispEdges">
        <rect x="-2" y="-2" width={tutorQr.size + 4} height={tutorQr.size + 4} fill="#fff" /><path d={tutorQr.path} fill="#000" /></svg>
        <figcaption>{c.phoneTitle}</figcaption></figure>}
      <p className="guide-fine">{c.privacy}</p>
    </>}
    {next && <button type="button" className="guide-green" data-testid="guide-did" onClick={() => mark(next)}>{c.did} ✓</button>}

    {step === 'paste' && <button type="button" className="guide-small" onClick={() => mark({ copied: false })}>{c.again}</button>}
    {step === 'tick' && <button type="button" className="guide-small" onClick={() => mark({ empty: true })}>{c.emptyList}</button>}
    {canBeLost.has(step) && <button type="button" className="guide-small"
      onClick={() => mark({ panel: false, services: false, link: false, connect: false, accounts: false })}>{c.lost}</button>}
    {step === 'wake' && !phone && <button type="button" className="guide-small" onClick={() => mark({ another: true })}>{c.another}</button>}
    {step === 'pc' && <button type="button" className="guide-small" onClick={() => setPhone(false)}>{c.onPc}</button>}
    {computers.isError && <p role="alert">{c.failed} <button type="button" className="guide-small" onClick={() => void computers.refetch()}>{c.retry}</button></p>}
    {old.length > 0 && (step === 'done' || step === 'wake' || step === 'programs') && <OldPcs pcs={old} />}
  </Shell>;
}

function OldPcs({ pcs }: { pcs: ReturnType<typeof oldPcs> }) {
  const { lang } = useLanguage();
  const c = tutorCopy[lang].old;
  const queryClient = useQueryClient();
  const utils = trpc.useUtils();
  const [asking, setAsking] = useState(false);
  const [failed, setFailed] = useState(false);
  const remove = trpc.rc.removeComputer.useMutation();
  // Only the PCs on this list when the person said yes are erased.
  const erase = async () => {
    setFailed(false);
    try { for (const pc of pcs) await remove.mutateAsync({ id: pc.id }); setAsking(false); }
    catch { setFailed(true); }
    await utils.rc.invalidate();
    await queryClient.invalidateQueries({ queryKey: ['rcApprovedAccounts'] });
  };
  return <section className="guide-old" data-testid="guide-old">
    <h2>{c.title(pcs.length)}</h2>
    <ul>{pcs.map(pc => <li key={pc.id}><b>{pc.name}</b> {pc.lastSeenAt
      ? `${c.seen} ${new Date(pc.lastSeenAt).toLocaleDateString(lang === 'es' ? 'es-MX' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}` : c.never}</li>)}</ul>
    {!asking ? <button type="button" className="guide-plain" onClick={() => setAsking(true)}>{c.erase}</button> : <>
      <p>{c.sure}</p>
      <div className="guide-downloads"><button type="button" className="guide-red" disabled={remove.isPending} onClick={() => void erase()}>{remove.isPending ? c.erasing : c.yes}</button>
        <button type="button" className="guide-plain" disabled={remove.isPending} onClick={() => setAsking(false)}>{c.no}</button></div></>}
    {failed && <p role="alert">{tutorCopy[lang].failed}</p>}
  </section>;
}
