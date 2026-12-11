# Website refresh — Tlamatini 1.103.0

Historical record: the latest released version is now [Tlamatini 1.105.1](tlamatini-1.105.1.md).
**Tlamatini 1.103.0** was released on 6 December 2026, in English and Spanish. This refresh makes **Voice Mode** the crown jewel of the website: a new
section, placed before the Live Editor and Terminater showcases on the Home,
Tlamatini and Launch pages, shows her talking with you the way a person does. The
site keeps one version, with edition-specific release, installer, source archive
and documentation links. Its existing design, imagery and animations are preserved.

## The crown jewel: Voice Mode

`src/components/VoiceModeShowcase.tsx` and `src/components/VoiceModeShowcase.css`
(section `#voice-mode`) present:

- **Her portrait on a living stage.** Her existing portrait
  (`/images/tlamatini/shoulders-tlamatini.webp`) sits inside three rings and an
  eleven-bar level meter whose color follows the conversation: teal while she
  listens, gold while she speaks, slate when you talk over her and grey when you
  stop her. No new image asset was added.
- **A conversation that plays by itself.** Seven lines about an STM32 build play
  once the section is on screen. Each line carries a short note on what Voice Mode
  is doing: Smart Turn v3.2 hears that you have finished, she starts with her first
  sentence in her own voice, she pauses within a quarter of a second when you talk
  over her, a short "mm-hm" lets her go on, Multi-Turn lets her run the tools
  herself, and "Stop" is a spoken command. Pause shows the whole conversation at
  once; Play continues it.
- **Six benefits.** Her own voice: Bella in English, Dora in Spanish; with a fitting
  NVIDIA card she offers her voice files once (about 2.1 GB, checked and
  resumable), and every other computer speaks with the browser voice. Talking over
  her. Natural turns. Spoken commands: "Stop", "Wait" and "Repeat that", while
  "Goodbye, Tlamatini" ends the conversation. Work by voice: Multi-Turn, steering
  by voice, a spoken yes or no for Ask Execs, or typing and clicking **Steer**.
  Fast and private: 78 ms instead of 782 ms for a 3-second sentence on an RTX 4070,
  no graphics card required, recognition on her computer and audio never written
  to disk.
- **The keys.** Ctrl+Alt+V starts or ends, Esc ends at once, M mutes or unmutes
  your microphone and Space skips what she is saying.
- **Two actions.** Download the edition's 1.103.0 installer, or read the Voice Mode
  guide in the edition's repository.

The Spanish edition says **Modo de voz**, **Hablar** and **Guiar**, with the same
conversation, states and facts. The Play/Pause button reports its state with
`aria-pressed` and the conversation is an ordered list. With reduced motion the
section starts still, with every line shown; the animation runs only while the
section is on screen. On a phone the crown sits centered above the section label.

## Other changes in this refresh

- `src/i18n/editions.ts`: `LATEST_RELEASE` is `1.103.0`; every edition release,
  installer, source and guide link follows it.
- The edition summaries, the Home overview, the footer call to action, the
  Tlamatini hero, the Launch page and the page description (`index.html`) now lead
  with Voice Mode; the edition summaries also name the **Steer** button
  (**Guiar**).
- `README.md` and the campaign documents name 1.103.0 as the latest released
  version; the claims ledger gains rows for the Voice Mode conversation and for
  steering while she works.
- The earlier refresh records (1.92.4, 1.93.5, 1.97.0 and 1.99.0) point here as the
  latest release.
- Tests: `api/editions.test.ts` pins `1.103.0`; `api/tlamatini-content.test.ts`
  requires Voice Mode among the crown-jewel features; the new
  `api/voice-mode-showcase.test.ts` checks the section's place on the three pages,
  that the English and Spanish conversations match line by line, the key facts,
  the accessibility hooks and the reduced-motion styles.

The catalog is unchanged: 87 workflow agents, 68 chat-agent launchers, 111 built-in
Multi-Turn tools and 29 skills.

## Source references

- [English 1.103.0 release notes](https://github.com/XAIHT/Tlamatini/blob/main/docs/changes/2026-12-06-v1.103.0.md)
- [Spanish 1.103.0 release notes](https://github.com/XAIHT/Tlamatini-Spanish/blob/main/docs/changes/2026-12-06-v1.103.0.md)
- [Voice Mode](https://github.com/XAIHT/Tlamatini/blob/main/docs/voice-mode.md)
  and [Steering](https://github.com/XAIHT/Tlamatini/blob/main/docs/steering.md)
- The Voice Mode releases it builds on:
  [1.100.0](https://github.com/XAIHT/Tlamatini/blob/main/docs/changes/2026-12-01-v1.100.0.md),
  [1.101.0](https://github.com/XAIHT/Tlamatini/blob/main/docs/changes/2026-12-03-v1.101.0.md)
  and [1.102.0-beta.1](https://github.com/XAIHT/Tlamatini/blob/main/docs/changes/2026-12-05-v1.102.0-beta.1.md)

Version metadata lives in `src/i18n/editions.ts`; bilingual product copy in
`src/i18n/translations.ts`, `src/pages/Launch.tsx` and `src/i18n/installation.ts`.
Historical release notes preserve dated evidence.

## Verification scope

Verification covers TypeScript, ESLint on the changed source and test files, the
content/API test suite, the production client/server build and a visible English
and Spanish check of the new section in real Chrome at 1400 and 390 CSS pixels.
These are desktop Chrome viewport checks, not physical-phone tests. Website
verification does not certify the Windows installers. No production deployment
was performed.

## Validation — 2026-12-06

- `tsc -b`: passed. ESLint on the nine changed source and test files: passed.
- `vitest run`, the full suite on the final code: 251 tests passed and 13 skipped;
  17 test files passed and 1 skipped.
- `npm run build`: passed for the production client and server (9.9 s). Vite
  reports the existing large-chunk warning: the main JavaScript bundle is about
  979 kB minified, 316 kB gzipped.
- Voice Mode tests (`api/voice-mode-showcase.test.ts`, `api/editions.test.ts` and
  `api/live-editor-showcase.test.ts`): 16 passed.
- Visible check in real Chrome, every photo taken by Shoter with Chrome verified as
  the front window: 34 checkpoints passed, 0 failed. In English and Spanish it
  confirmed the section's place on the Home page, the heading, her portrait, the
  Steer (Guiar) mention, the conversation advancing by itself with its badge, Pause
  freezing it and Play resuming it, no sideways scrolling at 390 px and the crown
  centered above the label on a phone (the old side-by-side layout, forced as a
  control, measured 154 and 166 px off center). In English it also confirmed that
  the section leads the Tlamatini and Launch pages and starts still with reduced
  motion. No page raised a script error.

Local evidence is in `C:\Development\XAIHT\web-app\.cache\voice-visible` (not
tracked): `results.json` and the full-desktop photos taken with Shoter, with Chrome
raised by Windower before each photo.
