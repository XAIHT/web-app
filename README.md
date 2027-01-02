<p align="center">
  <img src="public/images/hero-xaiht.webp" alt="XAIHT" width="220" />
</p>

<h1 align="center">XAIHT · xaiht.org</h1>

<h3 align="center">The web home of <em>Tlamatini</em>.</h3>

<p align="center">
  <em>"One who knows" — in Nahuatl.</em><br/>
  The official marketing &amp; documentation website for <strong>Tlamatini</strong>, the local-first AI developer assistant — a React&nbsp;19 single-page app with a Hono&nbsp;+&nbsp;tRPC backend, served from a Google Cloud VM at <strong>xaiht.org</strong>.
</p>

<p align="center">
  <a href="https://xaiht.org"><strong>🌐 Live site</strong></a> &nbsp;·&nbsp;
  <a href="https://github.com/XAIHT/Tlamatini"><strong>📦 The Tlamatini app</strong></a> &nbsp;·&nbsp;
  <a href="#-quickstart-local-dev-in-5-minutes"><strong>⚡ Quickstart</strong></a> &nbsp;·&nbsp;
  <a href="#7-build--deploy"><strong>🚀 Deploy</strong></a>
</p>

---

### 🌟 What is this repo?

> This is **not** the Tlamatini desktop application — that lives at [github.com/XAIHT/Tlamatini](https://github.com/XAIHT/Tlamatini).
>
> This repo is the **public-facing website** that tells the world what Tlamatini is, shows the demos, and walks visitors through installation. It is a fully-fledged fullstack app in its own right: a React front end, a typed RPC backend, Google sign-in, a MySQL database, and a one-command Docker deploy to Google Cloud.

### Tlamatini 2.5.3

The latest releases are **Tlamatini 2.5.3** in English and Spanish and **Tlachihuani 1.15.1**.

Tlamatini 2.5.3 carries the guides for Tlachihuani 1.15.1. Ask her how to erase the files of a
download after a review in XT, keep up to eight xaiht.org accounts connected on one PC or update
Tlachihuani, and she answers with the current steps. See
[the bilingual guide](docs/tlamatini-2.5.3.md).

A copy, a build or a download that is still working is never cut, even when it takes hours or
days. A general time limit stops a program only when the limit has passed and the program has
done no work for three minutes. A limit that a person names in the chat or in a flow is exact.
While Tlamatini waits, the chat shows which agent is working and for how long. See
[the 2.5.2 guide](docs/tlamatini-2.5.2.md).

Ask Tlamatini how to connect a phone, make a hand gesture or write a Flow Pills file.
Tlachihuani-Controller answers from Tlachihuani's own guides, one instruction at a time, and
works the companion on the same PC. New gestures are saved switched off. People paste their
computer keys and allow accounts themselves. See [the 2.5.0 guide](docs/tlamatini-2.5.0.md).

Ask Tlamatini to open Models, hide Canvas or read Usage by voice or in writing.
Tlamatini-Controller checks each step on the live chat page even with every box off.
Chat needs a model that supports tools. Use Multi-Turn for files, commands and other
agents. The controller also works in a flow inside Tlamatini. The standalone MCP server
and Flow Pills have no live chat page. See [the 2.4.1 guide](docs/tlamatini-2.4.1.md).

Each account keeps its own chat, Canvas and terminal layout, toolbar, avatar, voice and microphone settings,
Live Editor and Terminater preferences, workflow zoom and usage range. An in-app update keeps the layout.
Reinstalling with Installer.exe resets the interface for every account. The two reset options and their
scope are in the [22 December guide](docs/tlamatini-2.3.0.md).

STM32er, ESP32er, Arduiner and ESPHomer report the build, upload and device checks separately.
Choose the board and framework before compiling. Both setup guides link to the edition’s Windows ZIP
and its matching SHA-256 file.

The English and Spanish editions distinguish spoken and typed messages, including corrections.
Tlamatini can explain which of her 95 workflow agents to use and when Ask Execs requests approval.
The [14 December product notes](docs/tlamatini-2.2.0.md) cover firmware support in both editions.

Both editions offer 136 editable prompts. The catalog selects the appropriate mode for each card.
Canvas protects unsaved work if the file on disk changes. The six Kyber agents use separate
encryption and signing keys. For the breaking change to direct tool calls, see
[the migration notes](docs/tlamatini-2.0.0.md).

English and Spanish present the same released version. **Voice Mode is the crown
jewel**: press **Talk** (between Mic and Send, or Ctrl+Alt+V) and talk with her like a
person. Since 1.105.1, she waits until you finish a long request: after 5 seconds of
speech only your preset's sound-gate silence ends the turn, for up to three minutes,
and up to 12,000 characters of it reach her. Since 1.105.0, clicking **Talk** silences
the avatar at once, and setup installs exactly in the folder you type, with **Abort
installation** undoing every change. She answers in her own voice sentence by
sentence, keeps listening while she speaks, pauses within about a quarter of a second
when you talk over her, lets a quick "mm-hm" pass and obeys spoken commands ("Stop",
"Wait", "Repeat that"). With Multi-Turn on, a spoken request runs her full chain of
tools, and you can steer her by voice, or with the **Steer** button beside Cancel,
while she works. Her own voice needs a fitting NVIDIA card (she offers her voice files
once); other computers use the browser voice. Voice Mode uses the microphone of the
device showing the page, so it needs `localhost` or HTTPS. The Home, Tlamatini and
Launch pages open their showcases with the animated Voice Mode stage.

## Local file protection

[Catalog checks and reproduction steps](docs/verification/2026-12-12-pqc-catalog.md) · 12 December 2026

Both languages list **95 workflow agents**, **76 chat-agent launchers**, **119 built-in Multi-Turn tools** and **29 skills**. The public catalog groups the same 95 names into nine categories. The desktop dossier groups them into thirteen.

Below the Home overview, **Explore agents** (Spanish **Ver agentes**) expands the three Kyber tasks to show all six agents and both migration guides. **View in catalog** and the Tlamatini shortcut lead to `/tlamatini?lang=en#kyber` or `/tlamatini?lang=es#kyber`, where the details are always visible. Both views use the [same catalog entries](src/lib/kyber.ts). The December 2026 NSA advisory concerns U.S. national security systems. NIST addresses public and private organizations.

KyberKeyGen generates one ML-KEM-1024 or ML-DSA-87 key pair per run. KyberEncryptor and KyberDecryptor protect files in authenticated CMS envelopes. KyberSigner creates detached signatures. KyberVerifSign reports signature validity and certificate trust separately. KyberCertIssuer issues private X.509 certificates. These operations run in Tlamatini on Windows. The website relay uses HTTPS and does not provide this file protection.

LegacyBufferKeys is the old generator for Kyber-Cipher and Kyber-DeCipher. Use disposable data only. Logs can include private keys or recovered text. The former name Kyber-KeyGen belongs only to saved-flow compatibility.

**Tlachihuani 1.15.1** · [Torrenter file review / Revisión de archivos de Torrenter](docs/tlachihuani-website.md#file-erasure)

- **English.** **Remove record** keeps the files. **Erase files…** opens a two-minute review in XT. Check the paths and byte sizes of the working and delivered copies. Torrenter uses the recorded folder and preserves pre-existing files.
- **Español.** **Remove record** conserva los archivos. **Erase files…** permite revisar la lista en XT durante dos minutos. Comprueba las rutas y los tamaños en bytes de las copias de trabajo y de las entregadas. Torrenter usa la carpeta registrada y conserva los archivos que ya estaban allí.

Tlamatini can explain and control the companion. XT keeps several xaiht.org accounts online
and lets you remove old account entries. New users start with hand control paused and seven HandGI gestures
(Minimize Window, Maximize-Window, Open Start, Move Window, Prev Page, Next Page and Resize Window). Saved libraries take precedence.
The [HandGI guide](docs/tlachihuani-website.md) covers 22 signs, including four horizontal palms and two side hands. Use a left palm turn for Page Down. Dynamics offers 15 signs per hand.
Since 1.14.2 a palm held down is less likely to run its shortcut twice.
Assign Alt+Tab or Ctrl+Tab once or hold the modifier with one hand and advance with the other.
Since 1.11.0 a Move Window or Resize Window hold stays locked while the picture of a hand is unclear for a moment,
and a hand the camera loses briefly continues the same hold when it returns.
The custom Quick minimize tutorial uses a different sequence. Close the claw to grab the active
window. Open it to release the window. **Try it → Last signs** lists the signs each hand made. Its links point to
[XAIHT/Tlachihuani](https://github.com/XAIHT/Tlachihuani); the former
`angelahack1/Tlachihuani` repository was retired. The local Remote-Controller page
begins with the xaiht.org phone setup, and XT keeps a computer key while its Google
account waits for approval.

Carried from 1.97.0: keep up to **32 documents**
in the Canvas, with independent edits, undo history, Markdown views and PDF reading
positions. Choose which documents become chat context; opening a tab alone never
shares it. Context badges identify accepted snapshots, and an older snapshot stays
selected until you update or remove it. Interactor can move between documents
during a lesson without sending edits to the wrong tab.

An asterisk marks unsaved work in every tab. Save before leaving: browser warnings
help protect dirty documents, but open editors are not crash recovery. The direct
microphone beside Send replaces the old Voice Commands catalog section. Continuous
voice, visible terminals and account-owned Torrenter downloads remain included.
See [the website release notes](docs/tlamatini-2.5.3.md), [the 2.0.0 migration](docs/tlamatini-2.0.0.md), the
[1.103.0 refresh](docs/tlamatini-1.103.0.md), the [1.99.0 refresh](docs/tlamatini-1.99.0.md)
and the [1.97.0 refresh](docs/tlamatini-1.97.0.md) for scope and validation.

The English and Spanish Tlamatini download controls use their respective **v2.5.3**
Windows release assets. The installation section links directly to each
edition's release notes, installer, SHA-256 file, tagged source ZIP and guide.
Changing the website language changes these destinations together. Ángela manages
the GitHub releases and their Windows packages. The site builds
the `.zip.sha256` download from GitHub's SHA-256 digest for that exact ZIP.
Before deploying a version change, compare both generated files with locally
computed hashes of the [public ZIPs](docs/tlamatini-2.5.3.md#windows-11-x64).

### Approved Google users and remote access

The public **Tlachihuani** page at `/tlachihuani?lang=en` or
`/tlachihuani?lang=es` introduces the optional Windows companion without requiring
sign-in. The homepage promotes it near the overview and after the existing Voice
Mode, Live Editor and Terminater showcases. Navigation, footer and Tlamatini's
installation area link to the page while preserving the selected language.

HandGI opens with a four-photo Resize Window walkthrough. The `#two-hands` guide
pairs the left and right signs for each diagonal. The `#gesture-studio` section
shows a custom one-hand shortcut and four Windows captures with lettered callouts. Tlachihuani and HandGI have an English-only interface.
Tlamatini has separate English and Spanish editions. The page also explains
Remote-Controller, Torrenter, Flow Pills and XT controls,
with administrator installation requirements, local account consent, setup steps
and an accurate HTTPS privacy explanation. The original XT artwork is retained;
the connection diagram is illustrative, not a live status display.

Companion links are centralized in `src/lib/tlachihuani-release.ts` (version **1.15.1**,
repository `XAIHT/Tlachihuani`). The product page links to GitHub Releases. The site
uses the exact ZIP filename for the [checksum route](docs/tlachihuani-website.md#companion-downloads).
Both languages use the same companion installer.

Tlamatini-RC now has a database-backed approval list for a small group (20 approved
members by default). Administrators approve email invitations or sign-in requests
and suspend access from **Manage remote access**. Each member connects only their
own computers; XT still requires explicit approval of each local Tlamatini account.
Suspension invalidates existing computer keys, including after reapproval.
English and Spanish share the same setup and ownership rules.

See [approved-user setup, administration and rollout](docs/rc-approved-users.md).
The source changes require matching website/native updates; local checks do not
claim a production deployment or Google sign-in from a physical phone.

### Phone prompts with Tlamatini-RC

The signed-in Tlamatini-RC page now includes an account-scoped prompt and answer
interface through XT's outgoing website connection. It shows execution progress,
approval requests, cancellation and complete-answer retrieval. Approve the intended
local accounts in XT before using them from the website. This is an HTTPS relay,
not the planned post-quantum transport. See the [setup and integration guide](docs/remote-prompts.md),
including deployment requirements and the Spanish quick start.

### Application Editions

The header selects the website language and the Tlamatini edition.
Tlachihuani and HandGI have a single English interface.

| Selection | Application repository |
| --- | --- |
| English | [XAIHT/Tlamatini](https://github.com/XAIHT/Tlamatini) |
| Español | [XAIHT/Tlamatini-Spanish](https://github.com/XAIHT/Tlamatini-Spanish) |

`src/i18n/editions.ts` owns each edition's version, installer, source ZIP,
repository, documentation, and issue links. Keep both editions on the latest released version, **2.5.3**, and preserve each
edition’s own repository and asset names. Never copy an English download URL into a
translated component. `useEdition()` selects the destinations; `useT()` selects
the copy. Setup instructions live in `src/i18n/installation.ts`.

Shareable URLs use `?lang=en` or `?lang=es`, retaining the route, other query
parameters, and section anchor. An explicit URL choice wins over the saved choice,
then the browser language. `LocalizedLink` keeps the selection on internal links.
The choice still works when local storage is blocked. Screenshots that show the
English application are labeled as such in both languages.

Run `npm run check`, `npm run lint`, `npm test`, and `npm run build` after an
edition update. Check both languages on mobile and desktop, including the actual
header control, reload, Back/Forward, downloads, and scroll-driven sections.

---

<p align="center">
  <a href="https://xaiht.org"><img src="https://img.shields.io/badge/LIVE-xaiht.org-1E90FF?style=for-the-badge&labelColor=2D2D2D" alt="xaiht.org" /></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/REACT-19-61DAFB?style=for-the-badge&labelColor=2D2D2D&logo=react&logoColor=white" alt="React 19" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TYPESCRIPT-5.9-3178C6?style=for-the-badge&labelColor=2D2D2D&logo=typescript&logoColor=white" alt="TypeScript 5.9" /></a>
  <a href="https://vite.dev/"><img src="https://img.shields.io/badge/VITE-7-646CFF?style=for-the-badge&labelColor=2D2D2D&logo=vite&logoColor=white" alt="Vite 7" /></a>
  <a href="https://trpc.io/"><img src="https://img.shields.io/badge/tRPC-11-398CCB?style=for-the-badge&labelColor=2D2D2D&logo=trpc&logoColor=white" alt="tRPC 11" /></a>
  <a href="https://hono.dev/"><img src="https://img.shields.io/badge/HONO-4-E36002?style=for-the-badge&labelColor=2D2D2D&logo=hono&logoColor=white" alt="Hono 4" /></a>
  <a href="https://orm.drizzle.team/"><img src="https://img.shields.io/badge/DRIZZLE-MYSQL-4479A1?style=for-the-badge&labelColor=2D2D2D&logo=mysql&logoColor=white" alt="Drizzle + MySQL" /></a>
  <a href="#73-gcp-infrastructure"><img src="https://img.shields.io/badge/RUNS%20ON-GCP%20COMPUTE-4285F4?style=for-the-badge&labelColor=2D2D2D&logo=googlecloud&logoColor=white" alt="GCP Compute" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/LICENSE-GPLV3-1E90FF?style=for-the-badge&labelColor=2D2D2D" alt="License GPLv3" /></a>
</p>

### 🚀 What it gives you that a static landing page doesn't

| | |
|---|---|
| 🎬 **A cinematic front page** | GSAP scroll-driven storytelling with three live, GPU/canvas backgrounds (moonlit ripple, silk flow-field, rain-on-glass) and a real-time moon-phase widget — all procedural, zero binary assets. |
| 🌎 **Bilingual out of the box** | Every UI string lives in a type-safe `en` / `es` dictionary. A header switch flips the whole site between English and Spanish; TypeScript guarantees no key is ever missing. |
| 🔐 **Real auth, not a mock** | Google OAuth 2.0 → signed `jose` JWT → httpOnly session cookie, with CSRF state protection and an owner auto-promote-to-admin rule. |
| 🧩 **End-to-end type safety** | tRPC 11 over Hono means the browser calls the server through fully-typed procedures — no hand-written fetch, no drift between client and API. |
| 🗄️ **A managed schema** | Drizzle ORM + MySQL with `drizzle-kit` migrations, a seed script, and per-user persistence. |
| ☁️ **One-command deploy** | Build a Docker image, push to Artifact Registry, restart a systemd unit on the GCP VM behind NGINX/HTTPS — automated end-to-end by a Jenkins pipeline. |

### 💡 The idea behind the site

> Tlamatini's pitch is that **the toolbelt beats the parameter count.** The website has to make that pitch *felt*, not just read.
>
> So instead of a flat brochure, the front page is a scroll-driven walk through the architecture — five layers, 95 agents, 29 skills — rendered over living backgrounds. The medium is the message: a local-first tool deserves a site that does real work in your browser.

### ⚡ Quickstart (local dev in 5 minutes)

Four steps: install deps, point at a MySQL database, drop in your env vars, run the dev server.

**1 · Clone &amp; install** (Node 20+):

```bash
# Open your checkout of this website repository:
cd web-app
npm ci
```

**2 · Create your env file** — copy the documented template and fill it in (full reference in [§6](#6-configuration-env)):

```bash
cp .env.example .env
# then edit .env: APP_SECRET, DATABASE_URL, GOOGLE_CLIENT_ID/SECRET, PUBLIC_BASE_URL, OWNER_GOOGLE_SUB
```

**3 · Push the schema** to your local MySQL (`mysql://root:pass@127.0.0.1:3306/xaiht`):

```bash
npm run db:push
```

**4 · Run it**:

```bash
npm run dev          # Vite + Hono dev server on http://localhost:3000
```

Open **http://localhost:3000** — the landing page renders without auth. Click **Sign in** to exercise the Google OAuth flow (you'll need an OAuth client configured, see [§2.5](#25-google-oauth-setup)).

Prefer the production path? Jump to [§7 Build &amp; Deploy](#7-build--deploy).

---

<details>
<summary><strong>📦 Recent history — click to expand</strong></summary>

> **Latest — `Implementing the Spanish/English version!`** The whole site became bilingual: every label moved into a type-safe `src/i18n/translations.ts` dictionary with `en` and `es` keys, fronted by a `LanguageProvider` and a header `LanguageSwitch`. TypeScript enforces parity between the two languages so a missing translation is a compile error, not a runtime blank.
>
> **Before that — versioned alongside the Tlamatini app.** The site tracks the product it advertises: the `/tlamatini` page mirrors the current release (v1.17.2 at time of writing — 74 agent types, 27 skills, hybrid RAG, ACPX, Unreal MCP) and its install walkthrough. Bumping the app version means refreshing the marketing copy here.

</details>

<p align="center">
  <a href="https://github.com/XAIHT/Tlamatini"><strong>📖 The Tlamatini app &amp; its docs</strong></a> &nbsp;·&nbsp;
  <a href="#10-troubleshooting"><strong>🔧 Troubleshooting</strong></a> &nbsp;·&nbsp;
  <a href="#11-contributing--license"><strong>🤝 Contributing</strong></a>
</p>

---

## Current website and remote prompts · 23 November

The signed-in `/tlamatini-rc` page sends typed prompts to a ready local Tlamatini
account explicitly approved in XT. The existing outgoing HTTPS poll carries real
commands/results separately from inert diagnostics. The server exposes `rc` and
`rcCommands` alongside `auth`, `notes` and `ping`; persistent RC tables include
`rc_computers`, `rc_messages` and `rc_commands`. English and Spanish page copy
describes the same behavior.

Ask Execs follows Tlamatini's selective policy, so Monitor Netstat can run without
asking. The corrected source label is **Ask before protected actions**. Its
candidate built but was not promoted. Phone prompt/answer, reload and approval
display passed for installed English; actual denial/no-execution and cancellation
remain pending after testing was stopped. HTTPS is not end-to-end/PQ encryption.
See [the complete guide](docs/remote-prompts.md) and its evidence/rollout section. Current release
numbers and application code are unchanged by this documentation pass.

## Table of Contents

- [1. Overview](#1-overview)
  - [1.1. What this repo is](#11-what-this-repo-is)
  - [1.2. The tech stack](#12-the-tech-stack)
  - [1.3. Where it runs](#13-where-it-runs)
- [2. Quickstart (local dev)](#2-quickstart-local-dev)
  - [2.1. Prerequisites](#21-prerequisites)
  - [2.2. Clone and install](#22-clone-and-install)
  - [2.3. Environment file](#23-environment-file)
  - [2.4. Database (Drizzle + MySQL)](#24-database-drizzle--mysql)
  - [2.5. Google OAuth setup](#25-google-oauth-setup)
  - [2.6. Run the dev server](#26-run-the-dev-server)
- [3. Project Layout](#3-project-layout)
  - [3.1. Frontend (`src/`)](#31-frontend-src)
  - [3.2. Backend (`api/`)](#32-backend-api)
  - [3.3. Shared (`contracts/`, `db/`)](#33-shared-contracts-db)
- [4. The Frontend](#4-the-frontend)
  - [4.1. Home (`/`)](#41-home-)
  - [4.2. Tlamatini (`/tlamatini`)](#42-tlamatini-tlamatini)
  - [4.3. Login (`/login`) and NotFound](#43-login-login-and-notfound)
  - [4.4. Procedural backgrounds and the liquid-glass UI](#44-procedural-backgrounds-and-the-liquid-glass-ui)
  - [4.5. Bilingual i18n (EN / ES)](#45-bilingual-i18n-en--es)
- [5. The Backend (Hono + tRPC)](#5-the-backend-hono--trpc)
  - [5.1. Server boot](#51-server-boot)
  - [5.2. The tRPC routers](#52-the-trpc-routers)
  - [5.3. The auth flow (Google OAuth)](#53-the-auth-flow-google-oauth)
  - [5.4. Database schema](#54-database-schema)
- [6. Configuration (env)](#6-configuration-env)
- [7. Build & Deploy](#7-build--deploy)
  - [7.1. Production build](#71-production-build)
  - [7.2. Docker](#72-docker)
  - [7.3. GCP infrastructure](#73-gcp-infrastructure)
  - [7.4. Jenkins CI/CD](#74-jenkins-cicd)
  - [7.5. VM helper scripts](#75-vm-helper-scripts)
- [8. npm Scripts Reference](#8-npm-scripts-reference)
- [9. Architecture at a Glance](#9-architecture-at-a-glance)
- [10. Troubleshooting](#10-troubleshooting)
- [11. Contributing & License](#11-contributing--license)

---

## 1. Overview

### 1.1. What this repo is

**XAIHT** is the website for **Tlamatini** (Nahuatl for *"one who knows"*), a local-first AI developer assistant. The site itself is a fullstack TypeScript app:

- a **React 19** single-page front end built with **Vite**, animated with **GSAP**, painted over live canvas/WebGL backgrounds;
- a **Hono** HTTP server exposing a fully-typed **tRPC 11** API plus a Google **OAuth 2.0** flow;
- a **MySQL** database accessed through **Drizzle ORM**, with `drizzle-kit` migrations and a seed script;
- packaged into a single **Docker** image and shipped to a **Google Cloud Compute Engine** VM behind NGINX/HTTPS by a **Jenkins** pipeline.

The same codebase serves both the rendered SPA (static assets) and the `/api/*` surface from one Node process.

License: **GPL-3.0** · Live: <https://xaiht.org> · The product it advertises: <https://github.com/XAIHT/Tlamatini>.

### 1.2. The tech stack

| Layer | Choices |
|---|---|
| **Front end** | React 19, React Router v7, Tailwind CSS v3 + shadcn/ui (Radix primitives), GSAP (ScrollTrigger), D3 (`d3-force`), `react-markdown` + `remark-gfm`, TanStack Query, `react-hook-form` + Zod |
| **API** | Hono 4, tRPC 11 (`@trpc/server` + `@trpc/react-query`), `superjson` transformer |
| **Auth** | Google OAuth 2.0, `jose` (HS256 JWT), httpOnly session cookie, CSRF state cookie |
| **Data** | Drizzle ORM 0.45, `mysql2`, `drizzle-kit` migrations |
| **Build/Tooling** | Vite 7, esbuild (server bundle), TypeScript 5.9, ESLint 9, Prettier, Vitest |
| **Deploy** | Docker (`node:20-alpine`), GCP Compute Engine + Cloud SQL (MySQL), NGINX + HTTPS, Jenkins → Artifact Registry → `systemd` |

### 1.3. Where it runs

Production is a single GCP Compute Engine VM. NGINX terminates TLS and reverse-proxies to the Node container, which serves the built SPA from `dist/public` and the API from `/api/*`. The MySQL database is Cloud SQL, reached over a local `cloud-sql-proxy`. The `systemd` unit `xaiht-app` owns the container lifecycle. Full pipeline in [§7](#7-build--deploy).

---

## 2. Quickstart (local dev)

### 2.1. Prerequisites

| Requirement | Recommended | Notes |
|---|---|---|
| Node.js | **20 LTS+** | Matches the `node:20-alpine` production base image. |
| npm | 10+ | `package-lock.json` is committed; use `npm ci` for reproducible installs. |
| MySQL | 8.x | Local instance, or point `DATABASE_URL` at any MySQL. The schema is pushed with `drizzle-kit`. |
| Google OAuth client | — | A *Web application* OAuth client (Client ID + Secret) from the [GCP credentials console](https://console.cloud.google.com/apis/credentials). Only needed to exercise sign-in. |

You do **not** need the Tlamatini desktop app, Ollama, or any of its models to run this website — those belong to the [product repo](https://github.com/XAIHT/Tlamatini).

### 2.2. Clone and install

```bash
git clone https://github.com/XAIHT/Tlamatini.git xaiht-web
cd xaiht-web
npm ci
```

### 2.3. Environment file

```bash
cp .env.example .env
```

Then fill in the values — each one is documented there and in [§6](#6-configuration-env). The app will not start without `DATABASE_URL`; OAuth needs `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET`/`PUBLIC_BASE_URL`. `.env` is gitignored — never commit it.

### 2.4. Database (Drizzle + MySQL)

Point `DATABASE_URL` at a MySQL database, then sync the schema:

```bash
npm run db:push        # apply db/schema.ts directly (fast, dev-friendly)
# — or, the migration route —
npm run db:generate    # emit a SQL migration from schema changes
npm run db:migrate     # apply pending migrations
```

The schema (`db/schema.ts`) defines two tables — `users` and `notes` — described in [§5.4](#54-database-schema). A seed helper lives at `db/seed.ts`.

### 2.5. Google OAuth setup

1. Create a **Web application** OAuth client in the [GCP credentials console](https://console.cloud.google.com/apis/credentials).
2. Add the redirect URI: `${PUBLIC_BASE_URL}/api/oauth/callback` — for dev that's `http://localhost:3000/api/oauth/callback`.
3. Put the Client ID/Secret in `.env`, and set `PUBLIC_BASE_URL` to **exactly** the origin you registered.
4. Sign in once, then read the `unionId` column of your `users` row (it stores the Google `sub`) and set `OWNER_GOOGLE_SUB` to it — that account auto-promotes to `role=admin` on its next sign-in.

### 2.6. Run the dev server

```bash
npm run dev
```

Vite serves the React app and `@hono/vite-dev-server` mounts `api/boot.ts` for `/api/*` — both on **http://localhost:3000**. Hot-module reload covers the front end; the API reloads on save too.

```
┌──────────────────────────── http://localhost:3000 ────────────────────────────┐
│  Vite (React SPA)                          @hono/vite-dev-server (api/boot.ts)  │
│  /            → Home                        /api/oauth/start  → Google OAuth     │
│  /tlamatini   → product page                /api/oauth/callback                  │
│  /login       → sign-in                      /api/trpc/*      → tRPC router       │
│  *            → NotFound                                                          │
└────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Project Layout

```
xaiht-web/
├── src/                  # React front end (the SPA)
│   ├── pages/            # Home, Tlamatini, Login, NotFound
│   ├── components/       # Navigation, Footer, backgrounds, UI kit (ui/)
│   ├── i18n/             # en/es dictionary + LanguageProvider
│   ├── providers/        # TRPCProvider
│   ├── hooks/  lib/  utils/  store.ts  types.ts  const.ts
│   ├── config.ts         # site config objects (title, header, backgrounds…)
│   └── main.tsx          # entry: BrowserRouter + TRPCProvider + LanguageProvider
├── api/                  # Hono + tRPC backend
│   ├── boot.ts           # server entry (dev + prod)
│   ├── router.ts         # tRPC root router
│   ├── auth-router.ts    # notes-router.ts   middleware.ts   context.ts
│   ├── kimi/             # Google OAuth (auth, platform, session, types)
│   ├── queries/          # users, connection (Drizzle)
│   └── lib/              # env, cookies, http, vite helpers
├── db/                   # schema.ts, migrations/, seed.ts, relations.ts
├── contracts/            # shared constants, error messages, types
├── public/images/        # hero & feature imagery
├── scripts/              # build-server.mjs + vm-*.sh deploy helpers
├── Dockerfile  Jenkinsfile  drizzle.config.ts  vite.config.ts
└── .env.example
```

Path aliases (see `vite.config.ts`): `@` → `src`, `@contracts` → `contracts`, `@db` / `db` → `db`.

### 3.1. Frontend (`src/`)

`main.tsx` wraps the app in `BrowserRouter`, the tRPC/React-Query provider, and the `LanguageProvider`. `App.tsx` declares four routes. Every user-visible string flows from `src/config.ts` (structural config) and `src/i18n/translations.ts` (translated copy) — not hard-coded into components.

### 3.2. Backend (`api/`)

`boot.ts` builds a Hono app that mounts the OAuth handlers and the tRPC fetch adapter, then either hands the app to Vite's dev server (development) or to `@hono/node-server` listening on `$PORT` (production). The OAuth logic lives under `api/kimi/` (the directory name is legacy — it is Google OAuth, not Kimi).

### 3.3. Shared (`contracts/`, `db/`)

`contracts/` holds values both client and server agree on — the session cookie name (`kimi_sid`), its 7-day max-age, OAuth paths, and shared error messages — so the two ends never disagree. `db/` is the single source of truth for the schema.

---

## 4. The Frontend

### 4.1. Home (`/`)

The landing page (`src/pages/Home.tsx`). A GSAP `ScrollTrigger` storyboard: an ASCII intro, an overview band with headline stats (95 agents, 29 skills, the current version, 4096 max iterations), a vision/mission/concept card grid, a scroll-stacked walk through the five-layer architecture, the agent-family workflow, a tools grid, and the footer — all over a live procedural background.

### 4.2. Tlamatini (`/tlamatini`)

The product page (`src/pages/Tlamatini.tsx`): a hero, an overview, feature cards (each with imagery from `public/images/`), a step-by-step installation walkthrough mirroring the app's own Quickstart (Ollama, model pulls, clone/venv/migrate/run), the agent families, and a tech-stack grid. This page is the on-site copy of the [product README](https://github.com/XAIHT/Tlamatini).

### 4.2.1. Tlachihuani (`/tlachihuani`)

`src/pages/Tlachihuani.tsx` is the public companion product page. Bilingual copy is
typed in `src/i18n/tlachihuani.ts` and `src/i18n/handgi.ts`. The interactive two-hand guide lives in
`src/components/HandGIResize.tsx`. The one-hand portraits and Windows guide share `src/components/HandGIShowcase.tsx`. The responsive showcase and teaser share scoped
styles in `src/components/TlachihuaniShowcase.css`. It uses the existing navigation,
language switch and footer, with a Tlachihuani-specific GitHub destination in the
header. `/tlamatini-rc` remains the separately authorized remote-control interface.

### 4.3. Login (`/login`) and NotFound

`Login.tsx` is a single Google **Sign in** card; authenticated visitors are redirected to `/`. Any unmatched route falls through to `NotFound.tsx` (404).

### 4.4. Procedural backgrounds and the liquid-glass UI

Three full-viewport, GPU/canvas backgrounds ship as components and need **no binary assets**:

| Component | Effect |
|---|---|
| `MoonlitRipple.tsx` | A rippling pool with a single moon reflection. |
| `FlowField.tsx` | A noise-driven vector flow-field ("silk"). |
| `RainOnGlass.tsx` | Rain on glass with droplet trails. |

`MoonPhase.tsx` renders the *current* moon phase live on a canvas. Floating panels use `backdrop-filter: blur(...)` over a semi-transparent base — the signature liquid-glass look. The palette is a warm gold accent (`#c9a96e`) over near-black, with muted green/slate-blue secondaries; type is Inter (body), IBM Plex Mono (labels), and Orbitron (display), loaded in `index.html`.

### 4.5. Bilingual i18n (EN / ES)

`src/i18n/translations.ts` holds one dictionary with `en` and `es` keys; `LanguageProvider` exposes the active language and `LanguageSwitch` (in the header) flips it. Because both languages are typed against the same shape, a missing or misspelled key fails the TypeScript build rather than rendering blank — see `npm run check`.

---

## 5. The Backend (Hono + tRPC)

### 5.1. Server boot

`api/boot.ts` constructs the Hono app, applies a body-size limit, and registers:

```
GET  /api/oauth/start      → begin Google OAuth (redirect to Google)
GET  /api/oauth/callback   → exchange code, set session, redirect to /
ALL  /api/trpc/*           → tRPC fetch handler (appRouter)
GET  /api/downloads/<installer>.sha256 → checksum for either Tlamatini edition or Tlachihuani
*    /api/*                → 404
```

In production it also serves the built SPA from `dist/public` and listens via `@hono/node-server` on `$PORT` (default 3000). In dev, Vite owns the listener and Hono is mounted as middleware.

### 5.2. The tRPC routers

The root router (`api/router.ts`) composes:

| Router | Procedures | Purpose |
|---|---|---|
| *(root)* | `ping` | Health check — returns `{ ok, ts }`. |
| `auth` (`auth-router.ts`) | `me`, `logout` | Current session user; clears the session cookie. |
| `notes` (`notes-router.ts`) | `list`, `create`, `read`, `update`, `delete`, `graph` | Per-user note CRUD + a wiki-link graph projection (carried from the project's note-app lineage; backed by the `notes` table). |

The `rc` router owns computer connections and diagnostics; `rcCommands` owns remote prompts/results; `rcAccess` provides membership status, requests, administrator approval and suspension.

`middleware.ts` defines public, authenticated, administrator and approved-RC procedures, with same-origin enforcement on RC mutations; `context.ts` builds the per-request context (DB handle + session user) from the cookie.

### 5.3. The auth flow (Google OAuth)

```
Browser ─► GET /api/oauth/start
              │  set CSRF `state` cookie (httpOnly), redirect ▼
           Google consent screen
              │  redirect back with ?code&state ▼
        GET /api/oauth/callback
              │  verify state · exchange code + PKCE verifier → tokens (api/kimi/auth.ts)
              │  validate signed Google ID token: issuer/audience/nonce/expiry/verified email
              │  upsert users row by unionId (queries/users.ts)
              │  sign HS256 JWT (session.ts) · set `kimi_sid` cookie (7 days)
              ▼  redirect to /tlamatini-rc (membership approval required)
```

Hardening baked in: `PUBLIC_BASE_URL` is required in production (blocks Host-header injection on the redirect URI), the session cookie is capped at **7 days**, and the OAuth `state` is held in an httpOnly cookie for CSRF protection. The account whose Google `sub` equals `OWNER_GOOGLE_SUB` is auto-promoted to `role=admin`.

### 5.4. Database schema

MySQL tables in `db/schema.ts` include the original `users` and `notes`, the remote connection tables `rc_computers`, `rc_messages`, `rc_commands`, and the access-policy tables `rc_access_members`, `rc_computer_access`, `rc_access_policy`. See [membership administration](docs/rc-approved-users.md) for the access lifecycle.

| Table | Columns |
|---|---|
| **`users`** | `id` (PK), `unionId` (Google `sub`, unique), `name`, `email`, `avatar`, `role` (`user`\|`admin`), `createdAt`, `updatedAt`, `lastSignInAt` |
| **`notes`** | `id` (PK), `userId`, `title`, `content`, `tags` (JSON), `source`, `createdAt`, `updatedAt` |

---

## 6. Configuration (env)

Copy `.env.example` → `.env`. Every variable is documented there; the essentials:

| Variable | Required | Meaning |
|---|---|---|
| `NODE_ENV` | — | `development` / `production`. |
| `PORT` | — | Node listen port (default `3000`). |
| `APP_SECRET` | ✅ | HS256 signing secret for session JWTs (64-char hex recommended). **Rotating it invalidates every session.** |
| `DATABASE_URL` | ✅ | MySQL DSN. Local: `mysql://root:pass@127.0.0.1:3306/xaiht`. Prod: via `cloud-sql-proxy`. |
| `GOOGLE_CLIENT_ID` | ✅* | Google OAuth Web client ID. |
| `GOOGLE_CLIENT_SECRET` | ✅* | Google OAuth Web client secret. |
| `PUBLIC_BASE_URL` | ✅* | Public origin used to build the OAuth `redirect_uri`. Must **exactly** match the registered URI (`http://localhost:3000` in dev, `https://xaiht.org` in prod). |
| `OWNER_GOOGLE_SUB` | — | Google `sub` of the account to auto-promote to `admin` on sign-in. |
| `RC_MAX_MEMBERS` | — | Approved RC membership capacity; default `20`, valid range `1..100`. |
| `GA_MEASUREMENT_ID` | — | Google Analytics 4 measurement ID (`G-…`). Empty = no analytics, no cookie banner, no cookies. See [docs/analytics.md](docs/analytics.md). |
| `GITHUB_TOKEN` | — | Optional read-only GitHub token shared by `/stats` and all three Windows checksum endpoints. |
| `ACCESS_LOG_DIR` | `/var/log/nginx` | Folder with the web server's access logs, read by the owner page `/visits`. |
| `GA_PROPERTY_ID` | — | Numeric Google Analytics 4 property ID for the Google sections of `/visits` (optional). |
| `GA_SERVICE_ACCOUNT_KEY_B64` | — | Service-account JSON key as one line of base64, with the Viewer role on the property (optional). See [docs/analytics.md](docs/analytics.md). |

<sub>* Required to exercise sign-in. The landing pages render without auth.</sub>

> Production values live in `/etc/xaiht/app.env` on the GCP VM (see `scripts/vm-update-env.sh`), never in the repo.

---

## 7. Build & Deploy

### 7.1. Production build

```bash
npm run build      # vite build → dist/public, then bundles api/boot.ts → dist/boot.js (esbuild)
npm start          # NODE_ENV=production node dist/boot.js
```

`scripts/build-server.mjs` is the server-bundling step. The single Node process then serves the SPA and the API together.

### 7.2. Docker

The multi-stage `Dockerfile` (`node:20-alpine`) installs deps, runs `npm run build`, and ships a lean production image that runs `npm start` on port 3000:

```bash
docker build -t xaiht-app .
docker run --rm -p 3000:3000 --env-file .env xaiht-app
```

### 7.3. GCP infrastructure

```
                Internet ──► xaiht.org (DNS)
                                  │  HTTPS
                              ┌───▼────────────────────────────┐
                              │  GCP Compute Engine VM          │
                              │  NGINX (TLS) ─► node container  │
                              │     │            (dist/boot.js) │
                              │     │  systemd unit: xaiht-app   │
                              │  cloud-sql-proxy ──► Cloud SQL   │
                              └─────────────────────────│───────┘
                                                    MySQL (xaiht)
```

The container image is pulled from **Artifact Registry** (`us-central1-docker.pkg.dev/xaiht-492820/xaiht-images/xaiht-app`). The `systemd` unit `xaiht-app` owns the container; restarting it pulls `:latest` and relaunches.

### 7.4. Jenkins CI/CD

`Jenkinsfile` defines the pipeline (project `xaiht-492820`, region `us-central1`):

1. **Checkout** — resolve the short SHA.
2. **Validate Google credential** — validate `gcp-jenkins-deployer-sa` as a service-account JSON key and authenticate with Google before spending time on the build. A UTF-8 BOM is removed from a private copy; malformed JSON, wrong credential types and invalid private keys fail with a specific diagnostic.
3. **Sync lockfile** — reconcile `package-lock.json` with `package.json` in the Node 20 helper.
4. **Build image** — `docker build` tagged `:<sha>` and `:latest`.
5. **Push** — authenticate again and push both tags to Artifact Registry. Authentication and Docker login use private directories under Jenkins' `pwd(tmp: true)`, outside the Docker build context; credentials and tokens are removed when the stage exits.
6. **Deploy** — SSH to the VM as `jenkins-deployer`, `systemctl restart xaiht-app`, and poll `is-active` for up to 3 minutes.
7. **Smoke test** — require both a `200/302/304` homepage and HTTP `401` with the Tlamatini-RC authentication challenge from `/api/rc/poll?wait=0`. The latter sends no messages and requires no computer key.

Jenkins credential **`gcp-jenkins-deployer-sa`** must have **Kind: Secret file** and contain the original Google service-account **JSON** key, not a filename, quoted/escaped JSON string, OAuth client file, or legacy `.p12` key. The `.p12`/`ACCOUNT` error in build #53 occurred at authentication after a successful image build. Do not work around it by adding an account argument to an invalid JSON credential. Replace the uploaded Secret file if validation fails; never paste its contents into build logs or chat. No new Jenkins plugin or agent runtime is required: validation uses the same `node:20-alpine` image as the build, with stdin instead of a host bind mount.

Deployment helper regression tests use Node's built-in runner: set `TEST_TMP_ROOT` to an application-owned scratch directory outside user profiles, then run `node --test scripts/jenkins-gcp-auth.test.mjs` on Linux (a container is supported). They use generated test keys and stub Google/Docker commands; production credentials are never needed.

### 7.5. VM helper scripts

One-off provisioning/operations live in `scripts/` (run on the VM):

| Script | Purpose |
|---|---|
| `vm-setup.sh` | Initial VM provisioning. |
| `vm-update-env.sh` | Write/refresh `/etc/xaiht/app.env`. |
| `vm-drizzle-push.sh` | Apply the Drizzle schema to Cloud SQL. |
| `vm-nginx-https.sh` | Configure NGINX + TLS. |
| `vm-rotate-secret.sh` | Rotate `APP_SECRET` (invalidates sessions). |

---

## 8. npm Scripts Reference

| Script | What it does |
|---|---|
| `npm run dev` | Vite + Hono dev server on :3000. |
| `npm run build` | Build the SPA and bundle the server into `dist/`. |
| `npm run images:optimize` | Regenerate full-resolution WebP images and their size/hash manifest from preserved artwork. |
| `npm run images:previews` | Regenerate the three 1200 × 630 JPEG link-preview pictures in `public/og/`. |
| `npm start` | Run the production server (`dist/boot.js`). |
| `npm run preview` | Preview the built SPA. |
| `npm run check` | `tsc -b` — full type-check. |
| `npm run lint` | ESLint over the repo. |
| `npm run format` | Prettier write. |
| `npm test` | Vitest run. |
| `npm run db:push` | Push `db/schema.ts` straight to the database. |
| `npm run db:generate` | Generate a SQL migration from schema changes. |
| `npm run db:migrate` | Apply pending migrations. |

Website raster images are served as WebP. Original PNG/JPEG artwork remains in
`images_fro-mTlamatini/`, `campaign/assets/gallery/`, and `assets/image-sources/`,
outside the public output. After changing artwork, run `npm run images:optimize`,
then `npm test` and `npm run build`. Keep the generated images and
`assets/image-manifest.json` together. Tiny SVG logos and MP4 videos retain their
native formats. See [Image Optimization](docs/image-optimization.md) for the
encoding policy, measured savings, and verification scope.

Link previews are the one exception. A chat app (WhatsApp, Telegram, Slack,
Discord) that receives a link asks the server for the page and reads its title,
text and picture from the HTML, without running the app. The server therefore
answers every page address with the app shell for every client and writes that
page's own Open Graph tags into it, in English or, with `?lang=es`, in Spanish
(`api/lib/page-preview.ts`; the text comes from `src/i18n/page-meta.ts`, which
the browser uses too). The pictures are JPEG, because not every chat app reads
WebP, and live in `public/og/`. A new page needs its address in `sitePages`.

---

## 9. Architecture at a Glance

```
┌──────────────────────────────────────────────────────────────────────────────┐
│  BROWSER                                                                       │
│  React 19 SPA · React Router v7 · GSAP · D3 · Tailwind/shadcn · i18n (en/es)   │
│            │  typed calls                              │  redirect              │
│            ▼  @trpc/react-query                        ▼                        │
├──────────────────────────────────────────────────────────────────────────────┤
│  HONO SERVER  (api/boot.ts)                                                    │
│   /api/trpc/*  ─► appRouter { ping · auth · notes · rc · rcCommands }   /api/oauth/{start,cb}     │
│   middleware → context (session user + DB)            Google OAuth · jose JWT   │
├──────────────────────────────────────────────────────────────────────────────┤
│  DATA                                                                          │
│   Drizzle ORM ─► MySQL  (users · notes · RC computers/messages/commands)                                        │
└──────────────────────────────────────────────────────────────────────────────┘
            built into one Docker image ─► GCP VM (NGINX/HTTPS + systemd)
```

---

## 10. Troubleshooting

| Symptom | Fix |
|---|---|
| `npm run dev` exits immediately | Almost always a missing/invalid `DATABASE_URL`. Confirm MySQL is up and the DSN is reachable. |
| OAuth `redirect_uri_mismatch` | `PUBLIC_BASE_URL` must **exactly** match the redirect URI registered in the GCP OAuth client, including scheme and port. |
| Signed in but `auth.me` returns null | Check the `kimi_sid` cookie is set and `APP_SECRET` is identical to the one that signed it (rotating it logs everyone out). |
| Owner account isn't admin | Set `OWNER_GOOGLE_SUB` to the `unionId` value of your `users` row, then sign in again. |
| Type errors after editing copy | A translation key exists in `en` but not `es` (or vice versa). Run `npm run check` — the dictionary shape is enforced. |
| Schema changes don't take | Re-run `npm run db:push` (dev) or generate + migrate (prod). Confirm `drizzle.config.ts` points at the right DB. |
| Deploy "active" never reached | Slow Artifact Registry pull on the VM; the Jenkins poller waits 3 min. Check `journalctl -u xaiht-app` on the box. |

---

## 11. Contributing & License

### Contributing

Single-branch workflow on **`main`**. Before opening a PR: `npm run check && npm run lint && npm test`. Keep user-visible strings in `src/config.ts` / `src/i18n/translations.ts` — never hard-code copy into components, and keep the `en` / `es` dictionaries in sync.

### Acknowledgments

The marketing copy and product walkthrough describe **[Tlamatini](https://github.com/XAIHT/Tlamatini)** — the local-first AI developer assistant this site exists to showcase.

### License

**GPL-3.0** — see [LICENSE](LICENSE).
