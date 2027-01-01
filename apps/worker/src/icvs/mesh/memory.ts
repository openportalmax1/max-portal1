import type { CiebMemoryRecord, FiveIcvLane } from "./types";

/** Run-scoped append-only memory for the experimental mesh. */
export class CiebMeshMemory {
  private readonly records: CiebMemoryRecord[] = [];
  private sequence = 0;

  append(actor: FiveIcvLane, input: Omit<CiebMemoryRecord, "id" | "lane">): CiebMemoryRecord {
    if (!input.runId.trim() || !input.taskId.trim() || !input.content.trim()) {
      throw new Error("Memory record requires run, task and content");
    }
    const record: CiebMemoryRecord = {
      ...input,
      id: `cieb-memory-${++this.sequence}`,
      lane: actor,
      sourceRefs: [...new Set(input.sourceRefs)],
    };
    this.records.push(record);
    return record;
  }

  readOwn(actor: FiveIcvLane, runId: string): readonly CiebMemoryRecord[] {
    return this.records.filter((record) => record.runId === runId && record.lane === actor);
  }

  readForSynthesis(actor: FiveIcvLane, runId: string): readonly CiebMemoryRecord[] {
    if (actor !== "synthesiser") throw new Error("Only the Synthesiser may read cross-lane memory");
    return this.records.filter((record) => record.runId === runId);
  }

  snapshot(runId: string): readonly CiebMemoryRecord[] {
    return this.records.filter((record) => record.runId === runId).map((record) => ({
      ...record, sourceRefs: [...record.sourceRefs],
    }));
  }
}
