import assert from "node:assert/strict";
import {layout,doorPose,verticalFov,transition,lightingState} from "../src/visual/layout.mjs";
function testLayout(assert){
 let count=0;const test=(n,f)=>{f();count++;};const near=(a,b)=>Math.abs(a-b)<1e-8;
 test("closed panels meet at seam",()=>{const p=doorPose(0);assert(near(p.left+layout.door.panelWidth/2,0)&&near(p.right-layout.door.panelWidth/2,0),"seam");});
 test("open doors clear doorway",()=>{const p=doorPose(1);assert(p.right-layout.door.panelWidth/2>=layout.door.opening/2,"opening");});
 test("travel fits wall pockets",()=>{const p=doorPose(1);assert(p.right+layout.door.panelWidth/2<=layout.cabin.halfWidth+.09,"pocket");});
 test("window cutout fits panel",()=>{const d=layout.door;assert(d.windowWidth<d.panelWidth&&d.windowBottom+d.windowHeight<d.height&&d.windowBottom>0,"cutout");});
 test("progress clamps",()=>{assert(doorPose(-5).progress===0&&doorPose(5).progress===1,"clamp");});
 test("symmetric sliding",()=>{for(let i=0;i<=100;i++){let p=doorPose(i/100);assert(near(p.left,-p.right),"symmetry");}});
 test("portrait horizontal visibility",()=>{const a=390/844,v=verticalFov(a),h=2*Math.atan(Math.tan(v*Math.PI/360)*a)*180/Math.PI;assert(v<=108&&h>55,"portrait");});
 test("landscape retains base field of view",()=>{assert(verticalFov(16/9)===layout.camera.baseVFov,"desktop");});
 test("turn smooth and reversible",()=>{assert(transition(0,180,0,550)===0&&transition(0,180,275,550)===90&&transition(0,180,550,550)===180&&transition(180,0,550,550)===0,"turn");});
 test("reduced flash retains illumination",()=>{assert(lightingState("blackout",true).main>lightingState("blackout").main&&lightingState("red",true).red<1,"accessibility");});
 return count;
}
console.log(testLayout(assert.ok)+" visual geometry/timing test groups passed.");

import {groundedSlot,groundedProjection} from '../src/art/grounded-cabin.mjs';
for(let i=0;i<20;i++){const q=groundedSlot(i,1600,900),p=groundedProjection(i,180,1600,900);assert(p);assert(Math.abs(p.x-q.fx)<1e-6);assert(Math.abs(p.y-q.fy)<1e-6);assert(Math.abs(p.body-q.body)<1e-6);assert(q.fy>=900*.925&&q.fy<=900);assert.equal(groundedProjection(i,0,1600,900),null);const a=groundedProjection(i,159,1600,900),b=groundedProjection(i,160,1600,900);if(a&&b)assert(Math.abs(a.x-b.x)<150);}
assert(groundedSlot(19,1600,900).depth<groundedSlot(0,1600,900).depth);
console.log('CD001 fixed slot anchors, rear plate ground band, continuous yaw and depth ordering passed.');

for(let i=0;i<5;i++){const q=groundedSlot(i,1600,900);assert(q.fx>=1600*.24&&q.fx<=1600*.76);}
assert(Math.abs(groundedSlot(0,1600,900).fx-groundedSlot(5,1600,900).fx)>=1600*.06);

import {reviewBlinkAmount} from '../src/art/passenger-idle.mjs';
assert.equal(reviewBlinkAmount(0),0);assert.equal(reviewBlinkAmount(650),1);assert.equal(reviewBlinkAmount(850),1);assert.equal(reviewBlinkAmount(1300),0);assert(Math.abs(reviewBlinkAmount(425)-.5)<1e-9);assert(Math.abs(reviewBlinkAmount(1075)-.5)<1e-9);

import {PLANAR_REVIEW,planarReviewSlot,planarReviewProjection} from '../src/art/grounded-cabin.mjs';
for(let i=0;i<20;i++){const q=planarReviewSlot(i),p=planarReviewProjection(i,180,1600,900);assert.equal(q.y,PLANAR_REVIEW.height);assert(p);assert(p.y>900*.60&&p.y<900);assert(p.body>0);assert(Math.abs(q.x)<PLANAR_REVIEW.width/2);}
assert(planarReviewProjection(19,180,1600,900).body>planarReviewProjection(0,180,1600,900).body);
console.log('CD001 alternative planar model: shared floor, fixed anchors, bounded rear projection and depth-based body size passed.');

import {auditPlanarRegistration} from '../src/art/grounded-cabin.mjs';
const trialPhoto={version:1,rear:{width:836,height:471,leftCorner:[186/836,364/471],rightCorner:[650/836,364/471]},right:{width:836,height:471,rearCorner:[740/836,390/471]}};
const photoAudit=auditPlanarRegistration(trialPhoto);assert(!photoAudit.withinTolerance);assert(photoAudit.cornerError>.3);assert(photoAudit.rows[0].inside===0&&photoAudit.rows[1].inside===0);assert(photoAudit.rows[3].inside===5);
import {validateAuthoredPixels,authoredBlinkState} from '../src/art/authored-blink-review.mjs';
const native=new Uint8ClampedArray(144*280*4);for(let i=3;i<native.length;i+=4)native[i]=255;
const eye=new Uint8ClampedArray(native);eye[(40*144+67)*4]=20;eye[(40*144+79)*4]=30;assert.deepEqual(validateAuthoredPixels(native,eye,144,280),[1,1]);const bad=new Uint8ClampedArray(eye);bad[(35*144+67)*4]=90;assert.throws(()=>validateAuthoredPixels(native,bad,144,280),/outside/);assert.deepEqual([0,.5,1,.5,0].map(authoredBlinkState),['open','half','closed','half','open']);

import {fitPhotoPair,vanishingPoint} from '../src/art/photo-registration-study.mjs';
import {readFileSync} from 'node:fs';
const measured=JSON.parse(readFileSync(new URL('../docs/creative-direction/planar-c-photo-landmarks.json',import.meta.url),'utf8'));const fit=fitPhotoPair(measured);assert(!fit.consistent);assert(fit.fit.error<.01);assert(fit.horizonSpread>.14);assert(fit.horizonResidual>.15);assert(Math.abs(fit.fit.fov-111.5)<.2);assert(Math.abs(fit.fit.pitch-4.2)<.2);assert(!auditPlanarRegistration(measured).withinTolerance);assert.throws(()=>vanishingPoint([[[0,0],[1,0]],[[0,1],[1,1]]]),/finite/);console.log('CD001 corner-only fit rejected by independent perspective evidence.');

import {applyBusinessmanArt} from '../src/art/authored-blink-review.mjs';
import {BUSINESSMAN_ART} from '../src/art/businessman-blink-art.mjs';
const exact=new Uint8ClampedArray(144*280*4);for(let i=3;i<exact.length;i+=4)exact[i]=255;for(const edits of Object.values(BUSINESSMAN_ART.states))for(const [x,y,r,g,b] of edits)exact.set([r,g,b,255],(y*144+x)*4);const originalExact=new Uint8ClampedArray(exact);for(const [state,edits] of Object.entries(BUSINESSMAN_ART.states)){const actual=applyBusinessmanArt(exact,state);assert.equal(validateAuthoredPixels(exact,actual,144,280).reduce((a,b)=>a+b),edits.length);assert.deepEqual(exact,originalExact);}exact[(40*144+64)*4]^=1;assert.throws(()=>applyBusinessmanArt(exact,'closed'),/source pixel mismatch/);

import {SPATIAL_ROOM,spatialProjectPoint} from '../src/art/spatial-cabin-review.mjs';
for(let slot=0;slot<20;slot++){const q=planarReviewSlot(slot);assert(Math.abs(q.x)<SPATIAL_ROOM.width/2);assert(-q.z<SPATIAL_ROOM.rear);for(const yaw of [90,120,150,160,180]){const p=planarReviewProjection(slot,yaw,1600,900);if(p){const actual=spatialProjectPoint(q,1600,900,yaw);assert(Math.abs(actual.x-p.x)<1e-6);assert(Math.abs(actual.y-p.y)<1e-6);}}}
console.log('CD001 spatial camera and shared-floor sprite feet agree at five angles.');

import {floorSampleRow,FLOOR_SAMPLE} from '../src/art/spatial-cabin-review.mjs';
assert.deepEqual(floorSampleRow(0),{left:FLOOR_SAMPLE.far[0],right:FLOOR_SAMPLE.far[1],y:FLOOR_SAMPLE.far[2]});assert.deepEqual(floorSampleRow(1),{left:FLOOR_SAMPLE.near[0],right:FLOOR_SAMPLE.near[1],y:FLOOR_SAMPLE.near[2]});assert(floorSampleRow(.5).y>(FLOOR_SAMPLE.far[2]+FLOOR_SAMPLE.near[2])/2);

import {torsoFrameHeight} from '../src/art/cabin-passengers.mjs';
for(const f of [.2,.4,.65]){const h=torsoFrameHeight(f*941,941*.76,941,.12,.92);assert(f*941+h*(.92-.12)>941);}

import {kneeFrameHeight,kneeFraction} from '../src/art/cabin-passengers.mjs';
const k=kneeFraction({top:20,h:240},280);for(const f of [.32,.355,.65]){const h=kneeFrameHeight(f*941,941*.85,941,.13,k);assert(f*941+h*(k-.13)>941);}

import {REACTION_EDITS,applyBusinessmanReaction,publicReaction} from '../src/art/businessman-reaction-art.mjs';
const reactionMaster=new Uint8ClampedArray(144*280*4);for(const [x,y,r,g,b] of REACTION_EDITS)reactionMaster.set([r,g,b,255],(y*144+x)*4);const reactionCopy=new Uint8ClampedArray(reactionMaster),reactionResult=applyBusinessmanReaction(reactionMaster);assert.deepEqual(reactionMaster,reactionCopy);assert.equal(reactionResult.filter((v,i)=>i%4===3&&v!==reactionMaster[i]).length,0);assert.throws(()=>applyBusinessmanReaction(new Uint8ClampedArray(reactionMaster.length)),/source mismatch/);assert(publicReaction({roleIdle:true,inspectionBeat:'dim'}));assert(!publicReaction({roleIdle:true,inspectionBeat:'reveal',cabin:[{clue:'eyes'}]}));

import {STAGGERED_ROWS,STAGGERED_FILL,STAGGERED_SLOTS,MAX_STAGGERED_CAPACITY,staggeredFace} from '../src/art/staggered-cabin.mjs';
assert.equal(MAX_STAGGERED_CAPACITY,26);assert.equal(STAGGERED_FILL.length,26);assert.deepEqual(STAGGERED_ROWS,[5,5,6,5,5]);assert.equal(new Set(STAGGERED_FILL).size,26);assert.deepEqual(STAGGERED_ROWS.map((_,row)=>STAGGERED_SLOTS.filter(s=>s.row===row).length),[5,5,6,5,5]);
const slotSeries=STAGGERED_FILL.map((_,i)=>staggeredFace(i,1672,941));assert.equal(slotSeries[0].physical,2);assert.equal(slotSeries[4].row,0);assert.equal(slotSeries[9].row,1);assert.equal(slotSeries[15].row,2);assert.equal(slotSeries[20].row,3);assert.equal(slotSeries[25].row,4);
for(const s of slotSeries){assert(s.x>75&&s.x<1590&&s.y>110&&s.y<520);assert(s.scale>=.78&&s.scale<=1.01);assert(s.brightness>=.77&&s.brightness<=1);assert.deepEqual(staggeredFace(s.slot,1672,941),s);assert.equal(s.depth,s.row+1);assert.equal(s.zIndex,5-s.row);}
for(let row=0;row<4;row++){const front=slotSeries.filter(s=>s.row===row),back=slotSeries.filter(s=>s.row===row+1);assert(Math.min(...front.map(s=>s.y))>Math.max(...back.map(s=>s.y)));assert(Math.min(...front.map(s=>s.brightness))>Math.max(...back.map(s=>s.brightness)));}
assert.throws(()=>staggeredFace(26,1672,941),/0–25/);console.log('CD001 26-slot five-row geometry, centered occupancy filling and deterministic depth passed.');


// Director-approved row formation remains unchanged, but the foreground is
// slightly smaller within the rails and the rear row gains chin clearance.
const fronts=slotSeries.filter(s=>s.row===0),backs=slotSeries.filter(s=>s.row===4),
 middleBack=slotSeries.filter(s=>s.row===3);
assert.equal(fronts.length,5);assert.equal(backs.length,5);
assert(fronts.every(s=>s.scale<.97&&s.x>180&&s.x<1490));
assert(Math.min(...middleBack.map(s=>s.y))-Math.max(...backs.map(s=>s.y))>65);
assert(backs.every(s=>s.y>130&&s.y<190));
console.log('CD001 director row scale, handrail inset and rear-row chin clearance passed.');
