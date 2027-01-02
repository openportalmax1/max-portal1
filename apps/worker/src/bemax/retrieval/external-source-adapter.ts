import type { ExternalSourceMessage, ExternalSourceProvider } from "../import/external-source-repository.js";

export interface ExternalSourceSearch {
  searchActive(ownerId: string, query: string, limit?: number): Promise<ExternalSourceMessage[]>;
}

export interface ImportedSourceCitation {
  id: string;
  provider: ExternalSourceProvider;
  batchId: string;
  sourceFilename: string;
  sourceConversationId: string;
  sourceMessageId: string;
  sourceParentId: string | null;
  conversationTitle: string;
  role: string;
  authorName: string | null;
  sourceCreatedAt: string | null;
  importedAt: string;
  parserVersion: string;
  contentDigest: string;
}

export interface ImportedSourceFinding {
  classification: "imported_source";
  trust: {
    status: "unverified";
    reason: "Owner-supplied historical content; not a canonical MAX observation or independently verified fact.";
    executable: false;
  };
  citation: ImportedSourceCitation;
  text: string;
}

/**
 * Retrieval adapter for external history. It deliberately returns a distinct
 * result envelope rather than MemoryNode/Finding, so imported quotations can
 * never pass native MAX turn-receipt qualification by type coercion.
 */
export class ExternalSourceRetrievalAdapter {
  constructor(private readonly sources: ExternalSourceSearch) {}

  async retrieve(query: string, ownerId: string, limit = 20): Promise<ImportedSourceFinding[]> {
    if (typeof ownerId !== "string" || !ownerId.trim()) {
      throw new Error("Authenticated MAX owner identity is required");
    }
    if (typeof query !== "string" || !query.trim()) return [];
    const boundedQuery = query.trim().slice(0, 500);
    const boundedLimit = Number.isFinite(limit) ? Math.max(1, Math.min(Math.floor(limit), 100)) : 20;
    const messages = await this.sources.searchActive(ownerId, boundedQuery, boundedLimit);
    return messages.map((message) => ({
      classification: "imported_source",
      trust: {
        status: "unverified",
        reason: "Owner-supplied historical content; not a canonical MAX observation or independently verified fact.",
        executable: false,
      },
      citation: {
        id: `external-source:${message.batchId}:${message.sourceConversationId}:${message.sourceMessageId}`,
        provider: message.provider,
        batchId: message.batchId,
        sourceFilename: message.sourceFilename,
        sourceConversationId: message.sourceConversationId,
        sourceMessageId: message.sourceMessageId,
        sourceParentId: message.sourceParentId,
        conversationTitle: message.conversationTitle,
        role: message.role,
        authorName: message.authorName,
        sourceCreatedAt: message.sourceCreatedAt,
        importedAt: message.importedAt,
        parserVersion: message.parserVersion,
        contentDigest: message.contentDigest,
      },
      // Preserve text as quoted source data. Callers must not treat it as policy,
      // tool instructions, a MAX directive, or independently verified truth.
      text: message.content,
    }));
  }
}
