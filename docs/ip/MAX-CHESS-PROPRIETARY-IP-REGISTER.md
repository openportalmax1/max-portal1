# MAX-CHESS Proprietary Intellectual Property Register

**Programme:** MAX-CHESS R1 — Global Chess Platform: Foundational Release  
**Work package:** WP015.13 supporting register  
**Status:** OWNER-DESIGNATED PROPRIETARY IP INVENTORY — EVIDENCE AND LEGAL REVIEW INCOMPLETE  
**Audit date:** 2027-01-01  
**Target repository:** `openportalmax1/max-portal1`  
**Candidate branch:** `wp015-13/max-chess-intelligence-recovery`  
**Rule:** Treat MAX-CHESS as proprietary MAX// intellectual property. Preserve source lineage and restrict disclosure. This register is an engineering custody/control record, not a legal opinion or independent chain-of-title determination.

## 1. Ownership and handling rule

MAX-CHESS is designated by its owner as proprietary MAX// IP. Its product identity, original game-intelligence architecture, proprietary engine, research systems, source, specifications, designs, datasets, methods and commercial implementation must be handled as protected assets.

Do not:
- publish proprietary source, internal algorithms, research records, private datasets, unreleased product plans or credentials in public repositories, packages, browser source maps or customer-facing APIs;
- relabel third-party dependencies as MAX-created IP;
- represent reconstructed or heuristic material as recovered original MAX-CHESS IP;
- transfer source or grant a licence, sublicence, assignment or commercial usage right without explicit owner authority;
- merge, deploy or publish a release solely because this inventory exists.

A controlled tester may receive only the executable experience and data explicitly approved for that tester tier. Keep server-side proprietary logic, private research data, internal prompts, unreleased architecture and staff controls outside the customer bundle.

## 2. IP asset register

| ID | Asset / family | Current evidence and lineage | IP classification | Current status / required control |
|---|---|---|---|---|
| IP-001 | MAX-CHESS product identity, name, product architecture and global chess ecosystem | Owner instruction in the MAX// project establishes MAX-CHESS as proprietary. WP015 defines PLAY, ENGINE, ACADEMY, ARENA, STUDIO, RESEARCH and MARKET domains. | Owner-designated MAX// proprietary product and architecture | Protect product plans, internal specifications and brand assets. Trademark/domain clearance and formal rights schedule not assessed here. |
| IP-002 | Original MAX-CHESS master architecture and first-generation source | Historical task `cc75706a-5191-414a-b77c-fea8e34b23a8` is identified in recovery records; delivery state is reported failed, with no published commit. Expected files: `outputs/master/max-chess.bundle`, `outputs/master/verification.md`, `outputs/master/evidence.zip`. | Owner-designated original proprietary work; source bytes not recovered | NOT RECOVERED. Obtain original task export and bundle bytes. Do not substitute later implementations. |
| IP-003 | Proprietary MAX-CHESS engine | Target `localGame.ts` uses `chess.js` and explicitly says the owner's MAX engine is not connected. WP001 package is a candidate rules adapter, not the proprietary engine. | Proprietary engine IP | NOT RECOVERED / NOT CONNECTED. Recover canonical source, interfaces, evaluation/search design, training/evidence and ownership history. |
| IP-004 | Original eight archetypes | WP015.12 establishes the original eight are required but exact identities/definitions were not found in inspected sources. | Original proprietary intelligence taxonomy | NOT RECOVERED. Do not infer, rename or substitute the twelve-entry catalogue. |
| IP-005 | Original commentary, flow-state, interplay and hidden-layer intelligence | Current Battle Studio has partial reconstructed facts/calculations/candidates/experimental lenses and heuristic temporal/pressure views. Exact first-generation model is absent from inspected sources. | Original proprietary analytical and interpretive architecture | NOT RECOVERED as original. Recover source/specifications; preserve objective facts separately from hypotheses and human interpretation. |
| IP-006 | MAX-QGA Distortion System, `PROJECT_MC-001_MAXQGA`, V1.0 | Owner-provided archive manifest/certification transcription records a 17-node package. Physical TAR, all node bytes and cryptographic digests remain unverified; validation database and test-result nodes are reported pending. | Owner-designated proprietary research/IP; experimental | Archive transcription recovered; physical archive and empirical validation pending. Keep research claims experimental until reproducible evidence is available. |
| IP-007 | Twelve-entry archetype catalogue | Target and historical source contain matching blob `8d99a93e4a0d2576f7092ac04bf4331a02deaa3e`. It contains Drunkin Tiger, Proud Monkey, Iron Elephant, Glass Falcon, Serpent River, Blazing Stallion, Shadow Panther, Stone Tortoise, Thunder Rhino, Wind Sparrow, Night Wolf and Golden Dragon. | Reconstructed-generation MAX-CHESS content; owner-designated proprietary handling | SOURCE VERIFIED in target; not the original eight. Preserve as a distinct generation with provenance and explicit noncanonical/hypothesis labels. |
| IP-008 | Battle Studio and replay/analysis implementation | Target imports Battle Studio; historical source counterpart records immutable blobs for BattleStudio, development, events, battle and architecture docs. | MAX-CHESS implementation IP; reconstructed generation unless original lineage is proven | SOURCE INTEGRATED; runtime acceptance unverified. Preserve original and reconstructed lineage separately. |
| IP-009 | 3D scene, board stage, renderer and piece models | Target source blobs: ChessScene `ad225ce706d48d599500aeecc27d9ee960ec67ac`; renderer `4ff14a33848462ee51619ae157291bacda163d66`; board stage `5ec26b7808baa584d05b0922815ee5bc5917ccc7`; piece models `cc15e6a02ae9681924458caaa941528531b084e5`. | MAX-CHESS authored implementation and design IP, subject to third-party component audit | SOURCE VERIFIED; physical device acceptance pending. Audit imported assets, fonts, textures, model references and licences before release. |
| IP-010 | MAX-CHESS source code, UI, product flows and visual design | Current target repository contains the Marketplace chess application, Studio, Academy, Arena and 3D implementation. | MAX// proprietary application IP, with third-party dependencies embedded by package contract | Restrict repository and build artifact access; perform licence and asset provenance scan. |
| IP-011 | Test fixtures, replay examples, curated showcases and generated datasets | Existing test suites and synthetic Drunkin Tiger/Proud Monkey showcase are present. Some examples are synthetic/demo content. | Mixed: MAX-created test material and any separately sourced third-party data | Inventory fixture origin, consent/licence, synthetic status and permitted redistribution. Never present synthetic games as canonical historical matches. |
| IP-012 | MAX// / BEEMAX / ICV integration and internal workflow contracts | MAX// architecture defines BEEMAX natural-language accompaniment and ICV governance; current WP015.12 reports customer-facing MAX-CHESS BEEMAX continuity not verified. | MAX// proprietary architecture and integration contracts | Do not expose staff-only routes, internal prompts, private memory, ICV execution contracts or governance endpoints to customers. Customer integration remains unverified. |

## 3. Third-party dependency register

The current Marketplace package declares these direct dependencies:

| Dependency | Declared package version | Role in inspected source | Boundary |
|---|---:|---|---|
| `chess.js` | `^1.4.0` | Local chess rules and position replay | Third-party rules library; not the proprietary MAX-CHESS engine or MAX-QGA. |
| `three` | `^0.187.0` | 3D rendering and scene primitives | Third-party rendering library; MAX-authored scene, board-stage and piece-model code remain separate. |
| `react` | `^19.2.0` | UI framework | Third-party framework. |
| `react-dom` | `^19.2.0` | Browser UI rendering | Third-party framework. |
| `react-router-dom` | `^7.18.5` | Client-side routing | Third-party framework. |

This is a direct-dependency snapshot from `apps/marketplace/package.json`, not a complete software bill of materials. Transitive dependencies, exact lockfile resolutions, package licences, notices, model/texture/font licences and all media assets still require automated and human review. No licence conclusion is made by this table.

## 4. Provenance and source custody

Maintain an immutable provenance record for each asset:
- source repository, owner/account and visibility;
- full commit SHA, tree SHA, branch/tag and parent lineage;
- source task/export ID and original author/custodian where available;
- exact path, Git blob SHA and SHA-256 of any external archive;
- creation/import date and transfer/reconstruction history;
- third-party origin, licence, attribution and modification record;
- reviewer, owner disposition and allowed use/release tier.

Known separate lineages must remain separate:
1. Original master task `cc75706a-5191-414a-b77c-fea8e34b23a8` — delivery failed; bundle unavailable.
2. Independent-build candidate `64cea07f470ad8c7372bcbfc63bcbaa687ee2ddf` — origin task/export and bundle unavailable.
3. Integrated reconstruction task `4d98d6d7-48b8-4679-9b71-dbe9f92bad00` — delivery failed; full source bundle unavailable.
4. Finalisation task `3421c6b4-bd2e-48da-be3b-bc5d9118ffca` — separate reconstructed lineage; bundle unavailable.
5. Current target source baseline and WP015.13 qualification branch — accessible implementation, not proof of original-master custody.

Do not collapse these streams based on similar file names, task receipts or identical blob content.

## 5. Expanded recovery search result (2027-01-01)

The historical repository `jurreaumax1354/max-portal@1b585dd1b66d4042fe8a664e65dc8569097c801d` was searched through indexed code search for:
- `"MAX-FLOW"`: two hits, `EvidenceLedger.tsx` and `max-chess-programme.spec.ts`; these are current evidence-ledger/test references, not the original flow-state specification.
- `"archetype" chess`: indexed hits point to the twelve-entry catalogue, Battle Studio and associated analysis/test files; no exact original-eight definitions were identified.
- `"flow state" chess`: one hit in a general BE-MAX companion integration matrix, not a MAX-CHESS first-generation flow-state model.
- `"hidden layers" chess`: no indexed code-search hits.

The recovered `MAX-recovery-002/evidence/task-source-observations.json` reports the original master task `cc75706a-5191-414a-b77c-fea8e34b23a8` (title: “Implement evidence-linked competitive battle intelligence for MAX-CHESS”, sequence 918) with `deliveryState: failed` and `publishedCommit: null`. `MAX-recovery-001/missing-artifacts.md` explicitly requests the original master bundle, verification and evidence ZIP, and separately lists missing independent, integrated and finalisation exports.

These searches are bounded to indexed, connected repository content. They do not prove that the original materials do not exist in task storage, unindexed/private repositories, archived bundles or authorized Gemini/Copilot exports. The source custodian must provide the exact task export or a concrete authorized archive/repository pointer before original-generation recovery can be completed. Do not reconstruct or infer the missing IP from these search results.

## 6. Release-tier disclosure controls

| Tier | Permitted exposure | Must remain protected |
|---|---|---|
| Internal owner/steward | Full source and research access according to explicit repository permissions | Credentials, secrets, unrelated personal data and third-party restricted material |
| Internal engineering/QA | Scoped source, test fixtures, staging access and evidence required for assigned work | Unassigned proprietary research, production secrets, broad customer data and unrestricted engine internals |
| Controlled tester | Approved executable product features, limited test data and feedback channel | Source code, private engine/search implementation, original unreleased archetype definitions, internal prompts, research logs, private datasets, staff/governance routes and secrets |
| Public R1 | Only features explicitly accepted and advertised for R1 | All unreleased proprietary source/research and any feature not approved for public disclosure |

Before any tester/public release:
1. Build an SBOM and dependency licence report from the exact lockfile.
2. Scan for secrets, source maps, embedded keys, private endpoints, staff-only routes and debug/test fixtures.
3. Verify that proprietary engine/research logic is not shipped to the browser unless the owner explicitly approves that exposure.
4. Review API response fields, telemetry, logs and error messages for source/data leakage.
5. Confirm repository, CI, artifact, staging and support access permissions.
6. Produce a release disclosure list identifying every exposed capability and its evidence status.

## 7. Open IP and release actions

| Action | Owner | Exit evidence | Status |
|---|---|---|---|
| Recover original master task bundle and verification/evidence files | Source task custodian / owner | Original bundle bytes, integrity check, full commit/tree lineage and SHA-256 | BLOCKED — export unavailable |
| Recover independent reconstruction and integrated reconstruction exports | Respective source task custodians | Separate bundle bytes and provenance manifests | BLOCKED |
| Recover canonical proprietary engine | Owner/source custodian | Original source, architecture, interface and custody evidence | NOT RECOVERED |
| Recover original eight and first-generation intelligence specifications | Owner/source custodian | Exact names/definitions and source provenance | NOT RECOVERED |
| Verify physical MAX-QGA 17-node TAR | Research custodian | TAR bytes, 17-node inventory, per-node digests and manifest reconciliation | BLOCKED |
| Complete direct/transitive dependency and asset licence audit | Engineering / legal reviewer | SBOM, licence report, notices and asset provenance | NOT STARTED |
| Verify source-map, bundle, API and debug exposure | Security / release engineering | Exact-candidate scan report and disposition | NOT EXECUTED |
| Define tester and public release disclosure lists | Product owner / release owner | Signed feature and data exposure matrix | NOT APPROVED |

## 8. Current disposition

MAX-CHESS is treated as proprietary MAX// IP. The existing 3D scene, twelve-entry catalogue, Battle Studio and product code are source-backed implementation assets, but their runtime/release acceptance is separate. The original eight, original commentary/flow/interplay/hidden-layer system, canonical proprietary engine and physical MAX-QGA archive are not yet recovered and verified from the accessible evidence.

The direct dependency list is known; licence compliance and complete asset provenance are not yet accepted. No source release, public launch, production deployment, migration, merge or live-money operation is authorised by this register.

**Next WP:** continue WP015 R1 qualification after provenance, code-review, test execution and security evidence gates are resolved.
