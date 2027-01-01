import type { CiebBeqResult, CiebBudget, CiebEvaluation, CiebUsage } from "./types";

function score(value: number, label: string): number {
  if (!Number.isFinite(value) || value < 0 || value > 100) throw new RangeError(`${label} must be 0–100`);
  return value / 100;
}
export function calculateBeq(e: CiebEvaluation, u: CiebUsage, b: CiebBudget, elapsedMs: number): CiebBeqResult {
  if (b.computeUnits <= 0 || b.timeMs <= 0 || !Number.isFinite(b.computeUnits) || !Number.isFinite(b.timeMs)) {
    throw new RangeError("Positive compute and time budgets are required");
  }
  if (u.computeUnits <= 0 || elapsedMs <= 0 || !Number.isFinite(u.computeUnits) || !Number.isFinite(elapsedMs)) {
    throw new RangeError("Positive actual compute and elapsed time are required");
  }
  const quality = score(e.quality, "Quality");
  const novelty = score(e.novelty, "Novelty");
  const robustness = score(e.robustness, "Robustness");
  const emergence = score(e.emergence, "Emergence");
  return {
    beq: (quality * novelty * robustness * emergence) /
      ((u.computeUnits / b.computeUnits) * (elapsedMs / b.timeMs)),
    normalized: {
      quality, novelty, robustness, emergence,
      computeRatio: u.computeUnits / b.computeUnits,
      timeRatio: elapsedMs / b.timeMs,
    },
    feasibility: score(e.feasibility, "Feasibility"),
  };
}
