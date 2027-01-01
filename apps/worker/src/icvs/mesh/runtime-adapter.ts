import type{ICVExecutionService}from"../runtime/execution.js";
import type{ICVRegistry,}from"../runtime/registry.js";
import type{ICV}from"../runtime/types.js";
import type{FiveIcvHandlers,FiveIcvLane,CiebContribution,CiebSynthesis}from"./types.js";
const DEFINITIONS:readonly{lane:FiveIcvLane;id:string;name:string;objective:string;capability:string}[]=[
 {lane:"architect",id:"max-chess-cieb-architect",name:"MAX-CHESS Architect ICV",objective:"Map product architecture, interfaces and dependencies.",capability:"max-chess.cieb.architecture"},
 {lane:"researcher",id:"max-chess-cieb-researcher",name:"MAX-CHESS Researcher ICV",objective:"Verify source evidence, provenance and claims.",capability:"max-chess.cieb.research"},
 {lane:"market",id:"max-chess-cieb-market",name:"MAX-CHESS Market ICV",objective:"Assess customer demand, commercial readiness and monetisation.",capability:"max-chess.cieb.market"},
 {lane:"risk",id:"max-chess-cieb-risk",name:"MAX-CHESS Risk ICV",objective:"Identify technical, security, operational and release risks.",capability:"max-chess.cieb.risk"},
 {lane:"synthesiser",id:"max-chess-cieb-synthesiser",name:"MAX-CHESS Synthesiser ICV",objective:"Integrate lane outputs, resolve conflicts and preserve unknowns.",capability:"max-chess.cieb.synthesis"},
];
export function registerFiveIcvIdentities(registry:ICVRegistry,now=new Date().toISOString()){
 return DEFINITIONS.map(d=>registry.register({id:d.id,name:d.name,role:"custom",version:"0.1.0",objectives:[d.objective],capabilities:[d.capability],confidence:0,effectiveness:0,memoryIds:[],createdAt:now,updatedAt:now} satisfies ICV));
}
export function createRuntimeBackedFiveIcvHandlers(execution:ICVExecutionService):FiveIcvHandlers{
 const invoke=async(lane:FiveIcvLane,input:any)=>{
  const def=DEFINITIONS.find(d=>d.lane===lane)!;
  const result=await execution.execute(def.id,{id:`${input.mission.id}:${input.mission.taskId}:${lane}`,objective:input.mission.objective,input,capability:def.capability});
  if(!result.success)throw new Error(`Existing ICV runtime did not execute ${lane}; confirm registration, lifecycle and trusted handler binding.`);
  return result.output;
 };
 return{
  architect:{execute:async input=>await invoke("architect",input) as CiebContribution},
  researcher:{execute:async input=>await invoke("researcher",input) as CiebContribution},
  market:{execute:async input=>await invoke("market",input) as CiebContribution},
  risk:{execute:async input=>await invoke("risk",input) as CiebContribution},
  synthesiser:{execute:async input=>await invoke("synthesiser",input) as CiebSynthesis},
 };
}
