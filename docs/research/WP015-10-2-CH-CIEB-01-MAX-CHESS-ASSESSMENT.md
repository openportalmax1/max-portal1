# CH-CIEB-01 — MAX-CHESS R1 Architecture and Activation Assessment

**Assessment mode:** Structured five-role desk assessment using repository evidence  
**Status:** INITIAL ASSESSMENT — NOT A LIVE FIVE-ICV RUNTIME EXECUTION  
**Frozen source snapshot:** `openportalmax1/max-portal1@84cfe903daf8fc238dc077580c93f3f229bd2aa9`  
**Product target:** MAX-CHESS R1 — Global Chess Platform: Foundational Release  
**CIEB implementation branch:** `wp015-10-2/cieb-five-icv-prototype`

> This is an evidence-led architecture assessment structured around the five ICV remits. It was prepared as a design/research exercise while the runtime adapter is being qualified. It is not a trace from five deployed ICVs, does not contain provider token/compute measurements, and is not one of the 40 planned smoke-test task-runs or 1,200 confirmatory task-runs.

## 1. Mission outcome

**Current release disposition: NO-GO for public R1 release; GO for parallel bounded qualification and commercial-readiness work.**

The repository contains a substantial MAX-CHESS product foundation and a real Three.js chess scene. The local play path still uses `chess.js`; the source explicitly states that the owner's MAX-CHESS engine is not connected. The existing doctrine module is heuristic telemetry, not a qualified chess engine. MAX-QGA V1.0 remains experimental and pending empirical validation.

The principal immediate blockers are not a lack of product concepts. They are exact-candidate evidence and integration: physical-device 3D acceptance, production identity/authorization, isolated Worker/D1 and rollback evidence where persistence is in scope, review-timeout evidence or controlled replacement, and correct staging account/configuration.

## 2. Architect ICV — product and system structure

### Recovered product domains

| Domain | R1 purpose | Current evidence boundary |
|---|---|---|
| MAX-CHESS PLAY | Core chess experience, local play and supported multiplayer journeys | Local rules path exists; production identity and hosted play are not accepted. |
| MAX-CHESS ENGINE | Rules authority, analysis, evaluation and engine integration | `localGame.ts` uses `chess.js`; proprietary MAX engine is explicitly not connected in that path. |
| MAX-CHESS ACADEMY | Training, repertoire, coaching and learning products | Candidate source exists in the chess product tree; end-to-end customer acceptance remains separate. |
| MAX-CHESS ARENA | Tournaments, competitive events and organised play | Tournament-related source exists; live competition operations and authorization require qualification. |
| MAX-CHESS STUDIO | Creation, analysis, replay and content workflows | Product-domain capability; only features demonstrated in the exact candidate may be marketed. |
| MAX-CHESS RESEARCH | MAX-QGA and chess research | MAX-QGA V1.0 is Tier C experimental; engine/database validation remains pending. |
| MAX-CHESS MARKET | Memberships, entry products, coaching, marketplace and creator economy | Commercial architecture is defined; live payment, entitlement, fulfilment and receipts are not accepted. |

### Current technical shape

- **3D presentation:** `apps/marketplace/src/chess/ChessScene.tsx` uses Three.js, OrbitControls, board stage/camera, piece models and move animation. It also contains fallback/recovery behaviour. Source presence is not proof of premium immersive acceptance on physical desktop and mobile devices.
- **Rules/play path:** `apps/marketplace/src/chess/localGame.ts` constructs a `chess.js` game. Its source comment explicitly states the owner's MAX-CHESS engine is not connected yet.
- **Doctrine/telemetry:** `apps/marketplace/src/chess/maxChessDoctrine.ts` computes pressure and position heuristics. Its own documentation says the weights are experimental and are not calibrated engine evaluations, win probabilities or player assessments.
- **R1 release authority:** `docs/releases/MAX-CHESS-R1-QUALIFICATION.md` defines the qualification sequence and states that it is a plan, not release approval.
- **Deployment:** the inspected Cloudflare PR build successfully ran the configured Portal Pages and Marketplace build command, but its preview command failed because root Wrangler config targets the legacy account rather than the connected new account. No preview URL was produced.

### Architecture decisions

1. Preserve the 3D-first immersive experience as the primary product requirement. A 2D/software fallback is a resilience/accessibility path, not a change in product definition.
2. Keep rules authority, proprietary engine, MAX-QGA research, presentation, account identity, multiplayer authority, commerce and settlement as explicit interfaces.
3. Do not represent `chess.js`, doctrine heuristics, Stockfish adapter work or MAX-QGA archive material as the proprietary MAX-CHESS engine.
4. Keep MAX-QGA as a separate research and validation dependency. R1 commercial qualification may proceed without claiming MAX-QGA engine readiness.

## 3. Researcher ICV — evidence and provenance ledger

| Claim | Evidence reference at frozen snapshot | Finding |
|---|---|---|
| A real 3D chess scene exists | `apps/marketplace/src/chess/ChessScene.tsx` | PASS for source existence; NOT VERIFIED for physical-device acceptance or complete immersion. |
| Local rules are connected | `apps/marketplace/src/chess/localGame.ts` | PASS for `chess.js` local rules; proprietary engine explicitly not connected in this path. |
| Doctrine is a chess engine | `apps/marketplace/src/chess/maxChessDoctrine.ts` | REJECTED. It is experimental heuristic telemetry, not calibrated engine evaluation. |
| MAX-QGA is empirically validated | MAX-QGA V1.0 archive record / `docs/releases/MAX-CHESS-R1-QUALIFICATION.md` | NOT VERIFIED. Tier C; empirical engine/database validation pending. |
| R1 is approved for release | `docs/releases/MAX-CHESS-R1-QUALIFICATION.md` | REJECTED. The document labels itself a qualification plan, not release approval. |
| Candidate preview is deployed | Earlier Cloudflare build for PR head `55aae0160f1f8b59caa14c96057c7fc1018551ff` (not the current reviewed revision) | REJECTED. Build command passed; `wrangler preview` failed with authentication error 10000 due account mismatch; no preview URL. |

### Provenance caution

The qualification document at the frozen source snapshot declares its own baseline commit as `e73836fa8880ac716a4470d54029dd8d0742f16d`, which differs from the CIEB inspection snapshot `84cfe903daf8fc238dc077580c93f3f229bd2aa9`. Preserve this document-metadata mismatch as a provenance reconciliation item; do not silently rewrite the historical baseline declaration.

## 4. Market ICV — commercial activation map

The objective is to identify a controlled route to revenue without making full MAX-QGA or MAX VIRTUAL a prerequisite. This is a product/monetization design assessment, not proof that the following flows are currently sellable.

| Offer | Potential customer | Required acceptance before sale |
|---|---|---|
| Player membership | Individual players | Authenticated account, entitlement enforcement, billing, cancellation/refund and receipt evidence. |
| Tournament entry | Players and organisers | Tournament lifecycle, eligibility, entry validation, dispute handling, refund and settlement controls. |
| Academy/coaching | Learners, coaches and clubs | Verified coach/creator roles, booking/content delivery, entitlement and revenue-share controls. |
| Premium analysis | Players and coaches | Clearly labelled engine provider and capability; validated engine access, usage limits and result provenance. |
| Club/institution tools | Clubs and organisations | Organisation identity, role separation, member management, reporting and support operations. |
| Creator/marketplace products | Coaches and content creators | Seller onboarding, listing review, rights/provenance, fulfilment, fees, payouts and receipts. |

**Market finding:** the staged economic model is viable as a release programme, but no offer should be labelled “available now” until its customer journey, entitlement, payment and fulfilment have passed end-to-end acceptance. Prioritise the smallest complete paid journey; do not wait for proprietary engine qualification to validate memberships or non-engine products.

## 5. Risk ICV — blockers and failure modes

| Priority | Risk / blocker | Evidence needed to close | Disposition |
|---|---|---|---|
| Critical | Rules/engine authority ambiguity | Explicitly identify local rules provider, server authority and proprietary engine boundary; test illegal moves, state integrity and adversarial client input. | OPEN |
| Critical | Production identity and authorization | Exact host/revision; staff and guest matrix; role/session/origin/expiry/revocation/isolation/cleanup tests. | OPEN |
| Critical | Staging target mismatch | Correct isolated account/name/config, scoped token permissions, preview URL and revision/health attestation. | BLOCKED |
| High | 3D-first quality unproven on real hardware | Native WebGL2 desktop/mobile matrix, touch/keyboard, camera controls, reduced motion, fallback and context-loss recovery. | OPEN |
| High | Multiplayer authority and recovery | Server-authoritative move validation, reconnect/replay, clock integrity, idempotency and abuse testing. | OPEN |
| High | Payment and entitlement boundary | Sandbox funds-flow, ledger, reconciliation, refund, receipt and access-revocation evidence before live money. | OPEN |
| High | MAX-QGA overclaim | Preserve Tier C label; obtain engine/database validation and independent scoring before strength claims. | OPEN |
| High | D1 schema/migration safety | Isolated binding, schema/ledger checks, migration tests and rollback guard if R1 persistence is in scope. | BLOCKED / SCOPE DECISION REQUIRED |
| Critical review required | Dependency audit findings | Latest `npm ci` reported 7 vulnerabilities (1 critical, 4 high, 1 moderate, 1 low); package/advisory details were not present in the build summary. Obtain full audit JSON, dependency paths, runtime reachability and patched versions. | OPEN — TRIAGE REQUIRED |
| Medium | Qualification provenance mismatch | Reconcile declared release-doc baseline with the exact CIEB source snapshot and artifact digests. | OPEN |

## 6. Synthesiser ICV — integrated decisions

### Decisions

1. **Keep the R1 public release at NO-GO** until all applicable qualification gates are closed or explicitly excluded with approved rationale.
2. **Proceed in parallel** with 3D/device qualification, identity/security, staging-target repair, engine-boundary work, commercial journey definition and MAX-QGA research.
3. **Do not block revenue planning on MAX-QGA.** Membership, tournament, academy and creator offers can be qualified as independent product journeys, but live sale is gated by the actual entitlement/payment/fulfilment path.
4. **Keep 3D as the defining experience.** Fallback behaviour must improve resilience without silently downgrading the product requirement.
5. **Do not deploy the current candidate.** Resolve the exact Cloudflare account/config mismatch in an isolated staging configuration and obtain authorization before any preview/deployment operation.
6. **Use existing ICV runtime components.** The new five-lane adapter is a qualification bridge; register, lifecycle-qualify and deploy the five identities only after tests and review. Registration alone is not activation.

### Dependency-ordered work sequence

| Order | Work package / task | Owner lane(s) | Exit evidence |
|---|---|---|---|
| 1 | Reconcile source baseline, qualification-document metadata and candidate artifact identity | Researcher + Governance | Signed provenance ledger and exact candidate revision. |
| 2 | Repair isolated staging account/config mapping; no production config reuse | Architect + Risk + Internet | Authorized preview URL, matching revision, health and recovery evidence. |
| 3 | Execute 3D-first desktop/mobile physical-device qualification | Architect + Risk + AI | Device matrix, WebGL2, accessibility and recovery results. |
| 4 | Close identity/session/guest authorization gates | Risk + Security | Independent role/session/origin/expiry/revocation evidence. |
| 5 | Define and test rules authority and proprietary engine adapter boundary | Architect + Researcher + AI | Server/client authority contract, engine adapter tests and truthful feature labels. |
| 6 | Qualify the first complete commercial journey | Market + Finance + Security | Sandbox end-to-end order, entitlement, fulfilment, receipt and refund evidence. |
| 7 | Preserve and validate MAX-QGA independently | Researcher + AI + Governance | Engine/database run matrix, raw logs, independent scoring and archive provenance. |
| 8 | Independent R1 release decision | Synthesiser + Governance + authorized release owner | BP-01–BP-09 disposition and signed GO/NO-GO. |

## 7. CIEB status and next experiment

- **CH-CIEB-01 desk assessment:** completed as a structured five-role analysis; not executed by the five-ICV runtime.
- **Five-ICV coordinator:** source implementation candidate on the feature branch; tests and Worker typecheck not yet independently executed.
- **Existing runtime adapter:** five identities map to `ICVRegistry` and `ICVExecutionService`; they remain unactivated until explicitly lifecycle-qualified and deployed with trusted handlers.
- **Cloudflare:** Pages and Marketplace build command PASS; preview stage FAIL due Wrangler account mismatch; no preview or deployment. Latest `npm ci` summary reported 7 dependency vulnerabilities (1 critical, 4 high, 1 moderate, 1 low); detailed advisory triage is outstanding.
- **Comparative experiment:** NOT STARTED. Generic and specialist baseline adapters, equal-budget run harness, independent scoring and raw telemetry still required.
- **Historical Run 001/002:** illustrative only; do not use their scores as evidence.

The experiment is staged: Stage A uses 10 matched tasks × 1 repetition × 4 arms = 40 smoke-test runs; Stage B uses 100 matched tasks × 3 repetitions × 4 arms = 1,200 confirmatory task-runs. The four arms are Generic-25, Generic-100, Specialist-5 and ICV-5. The proposed starting cap is 100 compute units per task-run, held constant across arms. Before collection, freeze the task corpus, prompts, budgets, provider/model versions, tool permissions, scoring rubric, duplicate-work protocol and BEQ formula. Report raw metrics and confidence intervals; do not declare an architecture winner from a single task or one run.

## 8. Immediate decisions requested from the MAX// governance path

- Confirm whether R1 requires persistent multiplayer/game history on day one or can scope some D1-backed features out of the first release.
- Approve a narrowly scoped isolated staging configuration for the connected Cloudflare account; do not modify the legacy root config until the intended deployment target is formally reconciled.
- Do not register the five experimental ICV identities in any durable or production registry before automated tests, independent review and runtime acceptance pass. The adapter's in-memory registration helper is test/prototype code; no production registration has occurred.

**Final assessment:** MAX-CHESS has a real product and 3D source foundation. The next gains come from closing the integration and evidence gaps—not inflating the number of agents, declaring the engine complete or treating a successful frontend build as a released product.
