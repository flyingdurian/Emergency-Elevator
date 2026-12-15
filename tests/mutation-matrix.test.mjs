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
assert.equal(masks.size,3);assert.equal(activeModules(3).length,2);assert.equal(activeModules(3,0).length,0);assert.throws(()=>activeModules(4));assert.equal(mutationMask(1,1,0,'mimic'),2);
const root=new URL('../public/art/mutations/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('manifest.json',root)));
for(const p of Object.values(manifest.parts)){const b=readFileSync(new URL(p.file,root));assert.equal(b.length,p.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),p.sha256);}
assert.equal(Object.values(manifest.parts).filter(p=>p.active).length,2);
assert.equal(characterGrade({rear:true}),'brightness(0.7) saturate(.74) sepia(.07)');
console.log('Identity-independent mutation masks, hidden reveal, compatibility, asset hashes and shared grade passed.');
