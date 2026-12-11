# Tlachihuani on the XAIHT website

Created by Angela López Mendoza · XAIHT.

The public `/tlachihuani` page presents Tlachihuani as Tlamatini's optional Windows
companion. It uses the existing black-and-gold site design with restrained XT teal
accents. The page and all new promotional copy are available in English and Latin
American Spanish through the existing language selector and `?lang=en|es` links.
Viewing the product page does not require an account. Tlamatini-RC retains its
existing sign-in and access controls.

## Where visitors find it

- Desktop and mobile navigation include **Tlachihuani**.
- A short homepage teaser follows the overview. A larger showcase follows
  Terminater, preserving the existing voice, Live Editor and terminal sections.
- The Tlamatini installation section and download footer offer a clearly separate,
  optional companion link. English and Spanish Tlamatini installer links remain
  tied to their respective editions.
- The product page includes five capability cards, a connection diagram, four
  setup steps, six expandable questions, release and repository links.
- Its title, description, repository and support links identify Tlachihuani;
  navigating back restores the Tlamatini metadata.

## Product claims and their boundaries

The five capabilities are Tlamatini-RC, Torrenter, Flow Pills, XT service controls
and HandGI. Maintain these distinctions when updating the copy:

- Administrator permission installs the Windows services. It does not grant the
  AI unrestricted administrator authority. XT runs without elevation; the services
  use dedicated Windows accounts.
- Services install stopped. Optional tray startup at Windows sign-in does not
  start the services.
- Hosted phone access requires an awake, connected PC, a running Tlamatini,
  Remote-Controller, XT's website connection, approved Google membership and
  explicit access to the intended local account.
- The PC makes outgoing HTTPS connections. The hosted route does not wake the PC
  or launch Tlamatini. The website handles and stores prompts and answers; do not
  advertise this route as end-to-end or post-quantum encrypted.
- Execution approval covers selected protected actions, not every tool.
- Torrenter transfers persist while Jobs is running, independently of the browser
  or Tlamatini chat.
- HandGI processes camera images locally and needs compatible camera/hardware.
  It can be paused or stopped. Do not promise that starting all services excludes it.
- In Tlachihuani 1.4.0 a new Windows user starts with three HandGI gestures, Close,
  Maximize-Window and Open Start, and hand control starts paused. An existing gesture
  library takes precedence. Live-camera accuracy still depends on the user's camera.
- English and Spanish account bindings are distinct even with matching usernames.

The diagram is an illustration of the connection, not a live dashboard or an
application screenshot. See [remote-prompts.md](remote-prompts.md) for the actual
hosted integration contract and operational test history.

## Copy, versions and links

| Purpose | Source |
| --- | --- |
| English and Spanish companion copy | `src/i18n/tlachihuani.ts` |
| Companion version and destinations | `src/lib/tlachihuani-release.ts` |
| Public product page | `src/pages/Tlachihuani.tsx` |
| Homepage teaser, showcase, diagram and cards | `src/components/TlachihuaniShowcase.tsx` |
| Scoped presentation | `src/components/TlachihuaniShowcase.css` |
| Optional installation/download callout | `src/components/CompanionDownload.tsx` |
| Page-aware metadata | `src/i18n/LanguageProvider.tsx` |

Tlachihuani **1.4.0** and Tlamatini **1.105.1** retain their separate version
numbers. `tlachihuaniRelease.version` feeds the page badge, the navigation label and
the Tlamatini-RC setup guide; the 10 December 2026 refresh presents both versions.

The companion repository is `XAIHT/Tlachihuani`. The former `angelahack1/Tlachihuani`
repository was retired on 10 December 2026 and its links now return 404, so every
companion link comes from `src/lib/tlachihuani-release.ts`. The CTA says **View Windows
releases / Ver versiones para Windows** and opens its releases index. Do not
construct an unverified ZIP filename or point to a Tlamatini installer. The setup
guide is the localized `/tlachihuani#setup` section, so visitors receive the current
instructions in their selected language.

On 7 December 2026, the public releases check of the former repository exposed v0.2.1
but no v1.2.1 release asset. The neutral releases-index CTA deliberately avoids promising a nonexistent
direct download. Recheck actual asset URLs before replacing it with a direct ZIP.

## Branding and image maintenance

The XT mark comes from Tlachihuani's own `assets/branding/xt-preview.png`.
Its original is retained at `assets/image-sources/tlachihuani/xt.png`; the public
asset is a lossless 128 × 128 WebP at `public/images/tlachihuani/xt.webp`.
`assets/image-manifest.json` records source/output hashes, sizes and dimensions.
The conversion preserves every decoded pixel. No unrelated images were regenerated.

`npm run images:optimize` inventories nested source folders, preserves existing
per-image quality choices, and keeps the XT mark lossless. This also retains the
preexisting nested Live Editor images when regenerating the full image inventory.

## Verification

Run development checks visibly, following the repository's execution policy:

```powershell
npm run check
npx vitest run src/lib/tlachihuani-showcase.test.ts api/image-assets.test.ts api/editions.test.ts api/voice-mode-showcase.test.ts api/live-editor-showcase.test.ts api/installation-guide.test.ts api/tlamatini-content.test.ts
npm run build
git diff --check
```

Lint the changed TypeScript/TSX files and `scripts/optimize-images.mjs` as well.
The focused tests cover localized promotion, separate product destinations,
existing showcase/installation content, and the image inventory's hashes,
dimensions, transparency and lossless XT pixels.

For visible browser acceptance, use an anonymous local preview in both languages:

1. Open the homepage, follow its teaser to Tlachihuani, and check the browser title,
   icon, five cards, six questions and release/support destinations.
2. Follow the installation anchor; ensure its heading stays below the fixed nav.
3. Expand and collapse a question with both pointer and keyboard.
4. Switch languages, reload, and return home; check language persistence and titles.
5. Check the separate companion callout beside each edition's Tlamatini installer.
6. Repeat at 320, 390, 768, 1280 and 1440 CSS pixels. Check actual element bounds,
   mobile menu operation, Escape/focus restoration, and browser errors.

These checks exercise public marketing pages. They do not install software, sign
in to Google, send remote prompts, grant account access or deploy the website.

### Recorded result · 7 December 2026

- TypeScript project check and focused ESLint: passed.
- Seven focused test files: **138 tests passed**.
- Production client and server build: passed. Vite reports a bundle-size warning
  for the main JavaScript chunk; it does not fail the build.
- Headed Chrome acceptance: **39 checkpoints passed** across both languages and
  the five viewport widths above, with no page JavaScript errors. This checks
  responsive browser layouts, not native Safari or physical phone execution.
- Git whitespace check: passed. Nothing was committed or deployed.

### Recorded result · 10 December 2026

- Tlachihuani 1.4.0 and the move to `XAIHT/Tlachihuani`: TypeScript check, ESLint on
  the changed files, the full test suite (259 passed, 13 skipped), the production
  build and the Git whitespace check passed.
- Headed Chrome against the production build: 46 checkpoints passed in both languages
  at 1400 and 390 CSS pixels, with no page script error. See
  [the 1.105.1 website refresh](tlamatini-1.105.1.md) for the full list.
