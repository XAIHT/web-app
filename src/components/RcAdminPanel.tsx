// Remote-access administration — Angela López Mendoza · XAIHT
import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { useLanguage } from '@/i18n/context';

export default function RcAdminPanel({ maxMembers }: { maxMembers: number }) {
  const { lang } = useLanguage();
  const es = lang === 'es';
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState('');
  const utils = trpc.useUtils();
  const members = trpc.rcAccess.members.useQuery(undefined, { enabled: open, refetchInterval: open ? 10000 : false, retry: false });
  const invite = trpc.rcAccess.invite.useMutation({
    onSuccess: async () => {
      setEmail('');
      setNotice(es ? 'Correo autorizado. La persona debe iniciar sesión con esa cuenta de Google. No se envió ningún correo.' : 'Email approved. The person must sign in with that Google account. No email was sent.');
      await utils.rcAccess.invalidate();
    },
    onError: error => setNotice(error.message),
  });
  const update = trpc.rcAccess.setStatus.useMutation({
    onSuccess: async () => { setNotice(es ? 'Acceso actualizado.' : 'Access updated.'); await utils.rcAccess.invalidate(); },
    onError: error => setNotice(error.message),
  });
  const busy = invite.isPending || update.isPending;
  const statusText = (status: string) => status === 'approved' ? es ? 'Aprobado' : 'Approved'
    : status === 'revoked' ? es ? 'Suspendido' : 'Suspended' : es ? 'Pendiente' : 'Pending';
  // Every Google sign-in creates a pending row; only some people press Request
  // access. Show those requests first, newest first, so they are not lost.
  const requested = (member: { status: string; requestedAt: Date | string | null }) => member.status === 'pending' && member.requestedAt !== null;
  const when = (value: Date | string) => new Date(value).toLocaleString(es ? 'es-MX' : 'en-US', { dateStyle: 'medium', timeStyle: 'short' });
  const rows = [...(members.data ?? [])].sort((a, b) => Number(requested(b)) - Number(requested(a))
    || (requested(a) && requested(b) ? new Date(b.requestedAt!).getTime() - new Date(a.requestedAt!).getTime() : 0));
  const waiting = rows.filter(requested).length;
  return <section className="mx-auto max-w-6xl px-6 pt-24 text-[#eee]" data-testid="rc-admin">
    <button type="button" aria-expanded={open} aria-controls="rc-admin-content" className="xaiht-btn xaiht-btn-outline"
      onClick={() => setOpen(value => !value)}>{es ? 'Administrar acceso remoto' : 'Manage remote access'}</button>
    {open && <div id="rc-admin-content" className="mt-4 rounded-lg border border-[#c9a96e]/40 bg-[#111] p-5">
      <h2 className="text-xl font-semibold">{es ? 'Personas autorizadas' : 'Approved people'}</h2>
      <p className="mt-2 text-sm text-[#aaa]">{es ? 'Cada persona ve únicamente sus computadoras y conversaciones. Aprobar el acceso no otorga privilegios de administración.' : 'Each person sees only their own computers and conversations. Approving access does not grant administrator privileges.'}</p>
      <p className="mt-2 text-sm text-[#c9a96e]">{members.data?.filter(member => member.status === 'approved').length ?? '—'} / {maxMembers} {es ? 'lugares autorizados' : 'approved places'}
        {waiting > 0 && <> · <span data-testid="rc-requests-waiting">{waiting} {es ? (waiting === 1 ? 'solicitud en espera' : 'solicitudes en espera') : (waiting === 1 ? 'request waiting' : 'requests waiting')}</span></>}</p>
      <form className="my-5 grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_auto]" onSubmit={event => { event.preventDefault(); if (email.trim()) invite.mutate({ email: email.trim() }); }}>
        <label className="block min-w-0 text-sm" htmlFor="rc-invite-email">{es ? 'Correo de la cuenta de Google' : 'Google account email'}
          <input id="rc-invite-email" type="email" autoComplete="off" maxLength={320} required value={email}
            onChange={event => setEmail(event.target.value)} disabled={busy}
            className="mt-2 block w-full min-w-0 rounded border border-[#444] bg-[#0a0a0a] p-3 text-white" />
        </label>
        <button className="xaiht-btn xaiht-btn-filled w-full sm:w-auto" disabled={busy || !email.trim()} type="submit">{es ? 'Autorizar correo' : 'Approve email'}</button>
      </form>
      {notice && <p role="status" className="mb-4 text-sm text-[#ddd]">{notice}</p>}
      {members.isPending && <p role="status">{es ? 'Cargando…' : 'Loading…'}</p>}
      {members.error && <p role="alert">{es ? 'No se pudo cargar la lista.' : 'Could not load the list.'} <button className="underline" onClick={() => void members.refetch()}>{es ? 'Reintentar' : 'Retry'}</button></p>}
      {members.data?.length === 0 && <p className="text-sm text-[#aaa]">{es ? 'Todavía no hay solicitudes ni correos autorizados.' : 'No requests or approved emails yet.'}</p>}
      <ul className="space-y-3">
        {rows.map(member => <li key={member.id} className="flex flex-wrap items-center justify-between gap-3 rounded border border-[#333] p-3" data-testid={`rc-member-${member.id}`}>
          <div className="min-w-0">
            <p className="break-all font-medium">{member.email}</p>
            {member.name && <p className="text-sm text-[#aaa]">{member.name}</p>}
            <p className="text-sm text-[#c9a96e]">{statusText(member.status)} · {member.googleSubBound ? es ? 'Cuenta de Google vinculada' : 'Google account linked' : es ? 'Sin vincular' : 'Not linked yet'}</p>
            {requested(member) && <p className="text-sm text-amber-200" data-testid={`rc-member-requested-${member.id}`}>{es ? 'Solicitó acceso el ' : 'Requested access on '}{when(member.requestedAt!)}</p>}
          </div>
          <div className="flex flex-wrap gap-3">
            {member.status !== 'approved' && <button className="xaiht-btn xaiht-btn-outline" disabled={busy}
              onClick={() => update.mutate({ id: member.id, status: 'approved' })}>{es ? 'Aprobar' : 'Approve'}</button>}
            {member.status !== 'revoked' && <button className="rounded border border-[#9b514b] px-4 py-2 text-[#f6a59c]" disabled={busy}
              onClick={() => { if (window.confirm(es ? '¿Suspender este acceso? Sus conexiones dejarán de funcionar. Para volver a conectarse deberá crear una nueva clave después de recibir aprobación.' : 'Suspend this access? Their connections will stop working. They must create a new key after being approved again.')) update.mutate({ id: member.id, status: 'revoked' }); }}>{es ? 'Suspender' : 'Suspend'}</button>}
          </div>
        </li>)}
      </ul>
    </div>}
  </section>;
}
