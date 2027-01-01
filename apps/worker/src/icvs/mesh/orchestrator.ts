import { CiebMeshMemory } from "./memory.js";
import type { AnalysisLane, CiebBudget, CiebContribution, CiebHandoffRecord, CiebMission, CiebProviderUsage, CiebRunResult, CiebSynthesis, CiebUsage, FiveIcvHandlers } from "./types.js";

const LANES: readonly AnalysisLane[] = ["architect", "researcher", "market", "risk"];
const zeroProvider = (): CiebProviderUsage => ({ inputTokens: 0, outputTokens: 0, computeUnits: 0, toolCalls: 0 });
const zeroUsage = (): CiebUsage => ({ ...zeroProvider(), messages: 0, memoryReads: 0, memoryWrites: 0 });
type UnknownRecord = Record<string, unknown>;
const isRecord = (value: unknown): value is UnknownRecord => typeof value === "object" && value !== null && !Array.isArray(value);
const isStringArray = (value: unknown): value is string[] => Array.isArray(value) && value.every((item) => typeof item === "string");
const isEvidenceArray = (value: unknown): value is CiebContribution["evidence"] =>
  Array.isArray(value) && value.every((item) => isRecord(item) &&
    typeof item.claim === "string" && item.claim.trim().length > 0 &&
    typeof item.sourceRef === "string" && item.sourceRef.trim().length > 0 &&
    typeof item.confidence === "number" && Number.isFinite(item.confidence) && item.confidence >= 0 && item.confidence <= 1);

function readProviderUsage(value: unknown): CiebProviderUsage | null {
  if (!isRecord(value)) return null;
  const usage = value.usage;
  if (!isRecord(usage)) return null;
  const keys = ["inputTokens", "outputTokens", "computeUnits", "toolCalls"] as const;
  if (!keys.every((key) => typeof usage[key] === "number" && Number.isFinite(usage[key]) && (usage[key] as number) >= 0)) return null;
  return Object.freeze({
    inputTokens: usage.inputTokens as number,
    outputTokens: usage.outputTokens as number,
    computeUnits: usage.computeUnits as number,
    toolCalls: usage.toolCalls as number,
  });
}
function addProviderUsage(total: CiebUsage, next: CiebProviderUsage): void {
  for (const key of ["inputTokens", "outputTokens", "computeUnits", "toolCalls"] as const) {
    total[key] = (total[key] ?? 0) + next[key];
  }
}
function validateMission(mission: CiebMission, budget: CiebBudget): void {
  if (![mission.id, mission.taskId, mission.title, mission.objective, mission.sourceRevision].every((value) => typeof value === "string" && value.trim())) {
    throw new Error("Mission identity, objective and source revision are required");
  }
  if (!Array.isArray(mission.sourceContext) || !mission.sourceContext.every((item) => typeof item === "string")) {
    throw new Error("Mission source context must be a string array");
  }
  if (!Number.isFinite(budget.computeUnits) || budget.computeUnits <= 0 ||
      !Number.isFinite(budget.timeMs) || budget.timeMs <= 0) throw new RangeError("Positive compute and time budgets are required");
}
function validateContribution(lane: AnalysisLane, value: unknown): CiebContribution {
  if (!isRecord(value) || value.lane !== lane || typeof value.summary !== "string" || !value.summary.trim() ||
      !isEvidenceArray(value.evidence) || !isStringArray(value.assumptions) || !isStringArray(value.unresolved)) {
    throw new Error(`Invalid contribution schema or ICV identity for ${lane}`);
  }
  const usage = readProviderUsage({ usage: value.usage });
  if (!usage) throw new Error(`Invalid or unavailable provider usage from ${lane}`);
  const evidence = Object.freeze(value.evidence.map((item) => Object.freeze({
    claim: item.claim, sourceRef: item.sourceRef, confidence: item.confidence,
  })));
  return Object.freeze({
    lane, summary: value.summary, evidence,
    assumptions: Object.freeze([...value.assumptions]),
    unresolved: Object.freeze([...value.unresolved]),
    usage,
  });
}
function validateSynthesis(value: unknown): CiebSynthesis {
  if (!isRecord(value) || value.lane !== "synthesiser" || typeof value.summary !== "string" || !value.summary.trim() ||
      !isStringArray(value.integratedFindings) || !isEvidenceArray(value.acceptedEvidence) ||
      !isStringArray(value.conflicts) || !isStringArray(value.unresolved)) {
    throw new Error("Invalid Synthesiser output schema or identity");
  }
  const usage = readProviderUsage({ usage: value.usage });
  if (!usage) throw new Error("Invalid or unavailable Synthesiser provider usage");
  return Object.freeze({
    lane: "synthesiser", summary: value.summary,
    integratedFindings: Object.freeze([...value.integratedFindings]),
    acceptedEvidence: Object.freeze(value.acceptedEvidence.map((item) => Object.freeze({
      claim: item.claim, sourceRef: item.sourceRef, confidence: item.confidence,
    }))),
    conflicts: Object.freeze([...value.conflicts]),
    unresolved: Object.freeze([...value.unresolved]),
    usage,
  });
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
    const frozenBudget = Object.freeze({ ...budget });
    const usage = zeroUsage();
    let providerUsageComplete = true;
    const laneUsage = new Map<AnalysisLane, CiebProviderUsage | null>();
    const handoffTrace: CiebHandoffRecord[] = [];
    const recordHandoff = (from: CiebHandoffRecord["from"], to: CiebHandoffRecord["to"], phase: CiebHandoffRecord["phase"], outcome: CiebHandoffRecord["outcome"]) => {
      const record = Object.freeze({ sequence: ++this.handoffSequence, runId, taskId: frozenMission.taskId, from, to, phase, outcome, createdAt: new Date().toISOString() });
      this.handoffLedger.push(record);
      handoffTrace.push(record);
      usage.messages++;
    };

    const settled = await Promise.allSettled(LANES.map(async (lane) => {
      const visibleMemory = this.memory.readForLane(lane, runId);
      usage.memoryReads += visibleMemory.length;
      recordHandoff("coordinator", lane, "analysis", "request");
      try {
        const raw = await handlers[lane].execute({ runId, mission: frozenMission, budget: laneBudget, memory: visibleMemory });
        laneUsage.set(lane, readProviderUsage(raw));
        const contribution = validateContribution(lane, raw);
        recordHandoff(lane, "coordinator", "analysis", "success");
        return contribution;
      } catch (error) {
        if (!laneUsage.has(lane)) laneUsage.set(lane, null);
        recordHandoff(lane, "coordinator", "analysis", "failure");
        throw error;
      }
    }));

    const contributions: CiebContribution[] = [];
    const failures: string[] = [];
    for (let index = 0; index < settled.length; index++) {
      const lane = LANES[index]!;
      const reportedUsage = laneUsage.get(lane);
      if (reportedUsage) addProviderUsage(usage, reportedUsage);
      else providerUsageComplete = false;

      const result = settled[index]!;
      if (result.status === "fulfilled") {
        const accepted = result.value;
        contributions.push(accepted);
        this.memory.append({
          runId, taskId: frozenMission.taskId, lane: accepted.lane, visibility: "shared",
          content: accepted.summary, sourceRefs: accepted.evidence.map((item) => item.sourceRef),
          createdAt: new Date().toISOString(),
        });
        usage.memoryWrites++;
      } else {
        failures.push(lane);
        contributions.push(Object.freeze({
          lane, summary: "Lane failed; no output accepted.", evidence: Object.freeze([]),
          assumptions: Object.freeze([]), unresolved: Object.freeze([result.reason instanceof Error ? result.reason.message : "Unknown lane failure"]),
          usage: zeroProvider(),
        }));
      }
    }

    let synthesis: CiebSynthesis | undefined;
    let synthesisFailed = false;
    const synthesisMemory = this.memory.readForLane("synthesiser", runId);
    usage.memoryReads += synthesisMemory.length;
    recordHandoff("coordinator", "synthesiser", "synthesis", "request");
    let reportedSynthesisUsage: CiebProviderUsage | null = null;
    try {
      const rawSynthesis = await handlers.synthesiser.execute({
        runId, mission: frozenMission, budget: laneBudget, memory: synthesisMemory, contributions: Object.freeze([...contributions]),
      });
      reportedSynthesisUsage = readProviderUsage(rawSynthesis);
      const acceptedSynthesis = validateSynthesis(rawSynthesis);
      synthesis = acceptedSynthesis;
      recordHandoff("synthesiser", "coordinator", "synthesis", "success");
      this.memory.append({
        runId, taskId: frozenMission.taskId, lane: "synthesiser", visibility: "synthesiser_only",
        content: acceptedSynthesis.summary, sourceRefs: acceptedSynthesis.acceptedEvidence.map((item) => item.sourceRef),
        createdAt: new Date().toISOString(),
      });
      usage.memoryWrites++;
    } catch (error) {
      synthesisFailed = true;
      recordHandoff("synthesiser", "coordinator", "synthesis", "failure");
      failures.push("synthesiser");
      if (error instanceof Error) failures.push(error.message);
    }
    if (reportedSynthesisUsage) addProviderUsage(usage, reportedSynthesisUsage);
    else providerUsageComplete = false;

    const elapsedMs = Math.max(1, Math.ceil(globalThis.performance.now() - started));
    const successfulLanes = settled.filter((item) => item.status === "fulfilled").length;
    const failedLaneCount = settled.filter((item) => item.status === "rejected").length + Number(synthesisFailed);
    const status: CiebRunResult["status"] = providerUsageComplete && usage.computeUnits !== null && usage.computeUnits > budget.computeUnits ? "budget_exceeded"
      : elapsedMs > budget.timeMs ? "time_exceeded"
      : failedLaneCount === 5 ? "failed"
      : failures.length ? "partial" : "completed";

    if (!providerUsageComplete) {
      usage.inputTokens = null;
      usage.outputTokens = null;
      usage.computeUnits = null;
      usage.toolCalls = null;
    }

    return {
      runId, missionId: frozenMission.id, taskId: frozenMission.taskId, status, contributions, synthesis,
      memory: this.memory.snapshot(runId), handoffTrace: Object.freeze(this.handoffLedger.filter((event) => event.runId === runId)),
      usage, elapsedMs, handoffs: successfulLanes + (synthesis ? 1 : 0), budget: frozenBudget,
    };
  }
}
