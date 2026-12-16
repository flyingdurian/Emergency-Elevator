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
assert.equal(Object.values(manifest.parts).filter(p=>p.active).length,14);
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
assert(MUTATION_MODULES.filter(m=>m.trial).length===3);assert([...recipes].every(mask=>(mask&(B.headThroughHole|B.chestCavity|B.bloodMouth))===0));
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
