// Tlamatini-RC on xaiht.org — Angela López Mendoza · XAIHT
//
// Signed-in page. Tlamatini-RC is by invitation, so the page first asks the
// server whether this account may use it (rc.access):
//
//   - not invited, or paused: the page says why and what to do next;
//   - invited but not yet agreed to the current terms: the page shows them;
//   - ready: the page shows each computer connected through Tlachihuani and
//     whether it is online right now, creates the key that connects a
//     computer, lets the member talk to Tlamatini on it, and sends diagnostic
//     JSON messages that Tlachihuani writes to Tlachihuani.log.
//
// The server checks access on every request; this page only explains it. If
// access ends while the page is open, the next refused request brings the
// explanation back.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import Navigation from '@/components/Navigation';
import Link from '@/components/LocalizedLink';
import { useAuth } from '@/hooks/useAuth';
import { useT, useLanguage } from '@/i18n/context';
import RemoteChat from '@/components/RemoteChat';
import { trpc } from '@/lib/trpc';
import {
  RC_LEVELS, RC_LIMITS, RC_TARGETS, RC_TERMS_VERSION, RC_TTL_MINUTES, RC_TYPES, buildRcPayload,
  type RcLevel, type RcTarget, type RcType,
} from '@contracts/rc';

const card = 'rounded-lg border border-[#222] bg-[#111] p-6';
const field = 'w-full rounded-md border border-[#333] bg-[#0d0d0d] px-3 py-2 text-[#f0f0f0] outline-none focus:border-[#c9a96e]';
const label = 'mb-1 block text-sm text-[#aaa]';

function time(value: Date | string | null | undefined): string {
  if (!value) return '';
  return new Date(value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

type Failure = { data?: { code?: string } | null };

// The tRPC code of a refused request, such as FORBIDDEN.
function codeOf(error: Failure | null | undefined): string | undefined {
  return error?.data?.code;
}

// A request refused because access ended is not retried: the page asks again
// whether this account may use Tlamatini-RC instead.
function retryUnlessForbidden(failureCount: number, error: Failure): boolean {
  return codeOf(error) !== 'FORBIDDEN' && failureCount < 3;
}

const smallButton = { fontSize: '0.95rem', padding: '0.5rem 1rem' };

function Page({ testId, children }: { testId: string; children: ReactNode }) {
  return (
    <div className="min-h-screen" style={{ background: '#0a0a0a', color: '#f0f0f0' }}>
      <Navigation />
      <main className="mx-auto max-w-6xl px-6 pb-16 pt-28" data-testid={testId}>
        <span className="font-mono text-xs uppercase tracking-[0.15em]" style={{ color: '#c9a96e' }}>Tlamatini-RC</span>
        {children}
      </main>
    </div>
  );
}

export default function TlamatiniRC() {
  const { user, isAuthenticated, isLoading, logout } = useAuth({ redirectOnUnauthenticated: true });
  const g = useT().rc.gate;
  const access = trpc.rc.access.useQuery(undefined, { enabled: isAuthenticated, retry: false });

  if (isLoading || !isAuthenticated || !user) {
    return <div className="min-h-screen" style={{ background: '#0a0a0a' }}><Navigation /></div>;
  }

  if (!access.data) {
    return (
      <Page testId="rc-gate">
        <div className={`${card} mt-4 max-w-2xl`}>
          {access.isError ? (
            <>
              <p className="mb-4 text-[#ccc]" role="alert">{g.error}</p>
              <button type="button" className="xaiht-btn xaiht-btn-outline" style={smallButton}
                disabled={access.isFetching} onClick={() => void access.refetch()}>{g.checkAgain}</button>
            </>
          ) : <p className="text-[#aaa]" role="status">{g.checking}</p>}
        </div>
      </Page>
    );
  }

  const state = access.data;
  if (!state.ready) {
    if (state.status === 'needs_consent') {
      return <Page testId="rc-terms"><TermsGate changed={state.consentedAt !== null} /></Page>;
    }
    return (
      <Page testId="rc-gate">
        <AccessGate paused={state.status === 'suspended'} email={state.email} checking={access.isFetching}
          onCheck={() => void access.refetch()} onSignOut={logout} />
      </Page>
    );
  }

  return <RcWorkspace userId={user.id} userName={user.name ?? null} admin={state.admin} />;
}

function AccessGate({ paused, email, checking, onCheck, onSignOut }: {
  paused: boolean; email: string | null; checking: boolean; onCheck: () => void; onSignOut: () => void;
}) {
  const g = useT().rc.gate;
  return (
    <div className="mt-2 max-w-2xl" data-status={paused ? 'suspended' : 'not_invited'}>
      <h1 className="mb-4 text-3xl font-bold">{paused ? g.pausedTitle : g.invitedTitle}</h1>
      <div className={card}>
        <p className="mb-4 leading-relaxed text-[#ccc]">{paused ? g.pausedBody : g.invitedBody}</p>
        <p className="mb-5 text-sm text-[#aaa]" data-testid="rc-gate-account">
          {email ? <>{g.signedInAs} <strong className="break-all text-[#f0f0f0]">{email}</strong></> : g.noEmail}
        </p>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="xaiht-btn xaiht-btn-outline" style={smallButton}
            disabled={checking} onClick={onCheck}>{g.checkAgain}</button>
          <button type="button" className="xaiht-btn xaiht-btn-filled" style={smallButton}
            onClick={onSignOut}>{g.signOut}</button>
        </div>
      </div>
    </div>
  );
}

function TermsGate({ changed }: { changed: boolean }) {
  const g = useT().rc.gate;
  const utils = trpc.useUtils();
  const [agreed, setAgreed] = useState(false);
  const consent = trpc.rc.consent.useMutation({
    onSuccess: async () => { await utils.rc.access.invalidate(); },
    // Access may have ended meanwhile; asking again shows the reason.
    onError: (error) => { if (codeOf(error) === 'FORBIDDEN') void utils.rc.access.invalidate(); },
  });
  const canAccept = agreed && !consent.isPending;
  return (
    <div className="mt-2 max-w-2xl">
      <h1 className="mb-4 text-3xl font-bold">{g.termsTitle}</h1>
      <div className={card}>
        {changed && <p className="mb-4 rounded-md border border-[#d9a05b] p-3 text-sm text-[#d9a05b]">{g.termsChanged}</p>}
        <p className="mb-3 leading-relaxed text-[#ddd]" data-testid="rc-terms-text">{g.terms}</p>
        <p className="mb-5 text-sm text-[#aaa]">{g.deleteSooner}</p>
        <label className="mb-5 flex cursor-pointer items-start gap-3 text-sm" htmlFor="rc-terms-agree">
          <input id="rc-terms-agree" type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-[#c9a96e]"
            checked={agreed} data-testid="rc-terms-agree" onChange={(event) => setAgreed(event.target.checked)} />
          <span>{g.agree}</span>
        </label>
        <div className="flex flex-wrap items-center gap-4">
          <button type="button" className="xaiht-btn xaiht-btn-filled" data-testid="rc-terms-accept"
            disabled={!canAccept} style={{ ...smallButton, opacity: canAccept ? 1 : 0.5 }}
            onClick={() => consent.mutate({ termsVersion: RC_TERMS_VERSION })}>{consent.isPending ? g.accepting : g.accept}</button>
          <span className="text-xs text-[#666]">{g.termsVersion}: {RC_TERMS_VERSION}</span>
        </div>
        {consent.error && <p className="mt-4 text-sm text-[#c97a6e]" role="alert">{consent.error.message}</p>}
      </div>
    </div>
  );
}

function RcWorkspace({ userId, userName, admin }: { userId: number; userName: string | null; admin: boolean }) {
  const t = useT();
  const { lang } = useLanguage();
  const r = t.rc;
  const utils = trpc.useUtils();
  const computers = trpc.rc.computers.useQuery(undefined, { refetchInterval: 3000, retry: retryUnlessForbidden });
  const messages = trpc.rc.messages.useQuery(undefined, { refetchInterval: 2000, retry: retryUnlessForbidden });

  // Access can end while the page is open (the administrator paused it, or
  // the terms changed). Asking again replaces this page with the reason.
  const forbidden = codeOf(computers.error) === 'FORBIDDEN' || codeOf(messages.error) === 'FORBIDDEN';
  useEffect(() => {
    if (forbidden) void utils.rc.access.invalidate();
  }, [forbidden, utils]);
  const recheck = (error: Failure) => {
    if (codeOf(error) === 'FORBIDDEN') void utils.rc.access.invalidate();
  };

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const [computerId, setComputerId] = useState<number | null>(null);
  const [chatPending, setChatPending] = useState(false);
  const [target, setTarget] = useState<RcTarget>('tlachihuani');
  const [type, setType] = useState<RcType>('text');
  const [level, setLevel] = useState<RcLevel>('info');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [ttl, setTtl] = useState<number>(60);
  const [newName, setNewName] = useState('');
  const [newKey, setNewKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const list = useMemo(() => computers.data ?? [], [computers.data]);
  // Connectivity changes must never switch the computer behind an unsent draft.
  const chosen = computerId === null ? list[0] ?? null : list.find((c) => c.id === computerId) ?? null;

  const add = trpc.rc.addComputer.useMutation({
    onSuccess: async (data) => {
      setNewKey(data.key); setCopied(false); setNewName('');
      await utils.rc.computers.invalidate();
      setComputerId(current => current ?? data.computer.id);
    },
    onError: (error) => { setNotice(error.message); recheck(error); },
  });
  const remove = trpc.rc.removeComputer.useMutation({
    onSuccess: async () => { await utils.rc.invalidate(); },
    onError: (error) => { setNotice(error.message); recheck(error); },
  });
  const send = trpc.rc.send.useMutation({
    onSuccess: async () => {
      setNotice(r.sent); setMessage(''); setSubject('');
      await utils.rc.messages.invalidate();
    },
    onError: (error) => { setNotice(error.message); recheck(error); },
  });

  const preview = useMemo(() => {
    const sentAt = new Date(now);
    return buildRcPayload({
      id: null, sentAt, expiresAt: new Date(now + ttl * 60_000),
      from: { userId, name: userName },
      computer: { id: chosen?.id ?? 0, name: chosen?.name ?? '' },
      target, type, level, subject, message,
    });
  }, [now, ttl, userId, userName, chosen, target, type, level, subject, message]);

  const canSend = chosen !== null && message.trim().length > 0 && !send.isPending;

  return (
    <Page testId="rc-page">
      <div className="mb-3 mt-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h1 className="text-3xl font-bold">{r.title}</h1>
        {admin && <Link to="/tlamatini-rc/admin" className="text-sm hover:underline" style={{ color: '#c9a96e' }}
          data-testid="rc-manage">{r.manage}</Link>}
      </div>
      <p className="mb-2 max-w-3xl text-[#999]">{lang === 'es'
        ? 'Envía instrucciones a Tlamatini en tu computadora y recibe sus respuestas aquí. Elige una cuenta autorizada y conserva el control de las acciones que requieren tu permiso.'
        : 'Send prompts to Tlamatini on your computer and receive her answers here. Choose an approved account and stay in control of actions that need your permission.'}</p>
      <p className="mb-8 max-w-3xl text-xs text-[#777]" data-testid="rc-retention">{r.retention}</p>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <section className="flex flex-col gap-6">
          <div className={card} data-testid="rc-computers">
            <h2 className="mb-4 text-lg font-semibold">{r.computersTitle}</h2>
            {list.length === 0 && <p className="text-sm text-[#888]">{r.noComputers}</p>}
            <ul className="flex flex-col gap-3">
              {list.map((c) => {
                const seenAgo = c.lastSeenAt ? Math.max(0, Math.round((now - new Date(c.lastSeenAt).getTime()) / 1000)) : null;
                return (
                  <li key={c.id} className="rounded-md border border-[#2a2a2a] p-3" data-testid={`rc-computer-${c.id}`}
                    data-online={c.online ? 'true' : 'false'}>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2">
                        <span aria-hidden="true" className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ background: c.online ? '#3ecf8e' : '#555', boxShadow: c.online ? '0 0 8px #3ecf8e' : 'none' }} />
                        <span className="truncate font-medium">{c.name}</span>
                      </div>
                      <span className="shrink-0 text-sm" style={{ color: c.online ? '#3ecf8e' : '#888' }} data-testid="rc-online-label">
                        {c.online ? r.online : c.everConnected ? r.offline : r.neverConnected}
                      </span>
                    </div>
                    <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs text-[#888]">
                      <dt>{r.lastSeen}</dt><dd>{seenAgo === null ? r.never : `${time(c.lastSeenAt)} (${seenAgo}${r.secondsAgo})`}</dd>
                      {c.hostName && <><dt>{r.host}</dt><dd>{c.hostName}</dd></>}
                      {c.clientVersion && <><dt>{r.version}</dt><dd>{c.clientVersion}</dd></>}
                      {c.lastIp && <><dt>{r.address}</dt><dd>{c.lastIp}</dd></>}
                      <dt>{r.key}</dt><dd className="font-mono">…{c.keyHint}</dd>
                    </dl>
                    <button type="button" className="mt-2 text-xs text-[#c97a6e] hover:underline"
                      disabled={chatPending && c.id === chosen?.id}
                      onClick={() => { if (window.confirm(r.removeConfirm)) remove.mutate({ id: c.id }); }}>{r.remove}</button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className={card}>
            <h2 className="mb-4 text-lg font-semibold">{r.addTitle}</h2>
            <form className="flex flex-col gap-3" onSubmit={(event) => {
              event.preventDefault();
              if (newName.trim()) add.mutate({ name: newName.trim() });
            }}>
              <label className={label} htmlFor="rc-new-name">{r.addName}</label>
              <input id="rc-new-name" className={field} value={newName} maxLength={RC_LIMITS.computerName}
                disabled={chatPending}
                placeholder={r.addPlaceholder} onChange={(event) => setNewName(event.target.value)} />
              <button type="submit" className="xaiht-btn xaiht-btn-outline self-start" style={{ fontSize: '1rem' }}
                disabled={!newName.trim() || add.isPending || chatPending}>{r.addButton}</button>
            </form>
            {newKey && (
              <div className="mt-4 rounded-md border border-[#c9a96e] p-3" data-testid="rc-new-key">
                <p className="mb-1 font-semibold" style={{ color: '#c9a96e' }}>{r.keyTitle}</p>
                <code className="block break-all rounded bg-[#0d0d0d] p-2 font-mono text-sm" data-testid="rc-new-key-value">{newKey}</code>
                <p className="mt-2 text-sm text-[#aaa]">{r.keyWarning}</p>
                <div className="mt-3 flex gap-3">
                  <button type="button" className="xaiht-btn xaiht-btn-filled" style={{ fontSize: '0.95rem', padding: '0.5rem 1rem' }}
                    onClick={async () => { await navigator.clipboard.writeText(newKey); setCopied(true); }}>{copied ? r.copied : r.copy}</button>
                  <button type="button" className="xaiht-btn xaiht-btn-outline" style={{ fontSize: '0.95rem', padding: '0.5rem 1rem' }}
                    onClick={() => setNewKey(null)}>{r.done}</button>
                </div>
              </div>
            )}
          </div>
        </section>

        <div className="min-w-0 space-y-6">
        {chosen && <RemoteChat key={chosen.id} computer={chosen} computers={list} onComputerChange={setComputerId} onPendingChange={setChatPending} />}
        <details className={card}>
          <summary className="cursor-pointer font-semibold">{lang === 'es' ? 'Diagnóstico de conexión: mensajes de prueba' : 'Connection diagnostics: test messages'}</summary>
        <section className="mt-5">
          <h2 className="mb-4 text-lg font-semibold">{r.formTitle}</h2>
          <form className="grid gap-4 sm:grid-cols-2" data-testid="rc-form" onSubmit={(event) => {
            event.preventDefault();
            if (!canSend || chosen === null) return;
            setNotice(null);
            send.mutate({ computerId: chosen.id, target, type, level, subject, message, ttlMinutes: ttl });
          }}>
            <div>
              <label className={label} htmlFor="rc-computer">{r.computer}</label>
              <select id="rc-computer" className={field} value={chosen?.id ?? ''} disabled={list.length === 0 || chatPending}
                onChange={(event) => setComputerId(Number(event.target.value))}>
                {list.length === 0 && <option value="">{r.chooseComputer}</option>}
                {list.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.online ? r.online : r.offline}</option>)}
              </select>
            </div>
            <div>
              <label className={label} htmlFor="rc-target">{r.target}</label>
              <select id="rc-target" className={field} value={target} onChange={(event) => setTarget(event.target.value as RcTarget)}>
                {RC_TARGETS.map((value) => <option key={value} value={value}>{r.targets[value]}</option>)}
              </select>
            </div>
            <div>
              <label className={label} htmlFor="rc-type">{r.type}</label>
              <select id="rc-type" className={field} value={type} onChange={(event) => setType(event.target.value as RcType)}>
                {RC_TYPES.map((value) => <option key={value} value={value}>{r.types[value]}</option>)}
              </select>
            </div>
            <div>
              <label className={label} htmlFor="rc-level">{r.level}</label>
              <select id="rc-level" className={field} value={level} onChange={(event) => setLevel(event.target.value as RcLevel)}>
                {RC_LEVELS.map((value) => <option key={value} value={value}>{r.levels[value]}</option>)}
              </select>
            </div>
            <div>
              <label className={label} htmlFor="rc-subject">{r.subject}</label>
              <input id="rc-subject" className={field} value={subject} maxLength={RC_LIMITS.subject}
                onChange={(event) => setSubject(event.target.value)} />
            </div>
            <div>
              <label className={label} htmlFor="rc-ttl">{r.expires}</label>
              <select id="rc-ttl" className={field} value={ttl} onChange={(event) => setTtl(Number(event.target.value))}>
                {RC_TTL_MINUTES.map((value) => <option key={value} value={value}>{r.ttl[value]}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={label} htmlFor="rc-message">{r.message}</label>
              <textarea id="rc-message" name="message" className={`${field} min-h-32 font-mono text-sm`} value={message}
                maxLength={RC_LIMITS.message} placeholder={r.messagePlaceholder} onChange={(event) => setMessage(event.target.value)} />
              <p className="mt-1 text-xs text-[#666]">{r.targetNote}</p>
            </div>
            <div className="sm:col-span-2">
              <span className={label}>{r.preview}</span>
              <pre className="max-h-72 overflow-auto rounded-md border border-[#2a2a2a] bg-[#0d0d0d] p-3 font-mono text-xs text-[#cfc6b4]"
                data-testid="rc-preview">{JSON.stringify(preview, null, 2)}</pre>
            </div>
            <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
              <button type="submit" className="xaiht-btn xaiht-btn-filled" data-testid="rc-send" disabled={!canSend}
                style={{ opacity: canSend ? 1 : 0.5, minWidth: '9rem' }}>{send.isPending ? r.sending : r.send}</button>
              {chosen && !chosen.online && <span className="text-sm text-[#d9a05b]">{r.offlineWarning}</span>}
              {notice && <span className="text-sm text-[#aaa]" data-testid="rc-notice">{notice}</span>}
            </div>
          </form>
        </section>
        </details>
        </div>
      </div>

      <section className={`${card} mt-6`} data-testid="rc-history">
        <h2 className="mb-4 text-lg font-semibold">{r.historyTitle}</h2>
        {(messages.data ?? []).length === 0 ? <p className="text-sm text-[#888]">{r.noHistory}</p> : (
          <ul className="flex flex-col divide-y divide-[#222]">
            {(messages.data ?? []).map((m) => {
              const color = m.status === 'acknowledged' ? '#3ecf8e' : m.status === 'expired' ? '#c97a6e' : '#d9a05b';
              const when = m.status === 'acknowledged' ? m.acknowledgedAt : m.status === 'delivered' ? m.deliveredAt : m.createdAt;
              return (
                <li key={m.id} className="flex flex-col gap-1 py-2 sm:flex-row sm:items-center sm:gap-4" data-testid={`rc-message-${m.id}`}
                  data-status={m.status}>
                  <span className="w-14 shrink-0 font-mono text-xs text-[#666]">#{m.id}</span>
                  <span className="w-24 shrink-0 text-xs text-[#888]">{time(m.createdAt)}</span>
                  <span className="w-32 shrink-0 truncate text-sm">{m.computerName}</span>
                  <span className="min-w-0 flex-1 truncate font-mono text-sm text-[#ccc]">{m.message}</span>
                  <span className="shrink-0 text-sm" style={{ color }}>{r.status[m.status]} {when ? `${r.at} ${time(when)}` : ''}</span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </Page>
  );
}
