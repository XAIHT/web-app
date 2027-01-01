# Approved Google users and their computers

Tlamatini-RC extends the existing xaiht.org prompt/answer connection to a small,
administrator-approved group. The default limit is **20 approved members**.
Each person owns their website computer entries and conversations. Website
approval never grants Windows administrator rights or access to another person's
local Tlamatini accounts.

This implementation first shipped in Tlachihuani **1.2.0**; the latest Tlachihuani
release is **1.15.0**. It works with both Tlamatini editions at their latest released
version, **2.5.1**. Publishing the matching
website and installing rebuilt native binaries are separate rollout steps.

## Connection model

```mermaid
flowchart LR
  G["Google sign-in"] --> W["xaiht.org: approved membership"]
  A["Website administrator"] --> M["MySQL membership list"]
  M --> W
  W <-->|"HTTPS: owned computers, prompts, answers"| XT["The user's XT connection"]
  XT --> L["Locally approved Tlamatini account"]
  L --> EN["English or Español"]
```

The website relays and stores prompt and answer content over HTTPS. This is not
the proposed end-to-end/post-quantum protocol. No inbound router port, remote
Windows login, new local pairing code or Google mailbox permission is added.
Tlamatini must already be running on the user's awake, connected computer.

## Prepare the website once

1. Keep the existing Google Web OAuth client, session secret and MySQL connection.
   Register the exact callback, `https://xaiht.org/api/oauth/callback`, with Google.
   Use the application's actual configured callback path if the deployment has
   changed it; see `contracts/constants.ts`. Set `PUBLIC_BASE_URL=https://xaiht.org`.
2. In Google's consent configuration, allow the intended audience. An Internal
   Workspace application excludes external Gmail users. While the OAuth app is
   in Testing, add each intended Google account to Google's test-user list.
   Google's audience setting and the website membership list are separate gates.
3. Keep `OWNER_GOOGLE_SUB` set to Angela's verified Google subject. The existing
   `users.unionId` column stores that stable subject. The existing owner promotion
   happens at Google sign-in; never derive administrator status from a submitted
   email address, display name or browser field.
4. Deploy the matching frontend and backend. The additive RC access tables are
   created idempotently by the backend, following the existing RC table setup
   mechanism. A restricted production database account needs those tables
   provisioned by the DBA first. No existing users, messages or commands are deleted.
5. Leave `RC_MAX_MEMBERS` unset for 20, or set a whole number from 1 to 100.
   Approved invitations reserve a place even before first sign-in. Existing
   administrators keep their explicit administrator authority independently.
   Lowering the limit does not silently revoke existing members.

The OAuth callback validates Google's signed ID token, issuer, audience, nonce,
expiry, verified email and authorized party. The authorization-code exchange uses
PKCE. Identity is tied to Google's stable subject, not an email-only login.
An old session without a verified membership binding must verify with Google again.

## Administrator: approve Angela, Alice and other people

1. Sign into xaiht.org with the administrator's Google account.
2. Open **Tlamatini-RC → Manage remote access**.
3. Enter the person's exact Google email under **Approve email**, or approve their
   pending request. The interface does not send an invitation email; share the
   website address with the person yourself.
4. The person signs in with that Google account and opens **Tlamatini-RC**.
   Gmail and verified Google Workspace identities can claim a matching approved
   invitation. A Google account using a third-party email without Google's
   authoritative ownership claim stays pending until you approve the bound account.
5. Review the status and **Google account linked** indicator. Approving a member
   does not promote that person to administrator.

The database tables are `rc_access_members` (status, bound user, revision,
request/decision metadata), `rc_computer_access` (connection revision), and
`rc_access_policy` (transaction lock). Use the administration interface for
decisions: directly changing a status column bypasses the revision and notification
workflow. Capacity admission is serialized in MySQL across server instances.

## Member: connect a computer

1. Sign in with Google, request access if needed, and wait for approval.
2. Install Tlachihuani 1.15.0 and the desired Tlamatini edition. Open XT and start
   **Services → Remote-Controller → Start server**. Open Tlamatini normally and
   sign into the intended local account.
3. In Tlamatini, open **Panels → Tlachihuani · Remote-Controller**, then enable the
   local account if needed. Spanish uses **Paneles**. This local consent is separate
   from website approval.
4. On the website, add a computer name. Copy its connection key, shown once.
   In XT, open **Services → xaiht.org → Connect**, enter the website address and
   that key. The stored server-side credential is a hash.
5. Open XT's **Accounts** dialog. Verify the website email and identity; approve
   only the intended ready local account and save.
6. On the phone, open xaiht.org, sign into the same Google account, select the
   computer and local account, and send a prompt. Refreshing preserves the recent
   conversation; retrying an uncertain submission keeps its request identity.

Use different computer keys for different PCs. English and Spanish accounts remain
separate even when both use the local username `angela`. A website administrator
cannot read another member's computer list or chat through the member endpoints.

## Suspend access and recover

**Suspend** blocks the member's RC queries and commands and invalidates existing
computer keys by advancing the member's authorization revision. Waiting polls
recheck authorization before delivering work. XT clears cached identity/answers,
stops command watchers and requests revocation of that exact local connection.
Other owners' local grants are preserved.

A person who is only **waiting for approval** (for example an existing user right
after this membership policy is deployed) keeps their computer key and XT's local
account approvals. XT pauses; once the administrator approves the account, the
same connection resumes without a new key.

Reapproval does **not** revive old keys. The member removes the old computer entry,
adds it again, reconnects XT with the new key, and explicitly approves the local
account again. A key-revoked notice explains this on the website.

Revocation cannot undo completed actions. Already-running actions are subject to
the existing cooperative cancellation and local authority checks; it is not an
instant rollback of Windows work. A generic proxy/firewall 403 is reported as a
network error, not mistaken for an administrator's revocation.

## Español: acceso y configuración

Inicia sesión con Google y abre **Tlamatini-RC**. Si tu cuenta todavía no tiene
permiso, selecciona **Solicitar acceso**. Una persona administradora puede aprobar
tu solicitud o autorizar tu correo desde **Administrar acceso remoto**. El límite
inicial es de 20 personas autorizadas; autorizar un correo no envía mensajes.

Cada persona conecta sus propias computadoras. Instala Tlachihuani 1.15.0, inicia
Remote-Controller en XT, abre Tlamatini e inicia sesión con tu cuenta local. En
**Paneles → Tlachihuani · Remote-Controller**, habilita esa cuenta. Agrega la
computadora en el sitio, copia su clave de conexión en XT y autoriza únicamente
la cuenta local deseada en **xaiht.org → Accounts**.

Suspender el acceso invalida las claves anteriores. Después de recibir una nueva
aprobación, elimina la conexión anterior, agrégala de nuevo, conecta XT con la nueva
clave y vuelve a autorizar la cuenta local. Las cuentas y conversaciones de otras
personas permanecen separadas.

## Verification and rollout boundary

See the [29 November verification report](verification/2026-11-29-rc-approved-users.md)
for completed suites, visible browser evidence and the remaining live-account checks.

Run `npm run check`, `npm test`, focused ESLint, `npm run build`, and the opt-in
MySQL suite described in [database verification](rc-command-database-verification.md)
from a visible development console. The local multi-user browser harness uses
isolated test identities and the real application/router; it is not Google sign-in.

Before publishing for the invited group, test the deployed Google callback with
the administrator and a second real account, then connect that second person's
PC, exchange a harmless prompt, refresh history, suspend access, and confirm the
old key remains rejected after reapproval. Do not call local fixture tests evidence
of a production rollout or physical-phone acceptance.

Google references:
[ID-token verification](https://developers.google.com/identity/gsi/web/guides/verify-google-id-token)
and [OpenID Connect](https://developers.google.com/identity/openid-connect/openid-connect).
