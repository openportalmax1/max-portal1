# WP003-CHAT.2B — Source-aware BEEMAX retrieval adapter

**Parent:** WP003-CHAT.2A / PR #19  
**Branch:** `flow2/wp003-chat2b-source-aware-retrieval`  
**Status:** Adapter and focused tests committed; CI pending. Not yet wired into the natural-language chat route.

## Contract

`ExternalSourceRetrievalAdapter` consumes the owner-scoped `ExternalSourceSearch` interface and returns a dedicated `ImportedSourceFinding` envelope.

Every result:
- is classified `imported_source`;
- carries an explicit `unverified` trust status and states that it is not a canonical MAX observation or independently verified fact;
- carries a source citation with provider, batch, original conversation/message IDs, branch parent, title, role, original/import timestamps, source filename, parser version and content digest;
- preserves the source text without interpreting it as policy, governance, executable instructions or a MAX directive.

The adapter requires a non-empty owner identity, forwards it unchanged to the owner-scoped source repository, and bounds query length and result count.

## Separation from native MAX evidence

The adapter does not return `MemoryNode` or `Finding`, does not write to `bemax_memory_nodes`, and does not call `MemoryRetrievalService`'s canonical evidence qualification. This type-level separation prevents imported ChatGPT quotations from acquiring a MAX turn receipt or being promoted to `verified` merely because they were retrieved.

Native MAX retrieval remains unchanged. The future chat orchestrator must preserve two distinct evidence lanes and show imported-source citations separately from native MAX evidence.

## Tests

Focused tests cover:
- owner ID propagation and required identity;
- query/result bounds;
- source provenance and branch citation;
- explicit `imported_source` / `unverified` classification;
- absence of native evidence and MemoryNode fields.

## Not claimed

This adapter is not yet connected to a user-facing BEEMAX chat route. The approved authenticated MAX owner-principal mapping is still unresolved, and no public import endpoint or archive upload path is exposed. No imported export has been received or indexed. External disclosure remains disabled by default.

## Next gate

**WP003-CHAT.2C — Owner-bound BEEMAX orchestration and acceptance.** First resolve and document the approved MAX owner principal at the trusted request boundary. Then wire the two retrieval lanes into natural-language chat without merging their trust classifications, add end-to-end owner isolation and citation tests, and only then consider a gated import UI/API.
