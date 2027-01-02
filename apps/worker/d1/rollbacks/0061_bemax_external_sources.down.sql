-- Apply only after stopping external-source writers and confirming retention approval.
DROP INDEX IF EXISTS bemax_external_messages_owner_imported;
DROP INDEX IF EXISTS bemax_external_messages_owner_batch;
DROP INDEX IF EXISTS bemax_external_messages_owner_status_conversation;
DROP TABLE IF EXISTS bemax_external_messages;
DROP INDEX IF EXISTS bemax_external_sources_owner_status_imported;
DROP TABLE IF EXISTS bemax_external_sources;
