# Tlamatini 2.1.1 and Tlachihuani 1.5.2

Released 13 December 2026. The website uses the same versions in English and Spanish.

## What people can do

- Switch between Mic, Talk and typing. Tlamatini keeps the input source of each message and correction. Reading a reply aloud leaves the input source unchanged. The hosted phone page still accepts typed prompts only.
- Ask which agent to use, where to find a setting or when Ask Execs requests permission. Her updated guide distinguishes 93 workflow agents from 131 editable prompt cards. These changes grant no additional permissions.
- Start with four HandGI gestures. Right-hand Present → Open hand → Closed fist minimizes the active window. Maximize-Window, Open Start and Move Window are also included. The illustrated Quick minimize exercise is a custom gesture that includes a peace sign.
- When upgrading, keep your HandGI data and check your saved actions. A previous mapping can still close a window. Practice uses a sample window. New profiles start paused.
- Torrenter samples frequent peer events. XT distinguishes delayed counts from a stopped engine and allows Jobs time to finish saving progress.

## En español

Tlamatini distingue si hablaste o escribiste cada mensaje y cada corrección. Puede leer en voz alta un mensaje que enviaste por escrito. Su guía distingue los 93 agentes de flujo de las 131 tarjetas de prompts y explica qué acciones requieren autorización. La página para celular recibe texto.

Tlachihuani conserva los gestos guardados. En un perfil nuevo, muestra la mano derecha, ábrela y cierra el puño para minimizar la ventana activa. Revisa la acción antes de activar el control porque tu perfil anterior podría cerrar la ventana. El ejemplo Quick minimize incluye una seña de paz y se crea por separado.

## Installer links

| Edition | GitHub tag | Website asset |
| --- | --- | --- |
| English | [v2.1.1](https://github.com/XAIHT/Tlamatini/releases/tag/v2.1.1) | Tlamatini_Release_v2.1.1_Win11x64.zip |
| Español | [v2.1.1](https://github.com/XAIHT/Tlamatini-Spanish/releases/tag/v2.1.1) | Tlamatini-Spanish_Release_v2.1.1_Win11x64.zip |
| Tlachihuani | [v1.5.2](https://github.com/XAIHT/Tlachihuani/releases/tag/v1.5.2) | [Windows release list](https://github.com/XAIHT/Tlachihuani/releases) |

The two desktop buttons require these exact case-sensitive ZIP names. Each checksum file carries the corresponding ZIP name plus .sha256. The companion buttons open the Windows release list. A local build verifies link generation. Check the uploaded ZIP and checksum before promoting the website.

## Building with saved settings

[Build-Release-With-Installed-HandGI.cmd](https://github.com/XAIHT/Tlachihuani/blob/v1.5.2/Build-Release-With-Installed-HandGI.cmd) can now read a saved HandGI profile after uninstall using freshly built binaries. This needs the saved settings and gesture data. The ordinary build retains the versioned master. See the [Tlachihuani notes](https://github.com/XAIHT/Tlachihuani/blob/v1.5.2/docs/releases/v1.5.2.md), [English notes](https://github.com/XAIHT/Tlamatini/blob/v2.1.1/docs/changes/2026-12-13-v2.1.1.md) and [Spanish notes](https://github.com/XAIHT/Tlamatini-Spanish/blob/v2.1.1/docs/changes/2026-12-13-v2.1.1.md).

## Website checks on 13 December 2026

- TypeScript, ESLint and the production client and server builds passed. Vite flagged the main JavaScript bundle for exceeding 500 kB.
- Vitest passed 280 checks. The 13 opt-in MySQL cases were skipped because no dedicated local test database was configured. See [database verification](rc-command-database-verification.md).
- Visible Chrome checked Home, Launch, Tlamatini and Tlachihuani in English and Spanish at widths of 390 and 1,400 pixels. All 16 combinations passed. The checks covered the edition links, 93 unique agent names with paired descriptions, voice and gesture instructions, and text boundaries.
- PowerPoint measured 575 text boxes across the 18 investor slides and 20 competition slides. The layout check found no collisions or out-of-bounds elements. The campaign paper rendered all 15 pages. The external research date remains 15 July 2026.

The checks used the locally built site. Production deployment, live asset downloads and phone authentication were outside this run.
