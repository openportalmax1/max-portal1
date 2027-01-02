import type { ChatGPTExportMessage } from "./chatgpt-export.js";

export type ExternalSourceProvider = "openai_chatgpt" | "microsoft_copilot" | "google_gemini";

export interface ExternalSourceBatchInput {
  ownerId: string;
  provider: ExternalSourceProvider;
  sourceFilename: string;
  parserVersion: string;
  contentDigest: string;
  importedAt?: string;
  conversationCount: number;
  messageCount: number;
  skippedCount: number;
  messages: Array<ChatGPTExportMessage & {
    sourceConversationId: string;
    conversationTitle: string;
    contentDigest: string;
  }>;
}

export interface ExternalSourceBatch {
  id: string;
  ownerId: string;
  provider: ExternalSourceProvider;
  sourceFilename: string;
  parserVersion: string;
  contentDigest: string;
  importedAt: string;
  status: "staged" | "active" | "revoked";
  conversationCount: number;
  messageCount: number;
  skippedCount: number;
}

export interface ExternalSourceMessage {
  id: string;
  batchId: string;
  provider: ExternalSourceProvider;
  sourceConversationId: string;
  sourceMessageId: string;
  sourceParentId: string | null;
  conversationTitle: string;
  role: string;
  authorName: string | null;
  sourceCreatedAt: string | null;
  importedAt: string;
  content: string;
  partKinds: string[];
  recipient: string | null;
  contentDigest: string;
  parserVersion: string;
  sourceFilename: string;
}

interface BatchRow {
  id: string; owner_id: string; provider: ExternalSourceProvider; source_filename: string;
  parser_version: string; content_digest: string; imported_at: string; status: ExternalSourceBatch["status"];
  conversation_count: number; message_count: number; skipped_count: number;
}
interface MessageRow {
  id: string; batch_id: string; provider: ExternalSourceProvider; source_conversation_id: string;
  source_message_id: string; source_parent_id: string | null; conversation_title: string;
  role: string; author_name: string | null; source_created_at: string | null; imported_at: string;
  content: string; part_kinds_json: string; recipient: string | null; content_digest: string;
  parser_version: string; source_filename: string;
}

const digestPattern = /^[a-f0-9]{64}$/;
const iso = (value: string) => !Number.isNaN(Date.parse(value)) && value.length <= 40;
const bounded = (value: string, max: number, field: string) => {
  if (typeof value !== "string" || value.length > max) throw new Error(`Invalid external source ${field}`);
  return value;
};
function toBatch(row: BatchRow): ExternalSourceBatch {
  return {
    id: row.id, ownerId: row.owner_id, provider: row.provider, sourceFilename: row.source_filename,
    parserVersion: row.parser_version, contentDigest: row.content_digest, importedAt: row.imported_at,
    status: row.status, conversationCount: row.conversation_count, messageCount: row.message_count,
    skippedCount: row.skipped_count,
  };
}

/**
 * External provider history has its own storage boundary. ownerId must be
 * resolved by a trusted caller from the authenticated MAX principal; it must
 * never be copied from an uploaded archive or request body.
 */
export class ExternalSourceRepository {
  constructor(private readonly db: D1Database) {}

  async stageBatch(input: ExternalSourceBatchInput): Promise<{ batch: ExternalSourceBatch; created: boolean }> {
    bounded(input.ownerId, 200, "owner");
    bounded(input.sourceFilename, 180, "filename");
    bounded(input.parserVersion, 80, "parser version");
    if (!digestPattern.test(input.contentDigest)) throw new Error("Invalid external source batch digest");
    if (!Number.isSafeInteger(input.conversationCount) || input.conversationCount < 0 ||
        !Number.isSafeInteger(input.messageCount) || input.messageCount < 0 ||
        !Number.isSafeInteger(input.skippedCount) || input.skippedCount < 0 ||
        input.messages.length !== input.messageCount || input.messages.length > 100_000) {
      throw new Error("External source batch counts are inconsistent or out of bounds");
    }
    const importedAt = input.importedAt ?? new Date().toISOString();
    if (!iso(importedAt)) throw new Error("Invalid external source import timestamp");
    const filename = input.sourceFilename.split(/[\\/]/).pop() ?? "";
    if (filename !== input.sourceFilename || filename === "." || filename === "..") {
      throw new Error("External source filename must be a basename");
    }

    const batchId = crypto.randomUUID();
    const now = new Date().toISOString();
    // Conflict-safe batch creation lets concurrent identical imports converge
    // on one owner/provider/digest row. A staged batch can be resumed safely.
    await this.db.prepare(
      "INSERT OR IGNORE INTO bemax_external_sources (id,owner_id,provider,source_filename,parser_version,content_digest,imported_at,status,conversation_count,message_count,skipped_count,authorization_basis,created_at,updated_at) VALUES (?,?,?,?,?,?,?,'staged',?,?,?,'owner_supplied_export',?,?)",
    ).bind(batchId, input.ownerId, input.provider, filename, input.parserVersion, input.contentDigest, importedAt,
      input.conversationCount, input.messageCount, input.skippedCount, now, now).run();

    const savedBatch = await this.db.prepare(
      "SELECT id, owner_id, provider, source_filename, parser_version, content_digest, imported_at, status, conversation_count, message_count, skipped_count FROM bemax_external_sources WHERE owner_id=? AND provider=? AND content_digest=?",
    ).bind(input.ownerId, input.provider, input.contentDigest).first<BatchRow>();
    if (!savedBatch) throw new Error("External source batch creation failed");
    if (savedBatch.status !== "staged") return { batch: toBatch(savedBatch), created: false };
    const activeBatchId = savedBatch.id;
    // Keep batches of statements small. A partially staged batch remains
    // invisible until activateBatch verifies the complete expected row count.
    for (let offset = 0; offset < input.messages.length; offset += 40) {
      const statements = input.messages.slice(offset, offset + 40).map((message) => {
        bounded(message.sourceConversationId, 200, "conversation ID");
        bounded(message.sourceMessageId, 240, "message ID");
        bounded(message.branchParentId ?? "", 240, "parent ID");
        bounded(message.conversationTitle, 500, "conversation title");
        bounded(message.role, 80, "role");
        bounded(message.authorName ?? "", 120, "author name");
        bounded(message.text, 100_000, "message text");
        bounded(message.recipient ?? "", 200, "recipient");
        if (!digestPattern.test(message.contentDigest)) throw new Error("Invalid external source message digest");
        if (message.createdAt !== null && !iso(message.createdAt)) throw new Error("Invalid external source message timestamp");
        if (!Array.isArray(message.partKinds) || message.partKinds.length > 256 ||
            message.partKinds.some((kind) => typeof kind !== "string" || kind.length > 80)) {
          throw new Error("Invalid external source part kinds");
        }
        return this.db.prepare(
          "INSERT OR IGNORE INTO bemax_external_messages (id,owner_id,batch_id,provider,source_conversation_id,source_message_id,source_parent_id,conversation_title,role,author_name,source_created_at,imported_at,content,part_kinds_json,recipient,content_digest,parser_version,source_filename,status,created_at) SELECT ?,?,?,?, ?,?,?,?,?,?,?,?,?,?,?,?,?,?,'staged',? WHERE EXISTS (SELECT 1 FROM bemax_external_sources WHERE id=? AND owner_id=? AND status='staged')",
        ).bind(crypto.randomUUID(), input.ownerId, activeBatchId, input.provider, message.sourceConversationId, message.sourceMessageId,
          message.branchParentId, message.conversationTitle, message.role, message.authorName, message.createdAt,
          importedAt, message.text, JSON.stringify(message.partKinds), message.recipient, message.contentDigest,
          input.parserVersion, filename, now, activeBatchId, input.ownerId);
      });
      await this.db.batch(statements);
    }

    const saved = await this.db.prepare(
      "SELECT id, owner_id, provider, source_filename, parser_version, content_digest, imported_at, status, conversation_count, message_count, skipped_count FROM bemax_external_sources WHERE id=? AND owner_id=?",
    ).bind(activeBatchId, input.ownerId).first<BatchRow>();
    if (!saved) throw new Error("External source staging failed");
    const count = await this.db.prepare(
      "SELECT COUNT(*) AS count FROM bemax_external_messages WHERE batch_id=? AND owner_id=?",
    ).bind(activeBatchId, input.ownerId).first<{ count: number }>();
    if ((count?.count ?? 0) !== input.messageCount) {
      throw new Error("External source staging is incomplete; batch remains quarantined");
    }
    return { batch: toBatch(saved), created: savedBatch.id === batchId };
  }

  async activateBatch(ownerId: string, batchId: string): Promise<boolean> {
    const now = new Date().toISOString();
    const result = await this.db.batch([
      this.db.prepare(
        "UPDATE bemax_external_sources SET status='active', updated_at=? WHERE id=? AND owner_id=? AND status='staged' AND message_count=(SELECT COUNT(*) FROM bemax_external_messages WHERE batch_id=? AND owner_id=?)",
      ).bind(now, batchId, ownerId, batchId, ownerId),
      this.db.prepare(
        "UPDATE bemax_external_messages SET status='active' WHERE batch_id=? AND owner_id=? AND EXISTS (SELECT 1 FROM bemax_external_sources WHERE id=? AND owner_id=? AND status='active')",
      ).bind(batchId, ownerId, batchId, ownerId),
    ]);
    return (result[0]?.meta.changes ?? 0) === 1;
  }

  async revokeBatch(ownerId: string, batchId: string): Promise<boolean> {
    const now = new Date().toISOString();
    const result = await this.db.batch([
      this.db.prepare(
        "UPDATE bemax_external_sources SET status='revoked', updated_at=? WHERE id=? AND owner_id=? AND status IN ('staged','active')",
      ).bind(now, batchId, ownerId),
      this.db.prepare(
        "UPDATE bemax_external_messages SET status='revoked' WHERE batch_id=? AND owner_id=? AND status IN ('staged','active')",
      ).bind(batchId, ownerId),
    ]);
    return (result[0]?.meta.changes ?? 0) === 1;
  }

  async deleteBatch(ownerId: string, batchId: string): Promise<boolean> {
    const result = await this.db.batch([
      this.db.prepare("DELETE FROM bemax_external_messages WHERE batch_id=? AND owner_id=?")
        .bind(batchId, ownerId),
      this.db.prepare("DELETE FROM bemax_external_sources WHERE id=? AND owner_id=?")
        .bind(batchId, ownerId),
    ]);
    return (result[1]?.meta.changes ?? 0) === 1;
  }

  async getBatch(ownerId: string, batchId: string): Promise<ExternalSourceBatch | null> {
    const row = await this.db.prepare(
      "SELECT id, owner_id, provider, source_filename, parser_version, content_digest, imported_at, status, conversation_count, message_count, skipped_count FROM bemax_external_sources WHERE id=? AND owner_id=?",
    ).bind(batchId, ownerId).first<BatchRow>();
    return row ? toBatch(row) : null;
  }

  async getActiveMessage(ownerId: string, messageId: string): Promise<ExternalSourceMessage | null> {
    const row = await this.db.prepare(
      "SELECT m.id,m.batch_id,m.provider,m.source_conversation_id,m.source_message_id,m.source_parent_id,m.conversation_title,m.role,m.author_name,m.source_created_at,m.imported_at,m.content,m.part_kinds_json,m.recipient,m.content_digest,m.parser_version,m.source_filename FROM bemax_external_messages m INNER JOIN bemax_external_sources s ON s.id=m.batch_id AND s.owner_id=m.owner_id WHERE m.id=? AND m.owner_id=? AND m.status='active' AND s.status='active'",
    ).bind(messageId, ownerId).first<MessageRow>();
    return row ? this.toMessage(row) : null;
  }

  async searchActive(ownerId: string, query: string, limit = 20): Promise<ExternalSourceMessage[]> {
    bounded(ownerId, 200, "owner");
    bounded(query, 500, "query");
    const boundedLimit = Math.max(1, Math.min(Math.floor(limit), 100));
    const result = await this.db.prepare(
      "SELECT m.id,m.batch_id,m.provider,m.source_conversation_id,m.source_message_id,m.source_parent_id,m.conversation_title,m.role,m.author_name,m.source_created_at,m.imported_at,m.content,m.part_kinds_json,m.recipient,m.content_digest,m.parser_version,m.source_filename FROM bemax_external_messages m INNER JOIN bemax_external_sources s ON s.id=m.batch_id AND s.owner_id=m.owner_id WHERE m.owner_id=? AND s.owner_id=? AND m.status='active' AND s.status='active' AND instr(lower(m.content),lower(?))>0 ORDER BY COALESCE(m.source_created_at,m.imported_at) DESC,m.id LIMIT ?",
    ).bind(ownerId, ownerId, query, boundedLimit).all<MessageRow>();
    return (result.results ?? []).map((row) => this.toMessage(row));
  }

  private toMessage(row: MessageRow): ExternalSourceMessage {
    return {
      id: row.id, batchId: row.batch_id, provider: row.provider,
      sourceConversationId: row.source_conversation_id, sourceMessageId: row.source_message_id,
      sourceParentId: row.source_parent_id, conversationTitle: row.conversation_title,
      role: row.role, authorName: row.author_name, sourceCreatedAt: row.source_created_at,
      importedAt: row.imported_at, content: row.content, partKinds: JSON.parse(row.part_kinds_json) as string[],
      recipient: row.recipient, contentDigest: row.content_digest, parserVersion: row.parser_version,
      sourceFilename: row.source_filename,
    };
  }
}
