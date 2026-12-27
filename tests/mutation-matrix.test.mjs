import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {mutationMask,activeModules} from '../src/core/mutation-matrix.mjs';
import {characterProfile,approachPresentation} from '../src/core/character-profile.mjs';
import {characterGrade} from '../src/art/character-grade.mjs';
const masks=new Set();
for(let seed=0;seed<100;seed++){
 const h=characterProfile(seed,3,0,'human'),x=characterProfile(seed,3,0,'hostile');
 assert.equal(h.appearance,x.appearance);assert.equal(h.mutationMask,0);
 masks.add(x.mutationMask);assert.equal(approachPresentation({speed:x.speed,profile:x},x.tellLeadMs+1,0).mutationMask,0);
 assert.equal(approachPresentation({speed:x.speed,profile:x},0,0).mutationMask,x.mutationMask);
}
assert.equal(masks.size,3);assert.equal(activeModules(3).length,2);assert.equal(activeModules(3,0).length,0);assert.throws(()=>activeModules(8192));assert.equal(mutationMask(1,1,0,'mimic'),2);
const root=new URL('../public/art/mutations/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('manifest.json',root)));
for(const p of Object.values(manifest.parts)){const b=readFileSync(new URL(p.file,root));assert.equal(b.length,p.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),p.sha256);}
assert.equal(Object.values(manifest.parts).filter(p=>p.active).length,36);
assert.equal(characterGrade({rear:true}),'brightness(0.7) saturate(.74) sepia(.07)');
console.log('Identity-independent mutation masks, hidden reveal, compatibility, asset hashes and shared grade passed.');

assert.throws(()=>activeModules(2|16));assert.equal(activeModules(4|8).length,2);
const {demoMutationMask}=await import('../src/core/mutation-matrix.mjs');
const recipes=new Set(Array.from({length:200},(_,i)=>demoMutationMask(i,2,0,1)));
assert.equal(recipes.size,5);for(const mask of recipes)assert(activeModules(mask).length>0);
const {undeadPixels}=await import('../src/art/undead-material.mjs');
const src=new Uint8ClampedArray([180,145,115,255,50,48,45,255,200,200,200,255,70,100,90,255]);
const dst=undeadPixels(src,4,{frames:1,columns:1,cellWidth:4,cellHeight:1},[{top:0,h:10}]);
assert.notDeepEqual([...dst.slice(0,3)],[...src.slice(0,3)]);assert.deepEqual([...dst.slice(4)],[...src.slice(4)]);assert.equal(dst[3],255);
console.log('Undead material, curated compatible replacement recipes and original alpha passed.');

// Part 4 modules remain opt-in trials: existing generators and mask IDs unchanged.
import {MUTATION_BITS,MUTATION_MODULES} from '../src/core/mutation-matrix.mjs';
import {applyCavity,cavityGeometry} from '../src/art/cavity-material.mjs';
const B=MUTATION_BITS;
assert.equal(B.bloodTrail,262144);assert.equal(activeModules(B.headThroughHole)[0].id,'head-through-hole');
assert.equal(activeModules(B.chestCavity|B.bloodMouth|B.undeadSkin).length,3);
assert.throws(()=>activeModules(B.headThroughHole|B.wideEyes));assert.throws(()=>activeModules(B.headThroughHole|B.bloodMouth));
assert.deepEqual(MUTATION_MODULES.filter(m=>m.trial).map(m=>m.id).sort(),['head-through-hole','chest-cavity','blood-mouth','face-clasp'].sort());assert([...recipes].every(mask=>(mask&(B.headThroughHole|B.chestCavity|B.bloodMouth|B.faceClasp))===0));assert.equal(activeModules(B.faceClasp)[0].id,'face-clasp');assert.equal(activeModules(B.faceClasp,0).length,0);assert.throws(()=>activeModules(B.faceClasp|B.wideEyes));assert.throws(()=>activeModules(B.faceClasp|B.headThroughHole));
const rgba=new Uint8ClampedArray(80*80*4);for(let i=0;i<rgba.length;i+=4)rgba.set([144,115,98,255],i);
const geometry={x:40,y:40,rx:12,ry:14},hole=rgba.slice(),center=(40*80+40)*4;
assert(applyCavity(hole,80,80,geometry,'head'));assert.equal(hole[center+3],0);assert.equal(hole[3],255);assert.deepEqual(hole.slice(0,4),rgba.slice(0,4));
const cavity=rgba.slice();assert(applyCavity(cavity,80,80,geometry,'chest'));assert.equal(cavity[center+3],255);assert(cavity[center]<rgba[center]);
const stopped=rgba.slice();assert.equal(applyCavity(stopped,80,80,{...geometry,rx:0},'head'),false);assert.deepEqual(stopped,rgba);
assert.equal(applyCavity(new Uint8ClampedArray(80*80*4),80,80,geometry,'head'),false);
const a={head:{x:40,w:28},face:{x:40,y:10,w:20,h:28},h:160,top:0};assert(cavityGeometry(a,'head',.5).rx<cavityGeometry(a,'head',1).rx);
console.log('Part 4 isolated material trials: genuine alpha passage, recessed opaque chest, compatibility and unchanged campaign selection checked.');

// Material boundary stays local; through-hole remains transparent while chest stays opaque.
const rimTest=rgba.slice();assert(applyCavity(rimTest,80,80,geometry,'head'));assert.equal(rimTest[center+3],0);assert.deepEqual(rimTest.slice(0,4),rgba.slice(0,4));
const chestTest=rgba.slice();assert(applyCavity(chestTest,80,80,geometry,'chest'));assert.equal(chestTest[center+3],255);assert(chestTest.every((v,i)=>i%4!==3||v===255));

import {mutationTrial,MUTATION_TRIALS} from '../src/core/mutation-trial.mjs';
import {createSession,validateEncounter} from '../src/core/session.mjs';
for(const [kind,spec] of Object.entries(MUTATION_TRIALS)){
 const e=validateEncounter(mutationTrial(kind)),[human,hostile]=e.runners;assert.equal(human.appearance,hostile.appearance);assert.equal(human.profile.mutationMask,0);assert.equal(hostile.profile.mutationMask,spec.mask);
 const make=()=>createSession({seed:1,stages:1,startFloor:1,holdMode:true,extendedWorld:true,encounterFactory:()=>e});
 const g=make(),early=g.advanceTo(500+hostile.crossingMs-hostile.profile.tellLeadMs-1).runners.find(r=>r.id===hostile.id);assert.equal(early.motion.mutationMask,0);assert.equal(early.motion.cueProgress,0);assert(!('nature' in early));
 const mid=g.advanceTo(500+hostile.crossingMs-1200).runners.find(r=>r.id===hostile.id);assert.equal(mid.motion.mutationMask,spec.mask);assert(mid.motion.cueProgress>0&&mid.motion.cueProgress<1);
 assert(g.input({type:'close'}));g.advanceTo(500+hostile.crossingMs+50);assert.equal(g.snapshot().phase,'sealed');assert(g.snapshot().heldActors.some(r=>r.id===hostile.id&&r.contact));assert.equal(g.snapshot().cabin.length,1);assert(g.input({type:'depart'}));g.advanceTo(500+hostile.crossingMs+10000);assert.equal(g.snapshot().result.delivered,1);
 const failed=make();failed.advanceTo(500+hostile.crossingMs);assert.ok(failed.snapshot().lunge);failed.advanceTo(500+hostile.crossingMs+1320);assert.equal(failed.snapshot().reason,'hostile-breach');
}
assert.throws(()=>mutationTrial('invalid'));
console.log('All isolated playable mutation scenarios preserve hidden tells, human rescue and hostile breach/latch rules.');

import {mouthFlow} from '../src/art/mouth-flow.mjs';
import {footprintFogTransmission,mouthBleeding} from '../src/art/blood-trail.mjs';
const f0=mouthFlow(0,1),f1=mouthFlow(900,1),f2=mouthFlow(3500,1);
assert.equal(f0.chest,0);assert(f2.chest>f1.chest&&f2.lower>f1.lower);assert.equal(f2.lower,1);assert.notEqual(mouthFlow(3500,1,2).pulse,mouthFlow(3500,1,6).pulse);assert.equal(mouthFlow(3500,0).chest,0);
assert.equal(footprintFogTransmission(1),1);assert(footprintFogTransmission(6)<footprintFogTransmission(3));assert(footprintFogTransmission(20)>=.7);
assert(!mouthBleeding({motion:{mutationMask:0,cueProgress:1}}));assert(mouthBleeding({motion:{mutationMask:B.bloodMouth,cueProgress:.9}}));

const alternate=mutationTrial('chest',2,{dim:true,role:'businessman',postReject:'retreat'});assert.equal(alternate.lighting,'low-light');assert(alternate.runners.every(r=>r.appearance==='businessman'));assert.equal(alternate.runners[1].postReject,'retreat');assert.equal(alternate.runners[1].profile.mutationMask,B.chestCavity);

import {authoredChestRect} from '../src/art/cavity-material.mjs';
const chestAnchor={head:{x:72,w:26},top:20,h:240},chestRect={x:144,y:140,w:144,h:280};assert.equal(authoredChestRect(chestAnchor,chestRect,0),null);const halfChest=authoredChestRect(chestAnchor,chestRect,.5),fullChest=authoredChestRect(chestAnchor,chestRect,1);assert(halfChest.w<fullChest.w&&halfChest.h<fullChest.h);assert(Math.abs(halfChest.x+halfChest.w/2-fullChest.x-fullChest.w/2)<1e-8);assert.equal(fullChest.opacity,1);

import {ribBreakoutRect} from '../src/art/cavity-material.mjs';
assert.equal(ribBreakoutRect(chestAnchor,chestRect,0),null);const ribHalf=ribBreakoutRect(chestAnchor,chestRect,.5),ribFull=ribBreakoutRect(chestAnchor,chestRect,1);assert(ribHalf.w<ribFull.w&&ribHalf.h<ribFull.h);assert(ribFull.w>fullChest.w);assert.equal(ribFull.opacity,1);

import {chestFlow,claspOffset} from '../src/art/mutation-material-motion.mjs';
assert(chestFlow(2600,1).every(x=>x.length>0));assert(chestFlow(0,1).every(x=>x.length===0));assert(chestFlow(2600,0).every(x=>x.length===0));assert.deepEqual(claspOffset(.5,.5,0),claspOffset(.5,.5,4));assert.notDeepEqual(claspOffset(.9,.65,0),claspOffset(.9,.65,4));
