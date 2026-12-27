import { createSession, generateEncounter, validateEncounter, HOSTILE_LUNGE_MS } from "../src/core/session.mjs";
import assert from "node:assert/strict";
function runTests(assert){
  const runner=(id,nature,crossingMs)=>({id,nature,crossingMs,appearance:"doctor",variant:0,clue:nature==="mimic"?"eyes":null,speed:4,lane:0});
  const scenario=(rs,options={})=>createSession({...options,encounterFactory:()=>({runners:rs,brownout:false})});
  let count=0; const test=(name,fn)=>{fn();count++;};
  test("seeded reproducibility and validated windows across 10,000 encounters",()=>{
    for(let seed=0;seed<100;seed++)for(let stage=1;stage<=100;stage++){
      const e=generateEncounter(seed,stage);validateEncounter(e);assert(JSON.stringify(e)===JSON.stringify(generateEncounter(seed,stage)),"seed mismatch");
    }
  });
  test("latch wins exact tie",()=>{const g=scenario([runner("h","human",1000),runner("x","hostile",2000)]);g.input({type:"close"},2150);g.advanceTo(2500);assert(g.snapshot().phase==="descent"&&g.snapshot().cabin.length===1,"tie");});
  test("one millisecond late breaches",()=>{const g=scenario([runner("h","human",1000),runner("x","hostile",2000)]);g.input({type:"close"},2151);g.advanceTo(2500);assert(g.snapshot().lunge,"lunge");g.advanceTo(2500+HOSTILE_LUNGE_MS);assert(g.snapshot().reason==="hostile-breach","late");});
  test("early close abandons human",()=>{const g=scenario([runner("h","human",1000)]);g.input({type:"close"},600);g.advanceTo(950);assert(g.snapshot().stats.abandoned===1&&g.snapshot().cabin.length===0,"early");});
  test("duplicate close rejected",()=>{const g=scenario([runner("h","human",1000)]);assert(g.input({type:"close"},600),"initial");assert(!g.input({type:"close"},601),"duplicate");g.advanceTo(950);assert(g.snapshot().phase==="descent","latch");});
  test("mimic survives threshold, identity hidden, rear clue and purge work without flicker",()=>{
    const g=scenario([runner("m","mimic",1000)],{stages:1});g.input({type:"close"},1550);g.advanceTo(1900);
    assert(g.snapshot().cabin[0].id==="m"&&!Object.hasOwn(g.snapshot().cabin[0],"nature"),"identity leak");
    g.input({type:"turn"},2000);g.advanceTo(3700);assert(g.snapshot().cabin[0].clue==="eyes","clue");
    assert(g.input({type:"select",id:"m"},3700),"select");g.advanceTo(7900);assert(g.snapshot().phase==="extracted"&&g.snapshot().stats.purgedMimics===1,"purge");
  });
  test("inspection cutoff and forced forward",()=>{const g=scenario([runner("h","human",1000)]);g.input({type:"close"},1550);g.input({type:"turn"},2000);g.advanceTo(7250);assert(!g.input({type:"turn"},7250),"cutoff");g.advanceTo(7800);assert(g.snapshot().cameraAngle===0,"return");});
  test("capacity invariant and mimic overflow not a shield",()=>{const g=scenario([runner("h","human",1000),runner("m","mimic",2000)],{capacity:1});g.advanceTo(2500);assert(g.snapshot().cabin.length===1&&g.snapshot().reason==="mimic-overflow","overflow");});
  test("human false positive penalized",()=>{const g=scenario([runner("h","human",1000)],{stages:1});g.input({type:"close"},1550);g.input({type:"turn"},2000);g.input({type:"select",id:"h"},2600);g.advanceTo(7900);assert(g.snapshot().stats.purgedHumans===1&&g.snapshot().cabin.length===0,"false positive");});
  test("frame batching does not alter event outcome",()=>{const make=()=>scenario([runner("h","human",1000),runner("x","hostile",2000)],{stages:1});const a=make(),b=make();a.input({type:"close"},2150);a.advanceTo(8500);for(let t=0;t<2150;t+=17)b.advanceTo(t);b.input({type:"close"},2150);for(let t=2150;t<8500;t+=33)b.advanceTo(t);b.advanceTo(8500);assert(JSON.stringify(a.snapshot())===JSON.stringify(b.snapshot()),"frame dependence");});
  test("passenger persists and unresolved mimic escalates next descent",()=>{
    const g=createSession({stages:3,encounterFactory:(s,stage)=>({runners:[runner("p"+stage,stage===1?"mimic":"human",1000)],brownout:false})});
    g.input({type:"close"},1550);g.advanceTo(7900);assert(g.snapshot().stage===2&&g.snapshot().cabin[0].id==="p1","persistence");
    g.input({type:"close"},9450);g.advanceTo(15800);assert(g.snapshot().reason==="uncontained-mimic","escalation");
  });
  test("reject unfair encounter",()=>{let rejected=false;try{validateEncounter({runners:[runner("h","human",1000),runner("x","hostile",1200)]});}catch{rejected=true;}assert(rejected,"validator");});
  test("manual closure only: safe floor never auto-closes",()=>{
    const g=scenario([runner("h","human",1000)],{stages:1});
    g.advanceTo(60000);
    assert(g.snapshot().phase==="encounter"&&g.snapshot().doorProgress===1,"door auto-closed");
    assert(g.input({type:"close"},60000),"manual input rejected");
    g.advanceTo(60350);assert(g.snapshot().phase==="descent","manual latch");
  });
  return count;
}
console.log(`${runTests(assert.ok)} test groups passed; 10,000 generated encounters validated.`);
