// Approved remote access — Angela López Mendoza · XAIHT
import { useEffect, useState, type ReactNode } from 'react';
import { trpc } from '@/lib/trpc';
import { useLanguage } from '@/i18n/context';
import { Paths } from '@contracts/constants';
import RcAdminPanel from './RcAdminPanel';
import { useQueryClient } from '@tanstack/react-query';
import { isRcPrivateQuery } from '@/lib/rc-query-cache';

/** What a page needs to explain, in its own words, that access is not open yet. */
export type RcWaiting = { revoked: boolean; asked: boolean; signInAgain: boolean; busy: boolean; failed: boolean; ask: () => void };

/** `waiting` replaces the standard request page and leaves out the administrator tools. */
export default function RcAccessGate({ children, waiting }: { children: ReactNode; waiting?: (state: RcWaiting) => ReactNode }) {
  const { lang } = useLanguage();
  const es = lang === 'es';
  const utils = trpc.useUtils();
  const access = trpc.rcAccess.status.useQuery(undefined, { refetchInterval: 5000, retry: false });
  const [notice, setNotice] = useState('');
  const queryClient = useQueryClient();
  const identity = access.data?.status === 'approved'
    ? `${access.data.userId}:${access.data.revision}:${access.data.isAdmin}` : null;
  const [readyIdentity, setReadyIdentity] = useState<string | null>(null);
  useEffect(() => {
    if (!identity) return;
    let current = true;
    void (async () => {
      await queryClient.cancelQueries({ predicate: isRcPrivateQuery });
      queryClient.removeQueries({ predicate: isRcPrivateQuery });
      await utils.auth.me.invalidate();
      if (current) setReadyIdentity(identity);
    })();
    return () => { current = false; };
  }, [identity, queryClient, utils]);
  const request = trpc.rcAccess.requestAccess.useMutation({
    onSuccess: async () => {
      setNotice(es ? 'Solicitud enviada. Aquí verás cuando se apruebe tu acceso.' : 'Request sent. Your approval will appear here.');
      await utils.rcAccess.status.invalidate();
    },
    onError: error => setNotice(error.message),
  });
  if (access.isPending) return <p role="status" className="mx-auto max-w-6xl px-6 pt-28 text-[#aaa]">{es ? 'Verificando tu acceso…' : 'Checking your access…'}</p>;
  // Only block when access has never been verified. A failed background refresh
  // keeps the last verified state mounted (the server still enforces every RC
  // request), so a network blip cannot discard a one-time key, drafts or a chat.
  if (!access.data) return <section className="mx-auto max-w-xl px-6 pt-28 text-[#eee]" role="alert">
    <h1 className="text-2xl">{es ? 'No pudimos verificar tu acceso' : 'We could not verify your access'}</h1>
    <p className="my-4">{es ? 'No se enviará ninguna instrucción hasta verificar tu autorización.' : 'No prompts will be sent until your authorization is verified.'}</p>
    <button className="xaiht-btn xaiht-btn-outline" onClick={() => void access.refetch()}>{es ? 'Reintentar' : 'Try again'}</button>
  </section>;
  const state = access.data;
  if (waiting && state.status !== 'approved') return <>{waiting({
    revoked: state.status === 'revoked', asked: !!state.requestedAt || request.isSuccess, signInAgain: state.requiresSignIn,
    busy: request.isPending, failed: request.isError, ask: () => request.mutate(),
  })}</>;
  if (state.status !== 'approved') return <main className="mx-auto max-w-xl px-6 pb-12 pt-28 text-[#eee]" data-testid="rc-access-gate">
    <span className="font-mono text-sm text-[#c9a96e]">TLAMATINI-RC</span>
    <h1 className="mt-3 text-3xl font-bold">{state.status === 'revoked'
      ? es ? 'Acceso suspendido' : 'Access suspended'
      : es ? 'Acceso por aprobación' : 'Access by approval'}</h1>
    <p className="mt-4 text-[#bbb]">{state.status === 'revoked'
      ? es ? 'La administración suspendió tu acceso remoto. Comunícate con ella para revisarlo.' : 'An administrator suspended your remote access. Contact them to review it.'
      : es ? 'Inicia sesión con tu cuenta de Google y solicita acceso. Una persona administradora debe aprobarlo antes de que conectes tu computadora.' : 'Sign in with your Google account and request access. An administrator must approve it before you connect your computer.'}</p>
    {state.email && <p className="mt-4 break-all font-medium">{state.email}</p>}
    {state.status === 'pending' && state.requestedAt && <p className="mt-4 text-sm text-amber-200" data-testid="rc-access-requested">
      {es ? 'Solicitud enviada el ' : 'Request sent on '}{new Date(state.requestedAt).toLocaleString(es ? 'es-MX' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' })}
      {es ? '. Espera la aprobación de la administración.' : '. Waiting for administrator approval.'}</p>}
    {state.requiresSignIn ? <a className="xaiht-btn xaiht-btn-filled mt-6" href={Paths.oauthStart}>{es ? 'Verificar con Google' : 'Verify with Google'}</a>
      : state.status === 'pending' && <button className="xaiht-btn xaiht-btn-filled mt-6" disabled={request.isPending || request.isSuccess || !!state.requestedAt}
        onClick={() => request.mutate()}>{request.isPending ? es ? 'Enviando…' : 'Sending…' : state.requestedAt ? es ? 'Solicitud enviada' : 'Request sent' : es ? 'Solicitar acceso' : 'Request access'}</button>}
    <button className="xaiht-btn xaiht-btn-outline ml-2 mt-6" disabled={access.isFetching}
      onClick={() => void access.refetch()}>{es ? 'Actualizar estado' : 'Refresh status'}</button>
    {notice && <p className="mt-4 text-sm" role="status">{notice}</p>}
  </main>;
  if (readyIdentity !== identity) return <p role="status" className="px-6 pt-28 text-[#aaa]">{es ? 'Abriendo tu sesión privada…' : 'Opening your private session…'}</p>;
  return <div key={identity}>
    {access.error && <p role="status" className="mx-auto max-w-6xl px-6 pt-24 text-sm text-amber-200" data-testid="rc-access-stale">
      {es ? 'No se pudo actualizar tu estado de acceso; se reintentará en unos segundos.' : 'Your access status could not be refreshed; retrying in a few seconds.'}</p>}
    {state.isAdmin && !waiting && <RcAdminPanel maxMembers={state.maxMembers} />}{children}</div>;
}
