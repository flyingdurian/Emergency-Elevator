import assert from 'node:assert/strict';
import {characterProfile,approachPresentation,inspectionPresentation,ROLES,APPROACH_MORPHS} from '../src/core/character-profile.mjs';
import {generateEncounter,createSession} from '../src/core/session.mjs';
const roles=new Set(),morphs=new Set();
for(let seed=0;seed<250;seed++){
 const normal=characterProfile(seed,1,0,'human'),hostile=characterProfile(seed,1,0,'hostile');
 assert.equal(normal.appearance,hostile.appearance);assert.equal(normal.variant,hostile.variant);assert.equal(normal.speed,hostile.speed);
 assert(normal.speed>=.95&&normal.speed<=1.55);roles.add(normal.appearance);morphs.add(hostile.morph);
 const r={speed:hostile.speed,profile:hostile};assert.equal(approachPresentation(r,hostile.tellLeadMs+1,20).cue,null);assert.equal(approachPresentation(r,0,1500).cue,hostile.morph);
 assert.equal(approachPresentation({speed:normal.speed,profile:normal},0,1500).cue,null);
}
assert.equal(roles.size,ROLES.length);assert.equal(morphs.size,APPROACH_MORPHS.length);
for(const mode of ['persistent','subtle','brief','brownout']){
 const p={inspection:{clue:'eyes',mode,offsetMs:0}};assert.equal(inspectionPresentation(p,false,0,'red'),null);
 assert(Array.from({length:30},(_,i)=>inspectionPresentation(p,true,i*100,null)).some(Boolean));
}
const g=createSession({seed:1});g.advanceTo(500);for(const r of g.snapshot().runners){assert(!Object.hasOwn(r,'nature'));assert(!Object.hasOwn(r,'profile'));assert.equal(r.motion.cue,null);assert.equal(r.silhouette,'normal');}
for(let seed=0;seed<100;seed++)for(let stage=1;stage<=100;stage++)for(const r of generateEncounter(seed,stage).runners)assert(r.speed>=.95&&r.speed<=1.55);
console.log('Character profiles: role independence, walking speeds, hidden tells, animation clock, inspection opportunities and snapshot privacy passed.');
