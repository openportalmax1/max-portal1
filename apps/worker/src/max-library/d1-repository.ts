export type MaxLibraryProvider =
  | "openai_chatgpt" | "microsoft_copilot" | "google_gemini"
  | "microsoft_365" | "google_drive";
export type MaxLibraryRecordKind = "source-original" | "provider-response" | "max-synthesis" | "annotation" | "evidence";
export type MaxLibraryClassification = "public" | "internal" | "confidential" | "sovereign";
export type MaxLibraryRightsBasis = "user-authored" | "licensed" | "authorized-access" | "unknown";
export type MaxLibraryRetentionPolicy = "owner-controlled" | "until-revoked" | "30d" | "90d" | "365d";

export interface MaxLibraryCreateInput {
  /** Must come from the authenticated MAX principal, never the source archive/request body. */
  ownerId: string;
  provider: MaxLibraryProvider;
  productSurface: string;
  connectorId?: string | null;
  sourceItemId: string;
  sourceUri?: string;
  sourceVersion?: string;
  sourceCreatedAt?: string | null;
  sourceModifiedAt?: string | null;
  retrievedAt: string;
  importedAt: string;
  contentType: string;
  classification: MaxLibraryClassification;
  rightsBasis: MaxLibraryRightsBasis;
  retentionPolicy: MaxLibraryRetentionPolicy;
  recordKind: MaxLibraryRecordKind;
  derivedFrom?: string[];
  content: string;
  metadata?: Record<string, unknown>;
}

export interface MaxLibraryRecord {
  id: string;
  ownerId: string;
  provider: MaxLibraryProvider;
  productSurface: string;
  connectorId: string | null;
  sourceItemId: string;
  sourceUri: string;
  sourceVersion: string;
  sourceCreatedAt: string | null;
  sourceModifiedAt: string | null;
  retrievedAt: string;
  importedAt: string;
  contentDigest: string;
  contentType: string;
  classification: MaxLibraryClassification;
  rightsBasis: MaxLibraryRightsBasis;
  retentionPolicy: MaxLibraryRetentionPolicy;
  expiresAt: string | null;
  permissionScopeRef: string | null;
  consentRef: string | null;
  revocationState: "active" | "revoked" | "expired";
  recordKind: MaxLibraryRecordKind;
  derivedFrom: string[];
  verificationState: "unreviewed" | "reviewed" | "verified" | "rejected";
  indexState: "quarantined" | "pending" | "indexed" | "revoked" | "deleted";
  content: string;
  metadata: Record<string, unknown>;
  trust: "imported_source";
}

interface LibraryRow {
  id: string; owner_id: string; provider: MaxLibraryProvider; product_surface: string;
  connector_id: string | null; source_item_id: string; source_uri: string; source_version: string;
  source_created_at: string | null; source_modified_at: string | null; retrieved_at: string; imported_at: string;
  content_digest: string; content_type: string; classification: MaxLibraryClassification;
  rights_basis: MaxLibraryRightsBasis; retention_policy: MaxLibraryRetentionPolicy; expires_at: string | null; permission_scope_ref: string | null;
  consent_ref: string | null; revocation_state: MaxLibraryRecord["revocationState"];
  record_kind: MaxLibraryRecordKind; derived_from_json: string; verification_state: MaxLibraryRecord["verificationState"];
  index_state: MaxLibraryRecord["indexState"]; content: string; metadata_json: string;
}

export interface MaxLibraryReadPolicy {
  /** Revalidates current MAX owner scope and provider/source permission before returning content. */
  authorizeRead(ownerId: string, record: MaxLibraryRecord): Promise<boolean>;
}

const digestPattern = /^[a-f0-9]{64}$/;
const bounded = (value: string, max: number, label: string, allowEmpty = false) => {
  if (typeof value !== "string" || value.length > max || (!allowEmpty && !value.trim())) {
    throw new Error(`Invalid MAX Library ${label}`);
  }
};
const iso = (value: string | null | undefined) =>
  value == null || (Number.isFinite(Date.parse(value)) && value.length <= 40);

async function sha256(value: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function toRecord(row: LibraryRow): MaxLibraryRecord {
  return {
    id: row.id, ownerId: row.owner_id, provider: row.provider, productSurface: row.product_surface,
    connectorId: row.connector_id, sourceItemId: row.source_item_id, sourceUri: row.source_uri,
    sourceVersion: row.source_version, sourceCreatedAt: row.source_created_at, sourceModifiedAt: row.source_modified_at,
    retrievedAt: row.retrieved_at, importedAt: row.imported_at, contentDigest: row.content_digest,
    contentType: row.content_type, classification: row.classification, rightsBasis: row.rights_basis,
    retentionPolicy: row.retention_policy, expiresAt: row.expires_at, permissionScopeRef: row.permission_scope_ref, consentRef: row.consent_ref,
    revocationState: row.revocation_state, recordKind: row.record_kind, derivedFrom: JSON.parse(row.derived_from_json),
    verificationState: row.verification_state, indexState: row.index_state, content: row.content,
    metadata: JSON.parse(row.metadata_json), trust: "imported_source",
  };
}

/**
 * MAX Library contribution storage. Imported records are quarantined on creation.
 * Retrieval always requires a separate live authorization/source-permission policy.
 * This repository never promotes a contribution into a native BEEMAX MemoryNode.
 */
export class D1MaxLibraryRepository {
  constructor(private readonly db: D1Database, private readonly readPolicy?: MaxLibraryReadPolicy) {}

  async create(input: MaxLibraryCreateInput): Promise<{ record: MaxLibraryRecord; created: boolean }> {
    bounded(input.ownerId, 200, "owner");
    bounded(input.productSurface, 120, "product surface");
    bounded(input.sourceItemId, 500, "source item ID");
    bounded(input.sourceUri ?? "", 2048, "source URI", true);
    bounded(input.sourceVersion ?? "", 500, "source version", true);
    bounded(input.contentType, 160, "content type");
    if (!["owner-controlled", "until-revoked", "30d", "90d", "365d"].includes(input.retentionPolicy)) throw new Error("Invalid MAX Library retention policy");
    bounded(input.content, 200_000, "content");
    bounded(input.connectorId ?? "", 200, "connector ID", true);
    if (input.sourceUri && !/^https:\/\//i.test(input.sourceUri)) throw new Error("MAX Library source URI must use HTTPS");
    if (!iso(input.sourceCreatedAt) || !iso(input.sourceModifiedAt) || !iso(input.retrievedAt) || !iso(input.importedAt)) {
      throw new Error("Invalid MAX Library timestamp");
    }
    const derivedFrom = input.derivedFrom ?? [];
    if (!Array.isArray(derivedFrom) || derivedFrom.length > 100 ||
        derivedFrom.some((item) => typeof item !== "string" || !item.trim() || item.length > 500)) {
      throw new Error("Invalid MAX Library derivation links");
    }
    if (input.recordKind === "max-synthesis" && derivedFrom.length === 0) {
      throw new Error("MAX synthesis must cite at least one source record");
    }
    const metadata = input.metadata ?? {};
    if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) throw new Error("Invalid MAX Library metadata");
    const metadataJson = JSON.stringify(metadata);
    if (metadataJson.length > 16_000) throw new Error("MAX Library metadata exceeds the safe limit");
    const digest = await sha256(input.content);
    const now = new Date().toISOString();
    const days = input.retentionPolicy === "30d" ? 30 : input.retentionPolicy === "90d" ? 90 : input.retentionPolicy === "365d" ? 365 : null;
    const expiresAt = days === null ? null : new Date(Date.parse(input.importedAt) + days * 86_400_000).toISOString();
    const id = crypto.randomUUID();
    await this.db.prepare(
      `INSERT OR IGNORE INTO max_library_contributions
       (id,owner_id,provider,product_surface,connector_id,source_item_id,source_uri,source_version,
        source_created_at,source_modified_at,retrieved_at,imported_at,digest_algorithm,content_digest,
        content_type,classification,rights_basis,retention_policy,expires_at,permission_scope_ref,consent_ref,
        revocation_state,record_kind,derived_from_json,verification_state,index_state,content,metadata_json,created_at,updated_at)
       VALUES (?,?,?,?,?,?,?,?,?,?,?,?, 'sha256',?,?,?,?,?,?,NULL,NULL,'active',?,?, 'unreviewed','quarantined',?,?,?,?)`,
    ).bind(
      id, input.ownerId, input.provider, input.productSurface, input.connectorId ?? null, input.sourceItemId,
      input.sourceUri ?? "", input.sourceVersion ?? "", input.sourceCreatedAt ?? null, input.sourceModifiedAt ?? null,
      input.retrievedAt, input.importedAt, digest, input.contentType, input.classification, input.rightsBasis,
      input.retentionPolicy, expiresAt, input.recordKind, JSON.stringify(derivedFrom), input.content, metadataJson, now, now,
    ).run();
    const row = await this.db.prepare(
      `SELECT * FROM max_library_contributions WHERE owner_id=? AND provider=? AND product_surface=?
       AND source_item_id=? AND source_version=? AND content_digest=?`,
    ).bind(input.ownerId, input.provider, input.productSurface, input.sourceItemId, input.sourceVersion ?? "", digest).first<LibraryRow>();
    if (!row) throw new Error("MAX Library contribution could not be persisted");
    return { record: toRecord(row), created: row.id === id };
  }

  async approveForIndex(
    ownerId: string,
    id: string,
    permissionScopeRef: string,
    consentRef: string,
    verificationState: "reviewed" | "verified" = "reviewed",
  ): Promise<boolean> {
    bounded(ownerId, 200, "owner");
    bounded(id, 200, "record ID");
    bounded(permissionScopeRef, 500, "permission scope reference");
    bounded(consentRef, 500, "consent reference");
    const result = await this.db.prepare(
      `UPDATE max_library_contributions SET permission_scope_ref=?,consent_ref=?,verification_state=?,
       index_state='indexed',updated_at=? WHERE id=? AND owner_id=? AND revocation_state='active'
       AND rights_basis IN ('user-authored','licensed','authorized-access')
       AND index_state IN ('quarantined','pending') AND (expires_at IS NULL OR expires_at>?)`,
    ).bind(permissionScopeRef, consentRef, verificationState, new Date().toISOString(), id, ownerId, new Date().toISOString()).run();
    return result.meta.changes === 1;
  }

  async revoke(ownerId: string, id: string): Promise<boolean> {
    bounded(ownerId, 200, "owner");
    bounded(id, 200, "record ID");
    const result = await this.db.prepare(
      `UPDATE max_library_contributions SET revocation_state='revoked',index_state='revoked',updated_at=?
       WHERE id=? AND owner_id=? AND revocation_state='active'`,
    ).bind(new Date().toISOString(), id, ownerId).run();
    return result.meta.changes === 1;
  }

  private async expireDue(ownerId: string): Promise<void> {
    const now = new Date().toISOString();
    await this.db.prepare("UPDATE max_library_contributions SET revocation_state='expired',index_state='revoked',updated_at=? WHERE owner_id=? AND revocation_state='active' AND expires_at IS NOT NULL AND expires_at<=?").bind(now, ownerId, now).run();
  }

  async get(ownerId: string, id: string): Promise<MaxLibraryRecord | null> {
    if (!this.readPolicy) return null;
    bounded(ownerId, 200, "owner");
    bounded(id, 200, "record ID");
    await this.expireDue(ownerId);
    const row = await this.db.prepare(
      `SELECT * FROM max_library_contributions WHERE id=? AND owner_id=?
       AND index_state='indexed' AND revocation_state='active'`,
    ).bind(id, ownerId).first<LibraryRow>();
    if (!row) return null;
    const record = toRecord(row);
    return await this.readPolicy.authorizeRead(ownerId, record) ? record : null;
  }

  async search(ownerId: string, query: string, provider?: MaxLibraryProvider, limit = 20): Promise<MaxLibraryRecord[]> {
    if (!this.readPolicy) return [];
    await this.expireDue(ownerId);
    bounded(ownerId, 200, "owner");
    bounded(query, 500, "query");
    if (!Number.isFinite(limit)) throw new Error("Invalid MAX Library result limit");
    const boundedLimit = Math.max(1, Math.min(Math.floor(limit), 50));
    const rows = await this.db.prepare(
      `SELECT * FROM max_library_contributions WHERE owner_id=? AND index_state='indexed'
       AND revocation_state='active' AND (? IS NULL OR provider=?)
       AND (instr(lower(content),lower(?))>0 OR instr(lower(source_item_id),lower(?))>0)
       ORDER BY imported_at DESC,id LIMIT ?`,
    ).bind(ownerId, provider ?? null, provider ?? null, query.trim().slice(0, 500), query.trim().slice(0, 500), boundedLimit).all<LibraryRow>();
    const output: MaxLibraryRecord[] = [];
    for (const row of rows.results ?? []) {
      const record = toRecord(row);
      if (await this.readPolicy.authorizeRead(ownerId, record)) output.push(record);
    }
    return output;
  }
}
