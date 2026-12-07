# Website refresh — Tlamatini 1.99.0

Historical record: the latest released version is now [Tlamatini 1.103.0](tlamatini-1.103.0.md).
This refresh presented **1.99.0** in English and Spanish, with
**Tlachihuani 1.2.0** as its companion for phone prompts. The website uses one
version with edition-specific release, installer, source archive and documentation
links. Its existing design, components, imagery and animations are preserved.

## What visitors can discover

- **Voice Mode.** **Talk** (Spanish: **Hablar**), between Mic and Send or with
  Ctrl+Alt+V, holds a hands-free spoken conversation. The browser sends sound only
  while you speak, Tlamatini's own speech recognizer on her computer decides when you
  have finished, and your words go through the ordinary chat. Answers are spoken with
  the browser voice; Esc ends, M mutes and Space skips. It uses the microphone of the
  device showing the page, so it works on `localhost` or over HTTPS. Audio is never
  written to disk.
- **Phone setup where you start.** The local **Panels → Tlachihuani ·
  Remote-Controller** page begins with the xaiht.org setup steps.
- **Approved access.** XT in Tlachihuani 1.2.0 keeps a computer key and its local
  grants while the Google account waits for approval, and withdraws those grants when
  access is revoked or the key is removed.
- **Safer tool names.** A short or differently capitalized tool name is resolved to
  the real tool before Ask Execs and the other safety checks judge it.
- **Carried from 1.97.0.** Up to 32 Canvas tabs, explicit chat context, Interactor
  across documents, the microphone beside Send, visible Terminater commands and
  verified Torrenter downloads remain included.

The catalog remains 87 workflow agents, 68 chat-agent launchers, 111 built-in
Multi-Turn tools and 29 skills.

## Changed in this refresh

- `src/i18n/editions.ts`: `LATEST_RELEASE` is `1.99.0`; every edition release,
  installer, source and guide link follows it.
- The English and Spanish edition summaries and the page description lead with
  Voice Mode.
- The phone setup guide (`src/components/RcSetupGuide.tsx`) and
  [approved users](rc-approved-users.md) name Tlachihuani 1.2.0.
- `api/editions.test.ts` pins `1.99.0` as the one latest release.

## Source references

- [English 1.99.0 release notes](https://github.com/XAIHT/Tlamatini/blob/main/docs/changes/2026-11-30-v1.99.0.md)
- [Spanish 1.99.0 release notes](https://github.com/XAIHT/Tlamatini-Spanish/blob/main/docs/changes/2026-11-30-v1.99.0.md)
- [Voice Mode](https://github.com/XAIHT/Tlamatini/blob/main/docs/voice-mode.md)
- [Tlachihuani 1.2.0 release notes](https://github.com/angelahack1/Tlachihuani/blob/main/docs/releases/v1.2.0.md)

Version metadata lives in `src/i18n/editions.ts`; bilingual product copy in
`src/i18n/translations.ts`, `src/pages/Launch.tsx` and `src/i18n/installation.ts`.
Historical release notes preserve dated evidence.

## Verification scope

This refresh changes version metadata, copy and documentation. No website test
run, production build or deployment was performed in this documentation pass. The
last full website validation is recorded in the
[1.97.0 refresh](tlamatini-1.97.0.md#validation--2026-11-21).
