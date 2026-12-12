# Tlamatini 2.0.0 and Tlachihuani 1.5.0

12 December 2026 · English and Spanish

Both editions of Tlamatini use **2.0.0**. The language switch selects the corresponding repository, installer filename, source archive and instructions. Keep the shared version in `src/i18n/editions.ts`. The [English release guide](https://github.com/XAIHT/Tlamatini/blob/v2.0.0/docs/changes/2026-12-12-v2.0.0.md) and [guía en español](https://github.com/XAIHT/Tlamatini-Spanish/blob/v2.0.0/docs/changes/2026-12-12-v2.0.0.md) describe the same tool migration.

The six Kyber agents cover key generation, file encryption and decryption, signatures, verification and private certificate issuance. Saved workflows keep using LegacyBufferKeys for older buffers. Direct clients that used `kyber_keygen` or `chat_agent_kyber_keygen` must switch to `legacybufferkeys` or `chat_agent_legacybufferkeys` for those buffers. New file workflows use KyberKeyGen with separate encryption and signature keys.

The catalog has 131 visible cards. Each card selects One-Shot or Multi-Turn and can enable guided steps or ACPX. Users review the draft before sending. The directory request lists allowed folders while the model loads. Canvas checks for external edits before saving. Use Save as to keep a draft or Refresh to review the disk copy.

[Tlachihuani 1.5.0](https://github.com/XAIHT/Tlachihuani/blob/v1.5.0/docs/releases/v1.5.0.md) adds Move Window to the three existing starter gestures. New users start with hand control paused. The claw can grab and release the active window. The existing Quick minimize example still teaches how to build a custom gesture with three signs. The application dialogs are in English.
