-- Refuse downgrade if any non-ChatGPT source has been persisted.
DROP TABLE IF EXISTS _bemax_provider_rollback_guard;
CREATE TEMP TABLE _bemax_provider_rollback_guard (n INTEGER CHECK (n = 0));
INSERT INTO _bemax_provider_rollback_guard
  SELECT COUNT(*) FROM bemax_external_sources WHERE provider <> 'openai_chatgpt';
INSERT INTO _bemax_provider_rollback_guard
  SELECT COUNT(*) FROM bemax_external_messages WHERE provider <> 'openai_chatgpt';
DROP TABLE _bemax_provider_rollback_guard;

DROP INDEX IF EXISTS bemax_external_messages_owner_imported;
DROP INDEX IF EXISTS bemax_external_messages_owner_batch;
DROP INDEX IF EXISTS bemax_external_messages_owner_status_conversation;
DROP INDEX IF EXISTS bemax_external_sources_owner_status_imported;

ALTER TABLE bemax_external_messages RENAME TO bemax_external_messages_v2;
ALTER TABLE bemax_external_sources RENAME TO bemax_external_sources_v2;

CREATE TABLE bemax_external_sources (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  provider TEXT NOT NULL CHECK (provider IN ('openai_chatgpt')),
  source_filename TEXT NOT NULL DEFAULT '',
  parser_version TEXT NOT NULL,
  content_digest TEXT NOT NULL CHECK (length(content_digest) = 64),
  imported_at TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('staged', 'active', 'revoked')),
  conversation_count INTEGER NOT NULL CHECK (conversation_count >= 0),
  message_count INTEGER NOT NULL CHECK (message_count >= 0),
  skipped_count INTEGER NOT NULL CHECK (skipped_count >= 0),
  authorization_basis TEXT NOT NULL CHECK (authorization_basis = 'owner_supplied_export'),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (id, owner_id),
  UNIQUE (owner_id, provider, content_digest)
);

CREATE TABLE bemax_external_messages (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  batch_id TEXT NOT NULL,
  provider TEXT NOT NULL CHECK (provider IN ('openai_chatgpt')),
  source_conversation_id TEXT NOT NULL,
  source_message_id TEXT NOT NULL,
  source_parent_id TEXT,
  conversation_title TEXT NOT NULL,
  role TEXT NOT NULL,
  author_name TEXT,
  source_created_at TEXT,
  imported_at TEXT NOT NULL,
  content TEXT NOT NULL,
  part_kinds_json TEXT NOT NULL CHECK (json_valid(part_kinds_json)),
  recipient TEXT,
  content_digest TEXT NOT NULL CHECK (length(content_digest) = 64),
  parser_version TEXT NOT NULL,
  source_filename TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('staged', 'active', 'revoked')),
  created_at TEXT NOT NULL,
  FOREIGN KEY (batch_id, owner_id)
    REFERENCES bemax_external_sources(id, owner_id) ON DELETE CASCADE,
  UNIQUE (owner_id, batch_id, provider, source_conversation_id, source_message_id, content_digest)
);

INSERT INTO bemax_external_sources
SELECT id,owner_id,provider,source_filename,parser_version,content_digest,imported_at,status,
       conversation_count,message_count,skipped_count,authorization_basis,created_at,updated_at
FROM bemax_external_sources_v2;

INSERT INTO bemax_external_messages
SELECT id,owner_id,batch_id,provider,source_conversation_id,source_message_id,source_parent_id,
       conversation_title,role,author_name,source_created_at,imported_at,content,part_kinds_json,
       recipient,content_digest,parser_version,source_filename,status,created_at
FROM bemax_external_messages_v2;

DROP TABLE bemax_external_messages_v2;
DROP TABLE bemax_external_sources_v2;

CREATE INDEX bemax_external_sources_owner_status_imported
  ON bemax_external_sources(owner_id, status, imported_at DESC);
CREATE INDEX bemax_external_messages_owner_status_conversation
  ON bemax_external_messages(owner_id, status, source_conversation_id, source_created_at);
CREATE INDEX bemax_external_messages_owner_batch
  ON bemax_external_messages(owner_id, batch_id, status);
CREATE INDEX bemax_external_messages_owner_imported
  ON bemax_external_messages(owner_id, status, imported_at DESC);

DELETE FROM d1_migrations WHERE name='0063_bemax_external_provider_support.sql';
