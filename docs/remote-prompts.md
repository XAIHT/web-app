# Phone prompts through Tlachihuani

The signed-in `/tlamatini-rc` page sends prompts to a running Tlamatini account
and retrieves its answers through XT's existing outgoing website connection.
English and Spanish accounts remain distinct. Selecting a computer does not grant
access to every account on it.

Tlamatini-RC is by invitation. Anyone can sign in to xaiht.org with Google, but
only an invited account can open the Tlamatini-RC page or have its computers
receive work. Each person links their own computers and controls only their own
Tlamatini accounts; nobody sees another person's computers, prompts or answers.

## Recorded rollout and acceptance · 23 November

The matching website and native update were deployed and verified before phone
testing. The real isolated MySQL suite passed **7/7** and shut down cleanly. Source
integration passed **76/76** with one real model response per edition and separately
labelled deterministic control/storage cases. Anonymous headed production checks
passed **30/30** at 390px/320px in English/Spanish.

Angela confirmed a real English-account phone prompt/answer, persistence after
refreshing/reselecting the same account, and display of an actual Executer approval.
She then stopped tests; no phone Deny/no-execution or cancellation pass is claimed.
Netstat's no-dialog result is the intended read-only exemption and its runtime
request retained Ask Execs true. The source label/help correction passed
TypeScript, focused lint, **25/25** transport/response tests and the asset build.
Its separate cloud candidate succeeded but **was not promoted**. Do not equate
the source wording with the last deployed bundle.

Before release acceptance, review the saved but unrun executor/alias tests and
complete denied-action, cancellation, reconnect and account/edition checks when
Angela resumes testing. The detailed installed/source/phone evidence is in
Tlachihuani's `docs/verification/2026-11-23-hosted-prompts.md`. This documentation
pass neither deploys nor changes versions.

## Who may use Tlamatini-RC

The administrator keeps a list of up to 100 Google email addresses, stored in the
`rc_access` table. Administrators (`users.role = 'admin'`) need no invitation.

### Invite someone

1. Sign in as the administrator and open **RC invitations** in the navigation bar,
   or **Manage invitations** on the Tlamatini-RC page (`/tlamatini-rc/admin`).
2. Enter the person's Google email and, if you like, a note such as their name.
   Gmail ignores dots and `+tags`, so `first.last@gmail.com` and
   `firstlast+rc@gmail.com` are the same invitation. Other domains, Google
   Workspace included, must match exactly.
3. The person signs in to xaiht.org with that Google account. Someone who signed
   in before you invited them signs out and signs in again.
4. On the Tlamatini-RC page they read and accept the terms. When the terms
   change, the page asks again before it sends new prompts.
5. They create a computer key on the page and paste it into XT. XT shows whose
   xaiht.org account the key belongs to before it saves the key.

The first account that signs in with a Google-verified address matching an
invitation claims it. From then on the invitation belongs to that account, even
if the address later changes at Google. An address Google has not verified never
claims an invitation.

The list shows each person's name, address, terms acceptance and how many of
their computers are linked and online. It never shows keys, prompts or answers.

### Pause or remove

- **Pause** keeps the invitation, the account and its computers. The person sees
  that access is paused, the page sends nothing new, and work already queued
  waits. **Resume** restores access. A computer waiting for work notices the
  change at once.
- **Remove** deletes the invitation. The account and its computers stay, but the
  computers receive nothing until the person is invited again and signs in
  again with that address.
- Neither one undoes actions that already ran. In XT, the person decides which
  of their Tlamatini accounts a computer may use, and can uncheck them at any
  time.

### Manage the list with SQL

The table is created the first time the server uses it. Write addresses in lower
case:

```sql
INSERT INTO rc_access (email, note) VALUES ('person@example.com', 'Who this is');
SELECT id, email, status, userId, termsVersion, consentedAt FROM rc_access;
UPDATE rc_access SET status = 'suspended', updatedAt = NOW() WHERE id = 7;
UPDATE rc_access SET status = 'active', updatedAt = NOW() WHERE id = 7;
DELETE FROM rc_access WHERE id = 7;
```

SQL skips the checks the page makes: it neither folds Gmail dots and `+tags`
nor enforces the limit of 100. A change made in SQL reaches a waiting computer
on its next check, within about 30 seconds.

### Become the administrator

The administrator is any account with `users.role = 'admin'`. Either set
`OWNER_GOOGLE_SUB` to the `unionId` of your `users` row and sign in again, or set
the role directly:

```sql
SELECT id, unionId, name, email, role FROM users ORDER BY lastSignInAt DESC LIMIT 5;
UPDATE users SET role = 'admin' WHERE id = 1;
```

Signing in never resets a role, and the change takes effect on the next page
load. While no account is an administrator, the server logs a warning at start-up
and the list can be changed only with SQL.

### Google sign-in for testers

While the Google OAuth consent screen is in testing, Google lets only the test
users listed for the app sign in. Add each invited address as a test user in
Google Cloud Console, or publish the app.

### What is kept

xaiht.org deletes prompts, answers and approval requests after 30 days; the
server checks every hour. Removing a computer on the Tlamatini-RC page deletes
everything stored for it at once. Removing an invitation deletes nothing; those
records expire on the same schedule.

## Prepare the computer

1. Be on the invitation list, sign in to xaiht.org with that Google account, and
   accept the Tlamatini-RC terms.
2. Install the Tlachihuani version containing the executable website-command
   bridge and deploy the matching website client and backend together.
3. Start Remote-Controller in XT. Start Tlamatini normally, sign in to the intended
   local account, and enable that account's Remote-Controller integration.
4. Create a computer key on the Tlamatini-RC page and connect XT to xaiht.org
   with it, or keep the existing connection. Open its **Accounts…** dialog and
   check only the accounts that this website connection may control. Save.
5. On the signed-in website, select the computer, refresh accounts, and select the
   exact account and edition. Its state must be ready before sending a new prompt.

No incoming router port or public local-service listener is required. This feature
does not start Tlamatini, install services, or change the Windows login session.
Closing XT stops the website connection; a prompt already admitted to Tlamatini
may continue. Reconnect to retrieve its status, rather than sending it again.

## Use the phone interface

- Enter a prompt and choose Multi-Turn, execution-report and Ask-Execs options.
  Multi-Turn and Ask-Execs are enabled initially. The normal Tlamatini chat engine,
  account permissions, model configuration and execution checks remain in use.
- **Ask before protected actions** follows Tlamatini's existing Ask Execs policy.
  It does not request approval for every tool. Monitor Netstat and other read-only
  checks can run without asking; actions covered by that policy request approval.
- Read the status: queued, delivered, accepted, running, completed, cancelled,
  failed or outcome unknown. Delivery to XT is not a completed model answer.
- Review each requested action before choosing **Proceed** or **Deny**. A truncated
  permission description cannot be approved. Cancel requests cooperative
  cancellation through Tlamatini's existing mechanism; wait for its confirmation.
- If delivery cannot be confirmed, **Retry this same request** retains its request
  ID. Refreshing the page recovers active prompts and the latest 25 terminal
  prompts and receipts for the selected computer; it never automatically resubmits
  a prompt. A draft or uncertain submission requests a browser departure warning;
  browser policy controls whether that warning appears.
- A long answer may show a preview and **Retrieve complete answer**. That button
  retrieves bounded chunks, checks their order, length and SHA-256 digest, and
  displays the complete response as text. Returned HTML is never mounted as active
  page content. Expired or unavailable response tickets are reported as errors.
- **Connection diagnostics: test messages** preserves the earlier log-message
  test. Those messages, including their legacy `command` label, remain inert.

## Español: preparación y uso

Tlamatini-RC es solo por invitación. La administración de xaiht.org agrega hasta
100 correos de Google en **Invitaciones RC** (`/tlamatini-rc/admin`) o en la tabla
`rc_access`. Gmail no distingue puntos ni `+etiquetas`; los demás dominios deben
coincidir exactamente. La persona invitada entra con esa cuenta de Google (si ya
había entrado antes de la invitación, sale y vuelve a entrar), acepta los términos
y crea la clave de su computadora. Cada persona solo ve y controla sus propias
computadoras y cuentas de Tlamatini. **Pausar** detiene las instrucciones nuevas y
retiene el trabajo pendiente; **Quitar** borra la invitación, pero conserva la
cuenta y sus computadoras. Ninguna de las dos deshace acciones ya ejecutadas.
Para ser administradora, define `OWNER_GOOGLE_SUB` con el `unionId` de tu fila de
`users` y vuelve a entrar, o ejecuta `UPDATE users SET role = 'admin' WHERE id = …`.
Mientras la pantalla de consentimiento de Google esté en pruebas, agrega cada
correo invitado como usuario de prueba o publica la aplicación.

Inicia Remote-Controller en XT y Tlamatini en la computadora. Inicia sesión en la
cuenta deseada y habilita su integración de Remote-Controller. En la conexión
**xaiht.org** de XT, abre **Accounts…**, marca las cuentas autorizadas y guarda.
En el teléfono, selecciona la computadora, actualiza las cuentas y elige el usuario
y la edición correctos. Envía la instrucción cuando la cuenta esté lista.

**Pedir permiso antes de acciones protegidas** aplica la política Ask Execs
existente de Tlamatini. No pide autorización para todas las herramientas:
Monitor Netstat y otras consultas de solo lectura pueden ejecutarse sin pedir
permiso. Las acciones incluidas en esa política solicitan autorización.

La página distingue la entrega de una instrucción de la respuesta de Tlamatini.
Puedes revisar y aprobar o denegar acciones, cancelar una instrucción y recuperar
una respuesta completa. Un reintento conserva el mismo identificador para evitar
ejecutar dos veces la misma instrucción. Recargar la página recupera el historial
reciente y las instrucciones activas; no vuelve a enviarlas automáticamente.
Cancelar solicita la cancelación cooperativa; espera a que Tlamatini la confirme.

## Transport, ownership and persistence

This connection uses ordinary HTTPS between XT and xaiht.org. The website handles
and stores prompt and response content. It is **not end-to-end encrypted and does
not implement the planned post-quantum transport**. The existing local-only/PQ
listener restrictions remain in place. Account access is a separate, explicit
local grant tied to the website origin, computer credential, website user and
immutable Tlamatini account binding. Revocation removes that grant; it cannot
undo actions that already completed.

Work is handed out only while the computer's owner is admitted: invited and not
paused, or an administrator. Otherwise the computer stays connected and receives
nothing; the answer is never 401 or 403, which XT would read as a rejected key or
a firewall. Before XT saves a key it calls `GET /api/rc/whoami`. That answer, like
every poll answer, carries the computer, the owner's display name (at most 60
characters), a masked email such as `p•••@example.com` and whether the owner is
admitted. It never includes the full address, the Google identifier or anything
about other people.

Website commands use `xaiht.tlamatini-rc.command/1`, separately from inert log
messages. The browser uses authenticated same-origin `rcCommands` procedures.
Only an upgraded XT that advertises `X-Tlachihuani-Command-Protocol: 1` receives
commands from `/api/rc/poll`. It publishes bounded, sequenced receipts to
`/api/rc/result`. Old XT installations continue processing diagnostic messages
but cannot accidentally consume executable work.

The MySQL `rc_commands` table is created alongside the existing RC tables. Each
computer/request ID is unique. Publication, queue budgets, leases and result
updates use database transactions and row locks. A delivery lease lasts 60 seconds;
progress renews it. Dispatch expires after five minutes. Recovery checks the
durable local operation receipt before considering new execution. An unknown
outcome is not automatically retried as new work. Commands and replies persist
in the website database; removing the computer deletes its command rows through
the foreign key cascade. Completed local chat history remains owned by Tlamatini.

## Validation and deployment boundary

Run `npm run check`, `npm run lint`, `npm test` and `npm run build`. The local
`scripts/rc-local-server.ts` harness serves the real page and API on loopback with
an isolated signed-in test user and in-memory storage; it is never part of the
production server. Its last argument chooses that user: `member` (invited, terms
accepted; the default), `terms` (invited, terms not yet accepted), `guest` (not
invited) or `admin`:

```bash
npx tsx --tsconfig tsconfig.server.json scripts/rc-local-server.ts 8095 terms
```
 Real MySQL transaction tests require an isolated test database.

Local browser/model checks do not prove Google sign-in, production Cloud SQL,
installed-service upgrades or a physical phone connection. After the matching
website and XT updates are deployed, complete a phone acceptance test: select the
intended account, send a fresh harmless prompt, verify the full answer, reload,
then check an approval denial and cancellation. Keep the original connection test
available for diagnosis.
