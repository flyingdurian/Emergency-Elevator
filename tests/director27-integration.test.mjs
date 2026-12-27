import assert from 'node:assert/strict';
import {DIRECTOR27_PRESET,DIRECTOR27_CAPACITY,DIRECTOR27_ROWS,director27Face} from '../src/art/director27-layout.mjs';
import {MAX_CABIN_CAPACITY,LEGACY_CABIN_CAPACITY,DIRECTOR_REVIEW_CAPACITY,authoredStageCapacity,seededStageCapacity,safeStageCapacity} from '../src/core/variable-cabin-capacity.mjs';
import {candidate02Options} from '../src/core/candidate02-review.mjs';
import {createSession} from '../src/core/session.mjs';
import {staggeredFace,MAX_STAGGERED_CAPACITY} from '../src/art/staggered-cabin.mjs';
import {passengerAt,passengerFrames} from '../src/art/cabin-passengers.mjs';
import {occupancyPresentationOffset} from '../src/art/crowd-framing.mjs';

assert.equal(DIRECTOR27_PRESET.schema,'ee.dev.cabin-layout.v1');
assert.equal(DIRECTOR27_CAPACITY,27);assert.deepEqual(DIRECTOR27_ROWS,[5,5,6,5,6]);
assert.equal(new Set(DIRECTOR27_PRESET.slots.map(s=>s.physical)).size,27);
assert.equal(DIRECTOR27_PRESET.plate.source,'cabin_backplate_gemini.webp');
assert.equal(DIRECTOR27_PRESET.slots[26].row,4);
assert.equal(MAX_STAGGERED_CAPACITY,26);assert.equal(LEGACY_CABIN_CAPACITY,26);assert.equal(MAX_CABIN_CAPACITY,27);
assert.throws(()=>staggeredFace(26,1280,720),/0–25/);
assert.throws(()=>director27Face(27,1280,720),/0–26/);

const positions=Array.from({length:27},(_,i)=>director27Face(i,1280,720));
for(let i=0;i<27;i++){
 const s=DIRECTOR27_PRESET.slots[i],m=DIRECTOR27_PRESET.rows[s.row],p=positions[i];
 assert.equal(p.slot,i);assert.equal(p.physical,s.physical);assert.equal(p.zIndex,s.zIndex);
 assert(Math.abs(p.x/1280-(.5+(s.x-.5)*m.spread))<1e-8);
 assert(Math.abs(p.y/720-(s.y+m.yOffset))<1e-8);
 assert(Math.abs(p.scale-s.scale*m.scale)<1e-8);
 assert(p.x>24&&p.x<1256&&p.y>50&&p.y<650);
}
assert(positions[26].x<positions[24].x);
assert.equal(DIRECTOR_REVIEW_CAPACITY,27);
assert.equal(safeStageCapacity(27,24,25,2),25);assert.equal(safeStageCapacity(27,27,27,2),27);
assert.throws(()=>authoredStageCapacity([28]),/10–27/);
assert.throws(()=>authoredStageCapacity([27],LEGACY_CABIN_CAPACITY),/10–26/);
assert.equal(authoredStageCapacity([27],27)(1,1),27);
for(let stage=1;stage<=30;stage++){
 const cap=seededStageCapacity(15,stage,27);assert(cap>=10&&cap<=27);
 assert(seededStageCapacity(15,stage)>=10&&seededStageCapacity(15,stage)<=27);
}
const normal=candidate02Options(14),director=candidate02Options(14,{layout:'director27',stageCaps:[27]});
assert.equal(normal.capacity,27);assert(normal.director27);
assert.equal(director.capacity,27);assert(director.director27);assert(director.stageCapacityPlan(14,1)===27);
assert.equal(createSession(director).snapshot().capacity,27);
assert.equal(createSession(normal).snapshot().capacity,27);
const legacy=candidate02Options(14,{layout:'legacy26'});assert.equal(legacy.capacity,26);assert(!legacy.director27);assert.equal(createSession(legacy).snapshot().capacity,26);
assert.throws(()=>createSession({...legacy,capacity:27}),/Invalid session options/);
const atlas={role:'doctor',cellWidth:144,cellHeight:280,frames:8,bodyHeightFraction:.89,footAnchor:.96,
 anchors:Array.from({length:8},()=>({h:240,head:{x:72,y:12,w:35,h:43}}))};
const fake={doctor:atlas};
for(const n of [1,5,10,15,20,26,27]){
 const cabin=Array.from({length:n},(_,i)=>({id:'p'+i,slot:i,appearance:'doctor'}));
 const frames=passengerFrames({cabin,staggeredCabin:true,director27:true,torsoInspection:true,crowdMode:true,cameraAngle:180,inspectionLayout:cabin.map(x=>x.id),tensionReview:true},fake,1280,720);
 assert.equal(frames.length,n,'27 layout count '+n);
 const unique=new Set();
 for(const p of frames){const f=positions[p.slot],dy=occupancyPresentationOffset(n,720);assert.equal(p.face.x,f.x);assert.equal(p.face.y,f.y+dy);
  assert.equal(p.zIndex,f.zIndex);unique.add(passengerAt(frames,p.face.x,p.face.y));
 }
 assert.equal(unique.size,n,'No duplicate selected face centers at '+n);
}
console.log('Director27: unchanged 26 baseline, exactly 27 unique physical slots, opt-in capacity, normalized face mapping and occupancy probes 1/5/10/15/20/26/27 passed.');
