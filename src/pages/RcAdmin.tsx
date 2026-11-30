// Tlamatini-RC invitations on xaiht.org — Angela López Mendoza · XAIHT
//
// The administrator's page for who may use Tlamatini-RC: one Google email per
// person. The person then signs in with that Google account, accepts the terms
// on the Tlamatini-RC page and connects their own computer. Only an account
// with the administrator role sees this list; the server checks that on every
// request and refuses changes that do not come from this page.
//
// The list shows each person's name, address, terms and computers so the
// administrator can help them connect. It never shows keys, prompts or answers.
import { useState, type ReactNode } from 'react';
import type { inferRouterOutputs } from '@trpc/server';
import type { AppRouter } from '../../api/router';
import Navigation from '@/components/Navigation';
import Link from '@/components/LocalizedLink';
import { useAuth } from '@/hooks/useAuth';
import { useT } from '@/i18n/context';
import type { Translations } from '@/i18n/translations';
import { trpc } from '@/lib/trpc';
import { RC_ACCESS_LIMITS } from '@contracts/rc';

type AdminCopy = Translations['rcAdmin'];
type AdminList = inferRouterOutputs<AppRouter>['rcAdmin']['list'];
type Invitation = AdminList['invitations'][number];
type Failure = { message: string; data?: { code?: string } | null };

const card = 'rounded-lg border border-[#222] bg-[#111] p-6';
const field = 'w-full rounded-md border border-[#333] bg-[#0d0d0d] px-3 py-2 text-[#f0f0f0] outline-none focus:border-[#c9a96e]';
const label = 'mb-1 block text-sm text-[#aaa]';
const smallButton = { fontSize: '0.95rem', padding: '0.5rem 1rem' };
const rowButton = 'rounded-md border border-[#333] px-3 py-1 text-sm hover:border-[#c9a96e] disabled:opacity-50';
// The server decides; this only catches a typing mistake before sending.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function when(value: Date | string | null | undefined): string {
  if (!value) return '';
  return new Date(value).toLocaleString([], { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function codeOf(error: Failure | null | undefined): string | undefined {
  return error?.data?.code;
}

function explain(a: AdminCopy, error: Failure): string {
  switch (codeOf(error)) {
    case 'NOT_FOUND': return a.gone;
    case 'FORBIDDEN': return a.forbidden;
    default: return error.message;
  }
}

function explainAdd(a: AdminCopy, error: Failure, full: boolean): string {
  switch (codeOf(error)) {
    case 'CONFLICT': return a.duplicate;
    case 'BAD_REQUEST': return full ? a.full : a.invalid;
    default: return explain(a, error);
  }
}

function Page({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen" style={{ background: '#0a0a0a', color: '#f0f0f0' }}>
      <Navigation />
      <main className="mx-auto max-w-6xl px-6 pb-16 pt-28" data-testid="rc-admin">
        <span className="font-mono text-xs uppercase tracking-[0.15em]" style={{ color: '#c9a96e' }}>Tlamatini-RC</span>
        {children}
      </main>
    </div>
  );
}

export default function RcAdmin() {
  const { user, isAuthenticated, isLoading } = useAuth({ redirectOnUnauthenticated: true });
  const a = useT().rcAdmin;
  const isAdmin = user?.role === 'admin';
  const list = trpc.rcAdmin.list.useQuery(undefined, {
    enabled: isAuthenticated && isAdmin,
    refetchInterval: 10_000,
    retry: (failureCount, error) => codeOf(error) !== 'FORBIDDEN' && failureCount < 3,
  });

  if (isLoading || !isAuthenticated || !user) {
    return <div className="min-h-screen" style={{ background: '#0a0a0a' }}><Navigation /></div>;
  }

  if (!isAdmin || codeOf(list.error) === 'FORBIDDEN') {
    return (
      <Page>
        <div className={`${card} mt-4 max-w-2xl`} data-testid="rc-admin-denied">
          <p className="mb-4 text-[#ccc]">{a.notAdmin}</p>
          <Link to="/tlamatini-rc" className="text-sm hover:underline" style={{ color: '#c9a96e' }}>{a.back}</Link>
        </div>
      </Page>
    );
  }

  if (!list.data) {
    return (
      <Page>
        <div className={`${card} mt-4 max-w-2xl`}>
          {list.isError ? (
            <>
              <p className="mb-4 text-[#ccc]" role="alert">{a.loadError}</p>
              <button type="button" className="xaiht-btn xaiht-btn-outline" style={smallButton}
                disabled={list.isFetching} onClick={() => void list.refetch()}>{a.retry}</button>
            </>
          ) : <p className="text-[#aaa]" role="status">{a.loading}</p>}
        </div>
      </Page>
    );
  }

  return (
    <Page>
      <Invitations data={list.data} />
    </Page>
  );
}

function Invitations({ data }: { data: AdminList }) {
  const a = useT().rcAdmin;
  const utils = trpc.useUtils();
  const rows = data.invitations;
  const full = rows.length >= data.limit;

  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const [formNotice, setFormNotice] = useState<{ text: string; ok: boolean } | null>(null);
  const [listNotice, setListNotice] = useState<string | null>(null);
  const [editing, setEditing] = useState<{ id: number; draft: string } | null>(null);

  const refresh = () => utils.rcAdmin.list.invalidate();
  const failed = (error: Failure) => {
    setListNotice(explain(a, error));
    if (codeOf(error) === 'NOT_FOUND') void refresh();
  };

  const add = trpc.rcAdmin.add.useMutation({
    onSuccess: async () => {
      setEmail(''); setNote('');
      setFormNotice({ text: a.added, ok: true });
      await refresh();
    },
    onError: (error) => setFormNotice({ text: explainAdd(a, error, full), ok: false }),
  });
  const update = trpc.rcAdmin.update.useMutation({
    onSuccess: async (_data, variables) => {
      if (variables.note !== undefined) setEditing(null);
      setListNotice(null);
      await refresh();
    },
    onError: failed,
  });
  const remove = trpc.rcAdmin.remove.useMutation({
    onSuccess: async () => { setListNotice(null); await refresh(); },
    onError: failed,
  });
  const busy = add.isPending || update.isPending || remove.isPending;

  return (
    <>
      <div className="mb-3 mt-2 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h1 className="text-3xl font-bold">{a.title}</h1>
        <Link to="/tlamatini-rc" className="text-sm hover:underline" style={{ color: '#c9a96e' }}>{a.back}</Link>
      </div>
      <p className="mb-2 max-w-3xl text-[#999]">{a.intro}</p>
      <p className="mb-2 max-w-3xl text-sm text-[#888]">{a.rules}</p>
      <p className="mb-8 max-w-3xl text-sm" style={{ color: '#c9a96e' }}>{a.youAreAdmin}</p>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <section className={`${card} self-start`}>
          <h2 className="mb-4 text-lg font-semibold">{a.addTitle}</h2>
          <form className="flex flex-col gap-3" noValidate data-testid="rc-admin-add" onSubmit={(event) => {
            event.preventDefault();
            const typed = email.trim().toLowerCase();
            if (typed.length < 6 || typed.length > RC_ACCESS_LIMITS.email || !EMAIL.test(typed)) {
              setFormNotice({ text: a.invalid, ok: false });
              return;
            }
            if (full) {
              setFormNotice({ text: a.full, ok: false });
              return;
            }
            setFormNotice(null);
            add.mutate({ email: typed, note: note.trim() || undefined });
          }}>
            <label className={label} htmlFor="rc-admin-email">{a.email}</label>
            <input id="rc-admin-email" type="email" className={field} value={email} maxLength={RC_ACCESS_LIMITS.email}
              autoComplete="off" spellCheck={false} placeholder={a.emailPlaceholder}
              onChange={(event) => setEmail(event.target.value)} />
            <label className={label} htmlFor="rc-admin-note">{a.note}</label>
            <input id="rc-admin-note" className={field} value={note} maxLength={RC_ACCESS_LIMITS.note}
              placeholder={a.notePlaceholder} onChange={(event) => setNote(event.target.value)} />
            <button type="submit" className="xaiht-btn xaiht-btn-filled self-start" style={smallButton}
              disabled={!email.trim() || busy}>{add.isPending ? a.adding : a.add}</button>
          </form>
          {formNotice && (
            <p className="mt-3 text-sm" role={formNotice.ok ? 'status' : 'alert'} data-testid="rc-admin-form-notice"
              style={{ color: formNotice.ok ? '#3ecf8e' : '#c97a6e' }}>{formNotice.text}</p>
          )}
        </section>

        <section className={card} data-testid="rc-admin-list">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
            <h2 className="text-lg font-semibold">{a.listTitle}</h2>
            <span className="text-sm text-[#888]">
              {`${rows.length} ${a.of} ${data.limit}`} · {`${a.termsNow}: ${data.termsVersion}`}
            </span>
          </div>
          <p className="mb-3 text-sm text-[#c97a6e]" aria-live="polite">{listNotice ?? ''}</p>
          {rows.length === 0 ? <p className="text-sm text-[#888]">{a.empty}</p> : (
            <ul className="flex flex-col gap-3">
              {rows.map((row) => (
                <InvitationRow key={row.id} row={row} busy={busy}
                  draft={editing?.id === row.id ? editing.draft : null}
                  onDraft={(draft) => setEditing(draft === null ? null : { id: row.id, draft })}
                  onSaveNote={(text) => update.mutate({ id: row.id, note: text.trim() || null })}
                  onStatus={(status) => update.mutate({ id: row.id, status })}
                  onRemove={() => { if (window.confirm(`${a.removeConfirm}\n\n${row.email}`)) remove.mutate({ id: row.id }); }} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function InvitationRow({ row, busy, draft, onDraft, onSaveNote, onStatus, onRemove }: {
  row: Invitation;
  busy: boolean;
  draft: string | null;
  onDraft: (draft: string | null) => void;
  onSaveNote: (text: string) => void;
  onStatus: (status: 'active' | 'suspended') => void;
  onRemove: () => void;
}) {
  const a = useT().rcAdmin;
  const active = row.status === 'active';
  const consent = row.consent === 'current'
    ? `${a.consentCurrent}${row.consentedAt ? ` · ${when(row.consentedAt)}` : ''}`
    : row.consent === 'outdated' ? a.consentOutdated : a.consentNone;
  const computers = row.computers.count === 0 ? a.noComputers
    : `${a.linked}: ${row.computers.count} · ${a.online}: ${row.computers.online}`
      + (row.computers.lastSeenAt ? ` · ${a.lastSeen}: ${when(row.computers.lastSeenAt)}` : '');

  return (
    <li className="rounded-md border border-[#2a2a2a] p-4" data-testid={`rc-admin-row-${row.id}`} data-status={row.status}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="min-w-0 break-all font-mono text-sm">{row.email}</span>
        <span className="shrink-0 rounded-full border px-2 py-0.5 text-xs"
          style={{ color: active ? '#3ecf8e' : '#d9a05b', borderColor: active ? '#3ecf8e' : '#d9a05b' }}>
          {active ? a.active : a.paused}
        </span>
      </div>
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-[#888]">{a.colAccount}</dt>
        <dd className="min-w-0 break-words">{row.member
          ? [row.member.name, row.member.email].filter(Boolean).join(' · ') || `#${row.member.id}`
          : <span className="text-[#888]">{a.notSignedIn}</span>}</dd>
        {row.member?.lastSignInAt && <><dt className="text-[#888]">{a.lastSignIn}</dt><dd>{when(row.member.lastSignInAt)}</dd></>}
        <dt className="text-[#888]">{a.colTerms}</dt>
        <dd style={{ color: row.consent === 'current' ? '#3ecf8e' : row.consent === 'outdated' ? '#d9a05b' : '#aaa' }}>{consent}</dd>
        <dt className="text-[#888]">{a.colComputers}</dt>
        <dd>{computers}</dd>
        <dt className="text-[#888]">{a.colNote}</dt>
        <dd className="min-w-0 break-words">
          {draft === null ? (row.note ?? '—') : (
            <span className="flex flex-wrap items-center gap-2">
              <input aria-label={a.colNote} className={`${field} max-w-md py-1`} value={draft}
                maxLength={RC_ACCESS_LIMITS.note} onChange={(event) => onDraft(event.target.value)} />
              <button type="button" className={rowButton} disabled={busy} onClick={() => onSaveNote(draft)}>{a.save}</button>
              <button type="button" className={rowButton} onClick={() => onDraft(null)}>{a.cancel}</button>
            </span>
          )}
        </dd>
      </dl>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={a.colActions}>
        <button type="button" className={rowButton} disabled={busy} data-testid={`rc-admin-status-${row.id}`}
          onClick={() => onStatus(active ? 'suspended' : 'active')}>{active ? a.pause : a.resume}</button>
        {draft === null && <button type="button" className={rowButton} disabled={busy}
          onClick={() => onDraft(row.note ?? '')}>{a.editNote}</button>}
        <button type="button" className={`${rowButton} text-[#c97a6e]`} disabled={busy} data-testid={`rc-admin-remove-${row.id}`}
          onClick={onRemove}>{a.remove}</button>
      </div>
    </li>
  );
}
