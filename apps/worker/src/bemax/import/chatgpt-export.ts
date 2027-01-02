/**
 * Bounded, inert normalizer for owner-supplied ChatGPT data exports.
 * This module does not fetch exports, authenticate accounts, persist records,
 * execute message content, or grant retrieval permissions.
 */

export interface ChatGPTExportMessage {
  sourceMessageId: string;
  role: string;
  authorName: string | null;
  createdAt: string | null;
  text: string;
  partKinds: string[];
  branchParentId: string | null;
  recipient: string | null;
}

export interface ChatGPTExportConversation {
  provider: "openai_chatgpt";
  sourceConversationId: string;
  title: string;
  createdAt: string | null;
  updatedAt: string | null;
  messages: ChatGPTExportMessage[];
}

export interface ChatGPTExportReport {
  conversations: ChatGPTExportConversation[];
  conversationCount: number;
  messageCount: number;
  skippedMessageCount: number;
}

export interface ChatGPTExportLimits {
  maxConversations?: number;
  maxMessages?: number;
  maxTextCharsPerMessage?: number;
  maxTotalTextChars?: number;
}

const DEFAULT_LIMITS: Required<ChatGPTExportLimits> = {
  maxConversations: 5_000,
  maxMessages: 100_000,
  maxTextCharsPerMessage: 100_000,
  maxTotalTextChars: 50_000_000,
};

type UnknownRecord = Record<string, unknown>;
const record = (value: unknown): UnknownRecord | null =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as UnknownRecord
    : null;

function timestamp(value: unknown): string | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return null;
  const date = new Date(value * 1000);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function textParts(content: unknown): { text: string; kinds: string[] } {
  const item = record(content);
  const parts = Array.isArray(item?.parts) ? item.parts : [];
  const strings: string[] = [];
  const kinds: string[] = [];
  if (parts.length > 256) throw new Error("ChatGPT message exceeds the part count limit");
  for (const part of parts) {
    if (typeof part === "string") {
      strings.push(part);
      kinds.push("text");
      continue;
    }
    const value = record(part);
    if (!value) {
      kinds.push("opaque");
      continue;
    }
    if (typeof value.text === "string") {
      strings.push(value.text);
      kinds.push("text");
    } else if (typeof value.transcript === "string") {
      strings.push(value.transcript);
      kinds.push("transcript");
    } else if (typeof value.content === "string") {
      strings.push(value.content);
      kinds.push("content");
    } else {
      // Preserve only the part kind, never attempt to execute or dereference it.
      kinds.push(typeof value.content_type === "string" ? value.content_type.slice(0, 80) : "opaque");
    }
  }
  return { text: strings.join("\n"), kinds };
}

function compareMessages(a: ChatGPTExportMessage, b: ChatGPTExportMessage): number {
  if (a.createdAt && b.createdAt && a.createdAt !== b.createdAt) return a.createdAt.localeCompare(b.createdAt);
  if (a.createdAt && !b.createdAt) return -1;
  if (!a.createdAt && b.createdAt) return 1;
  return a.sourceMessageId.localeCompare(b.sourceMessageId);
}

/**
 * Accepts the top-level conversations array from conversations.json, or one
 * conversation object. Tree branches are preserved as messages and sorted by
 * timestamp; the parser does not choose a single "current" branch.
 */
export function parseChatGPTExport(
  input: unknown,
  suppliedLimits: ChatGPTExportLimits = {},
): ChatGPTExportReport {
  const limits = { ...DEFAULT_LIMITS, ...suppliedLimits };
  for (const [key, value] of Object.entries(limits)) {
    if (!Number.isSafeInteger(value) || value <= 0) throw new Error(`Invalid import limit: ${key}`);
  }
  const root = Array.isArray(input) ? input : [input];
  if (!root.length || root.length > limits.maxConversations) throw new Error("ChatGPT export conversation count is outside the allowed range");

  const conversations: ChatGPTExportConversation[] = [];
  const seenConversations = new Set<string>();
  const seenMessages = new Set<string>();
  let totalMessages = 0;
  let totalTextChars = 0;
  let skippedMessageCount = 0;

  for (const rawConversation of root) {
    const source = record(rawConversation);
    if (!source) throw new Error("Invalid ChatGPT conversation record");
    const sourceConversationId = typeof source.id === "string" ? source.id :
      typeof source.conversation_id === "string" ? source.conversation_id : "";
    if (!sourceConversationId || sourceConversationId.length > 200) throw new Error("ChatGPT conversation is missing a valid source ID");
    if (seenConversations.has(sourceConversationId)) continue;
    seenConversations.add(sourceConversationId);

    const mapping = record(source.mapping);
    if (!mapping) throw new Error(`ChatGPT conversation ${sourceConversationId} has no message mapping`);
    const messages: ChatGPTExportMessage[] = [];
    for (const [nodeId, rawNode] of Object.entries(mapping)) {
      const node = record(rawNode);
      const message = record(node?.message);
      if (!message) { skippedMessageCount++; continue; }
      const id = typeof message.id === "string" ? message.id : nodeId;
      if (!id || id.length > 240 || seenMessages.has(`${sourceConversationId}:${id}`)) {
        skippedMessageCount++;
        continue;
      }
      const author = record(message.author);
      const role = typeof author?.role === "string" ? author.role.slice(0, 80) : "unknown";
      const extracted = textParts(message.content);
      if (!extracted.text && extracted.kinds.length === 0) { skippedMessageCount++; continue; }
      if (extracted.text.length > limits.maxTextCharsPerMessage) throw new Error("ChatGPT message exceeds the per-message text limit");
      totalTextChars += extracted.text.length;
      if (totalTextChars > limits.maxTotalTextChars) throw new Error("ChatGPT export exceeds the total text limit");
      totalMessages++;
      if (totalMessages > limits.maxMessages) throw new Error("ChatGPT export exceeds the message count limit");
      seenMessages.add(`${sourceConversationId}:${id}`);
      const parent = typeof node?.parent === "string" ? node.parent : null;
      const recipient = typeof message.recipient === "string" ? message.recipient.slice(0, 200) : null;
      messages.push({
        sourceMessageId: id,
        role,
        authorName: typeof author?.name === "string" ? author.name.slice(0, 120) : null,
        createdAt: timestamp(message.create_time),
        text: extracted.text,
        partKinds: extracted.kinds,
        branchParentId: parent,
        recipient,
      });
    }
    messages.sort(compareMessages);
    conversations.push({
      provider: "openai_chatgpt",
      sourceConversationId,
      title: typeof source.title === "string" ? source.title.slice(0, 500) : "Untitled ChatGPT conversation",
      createdAt: timestamp(source.create_time),
      updatedAt: timestamp(source.update_time),
      messages,
    });
  }

  return {
    conversations,
    conversationCount: conversations.length,
    messageCount: totalMessages,
    skippedMessageCount,
  };
}
