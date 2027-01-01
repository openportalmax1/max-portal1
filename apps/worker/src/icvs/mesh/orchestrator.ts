import { CiebMeshMemory } from "./memory";
import { FIVE_ICV_LANES, type AnalysisLane, type CiebBudget, type CiebContribution, type CiebLaneHandler, type CiebMission, type CiebRunResult, type CiebSynthesis, type CiebUsage } from "./types";

const ANALYSIS_LANES: readonly AnalysisLane[] = ["architect", "researcher", "market", "risk"];
const emptyUsage = (): CiebUsage => ({ inputTokens: 0, outputTokens: 0, computeUnits: 0, toolCalls: 0 });
const addUsage = (a: CiebUsage, b: CiebUsage): CiebUsage => {
  for (const k of ["inputTokens", "outputTokens", "computeUnits", "toolCalls"] as const) {
    if (!Number.isFinite(b[k]) || b[k] < 0) throw new RangeError(`Invalid usage: ${k}`);
    a[k] += b[k];
  }
  return a;
};
function validate(m: CiebMission, b: CiebBudget, runId: string): void {
  if (![m.id, m.taskId, m.title, m.objective, m.sourceRevision, runId].every((v) => v.trim())) {
    throw new Error("Mission and run identity fields are required");
  }
  for (const k of ["computeUnits", "timeMs", "inputTokens", "outputTokens", "toolCalls"] as const) {
    if (!Number.isFinite(b[k]) || b[k] <= 0) throw new RangeError(`Positive budget required: ${k}`);
  }
}
function validateUsage(u: CiebUsage): void {
  for (const k of ["inputTokens", "outputTokens", "computeUnits", "toolCalls"] as const) {
    if (!Number.isFinite(u[k]) || u[k] < 0) throw new RangeError(`Invalid usage: ${k}`);
  }
}
export interface FiveIcvHandlers {
  architect: CiebLaneHandler<CiebContribution>;
  researcher: CiebLaneHandler<CiebContribution>;
  market: CiebLaneHandler<CiebContribution>;
  risk: CiebLaneHandler<CiebContribution>;
  synthesiser: CiebLaneHandler<CiebSynthesis>;
}

/** Four isolated analytical lanes run concurrently; synthesis follows as a governed fifth lane. */
export class FiveIcvMesh {
  constructor(private readonly memory = new CiebMeshMemory()) {}

  async run(runId: string, mission: CiebMission, budget: CiebBudget, handlers: FiveIcvHandlers): Promise<CiebRunResult> {
    validate(mission, budget, runId);
    const started = Date.now();
    const perLane: CiebBudget = {
      computeUnits: budget.computeUnits / FIVE_ICV_LANES.length,
      timeMs: budget.timeMs,
      inputTokens: Math.floor(budget.inputTokens / FIVE_ICV_LANES.length),
      outputTokens: Math.floor(budget.outputTokens / FIVE_ICV_LANES.length),
      toolCalls: Math.floor(budget.toolCalls / FIVE_ICV_LANES.length),
    };
    const settled = await Promise.allSettled(ANALYSIS_LANES.map(async (lane) => {
      const contribution = await handlers[lane].execute({
        mission, budget: perLane, memory: this.memory.readOwn(lane, runId),
      });
      if (contribution.lane !== lane) throw new Error(`Lane identity mismatch: ${lane}`);
      validateUsage(contribution.usage);
      for (const e of contribution.evidence) {
        if (!e.claim.trim() || !e.sourceRef.trim() || !Number.isFinite(e.confidence) || e.confidence < 0 || e.confidence > 1) {
          throw new Error(`Invalid evidence from ${lane}`);
        }
      }
      this.memory.append(lane, {
        runId, taskId: mission.taskId, content: contribution.summary,
        sourceRefs: contribution.evidence.map((e) => e.sourceRef), createdAt: new Date().toISOString(),
      });
      return contribution;
    }));
    const contributions: CiebContribution[] = [];
    const usage = emptyUsage();
    for (let i = 0; i < settled.length; i++) {
      const item = settled[i]!;
      if (item.status === "fulfilled") {
        contributions.push(item.value);
        addUsage(usage, item.value.usage);
      } else {
        contributions.push({
          lane: ANALYSIS_LANES[i]!, summary: "Lane failed; output not accepted.",
          evidence: [], assumptions: [], unresolved: [item.reason instanceof Error ? item.reason.message : "Unknown lane error"],
          usage: emptyUsage(),
        });
      }
    }
    const synthesis = await handlers.synthesiser.execute({
      mission, budget: perLane, memory: this.memory.readForSynthesis("synthesiser", runId), contributions,
    });
    if (synthesis.lane !== "synthesiser") throw new Error("Synthesiser identity mismatch");
    validateUsage(synthesis.usage);
    addUsage(usage, synthesis.usage);
    this.memory.append("synthesiser", {
      runId, taskId: mission.taskId, content: synthesis.summary,
      sourceRefs: synthesis.acceptedEvidence.map((e) => e.sourceRef), createdAt: new Date().toISOString(),
    });
    const elapsedMs = Date.now() - started;
    const memory = this.memory.snapshot(runId);
    const laneFailures = contributions.some((c) => c.summary.startsWith("Lane failed;") || c.unresolved.some((v) => /identity mismatch|lane execution failed/i.test(v)));
    const exceeded = usage.computeUnits > budget.computeUnits || usage.inputTokens > budget.inputTokens ||
      usage.outputTokens > budget.outputTokens || usage.toolCalls > budget.toolCalls;
    const status: CiebRunResult["status"] = exceeded ? "budget_exceeded"
      : elapsedMs > budget.timeMs ? "time_exceeded"
      : laneFailures ? "partial" : "completed";
    return {
      runId, missionId: mission.id, taskId: mission.taskId, status, contributions, synthesis,
      memory, usage, elapsedMs, handoffs: contributions.length, budget,
    };
  }
}
