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
- The homepage highlights HandGI near the top and links to the visual
  walkthrough on `/tlachihuani`. The existing Voice Mode, Live Editor and Terminater
  sections keep their order.
- The Tlamatini installation section and download footer offer a clearly separate,
  optional companion link. English and Spanish Tlamatini installer links remain
  tied to their respective editions.
- The product page opens with HandGI. Visitors can also explore the other
  capabilities, review the phone connection diagram and find setup instructions,
  common questions, releases and the source repository.
- Its title, description, repository and support links identify Tlachihuani;
  navigating back restores the Tlamatini metadata.

## HandGI in the browser / HandGI en el navegador

**English.** The website explains HandGI in both languages. Tlachihuani and HandGI
have an English-only Windows interface. Tlamatini has English and Spanish editions.
Three still portraits show how a hand position becomes part of a gesture. The
`#gesture-studio` link opens a static walkthrough of the real Windows dialogs.
The `#two-hands` section shows the 1.8.0 Resize Window gesture in three stills:
the portrait with the steps, the five moves and the four frame signs. A link under
the HandGI heading jumps to it. Each language loads its own stills, converted from
the campaign set in `campaign/assets/handgi-two-hands/`.
The website does not request camera access or change Windows or HandGI settings.

**Español.** La página explica HandGI en español e inglés. La interfaz de
Tlachihuani y HandGI solo está en inglés. Tlamatini sí tiene ediciones en ambos
idiomas. Tres imágenes fijas muestran cómo combinar señas para crear un gesto.
La sección `#gesture-studio` identifica los controles de las ventanas reales de
Windows. La sección `#two-hands` muestra el gesto Resize Window de la versión 1.8.0
en tres imágenes: el retrato con los pasos, los cinco movimientos y las cuatro señas
de marco. Un enlace bajo el título de HandGI lleva a ella. Cada idioma carga sus
propias imágenes. La página no pide acceso a la cámara ni modifica el equipo.

| Stage / Etapa | Left hand | Right hand | Seña de la mano derecha |
| --- | --- | --- | --- |
| 1 | Indifferent | Open hand | Mano abierta |
| 2 | Indifferent | Peace and love | Seña de paz |
| 3 | Indifferent | Closed fist | Puño cerrado |

**Quick minimize** is an example created for the guide. It uses **Minimize window**.
New profiles include Minimize Window, Maximize-Window, Open Start, Move Window, Prev Page, Next Page and Resize Window.
Minimize Window uses Present → Open hand → Closed fist with the right hand. A saved library takes priority. The
installed editor supports up to 1,000 gestures, each with up to 100 stages using
one or both hands. A custom sign learned in Statics controls sound. Dynamics uses
the built-in signs and per-hand conditions.

**Quick minimize** es un ejemplo para esta guía. La acción **Minimize window**
minimiza la ventana activa. Los siete gestos iniciales son Minimize Window,
Maximize-Window, Open Start, Move Window, Prev Page, Next Page y Resize Window. Minimize Window usa Present → Open hand → Closed fist con la mano derecha. La biblioteca guardada tiene prioridad. El editor admite hasta 1,000 gestos de hasta 100
etapas con una o ambas manos. Las señas que enseñas en Statics controlan el sonido.
Dynamics usa las señas integradas y las condiciones de cada mano.

In XT, follow **Show panel → Services… → Runtime → HandGI → Signs…**. In
**Gestures → Dynamics**, use **New gesture**, name it, choose the action, add
each pair with **Add stage** and save with **Accept**. Test with **Practice**.
Choose **Done**, switch **On** for the saved gesture and use **Turn on hand control**
when ready. [HandGI desktop guide](https://github.com/XAIHT/Tlachihuani/blob/main/docs/handgi.md)

## Product claims and their boundaries

The five capabilities are HandGI, Tlamatini-RC, Torrenter, Flow Pills and XT
service controls. Keep these distinctions clear when updating the copy.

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
- The installed HandGI processes images locally and requires a compatible camera
  and hardware. Starting all services can start HandGI. The visual walkthrough
  cannot establish camera recognition accuracy.
- English and Spanish account bindings are distinct even with matching usernames.

The diagram is an illustration of the connection, not a live dashboard or an
application screenshot. See [remote-prompts.md](remote-prompts.md) for the actual
hosted integration contract and operational test history.

## Copy, versions and links

| Purpose | Source |
| --- | --- |
| English and Spanish companion copy | `src/i18n/tlachihuani.ts` |
| Portrait order and native control coordinates | `src/lib/handgi.ts` |
| HandGI copy and Windows steps | `src/i18n/handgi.ts` |
| HandGI walkthrough and responsive styles | `src/components/HandGIShowcase.tsx` and `src/components/HandGIShowcase.css` |
| Companion version and destinations | `src/lib/tlachihuani-release.ts` |
| Public product page | `src/pages/Tlachihuani.tsx` |
| Homepage promotion, showcase, diagram and cards | `src/components/TlachihuaniShowcase.tsx` |
| Scoped presentation | `src/components/TlachihuaniShowcase.css` |
| Optional installation/download callout | `src/components/CompanionDownload.tsx` |
| Page-aware metadata | `src/i18n/LanguageProvider.tsx` |

Tlachihuani **1.8.0** and Tlamatini **2.2.0** retain their separate version
numbers. `tlachihuaniRelease.version` feeds the page badge, the navigation label and
the Tlamatini-RC setup guide; the [13 December guide](tlamatini-2.1.1.md) explains the saved settings and upgrade steps.

The companion repository is `XAIHT/Tlachihuani`. The former `angelahack1/Tlachihuani`
repository was retired on 10 December 2026 and its links now return 404, so every
companion link comes from `src/lib/tlachihuani-release.ts`. The HandGI and installation calls to action both open the release list. Do not
construct an unverified ZIP filename or point to a Tlamatini installer. The setup
guide is the localized `/tlachihuani#setup` section, so visitors receive the current
instructions in their selected language.

On 7 December 2026, the public releases check of the former repository exposed v0.2.1
but no v1.2.1 release asset. The neutral releases-index CTA deliberately avoids promising a nonexistent
direct download. Recheck actual asset URLs before replacing it with a direct ZIP.

## Branding and image maintenance

Three AI-generated still portraits illustrate the signs. The four camera-off
Windows captures use lossless WebP. See [the image notes](../public/images/tlachihuani/README.md)
for capture conditions and image sources. Lettered callouts live in the page and
leave the original screenshot pixels intact.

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
npx vitest run src/lib/handgi.test.ts src/lib/tlachihuani-showcase.test.ts api/image-assets.test.ts api/editions.test.ts api/voice-mode-showcase.test.ts api/live-editor-showcase.test.ts api/installation-guide.test.ts api/tlamatini-content.test.ts
npm run build
git diff --check
```

Lint the changed TypeScript/TSX files and `scripts/optimize-images.mjs` as well.
The focused tests cover localized promotion, separate product destinations,
existing showcase/installation content, and the image inventory's hashes,
dimensions, transparency and lossless XT pixels.

Run `scripts/handgi-visible.py` with Tlamatini’s bundled Python after the build. It uses visible Chrome with an isolated local profile. Inspect the Shoter capture `browser-waiting.png` in the printed output directory before creating `browser.confirmed` there. Use `--serve` to keep the local preview available after the checks. The two tabs remain open for review.

The broader acceptance checklist for the website includes the following checks in both languages.

1. Open the homepage and follow the HandGI promotion to Tlachihuani. Check the
   browser title, description, icon, capability cards, questions, releases and support links.
2. Check the open palm, V and fist in order, the language notice and the four
   Windows dialogs. Verify the control labels against the lettered callouts and
   confirm the illustration has no camera, video or interactive gesture controls.
3. Follow the installation anchor and check that its heading clears the fixed nav.
4. Expand and collapse a question with both pointer and keyboard.
5. Switch languages, reload and return home. Check language persistence and titles.
6. Check the separate companion callout beside each edition's Tlamatini installer.
7. Repeat at 320, 390, 768, 1024, 1280 and 1440 CSS pixels. Check actual element bounds,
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
