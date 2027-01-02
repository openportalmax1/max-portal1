import type { CiebMemoryRecord, FiveIcvLane } from "./types.js";

/** Append-only, run-scoped memory. Reads are immutable snapshots, not mutable backing records. */
export class CiebMeshMemory {
  private readonly records: CiebMemoryRecord[] = [];
  private sequence = 0;

  append(input: Omit<CiebMemoryRecord, "id">): CiebMemoryRecord {
    if (!input.runId.trim() || !input.taskId.trim() || !input.content.trim()) {
      throw new Error("Memory requires run, task and content");
    }
    if (input.visibility === "synthesiser_only" && input.lane !== "synthesiser") {
      throw new Error("Only Synthesiser may write synthesiser-only memory");
    }
    const record = Object.freeze({
      ...input,
      id: "cieb-memory-" + (++this.sequence),
      sourceRefs: Object.freeze([...new Set(input.sourceRefs)]),
    });
    this.records.push(record);
    return record;
  }

  readForLane(actor: FiveIcvLane, runId: string): readonly CiebMemoryRecord[] {
    return Object.freeze(this.records
      .filter((record) => record.runId === runId &&
        (record.visibility === "shared" || actor === "synthesiser"))
      .map((record) => Object.freeze({ ...record, sourceRefs: Object.freeze([...record.sourceRefs]) })));
  }

  snapshot(runId: string): readonly CiebMemoryRecord[] {
    return Object.freeze(this.records.filter((record) => record.runId === runId)
      .map((record) => Object.freeze({ ...record, sourceRefs: Object.freeze([...record.sourceRefs]) })));
  }
}
