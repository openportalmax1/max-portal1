-- Refuse to remove imported source bodies or provenance during downgrade.
DROP TABLE IF EXISTS _bemax_external_source_rollback_guard;
CREATE TEMP TABLE _bemax_external_source_rollback_guard (n INTEGER CHECK (n = 0));
INSERT INTO _bemax_external_source_rollback_guard SELECT COUNT(*) FROM bemax_external_sources;
INSERT INTO _bemax_external_source_rollback_guard SELECT COUNT(*) FROM bemax_external_messages;
DROP TABLE _bemax_external_source_rollback_guard;
DROP INDEX IF EXISTS bemax_external_messages_owner_imported;
DROP INDEX IF EXISTS bemax_external_messages_owner_batch;
DROP INDEX IF EXISTS bemax_external_messages_owner_status_conversation;
DROP TABLE IF EXISTS bemax_external_messages;
DROP INDEX IF EXISTS bemax_external_sources_owner_status_imported;
DROP TABLE IF EXISTS bemax_external_sources;
DELETE FROM d1_migrations WHERE name='0062_bemax_external_sources.sql';
