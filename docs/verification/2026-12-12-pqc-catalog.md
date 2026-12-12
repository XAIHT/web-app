# Tlamatini website catalog verification

12 December 2026 · English and Spanish · Local production build

The English and Spanish Tlamatini inventories contain the same 93 display names. Each site catalog has all 93 once, in nine groups. The cryptography group contains six agents for files and three for legacy test buffers. The chat inventory has 74 agent launchers, and the built-in Multi-Turn total is 117. The 29 skills are counted separately.

- [Product behavior](../../README.md#local-file-protection) describes the two key types and the scope of the HTTPS relay.
- [Catalog assertions](../../api/tlamatini-content.test.ts) check both languages, group membership, key purposes and the distinction between a valid signature and certificate trust.
- [Visible browser check](../../scripts/pqc-catalog-visible.py) exercises the built site over a temporary loopback server. It serves only `dist/public` and uses an isolated Chrome profile.
- [Product claims ledger](../../campaign/research/product_claims_ledger.md) records the English working tree metrics. The research date remains 15 July 2026.

## Results

TypeScript, ESLint and the production build passed. Vitest passed 261 tests and skipped 13 MySQL cases gated by `RC_MYSQL_TEST_URL`. Vite reported the existing 500 kB chunk threshold. No server deployment or release publication was performed.

Chrome passed all 12 combinations of Home, Tlamatini and Launch, English and Spanish, at 1400 and 390 CSS pixels. Each of the four catalog views contained the same 93 unique names, with no horizontal page overflow or clipped feature and agent cards.

The impact report retained 15 pages. The investor and competition presentations retained 18 and 20 slides respectively. Native PowerPoint checked 563 text boxes. Ten pre-existing boxes were expanded to enclose their text. Comparing all slides after the wording changes and again after the box adjustments showed no pixel changes from the adjustments.

## Repeat locally

Run `npm run check`, `npm run lint`, `npm test` and `npm run build` from this checkout in a visible development console. With the English Tlamatini checkout beside this one, run `..\Tlamatini\python\python.exe -u scripts\pqc-catalog-visible.py`. For another location set `TLAMATINI_SOURCE` to that checkout and use its bundled Python.

The browser check pauses for foreground verification. Inspect the desktop and `.cache/pqc-visible/browser-waiting.png`. After confirming the correct visible Chrome instance, create the empty file `.cache/pqc-visible/browser.confirmed` and leave Chrome in front. Review the local `SUMMARY.html`, `results.json` and twelve desktop photographs in that folder. Screenshots can include other windows. Keep them local.
