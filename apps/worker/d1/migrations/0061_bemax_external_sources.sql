-- External provider history is stored separately from MAX-native conversations
-- and MemoryNodes. Imported content is inert, source-attributed data.
CREATE TABLE IF NOT EXISTS bemax_external_sources (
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

CREATE INDEX IF NOT EXISTS bemax_external_sources_owner_status_imported
  ON bemax_external_sources(owner_id, status, imported_at DESC);

CREATE TABLE IF NOT EXISTS bemax_external_messages (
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

CREATE INDEX IF NOT EXISTS bemax_external_messages_owner_status_conversation
  ON bemax_external_messages(owner_id, status, source_conversation_id, source_created_at);

CREATE INDEX IF NOT EXISTS bemax_external_messages_owner_batch
  ON bemax_external_messages(owner_id, batch_id, status);

CREATE INDEX IF NOT EXISTS bemax_external_messages_owner_imported
  ON bemax_external_messages(owner_id, status, imported_at DESC);
