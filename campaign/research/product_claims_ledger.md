# XAIHT / Tlamatini Product Claims Ledger

## Current public inventory · 2 January 2027

Both [Tlamatini 2.5.3 editions](../../docs/tlamatini-2.5.3.md) have 95 workflow agents,
76 chat launchers among 119 built-in tools, 29 skills and 136 editable prompts.
Tlamatini-Controller operates the live chat page. Tlachihuani-Controller explains and
works the Windows companion on the same PC. The standalone server exposes
94 agents among 111 tools. The separate Windows companion [Tlachihuani 1.15.1](../../docs/tlachihuani-website.md)
offers 22 built-in signs and 15 choices per hand. In Torrenter, XT lists each working and
delivered copy with its full path and byte size before approval. Torrenter preserves files
that predate delivery and any delivered copy it cannot prove it created. An interrupted
erasure can leave a partial result. [Scope and checks](https://github.com/XAIHT/Tlachihuani/blob/v1.15.1/docs/releases/v1.15.1.md)

## Product review · 2 January 2027

The tables below describe the 2.5.3 review. External research retains its original dates.

Authoritative product root: `C:\Development\XAIHT\Tlamatini`

Website root: `C:\Development\XAIHT\web-app`

## Authority order

1. Live source and executable inventory.
2. Angela’s declared released version and matching current manifests; Git history remains provenance.
3. Current generated project dossier.
4. README and Book for stable operator narrative.
5. Website copy only after reconciliation with the sources above.

## Approved claims for the 2.5.3 review

| Claim | Evidence | Qualification |
| --- | --- | --- |
| Latest released version is `2.5.3` | Existing product release documentation and manifests | Released on 2 January 2027 |
| 95 workflow agents | Current `collect_facts()` inventory | Separate from tools and skills |
| 119 built-in Multi-Turn tools | 76 wrapped + 21 core + 12 ACPX/Skill + 10 MCP supervisors | External MCP tools are additional |
| Local post-quantum file tools | KyberKeyGen, KyberEncryptor, KyberDecryptor, KyberSigner, KyberVerifSign and KyberCertIssuer | Separate ML-KEM-1024 and ML-DSA-87 key pairs. Certificate trust is a separate check. The HTTPS relay is outside this workflow. |
| LegacyBufferKeys, Kyber-Cipher and Kyber-DeCipher | Earlier Base64 buffers | Disposable tests only. Logs can include private keys or recovered text. |
| 29 skills | Current package inventory | Playbooks, not workflow agents |
| Tlamatini distinguishes typed and spoken input | English and Spanish guides, 2.1.0 input-source tests | Each correction carries its own source. Speaking an answer does not change the input. Phone prompts remain text only. |
| Tlachihuani can build with saved HandGI settings after uninstall | Tlachihuani 1.5.2 build instructions | The alternate builder needs intact user data. The ordinary builder packages the versioned master. |
| Voice Mode holds a natural spoken conversation | Tlamatini 1.100.0-1.105.1 release records and `docs/voice-mode.md` | Her own voice, talking over her and GPU listening need a fitting NVIDIA card and her voice files; other computers use the browser voice, where turns do not overlap. Uses the microphone of the device showing the page (localhost or HTTPS) |
| Steer her while she works | Enter and the Steer button (1.100.0, 1.103.0) and `docs/steering.md` | Multi-Turn reads it at her next step; without Multi-Turn it runs as the next request. Phone requests keep steering off |
| Voice Mode waits until a long request is finished | Tlamatini 1.105.1 release record and `docs/voice-mode.md` | After 5 s of speech only the preset's sound-gate silence ends the turn (Quick 2.5 s, Balanced 3.5 s, Patient 5 s); a turn may last three minutes and up to 12,000 characters reach the model. A short question still ends as before |
| Voice Mode and the avatar take turns | Tlamatini 1.105.0 release record and `docs/voice-mode.md` | Clicking Talk silences the avatar; while Voice Mode is on, no other Tlamatini page speaks. Both voices say the same words for a ticked toolbar box |
| Setup installs exactly where you say | Tlamatini 1.105.0 release record and `docs/setup-wizards.md` | A drive alone and relative paths are refused; Abort installation lets the recovery journal undo the changes. Custom EXE recovery, not an MSI transaction |
| Tlachihuani 1.15.1 offers 22 HandGI signs in Statics and 15 choices per hand in Dynamics | [Companion notes](../../docs/tlachihuani-website.md) and the HandGI guide | Hand control starts paused. The thumbs and the left palm signs start off. Existing gesture libraries take precedence. |
| Work that is still going on is never cut by a general time limit | Tlamatini 2.5.2 release notes and [the site guide](../../docs/tlamatini-2.5.2.md) | A general limit stops a program only after the limit and three minutes without work; 24 hours of silence for work on another machine. A limit that the user names is exact. |
| Tlamatini works her own chat page and Tlachihuani | Tlamatini-Controller and Tlachihuani-Controller, 2.4.1 and 2.5.0 notes | The user sees every step on the page. Both run on the same PC. Protected steps ask when Ask Execs is on. |
| Local-first application and retrieval | Django/Channels app, SQLite, FAISS/BM25 stack in source and architecture docs | Configured model inference and external connectors may be remote |
| Visual workflow designer | ACP templates, JavaScript modules, flow compiler, `.flw` schema | Saved flows still depend on configured local tools and credentials |
| Human-gated execution | Ask Execs permission broker, Step-by-Step mode, hard-cancel run epoch | Selective policy; Netstat and other documented exemptions do not ask. Cannot replace user judgment |
| Direct Unreal Engine control | Unrealer plus XAIHT Unreal MCP fork and documented 53-command surface | Unreal Editor/plugin must be installed and reachable |
| One-prompt Unreal Engine 5.8 C++ scaffold | Unreal scaffold implementation and docs | Depends on local engine/toolchain availability |
| Direct Blender control | Blenderer and Blender MCP integration | Blender and its add-on/listener must be available |
| STM32 board and framework checks | STM32er and the [firmware guide](https://github.com/XAIHT/Tlamatini/blob/v2.5.3/docs/firmware-development.md) | PlatformIO requires a suitable ST-LINK probe for flashing. A build alone cannot verify a device. |
| ESP32er supports Arduino and native ESP-IDF | ESP32er board profiles and firmware guide | Select a supported board and framework. The ESP8266 D1 mini uses the separate espressif8266 platform. |
| ESPHome and Arduino workflows | ESPHomer and Arduiner | ESPHomer defaults to local secrets.yaml. Arduiner uses the selected board identifier, core and port. Serial verification needs an expected message. |
| Tlamatini can speak and listen | Talker and Whisperer agents and tests | Models/devices must be installed and configured |
| Image and video interpretation | Triple-model Image-Interpreter and Video-Analyzer agents | Model output is probabilistic and must not be treated as a safety certification |
| External agent delegation | ACPX supports multiple coding-agent CLIs | Availability, licenses, credentials, and behavior belong to those providers |
| External MCP connectivity | Universal MCP manager supports stdio, HTTP, SSE, and WebSocket | External servers expand the attack and reliability surface |
| Plain-Python agents are inspectable | Agent source is shipped as readable Python | Readability does not guarantee safety |
| MIT-licensed core | Repository `LICENSE` | Third-party tools, models, services, and connectors keep their own terms |

## Quantitative snapshot for the 2.5.3 review

Source: `complete_project_docs.py::collect_facts()`, 2 January 2027. Counts include the current working tree; tracked-file totals remain explicitly tracked. Effective authored lines exclude vendored frontend code, comments, blanks and docstrings.

| Metric | Current value |
| --- | ---: |
| Release | 2.5.3 |
| Tracked files | 2,143 |
| Effective authored lines | 465,213 |
| Physical text lines | 732,427 |
| Workflow agents | 95 |
| Wrapped chat-agent tools | 76 |
| Core Python tools | 21 |
| ACPX/Skill tools | 12 |
| MCP supervisor tools | 10 |
| Total built-in Multi-Turn tools | 119 |
| Skills | 29 |
| Requirements | 264 |
| Frontend JavaScript modules | 71 |
| Frontend CSS files | 33 |
| Frontend HTML templates | 10 |
| Django migrations | 233 |

## Stale claims to remove from new campaign surfaces

- `v1.40.1` as the current release.
- `75 tools` as the current Multi-Turn total.
- `82 agents` or `84 agents` as the current workflow-agent total.
- `v1.26.0` as the current release when it appears in carried historical prose.
- Fixed third-party subscription prices as a durable value claim.
- Any statement that all inference is local.
- Any statement that Tlamatini guarantees security, correctness, authorization, or hardware safety.

## Required responsibility language

The workflow agents in `Tlamatini/agent/agents/` are plain-Python programs on purpose. They are readable, editable, and auditable operating code under the user's control. When a user enables, configures, modifies, chains, or runs them, their targets, prompts, credentials, files, systems, networks, devices, and consequences fall under that user's jurisdiction and responsibility.

Campaign copy may explain safeguards, but it must never use safeguards to erase this boundary.

## Research claims approved for the impact paper

These are contextual evidence, not measured Tlamatini outcomes.

| Evidence | Finding suitable for citation | Source |
| --- | --- | --- |
| Global occupational exposure | One in four workers is in an occupation with some GenAI exposure; transformation is more likely than full job automation | ILO Working Paper 140, 2025 |
| Customer-support field evidence | AI assistance increased issues resolved per hour by 14% on average and 34% for novice/low-skilled workers | NBER Working Paper 31161 |
| Professional writing experiment | Generative AI reduced completion time and improved output quality, with larger gains for weaker initial performers | Noy and Zhang, Science 381, 2023 |
| Connectivity boundary | About 6 billion people were online in 2025 while 2.2 billion remained offline | ITU Facts and Figures 2025 |
| Development foundations | Inclusive AI adoption depends on connectivity, compute, context, and competency | World Bank Digital Progress and Trends Report 2025 |
| AI market concentration | High-income countries dominate models, startups, and venture funding; open-source adaptation can broaden participation | World Bank 2025 and UNCTAD Technology and Innovation Report 2025 |
| Energy constraint | Data centers used about 415 TWh, or 1.5% of global electricity, in 2024 and are projected near 945 TWh by 2030 in the IEA base case | IEA Energy and AI, 2025 |
| Education governance | Human-centered validation, privacy protection, and teacher/student competencies are prerequisites | UNESCO guidance and competency frameworks |

## External research links

- ILO: https://www.ilo.org/publications/generative-ai-and-jobs-refined-global-index-occupational-exposure
- World Bank: https://www.worldbank.org/en/publication/dptr2025-ai-foundations/report
- ITU: https://www.itu.int/itu-d/reports/statistics/facts-figures-2025/
- NBER: https://www.nber.org/papers/w31161
- Science: https://doi.org/10.1126/science.adh2586
- IMF: https://www.imf.org/en/publications/staff-discussion-notes/issues/2024/01/14/gen-ai-artificial-intelligence-and-the-future-of-work-542379
- UNCTAD: https://unctad.org/system/files/official-document/tir2025overview_en.pdf
- IEA: https://www.iea.org/reports/energy-and-ai/executive-summary
- UNESCO: https://www.unesco.org/en/articles/guidance-generative-ai-education-and-research

## Competitive research links

- OpenAI Codex: https://openai.com/index/gartner-2026-agentic-coding-leader/
- Anthropic Claude Code: https://www.anthropic.com/product/claude-code
- GitHub Copilot: https://github.com/features/copilot
- Cursor Background Agents: https://docs.cursor.com/background-agent
- n8n AI Agents: https://n8n.io/ai-agents/
- Dify: https://dify.ai/
- LangGraph: https://www.langchain.com/langgraph

## Canvas and hosted remote claims

**Tlamatini 2.5.3** is the latest release in English and Spanish (2 January 2027). It has 95 workflow agents, 119 built-in Multi-Turn tools, 29 skills and 136 editable prompts. Work that is still going on is never cut by a general time limit. Tlamatini-Controller works the chat page, and Tlachihuani-Controller explains and works the Windows companion on the same PC. **Tlachihuani 1.15.1** is the latest companion release. HandGI has 22 built-in signs in Statics and 15 choices per hand in Dynamics. File and line totals use the English 2.5.3 source inventory. The remote prompt evidence dates from 23 November 2026.

Multi-document Canvas supports explicit per-document context; merely opening a tab does not include it in a prompt. The signed-in website can send real prompts to a ready, locally approved account through XT and Remote-Controller. Phone prompt/answer, reload and approval display were confirmed for English. Denial/no-execution, cancellation, reconnect and other-edition phone acceptance remain unfinished. Ask Execs is selective; Netstat is exempt. The HTTPS website relay is not end-to-end or post-quantum encrypted and does not capture phone audio. See [remote behavior and evidence](../../docs/remote-prompts.md).
