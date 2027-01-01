export const FIVE_ICV_LANES = ["architect", "researcher", "market", "risk", "synthesiser"] as const;
export type FiveIcvLane = typeof FIVE_ICV_LANES[number];
export type AnalysisLane = Exclude<FiveIcvLane, "synthesiser">;

export interface CiebMission {
  id: string;
  readonly taskId: string;
  title: string;
  objective: string;
  sourceRevision: string;
  sourceContext: readonly string[];
}
export interface CiebBudget { computeUnits: number; timeMs: number }
export interface CiebProviderUsage { inputTokens: number; outputTokens: number; computeUnits: number; toolCalls: number }
/** Null means at least one handler did not provide valid provider telemetry; it is never treated as zero. */
export interface CiebUsage {
  inputTokens: number | null;
  outputTokens: number | null;
  computeUnits: number | null;
  toolCalls: number | null;
  messages: number;
  memoryReads: number;
  memoryWrites: number;
}
export interface CiebEvidence { claim: string; sourceRef: string; confidence: number }
export interface CiebContribution {
  lane: AnalysisLane;
  summary: string;
  evidence: readonly CiebEvidence[];
  assumptions: readonly string[];
  unresolved: readonly string[];
  usage: CiebProviderUsage;
}
export interface CiebSynthesis {
  lane: "synthesiser";
  summary: string;
  integratedFindings: readonly string[];
  acceptedEvidence: readonly CiebEvidence[];
  conflicts: readonly string[];
  unresolved: readonly string[];
  usage: CiebProviderUsage;
}
export interface CiebMemoryRecord {
  readonly id: string;
  readonly runId: string;
  readonly taskId: string;
  readonly lane: FiveIcvLane;
  readonly visibility: "shared" | "synthesiser_only";
  readonly content: string;
  readonly sourceRefs: readonly string[];
  readonly createdAt: string;
}
export interface CiebLaneInput {
  readonly runId: string;
  mission: CiebMission;
  budget: CiebBudget;
  memory: readonly CiebMemoryRecord[];
  contributions?: readonly CiebContribution[];
}
export interface CiebLaneHandler<T> { execute(input: CiebLaneInput): Promise<T> }
export interface FiveIcvHandlers {
  architect: CiebLaneHandler<CiebContribution>;
  researcher: CiebLaneHandler<CiebContribution>;
  market: CiebLaneHandler<CiebContribution>;
  risk: CiebLaneHandler<CiebContribution>;
  synthesiser: CiebLaneHandler<CiebSynthesis>;
}
export interface CiebHandoffRecord {
  readonly sequence: number;
  runId: string;
  taskId: string;
  readonly from: "coordinator" | FiveIcvLane;
  readonly to: "coordinator" | FiveIcvLane;
  readonly phase: "analysis" | "synthesis";
  readonly outcome: "request" | "success" | "failure";
  readonly createdAt: string;
}
export interface CiebRunResult {
  runId: string;
  missionId: string;
  taskId: string;
  status: "completed" | "partial" | "failed" | "budget_exceeded" | "time_exceeded";
  contributions: readonly CiebContribution[];
  synthesis?: CiebSynthesis;
  memory: readonly CiebMemoryRecord[];
  handoffTrace: readonly CiebHandoffRecord[];
  usage: CiebUsage;
  elapsedMs: number;
  handoffs: number;
  budget: CiebBudget;
}
export interface CiebEvaluation { quality: number; novelty: number; robustness: number; feasibility: number; emergence: number }
export interface CiebBeqResult {
  beq: number;
  normalized: { quality: number; novelty: number; robustness: number; emergence: number; computeRatio: number; timeRatio: number };
  feasibility: number;
}
