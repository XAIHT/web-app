# Website refresh — Tlamatini 1.105.1 and Tlachihuani 1.4.0

**Tlamatini 1.105.1 is the latest released version** (9 December 2026), in English
and Spanish, and **Tlachihuani 1.4.0** is the latest release of its Windows companion
(10 December 2026). This refresh updates what the website says and where it links.
Its design, imagery and animations are unchanged.

## Tlamatini 1.105.1

- `src/i18n/editions.ts`: `LATEST_RELEASE` is `1.105.1`. Each edition's release page,
  installer (`Tlamatini_Release_v1.105.1_Win11x64.zip`,
  `Tlamatini-Spanish_Release_v1.105.1_Win11x64.zip`), source archive and guide follow it.
- **Voice Mode waits until you finish a long request** (1.105.1). The Voice Mode
  introduction, the **Natural turns** benefit, the edition summaries, the Launch page
  and the page description say so: after 5 seconds of speech only the preset's
  sound-gate silence ends the turn (2.5 to 5 s), for up to three minutes. A short
  question still ends as before.
- **Voice Mode and the avatar take turns** (1.105.0). The **Her own voice** benefit
  says that clicking Talk silences the avatar at once and that no other Tlamatini page
  speaks while Voice Mode is on.
- **Setup installs exactly where you say** (1.105.0). The installation step, both
  Windows delivery descriptions and the edition summaries say that Tlamatini installs
  exactly in the folder you choose and that **Abort installation** undoes every change.
- The Spanish edition says **Modo de voz**, **Hablar**, **compuerta de sonido** and
  **Abortar instalación**, with the same facts.

## Tlachihuani 1.4.0

- `src/lib/tlachihuani-release.ts`: version `1.4.0`. Every companion link (repository,
  issues, release notes and the download button) now points to
  [XAIHT/Tlachihuani](https://github.com/XAIHT/Tlachihuani). The former
  `angelahack1/Tlachihuani` repository was retired on 10 December 2026; its pages
  answered 404, so the site's old companion links were broken.
- The HandGI card describes 1.4.0: a thumb sign turns the volume up or down; show a
  hand, then make two signs in order to act on windows; new users get Close,
  Maximize-Window and Open Start; hand control starts paused, so practice first.
- The first setup step tells an upgrading user to choose **Exit Tray… → End
  everything and exit** in XT and uninstall the previous version before installing.
- The Tlamatini-RC quick guide reads its Tlachihuani version from
  `tlachihuaniRelease.version` instead of a fixed 1.2.0. The optional Torrenter step
  links Tlachihuani's Windows releases instead of "your distributor".

## Other changes

- `README.md`, `docs/rc-approved-users.md`, `docs/tlachihuani-website.md` and the
  campaign documents name 1.105.1 and 1.4.0. The claims ledger gains rows for the
  long-request sound gate, the avatar taking turns, the setup window and the HandGI
  gestures on first use.
- The campaign research paper (`campaign/paper/`: Markdown, PDF and its text copy) and
  both campaign decks (`campaign/decks/`) name Tlamatini 1.105.1 and the 10 December
  2026 review instead of 1.97.0. The paper generator `generate_impact_paper.py` now
  reproduces the published PDF: before the version change, its rebuilt text matched the
  23 November PDF exactly on all 15 pages.
- The earlier refresh records (1.92.4, 1.93.5, 1.97.0, 1.99.0 and 1.103.0) point here
  as the latest release. The 1.99.0 record's Tlachihuani 1.2.0 link now uses XAIHT.
- Tests: `api/editions.test.ts` pins `1.105.1`; `src/lib/tlachihuani-showcase.test.ts`
  pins version `1.4.0` and keeps every companion link in XAIHT/Tlachihuani.

## Catalog review · 12 December 2026

The [current catalog](../README.md#local-file-protection) includes 93 workflow agents, 74 chat-agent launchers, 117 built-in Multi-Turn tools and 29 skills. Six agents handle post-quantum file operations. LegacyBufferKeys remains available for older test buffers. The dated verification below covers the original website refresh.

## Source references

- [English 1.105.1 release notes](https://github.com/XAIHT/Tlamatini/blob/main/docs/changes/2026-12-09-v1.105.1.md)
  and [1.105.0](https://github.com/XAIHT/Tlamatini/blob/main/docs/changes/2026-12-07-v1.105.0.md)
- [Spanish 1.105.1 release notes](https://github.com/XAIHT/Tlamatini-Spanish/blob/main/docs/changes/2026-12-09-v1.105.1.md)
  and [1.105.0](https://github.com/XAIHT/Tlamatini-Spanish/blob/main/docs/changes/2026-12-07-v1.105.0.md)
- [Tlachihuani 1.4.0 release notes](https://github.com/XAIHT/Tlachihuani/blob/main/docs/releases/v1.4.0.md)
  and [HandGI guide](https://github.com/XAIHT/Tlachihuani/blob/main/docs/handgi.md)

Version metadata lives in `src/i18n/editions.ts` and `src/lib/tlachihuani-release.ts`;
bilingual product copy in `src/i18n/translations.ts`, `src/i18n/tlachihuani.ts`,
`src/pages/Launch.tsx` and `src/i18n/installation.ts`. Historical release notes
preserve dated evidence.

## Verification scope

Verification covers TypeScript, ESLint on the changed source and test files, the full
test suite, the production client/server build, the published download links and a
visible English and Spanish check of the changed pages in real Chrome at 1400 and
390 CSS pixels. These are desktop Chrome viewport checks, not physical-phone tests.
Website verification does not certify the Windows installers. No production
deployment was performed.

## Validation — 2026-12-10

- `tsc -b`: passed. ESLint on the nine changed source and test files: passed.
- `vitest run`: 259 tests passed and 13 skipped; 18 test files passed and 1 skipped.
- `npm run build`: passed for the production client and server (client in 7.25 s).
  Vite reports the existing large-chunk warning: the main JavaScript bundle is about
  1,008 kB minified, 323 kB gzipped.
- `git diff --check`: passed.
- Campaign paper: rebuilt with the carried Tlamatini Python; a page-by-page text comparison
  with the previous PDF shows only the five version and date lines changed, still 15 pages.
  Campaign decks: only five slide labels and two file-property lines changed (same package
  parts, same order); PowerPoint opened both decks (18 and 20 slides) and rendered every
  changed slide with its new label on one line.
- GitHub: both installer assets the site links exist in the v1.105.1 releases
  (`Tlamatini_Release_v1.105.1_Win11x64.zip`, 1,477,524,389 bytes;
  `Tlamatini-Spanish_Release_v1.105.1_Win11x64.zip`, 1,514,585,777 bytes).
  `github.com/XAIHT/Tlachihuani/releases` answered 200; `github.com/angelahack1/Tlachihuani`
  and its releases page answered 404.
- Visible check in real Chrome against the production build (`vite preview`), every
  photo taken by Shoter after Windower raised Chrome and the page confirmed
  `document.hasFocus()`: 46 checks passed, 0 failed, with no page script error. In
  English and Spanish it confirmed the Tlachihuani badge and phone menu at v1.4.0,
  every companion link on XAIHT/Tlachihuani with none to the retired repository, the
  HandGI card and upgrade step, the Voice Mode intro, sound-gate and avatar texts,
  v1.105.1 in the home page and phone menu, the exact v1.105.1 installer links, the
  Abort step, the Torrenter link and no sideways scrolling at 1400 and 390 px. A first
  run reported 32 passed and 10 failed; all 10 were faults in the check script itself
  (the version label exists only in the phone menu, and the focus check refused photos
  while the page had focus). The script was corrected and the full check run again.

Local evidence is in `C:\Development\XAIHT\web-app\.cache\release-1105-visible` (not
tracked): `results.json` and the seven full-desktop photos taken with Shoter.
