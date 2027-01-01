# WP012-R7A — MAX PTNC Implementation and Continuity Directive

**Programme:** WP012-R7 — Unified Personal Knowledge Library and Source Recovery  
**Initiative:** MAX PTNC implementation  
**Status:** Directive established; source recovery and conformance audit pending  
**Canonical expansion:** Project–Node–Task/Pagination Naming Convention

## 1. Objective

Recover, preserve, formalize from original evidence, and apply the established MAX PTNC across the MAX// personal and intellectual archive. PTNC must preserve identity and continuity across projects, nodes, tasks, pages, source records, versions, repositories, accounts and recovered artifacts.

This initiative is not permission to replace PTNC with a new scheme. Recover the original specification and examples first. Where an original rule cannot be found, mark the gap and propose a clearly labelled compatibility extension for approval.

## 2. Mandatory preservation rules

1. Preserve original project, node, task, document, page, source and version identifiers exactly wherever they exist.
2. Preserve original pagination and page order. Never silently renumber, flatten, reorder or merge source pages.
3. Record source platform, account/workspace label, repository or export, original path/title, author/attribution where available, date/time and timezone where available, source ID, version/commit and retrieval date.
4. Maintain parent/child relationships, cross-references, dependencies, attachments, appendices, citations and connective works.
5. Keep original material immutable in the preservation layer. Put normalized, corrected, reconstructed or derived material in separately identified records.
6. Record provenance and chain of custody for every imported or recovered item.
7. Maintain explicit evidence states: VERIFIED, PARTIALLY VERIFIED, REPORTED, RECONSTRUCTED, MISSING, CONFLICTING and NOT YET REVIEWED.
8. Never represent a repository file, prompt, design or configuration as operational merely because it exists.
9. Preserve duplicate copies as source evidence until their identity and relationship are established. Deduplicate only in the discovery/index layer, with links to every original.
10. Maintain a gap register and dependency map; unresolved gaps must remain visible.

## 3. Required record model

For each artifact, capture the following fields where available:

- PTNC project identifier and project title
- PTNC node identifier and node title
- PTNC task/work-package identifier
- original pagination: page, page count, sequence, section and appendix
- artifact title and artifact type
- source platform and source account/workspace label
- source-native ID, conversation/thread/message/file ID or repository commit/path
- original creation and modification timestamps
- retrieval timestamp
- author/creator/attribution
- parent artifact, related artifacts and dependency links
- integrity/hash information when technically available
- preservation location and access classification
- evidence/verification state
- reconstruction or transformation notes

Do not invent a missing source ID, date, page number, author or dependency. Use an explicit unknown/null state and create a recovery task.

## 4. Application scope

Apply PTNC to:
- Gemini, Microsoft Copilot and ChatGPT source material available through authorized access or user-provided exports;
- MAX// repositories, branches, commits, issues, pull requests and recovery bundles;
- BEEMAX, ICV, MAX VIRTUAL, Portal-OS1 and cognitive architecture records;
- MAX-QGA, MAX CHESS, engines, research, manuscripts, books, appendices and connective works;
- business, research, creative/IP, personal intellectual-history and other MAX// source collections within the agreed archive period, including older origin material needed to explain development.

## 5. Execution sequence

1. Recover original PTNC specifications, master directives, introductions, templates and earliest examples.
2. Build a source register and inventory before renaming or transforming anything.
3. Map original identifiers to canonical archive records without altering source identifiers.
4. Establish chronological and relational indexes, including page-level navigation.
5. Identify conflicts, missing pagination, broken references and incomplete dependencies.
6. Apply PTNC to new recovery records and derived documents.
7. Run conformance checks and produce an exception report.
8. Preserve all changes in version control with reviewable commits.

## 6. Acceptance criteria

- Original PTNC source specification and examples are located or their absence is explicitly recorded.
- Every ingested artifact has a stable archive record and source provenance.
- Original pagination and source-native identifiers are retained.
- Cross-document relationships, dependencies and appendices are indexed.
- Duplicates and conflicting versions are traceable without destructive consolidation.
- A PTNC conformance report and unresolved-gap register are produced.

## 7. Gemini implementation handoff

Use the companion WP012-R7B directive in this directory as the Gemini/BEEMAX/ICV retrieval operating instruction. PTNC is the identity and provenance layer for every item it discovers or retrieves.

**Governing principle:** Preserve the original. Recover before reconstructing. Distinguish evidence from inference. Do not lose identity, pagination, provenance or continuity.
