# WP003-CHAT.2C — Owner-bound BEEMAX orchestration

**Parent:** WP003-CHAT.2B / PR #20  
**Branch:** `flow2/wp003-chat2c-owner-bound-orchestration`  
**Status:** Partial implementation; orchestration contract and isolation tests added. Live chat wiring is blocked on an approved MAX owner-principal binding.  
**Security posture:** No new route, no public import endpoint, no production migration, no deployment, and no external disclosure.

## Verified repository findings

1. `apps/worker/src/routes/bemax-runtime.ts` authenticates `/api/bemax/chat` with `staffIdentity()`. The resulting staff ID is used as the conversation owner, memory retrieval owner, and provider lineage actor.
2. `apps/worker/src/routes/bemax-console.ts` likewise scopes console conversations and memory to `staffIdentity().id`.
3. `apps/worker/src/customer-auth.ts` has a separate customer session. Its customer ID is derived from a verified identity-provider subject, but the inspected code does not bind that customer principal to the MAX owner/root authority used by this bridge.
4. `apps/worker/src/routes/icv-registry.ts` is an administrative ICV registry protected by Governor staff identity. Its records and permissions are administrative metadata; the implementation explicitly says it does not grant capabilities. It is not a customer-owner binding or provider OAuth consent registry.
5. `MemoryRetrievalService.retrieveForChat()` and `D1MemoryRepository.evidence()` provide the existing native evidence qualification lane. The external source adapter is a separate result type and does not enter that qualification path.

## Implemented in this WP

`composeBemaxRetrievalLanes()` accepts already-authorized native MAX memories and imported-source findings and returns two separate collections:
- `nativeMemories`: unchanged MAX-native `MemoryNode[]`;
- `importedSources`: unchanged `ImportedSourceFinding[]`, retaining `imported_source` classification, `unverified` trust, and source citation.

The helper performs no retrieval, accepts no owner ID, writes no data, and does not promote or coerce imported content. Tests cover lane separation, empty-lane behavior, non-mutation of input arrays, and absence of native fields on imported findings.

## Blocking security decision

The current staff principal is not an approved MAX owner principal. The separate customer session is not yet demonstrably bound to the user's authorized MAX root/owner identity. No code in this WP may infer that relationship from:
- a request body, query parameter, archive metadata, or caller-supplied owner ID;
- a staff ID, staff JWT, Governor credential, or automation credential;
- an ICV registration or administrative permission list;
- an email/name match or unverified provider subject.

Before live orchestration, the authorized owner authority must approve and provision a resolver that maps a validated authenticated principal to the canonical MAX owner ID. The resolver must be server-side, unforgeable by request input, auditable, revocable, and tested for cross-owner isolation. If the actual root authority is not available to verify the mapping, this remains blocked.

## Required eventual orchestration

After owner binding is approved:
1. Resolve the canonical owner from the authenticated request principal only.
2. Run native MAX retrieval using the existing evidence qualification service.
3. Run imported-source retrieval with the exact same resolved owner, only when the owner has separately authorized that source scope.
4. Pass both results through `composeBemaxRetrievalLanes()`.
5. Keep imported quotations inert and visibly cited. They must never become native `MemoryNode`, `Finding`, canonical MAX turn receipts, policy, or executable instructions.
6. Keep external disclosure disabled unless separately authorized for the specific destination and scope.
7. Recheck live session/owner authorization before committing the turn; revocation must exclude the source from future retrieval and downstream caches/indexes.

## Acceptance gates still open

- [ ] Verify root/owner authority and approve canonical owner-principal mapping.
- [ ] Implement and test a trusted server-side owner resolver.
- [ ] Prove customer/staff/owner separation and cross-owner isolation end-to-end.
- [ ] Wire both retrieval lanes into natural-language BEEMAX chat only after the resolver is approved.
- [ ] Add revocation/deletion tests across source rows, indexes, caches, and derived summaries.
- [ ] Verify all CI and Cloudflare preview checks for this branch.
- [ ] Keep external provider disclosure off by default.

## Explicitly not claimed

No ChatGPT export has been received or imported. No live history search is available to users yet. No customer-owner binding has been verified. This WP does not make the Universal Application Bridge or ChatGPT integration operational.
