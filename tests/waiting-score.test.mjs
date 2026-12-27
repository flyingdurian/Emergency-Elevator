import assert from 'node:assert/strict';
import {generateEncounter,createSession} from '../src/core/session.mjs';
import {approachPresentation} from '../src/core/character-profile.mjs';
import {runnerProjection} from '../src/art/character-atlas.mjs';
import {rescueResult} from '../src/core/rescue-score.mjs';
const late={id:'h',nature:'human',appearance:'nurse',variant:0,speed:1.2,lane:-.4,entry:'side-left',visibleFromMs:2500,crossingMs:5500};
const threat={id:'x',nature:'hostile',appearance:'nurse',variant:0,speed:1.2,lane:-.4,entry:'shadow-follow',visibleFromMs:5000,crossingMs:8500,profile:{morph:'sudden-rush',tellLeadMs:2650}};
const make=()=>createSession({stages:1,encounterFactory:()=>({runners:[late,threat],brownout:false})});
const early=make();early.advanceTo(900);assert.equal(early.snapshot().runners.length,0);assert.equal(early.snapshot().result,null);
early.input({type:'close'},900);early.advanceTo(1250);assert.equal(early.snapshot().blockedRunners.length,0);assert.equal(early.snapshot().result,null);early.advanceTo(7250);
assert.deepEqual(early.snapshot().result,{success:true,opportunities:1,delivered:0,missed:1,lateMissed:1,purged:0,stranded:0,points:0,stars:0});
const patient=make();patient.advanceTo(2999);assert.equal(patient.snapshot().runners.length,0);patient.advanceTo(3000);assert.equal(patient.snapshot().runners[0].motion.entry,'side-left');assert.equal(patient.snapshot().runners[0].motion.entryProgress,0);
assert(runnerProjection(patient.snapshot().runners[0],[497,210,678,665]).cx<497);
patient.advanceTo(5500);assert.equal(patient.snapshot().runners.length,2);assert.equal(patient.snapshot().runners[1].motion.cue,null);
patient.advanceTo(6000);assert.equal(patient.snapshot().cabin.length,1);patient.input({type:'close'},6500);patient.advanceTo(12850);
assert.deepEqual(patient.snapshot().result,{success:true,opportunities:1,delivered:1,missed:0,lateMissed:0,purged:0,stranded:0,points:100,stars:3});
const tooLate=make();tooLate.advanceTo(9000);assert.ok(tooLate.snapshot().lunge);tooLate.advanceTo(9000+1320);assert.equal(tooLate.snapshot().reason,'hostile-breach');assert.equal(tooLate.snapshot().result.points,0);assert.equal(tooLate.snapshot().result.stranded,1);
const empty=createSession({stages:1,encounterFactory:()=>({runners:[]})});empty.input({type:'close'},1000);empty.advanceTo(7350);assert.equal(empty.snapshot().result.stars,null);
const drop={...threat,entry:'ceiling'};assert.equal(approachPresentation(drop,3500,5000).heightOffset,1);assert.equal(approachPresentation(drop,2850,5650).heightOffset,0);
assert.equal(rescueResult({phase:'extracted',opportunities:4,delivered:3,missed:1,lateMissed:0,purged:0}).stars,1);
assert.equal(rescueResult({phase:'extracted',opportunities:4,delivered:2,missed:2,lateMissed:0,purged:0}).stars,0);
assert.equal(rescueResult({phase:'extracted',opportunities:4,delivered:4,missed:0,lateMissed:0,purged:0}).stars,3);
let delayed=0,side=0,follow=0,ceiling=0,emptyFloor=0;
for(let seed=0;seed<100;seed++)for(let stage=1;stage<=100;stage++){
 const e=generateEncounter(seed,stage);const people=e.runners.filter(x=>x.nature!=='hostile');const h=e.runners.find(x=>x.nature==='hostile');
 if(!e.runners.length)emptyFloor++;
 if(people.some(x=>x.visibleFromMs>0))delayed++;
 if(people.some(x=>x.entry.startsWith('side-')))side++;
 if(h?.reveal==='shadow-follow'){follow++;const p=people.at(-1);assert(p);assert.equal(h.lane,p.lane);assert.equal(h.profile.cadence,p.profile.cadence);assert.equal(h.profile.phase,p.profile.phase);assert(h.visibleFromMs>=p.crossingMs-650);}
 if(h?.entry==='ceiling'){ceiling++;assert(h.crossingMs-h.visibleFromMs>=1450);}
}
assert(delayed&&side&&follow&&ceiling&&emptyFloor);console.log({delayed,side,follow,ceiling,emptyFloor});
console.log('Waiting, delayed side entrance, hidden follower, ceiling trajectory, safe delivery and terminal-only scoring passed.');
