# Approved multi-user Tlamatini-RC verification — 29 November 2026

## Implemented scope

This change extends the existing hosted prompt/answer route across the website,
Tlachihuani and both Tlamatini editions. It does not introduce a second remote
execution engine.

- Google identity is verified using signed ID tokens, nonce and PKCE. Membership
  is bound to the stable Google subject; email-only claims cannot log a user in.
- An administrator can approve invitations and requests or suspend access. The
  default capacity is 20 approved members; invitations reserve a place.
- Users see only their own computers, local-account grants and conversations.
  Server checks enforce ownership independently of the browser interface.
- Suspension advances the authorization revision. Reapproving a member does not
  reactivate old computer keys. XT recognizes explicit access rejection and
  revokes the corresponding local connection.
- Account changes clear private query data and remount the workspace, removing
  the prior user's displayed key, drafts and selected computer.
- English and Latin-American Spanish onboarding follow the same workflow.
  Existing prompt execution, local consent and protected-action approval remain
  in place.

Read [setup and administration](../rc-approved-users.md) for configuration,
connection, revocation and rollout instructions.

## Completed checks

All command suites ran in the visible verification console. Browser checks used
headed Chrome on the real desktop, with full-desktop Shoter captures.

| Check | Observed result |
| --- | --- |
| Website unit/integration suite | 247 passed |
| Real isolated MySQL suite | 13 passed |
| English Remote-Controller adapter suite | 315 passed |
| Spanish Remote-Controller adapter suite | 317 passed |
| Local Remote-Controller core suite | 319 passed |
| Cross-edition runtime/layout parity | Passed |
| Native Debug compilation | Passed; zero warnings and zero errors |
| Native access-rejection/revocation checks | Passed |
| Native account-owner dialog assertions | 8 passed |
| Headed browser acceptance | 107 passed; 22 desktop captures |
| TypeScript check and focused ESLint | Passed |
| Changed Python source and browser harness lint | Passed |
| Website production bundle | Passed |

The default website test run deliberately skips the opt-in MySQL cases; those
13 cases were then executed separately against MySQL 8.4.13. The owned database
process was shut down and no test schemas remained. These runs did not use the
production database.

The website bundle retains the existing large-chunk warning. It is a performance
follow-up, not a compilation failure or evidence of deployed performance.

## Browser scenarios

The browser exercised the actual built website and API routers with explicit,
isolated test identities and in-memory stores:

- Anonymous sign-in gate, pending access request, administrator approval and
  invitation, and refusal of member access to administrator operations.
- Alice/Bob computer ownership separation in both directions.
- Switching identity in the same document clears the old displayed connection
  key, draft and private workspace state.
- Suspension rejects the connection; reapproval leaves its old key rejected.
  Removing the old computer and connecting with a fresh key recovers access.
- English and Spanish workspace layouts at 320, 390 and 1280 CSS pixels.
- Usable administrator email fields at 320 pixels in both languages.
- Actual Django onboarding templates in both editions, including disabled and
  enabled states, hostile-name escaping, and optional direct-connection details.
- No JavaScript page errors during the accepted run.

An earlier browser pass exposed an overly narrow administrator email field on
small screens. The form now stacks its controls on narrow viewports; the accepted
run checks usable field width. A source-preview asset-path error was also fixed
in the preview generator, then the final run verified that the real stylesheet
loaded. Neither earlier failure is counted as a pass.

The database suite covers membership capacity, ownership, concurrent admission,
revocation and connection-key lifecycle. A review also found an authorization
race in long polling; the final check now occurs after the last awaited heartbeat
before delivery. Regression tests cover this boundary.

## Evidence retained on Angela's workstation

Artifacts are stored outside user profiles at:

`C:\Development\XAIHT\artifacts\rc-multiuser-20261129`

Useful files:

- `session.log`: visible command transcript.
- `web-tests-accepted.json`: website results.
- `real-mysql-accepted.log` and `mysql-latest-result.json`: real database run
  and shutdown/cleanup evidence.
- `english-rc.json`, `spanish-rc.json`, `parity.json`: edition results.
- `rc-core-final.log`: local core results.
- `native-build-accepted.log`, `native-access-accepted.log`,
  `native-owner-dialog.log`: native verification.
- `browser-02/results.json` and the PNGs beside it: accepted browser checks.
- `final-source-checks.log`: final whitespace/status review across all four
  repositories.

These machine-local logs and screenshots are not required installation assets.

## What this does not certify

The local identity fixtures did not sign into real Google accounts. Browser
viewport checks are not physical-phone acceptance. Source and Debug checks are
not installer or installed-service acceptance. No website deployment, executable
release packaging, installed-service replacement, commit, push or tag was
performed.

The final production acceptance sequence is to deploy matching website/native
updates, sign in with Angela and a second real approved Google account, connect
that person's computer, send a harmless real prompt, refresh the conversation,
and verify suspension followed by fresh-key recovery.

Tlamatini must already be running. This remains the existing HTTPS relay, not
end-to-end or post-quantum encryption. Revocation prevents further authorized
delivery; it cannot undo actions that have already completed.

Existing private configuration changes and the user's native 1.1.1 version
changes were preserved. Tlamatini release identifiers remain unchanged.
