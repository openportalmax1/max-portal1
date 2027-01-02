# WP003-CHAT.3 — Copilot and Gemini export parser support

**Parent:** WP003-UB provider bridge and PR #11.  
**Persistence parent:** WP003-UB History Archive / provider persistence PR #37.  
**Status:** Provisional parsers with synthetic fixtures only. Real owner-supplied exports are still required before declaring provider-format compatibility.

## Microsoft Copilot

Microsoft's privacy dashboard supports exporting personal Copilot activity history as CSV. This parser currently targets that personal-account CSV only; separate Copilot in Microsoft 365 apps / Copilot Chat exports and work/school tenant exports require separate fixtures and authorization. It recognizes prompt/response header aliases and does not assume Microsoft has published a stable CSV schema.

- The parser requires recognizable prompt and response columns; unknown schemas are rejected.
- It preserves a stable conversation/session identifier when present. Without one, each row is an isolated conversation; it does not guess grouping.
- Each row is normalized to a user prompt and Copilot response, preserving timestamps and message/record IDs when present.
- Work/school or tenant exports require an administrator-authorized path and are not fetched by this parser.
- No browser scraping, share-link dereference, Graph API chat-history assumption, or hidden endpoint is used.

Official export guidance: https://support.microsoft.com/en-us/privacy/manage-your-copilot-activity-history-in-the-privacy-dashboard

## Google Gemini

Google Takeout exports Gemini Apps activity through **My Activity → Gemini Apps**. The standalone Gemini product selection is for other Gemini data and should not be treated as a complete chat export.

- The parser accepts JSON activity arrays and normalizes prompt titles plus response HTML from `safeHtmlItem`.
- It strips active HTML/script/style content and never dereferences images, attachments, or links.
- If a stable Gemini `/app/<id>` URL or conversation identifier exists, records are grouped by that identifier.
- If no stable identifier exists, each activity is kept as its own conversation. Timestamp proximity is never used to guess grouping.
- Unknown or generic activity records are skipped or rejected rather than misclassified as user prompts.

Official export guidance: https://support.google.com/gemini/answer/16920332

## Trust and ingestion boundary

Both parsers:
- require an owner ID supplied by a trusted MAX caller, never from the export;
- require the SHA-256 digest of the complete source archive;
- enforce archive, row/activity, field, message, and total-text bounds;
- preserve source identifiers and per-message SHA-256 digests;
- emit the shared external-source batch contract with explicit provider keys;
- do not persist, authorize, index, or activate records themselves.

Imported text remains inert `imported_source` content and is not promoted to native MemoryNodes or Findings. The caller must stage it through the external-source repository, obtain separate source authorization, and retain the source-specific revocation and owner-isolation controls.

## Fixture and release gates

The current tests use synthetic fixtures shaped around the documented export descriptions. They do **not** establish compatibility with every current or future Microsoft CSV or Google Takeout schema.

- [ ] Validate against an actual, owner-supplied Copilot CSV with personal data redacted.
- [ ] Validate against an actual, owner-supplied Gemini My Activity JSON archive with personal data redacted.
- [ ] Record detected headers/schema version and parser output counts for each real fixture.
- [ ] Add sanitized fixtures to tests only after owner approval and privacy review.
- [ ] Keep parsers in provisional status until those fixtures pass.
- [ ] Keep live retrieval blocked until MAX owner authority and provider/source authorization are verified.
