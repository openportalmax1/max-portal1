-- MAX Library stores governed contributions separately from native BEEMAX memory
-- and from the quarantined external conversation-history archive.
CREATE TABLE max_library_contributions (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  provider TEXT NOT NULL CHECK (provider IN (
    'openai_chatgpt','microsoft_copilot','google_gemini',
    'microsoft_365','google_drive'
  )),
  product_surface TEXT NOT NULL CHECK (length(trim(product_surface)) BETWEEN 1 AND 120),
  connector_id TEXT,
  source_item_id TEXT NOT NULL CHECK (length(trim(source_item_id)) BETWEEN 1 AND 500),
  source_uri TEXT NOT NULL DEFAULT '' CHECK (length(source_uri) <= 2048),
  source_version TEXT NOT NULL DEFAULT '' CHECK (length(source_version) <= 500),
  source_created_at TEXT,
  source_modified_at TEXT,
  retrieved_at TEXT NOT NULL,
  imported_at TEXT NOT NULL,
  digest_algorithm TEXT NOT NULL CHECK (digest_algorithm = 'sha256'),
  content_digest TEXT NOT NULL CHECK (length(content_digest) = 64 AND content_digest NOT GLOB '*[^a-f0-9]*'),
  content_type TEXT NOT NULL CHECK (length(trim(content_type)) BETWEEN 1 AND 160),
  classification TEXT NOT NULL CHECK (classification IN ('public','internal','confidential','sovereign')),
  rights_basis TEXT NOT NULL CHECK (rights_basis IN ('user-authored','licensed','authorized-access','unknown')),
  retention_policy TEXT NOT NULL CHECK (retention_policy IN ('owner-controlled','until-revoked','30d','90d','365d')),
  expires_at TEXT,
  permission_scope_ref TEXT,
  consent_ref TEXT,
  revocation_state TEXT NOT NULL CHECK (revocation_state IN ('active','revoked','expired')),
  record_kind TEXT NOT NULL CHECK (record_kind IN ('source-original','provider-response','max-synthesis','annotation','evidence')),
  derived_from_json TEXT NOT NULL CHECK (json_valid(derived_from_json) AND json_type(derived_from_json)='array' AND json_array_length(derived_from_json) <= 100),
  verification_state TEXT NOT NULL CHECK (verification_state IN ('unreviewed','reviewed','verified','rejected')),
  index_state TEXT NOT NULL CHECK (index_state IN ('quarantined','pending','indexed','revoked','deleted')),
  content TEXT NOT NULL CHECK (length(content) <= 200000),
  metadata_json TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(metadata_json) AND length(metadata_json) <= 16000),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (record_kind != 'max-synthesis' OR json_array_length(derived_from_json) > 0),
  CHECK (index_state != 'indexed' OR (
    verification_state IN ('reviewed','verified') AND
    revocation_state = 'active' AND
    permission_scope_ref IS NOT NULL AND length(trim(permission_scope_ref)) > 0 AND
    consent_ref IS NOT NULL AND length(trim(consent_ref)) > 0
  )),
  CHECK (revocation_state != 'revoked' OR index_state IN ('revoked','deleted')),
  CHECK (revocation_state != 'expired' OR index_state IN ('revoked','deleted')),
  UNIQUE (owner_id, provider, product_surface, source_item_id, source_version, content_digest)
);

CREATE INDEX max_library_owner_index_state
  ON max_library_contributions(owner_id, index_state, revocation_state, expires_at, imported_at DESC);
CREATE INDEX max_library_owner_provider
  ON max_library_contributions(owner_id, provider, product_surface, imported_at DESC);
CREATE INDEX max_library_owner_source
  ON max_library_contributions(owner_id, source_item_id, source_version);
