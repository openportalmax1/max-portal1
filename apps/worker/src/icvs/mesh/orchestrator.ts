import { CiebMeshMemory } from "./memory.js";\nimport type {AnalysisLane,CiebBudget,CiebContribution,CiebMission,CiebProviderUsage,CiebRunResult,CiebSynthesis,CiebUsage,FiveIcvHandlers} from "./types.js";
const LANES:readonly AnalysisLane[]=["architect","researcher","market","risk"];
const zero=():CiebUsage=>({inputTokens:0,outputTokens:0,computeUnits:0,toolCalls:0});
function add(total:CiebUsage,next:CiebUsage){for(const k of ["inputTokens","outputTokens","computeUnits","toolCalls"] as const){if(!Number.isFinite(next[k])||next[k]<0)throw new RangeError("Invalid usage accounting");total[k]+=next[k];}}
function validate(m:CiebMission,b:CiebBudget){if(![m.id,m.taskId,m.title,m.objective,m.sourceRevision].every(v=>v.trim()))throw new Error("Mission fields and source revision are required");if(!Number.isFinite(b.computeUnits)||b.computeUnits<=0||!Number.isFinite(b.timeMs)||b.timeMs<=0)throw new RangeError("Positive budgets are required");}
function validateContribution(lane:AnalysisLane,c:CiebContribution){if(c.lane!==lane||!c.summary.trim())throw new Error("ICV lane identity or summary mismatch");for(const k of ["inputTokens","outputTokens","computeUnits","toolCalls"] as const){if(!Number.isFinite(c.usage[k])||c.usage[k]<0)throw new RangeError("Invalid lane usage");}for(const e of c.evidence){if(!e.claim.trim()||!e.sourceRef.trim()||!Number.isFinite(e.confidence)||e.confidence<0||e.confidence>1)throw new Error("Invalid evidence provenance");}}
/** Injected handlers keep provider choice outside this deterministic coordinator. */
export class FiveIcvMesh {
 async run(runId:string,mission:CiebMission,budget:CiebBudget,handlers:FiveIcvHandlers):Promise<CiebRunResult>{
  validate(mission,budget);if(!runId.trim())throw new Error("Run ID required");const started=Date.now();const laneBudget={computeUnits:budget.computeUnits/5,timeMs:budget.timeMs};
  const settled=await Promise.allSettled(LANES.map(async lane=>{const visible=this.memory.readForLane(lane,runId);usage.memoryReads+=visible.length;usage.messages+=2;const c=await handlers[lane].execute({mission,budget:laneBudget,memory:visible});validateContribution(lane,c);return c;}));
  const contributions:CiebContribution[]=[];const usage=zero();const failed:string[]=[];
  settled.forEach((item,index)=>{if(item.status==="fulfilled"){contributions.push(item.value);add(usage,item.value.usage);this.memory.append({runId,taskId:mission.taskId,lane:item.value.lane,visibility:"shared",content:item.value.summary,sourceRefs:item.value.evidence.map(e=>e.sourceRef),createdAt:new Date().toISOString()});usage.memoryWrites++;}else{failed.push(LANES[index]!);contributions.push({lane:LANES[index]!,summary:"Lane failed; no output accepted.",evidence:[],assumptions:[],unresolved:[item.reason instanceof Error?item.reason.message:"Unknown failure"],usage:zero()});}});
  let synthesis:CiebSynthesis|undefined;
  try{const visible=this.memory.readForLane("synthesiser",runId);usage.memoryReads+=visible.length;usage.messages+=2;synthesis=await handlers.synthesiser.execute({mission,budget:laneBudget,memory:visible,contributions});if(synthesis.lane!=="synthesiser"||!synthesis.summary.trim())throw new Error("Synthesiser identity mismatch");for(const e of synthesis.acceptedEvidence){if(!e.claim.trim()||!e.sourceRef.trim()||!Number.isFinite(e.confidence)||e.confidence<0||e.confidence>1)throw new Error("Invalid synthesis evidence provenance");}add(usage,synthesis.usage);this.memory.append({runId,taskId:mission.taskId,lane:"synthesiser",visibility:"synthesiser_only",content:synthesis.summary,sourceRefs:synthesis.acceptedEvidence.map(e=>e.sourceRef),createdAt:new Date().toISOString()});usage.memoryWrites++;}
  catch(e){failed.push("synthesiser");}
  const elapsedMs=Date.now()-started;
  const status:CiebRunResult["status"]=usage.computeUnits>budget.computeUnits?"budget_exceeded":elapsedMs>budget.timeMs?"time_exceeded":failed.length===5?"failed":failed.length?"partial":"completed";
  return{runId,missionId:mission.id,taskId:mission.taskId,status,contributions,synthesis,usage,elapsedMs,handoffs:successfulLanes+(synthesis?1:0),budget};
 }
}
