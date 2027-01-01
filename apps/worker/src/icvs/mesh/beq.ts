import type{CiebBeqResult,CiebBudget,CiebEvaluation,CiebUsage}from"./types.js";
const norm=(v:number,n:string)=>{if(!Number.isFinite(v)||v<0||v>100)throw new RangeError(n+" must be 0..100");return v/100;};
/** Proposed BEQ v0.1; feasibility remains a separate gate, not a multiplier. */
export function calculateBeq(e:CiebEvaluation,u:CiebUsage,b:CiebBudget,elapsedMs:number):CiebBeqResult{
 if(!Number.isFinite(b.computeUnits)||b.computeUnits<=0||!Number.isFinite(b.timeMs)||b.timeMs<=0||!Number.isFinite(u.computeUnits)||u.computeUnits<=0||!Number.isFinite(elapsedMs)||elapsedMs<=0)throw new RangeError("Positive compute/time values required");
 const quality=norm(e.quality,"Quality"),novelty=norm(e.novelty,"Novelty"),robustness=norm(e.robustness,"Robustness"),emergence=norm(e.emergence,"Emergence"),feasibility=norm(e.feasibility,"Feasibility");
 const computeRatio=u.computeUnits/b.computeUnits,timeRatio=elapsedMs/b.timeMs;
 return{beq:quality*novelty*robustness*emergence/(computeRatio*timeRatio),normalized:{quality,novelty,robustness,emergence,computeRatio,timeRatio},feasibility};
}
