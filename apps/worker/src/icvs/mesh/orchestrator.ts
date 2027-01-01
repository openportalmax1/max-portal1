import { CiebMeshMemory } from "./memory.js";
import type { AnalysisLane, CiebBudget, CiebContribution, CiebHandoffRecord, CiebMission, CiebProviderUsage, CiebRunResult, CiebSynthesis, CiebUsage, FiveIcvHandlers } from "./types.js";

const LANES: readonly AnalysisLane[] = ["architect", "researcher", "market", "risk"];
const zeroProvider = (): CiebProviderUsage => ({ inputTokens: 0, outputTokens: 0, computeUnits: 0, toolCalls: 0 });
const zeroUsage = (): CiebUsage => ({ ...zeroProvider(), messages: 0, memoryReads: 0, memoryWrites: 0 });

function addProviderUsage(total: CiebUsage, next: CiebProviderUsage): void {
  for (const key of ["inputTokens", "outputTokens", "computeUnits", "toolCalls"] as const) {
    if (!Number.isFinite(next[key]) || next[key] < 0) throw new RangeError(`Invalid usage accounting: ${key}`);
    total[key] += next[key];
  }
}
function validateProviderUsage(usage: CiebProviderUsage): void {
  for (const key of ["inputTokens", "outputTokens", "computeUnits", "toolCalls"] as const) {
    if (!Number.isFinite(usage[key]) || usage[key] < 0) throw new RangeError(`Invalid provider usage: ${key}`);
  }
}
function validateMission(mission: CiebMission, budget: CiebBudget): void {
  if (![mission.id, mission.taskId, mission.title, mission.objective, mission.sourceRevision].every((value) => value.trim())) {
    throw new Error("Mission identity, objective and source revision are required");
  }
  if (!Number.isFinite(budget.computeUnits) || budget.computeUnits <= 0 ||
      !Number.isFinite(budget.timeMs) || budget.timeMs <= 0) throw new RangeError("Positive compute and time budgets are required");
}
function validateContribution(lane: AnalysisLane, value: CiebContribution): void {
  if (value.lane !== lane || !value.summary.trim()) throw new Error(`ICV identity or summary mismatch for ${lane}`);
  validateProviderUsage(value.usage);
  for (const evidence of value.evidence) {
    if (!evidence.claim.trim() || !evidence.sourceRef.trim() ||
        !Number.isFinite(evidence.confidence) || evidence.confidence < 0 || evidence.confidence > 1) {
      throw new Error(`Invalid evidence provenance from ${lane}`);
    }
  }
}
function validateSynthesis(value: CiebSynthesis): void {
  if (value.lane !== "synthesiser" || !value.summary.trim()) throw new Error("Synthesiser identity or summary mismatch");
  validateProviderUsage(value.usage);
  for (const evidence of value.acceptedEvidence) {
    if (!evidence.claim.trim() || !evidence.sourceRef.trim() ||
        !Number.isFinite(evidence.confidence) || evidence.confidence < 0 || evidence.confidence > 1) {
      throw new Error("Invalid synthesis evidence provenance");
    }
  }
}

/** Injected handlers keep provider choice outside this deterministic coordinator. */
export class FiveIcvMesh {
  private readonly handoffLedger: CiebHandoffRecord[] = [];
  private handoffSequence = 0;

  constructor(private readonly memory = new CiebMeshMemory()) {}

  async run(runId: string, mission: CiebMission, budget: CiebBudget, handlers: FiveIcvHandlers): Promise<CiebRunResult> {
    validateMission(mission, budget);
    if (!runId.trim()) throw new Error("Run ID is required");
    const started = globalThis.performance.now();
    const laneBudget = Object.freeze({ computeUnits: budget.computeUnits / 5, timeMs: budget.timeMs });
    const frozenMission = Object.freeze({ ...mission, sourceContext: Object.freeze([...mission.sourceContext]) });
    const usage = zeroUsage();
    const handoffTrace: CiebHandoffRecord[] = [];
    const recordHandoff = (from: CiebHandoffRecord["from"], to: CiebHandoffRecord["to"], phase: CiebHandoffRecord["phase"], outcome: CiebHandoffRecord["outcome"]) => {
      const record = Object.freeze({ sequence: ++this.handoffSequence, runId, taskId: mission.taskId, from, to, phase, outcome, createdAt: new Date().toISOString() });
      this.handoffLedger.push(record);
      handoffTrace.push(record);
      usage.messages++;
    };

    const settled = await Promise.allSettled(LANES.map(async (lane) => {
      const visibleMemory = this.memory.readForLane(lane, runId);
      usage.memoryReads += visibleMemory.length;
      recordHandoff("coordinator", lane, "analysis", "request");
      try {
        const contribution = await handlers[lane].execute({ runId, mission: frozenMission, budget: laneBudget, memory: visibleMemory });
        validateContribution(lane, contribution);
        recordHandoff(lane, "coordinator", "analysis", "success");
        return contribution;
      } catch (error) {
        recordHandoff(lane, "coordinator", "analysis", "failure");
        throw error;
      }
    }));

    const contributions: CiebContribution[] = [];
    const failures: string[] = [];
    for (let index = 0; index < settled.length; index++) {
      const result = settled[index]!;
      if (result.status === "fulfilled") {
        contributions.push(result.value);
        addProviderUsage(usage, result.value.usage);
        this.memory.append({
          runId, taskId: mission.taskId, lane: result.value.lane, visibility: "shared",
          content: result.value.summary, sourceRefs: result.value.evidence.map((item) => item.sourceRef),
          createdAt: new Date().toISOString(),
        });
        usage.memoryWrites++;
      } else {
        failures.push(LANES[index]!);
        contributions.push({
          lane: LANES[index]!, summary: "Lane failed; no output accepted.", evidence: [],
          assumptions: [], unresolved: [result.reason instanceof Error ? result.reason.message : "Unknown lane failure"],
          usage: zeroProvider(),
        });
      }
    }

    let synthesis: CiebSynthesis | undefined;
    let synthesisFailed = false;
    const synthesisMemory = this.memory.readForLane("synthesiser", runId);
    usage.memoryReads += synthesisMemory.length;
    recordHandoff("coordinator", "synthesiser", "synthesis", "request");
    try {
      synthesis = await handlers.synthesiser.execute({ runId, mission, budget: laneBudget, memory: synthesisMemory, contributions });
      validateSynthesis(synthesis);
      addProviderUsage(usage, synthesis.usage);
      this.memory.append({
        runId, taskId: mission.taskId, lane: "synthesiser", visibility: "synthesiser_only",
        content: synthesis.summary, sourceRefs: synthesis.acceptedEvidence.map((item) => item.sourceRef),
        createdAt: new Date().toISOString(),
      });
      usage.memoryWrites++;
      recordHandoff("synthesiser", "coordinator", "synthesis", "success");
    } catch (error) {
      synthesisFailed = true;
      recordHandoff("synthesiser", "coordinator", "synthesis", "failure");
      failures.push("synthesiser");
      if (error instanceof Error) failures.push(error.message);
    }

    const elapsedMs = Math.max(1, Math.ceil(globalThis.performance.now() - started));
    const successfulLanes = settled.filter((item) => item.status === "fulfilled").length;
    // Count structured lane outcomes only; never interpret free-form error text as an identity.
    const failedLaneCount = settled.filter((item) => item.status === "rejected").length + Number(synthesisFailed);
    const status: CiebRunResult["status"] = usage.computeUnits > budget.computeUnits ? "budget_exceeded"
      : elapsedMs > budget.timeMs ? "time_exceeded"
      : failedLaneCount === 5 ? "failed"
      : failures.length ? "partial" : "completed";

    return {
      runId, missionId: mission.id, taskId: mission.taskId, status, contributions, synthesis,
      memory: this.memory.snapshot(runId), handoffTrace: Object.freeze(this.handoffLedger.filter((event) => event.runId === runId)),
      usage, elapsedMs, handoffs: successfulLanes + (synthesis ? 1 : 0), budget,
    };
  }
}
