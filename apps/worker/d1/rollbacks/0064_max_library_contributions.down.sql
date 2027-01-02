-- Refuse to remove Library records or their provenance during downgrade.
DROP TABLE IF EXISTS _max_library_rollback_guard;
CREATE TEMP TABLE _max_library_rollback_guard (n INTEGER CHECK (n = 0));
INSERT INTO _max_library_rollback_guard SELECT COUNT(*) FROM max_library_contributions;
DROP TABLE _max_library_rollback_guard;
DROP INDEX IF EXISTS max_library_owner_source;
DROP INDEX IF EXISTS max_library_owner_provider;
DROP INDEX IF EXISTS max_library_owner_index_state;
DROP TABLE max_library_contributions;

DELETE FROM d1_migrations WHERE name='0064_max_library_contributions.sql';
