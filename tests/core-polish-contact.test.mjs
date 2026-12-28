import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CIVILIAN_ROLES} from '../src/core/civilian-roster.mjs';
import {contactEvent,contactPose,contactVibration,distressEvent,distressVibration} from '../src/core/door-distress.mjs';
import {civilianGlassImpulse,audibleCivilianContact} from '../src/art/civilian-contact-feedback.mjs';
import {boardingProjection,contactApproach,disengagePose} from '../src/core/continuous-presentation.mjs';
import {ENTITY_BEHAVIOR,entityApproach,entityContactMotion,entityContactPose} from '../src/core/entity-behavior.mjs';

// Real registered role schedules, no invented panic body poses.
assert.equal(CIVILIAN_ROLES.length,27);
for(const role of CIVILIAN_ROLES){
 const knocks=Array.from({length:12},(_,i)=>contactEvent(i,role)).filter(e=>e.type==='knock');
 assert(knocks.length>0,'no contact clock for '+role);
 const start=knocks[0].at+15;
 const pulse=role==='patient'?distressVibration(start):contactVibration(start,role);
 assert(Math.abs(pulse)>.001,'no visible barrier response for '+role);
 const actor={id:'resident',appearance:role,waiting:true,leaving:false,lane:.4,distressVibration:pulse};
 const event={type:'door-knock',id:'resident',appearance:role,lane:.4,at:start};
 const state={phase:'sealed',heldActors:[actor]};
 assert(audibleCivilianContact(event,state),'silent knock: '+role);
 assert(Math.abs(civilianGlassImpulse(state.heldActors,1))>.001,'silent door motion: '+role);
 assert(Math.abs(civilianGlassImpulse(state.heldActors,1))<=2.2,'single knock too violent');
 // The fallback is identical for human/mimic; no hidden identity access.
 assert.equal(civilianGlassImpulse([{...actor,nature:'human'}]),
  civilianGlassImpulse([{...actor,nature:'mimic'}]));
 assert.equal(audibleCivilianContact(event,{...state,phase:'reopening'}),false);
 assert.equal(audibleCivilianContact(event,{...state,heldActors:[{...actor,waiting:false}]}),false);
 assert.equal(audibleCivilianContact(event,{...state,heldActors:[{...actor,leaving:true}]}),false);
 assert.equal(audibleCivilianContact({...event,type:'door-plea'},state),true);
 assert.equal(audibleCivilianContact({...event,type:'door-impact'},state),false);
}
assert.equal(civilianGlassImpulse(Array.from({length:27},()=>({waiting:true,lane:1,distressVibration:2})),1),3.6);
assert.equal(civilianGlassImpulse([{waiting:true,leaving:true,lane:1,distressVibration:3}]),0);
assert.equal(civilianGlassImpulse([{waiting:true,lane:1,distressVibration:NaN}]),0);
assert(civilianGlassImpulse([{waiting:true,lane:-1,distressVibration:1}],-1)>
 civilianGlassImpulse([{waiting:true,lane:-1,distressVibration:1}],1));

// Boarding projection is exactly continuous at the actual crossing instant.
// Never warp or rewrite actor geometry without a player-observed regression.
const root={cx:500,feet:700,body:320},aperture=[170,110,680,665];
for(const lane of [-.65,0,.65])for(const enhanced of [false,true]){
 const before=boardingProjection(root,aperture,0,lane,enhanced);
 assert.equal(before.cx,root.cx);assert.equal(before.feet,root.feet);assert.equal(before.body,root.body);
 const first=boardingProjection(root,aperture,.001,lane,enhanced);
 assert(Math.abs(first.cx-root.cx)<.1&&Math.abs(first.feet-root.feet)<.1);
 let prev=before;
 for(let n=1;n<=100;n++){
  const step=boardingProjection(root,aperture,n/100,lane,enhanced);
  assert(Number.isFinite(step.cx)&&Number.isFinite(step.feet)&&Number.isFinite(step.body));
  assert(step.feet>=prev.feet&&step.body>=prev.body);
  assert(Math.abs(step.cx-prev.cx)<60,'boarding teleports sideways');
  prev=step;
 }
}

// All 20 registered creature motion profiles cross at the original deadline,
// and the initial retreat frame is exactly the same contact x/lane position.
assert.equal(Object.keys(ENTITY_BEHAVIOR).length,20);
for(const role of Object.keys(ENTITY_BEHAVIOR)){
 const hostile={id:'h',appearance:role,speed:1.25,lane:.20,entry:'corridor',
  crossingMs:5800,visibleFromMs:900,profile:{cadence:1.5,phase:.1}};
 let previous=Infinity;
 for(let remaining=4900;remaining>=0;remaining-=50){
  const pose=entityApproach(hostile,remaining);
  assert(pose.distance<=previous+.000001,'entity rubber-band: '+role);
  assert(pose.distance>=0&&Number.isInteger(pose.frame)&&pose.frame>=0&&pose.frame<8);
  previous=pose.distance;
 }
 const at=entityApproach(hostile,0);
 assert.equal(at.distance,0);
 const contact=contactApproach({...at,lane:.2,projectionLane:.2},hostile,0);
 const retreat=disengagePose({id:'h',lane:contact.lane,motion:contact},0);
 assert.equal(retreat.lane,contact.lane,'retreat snaps on first frame: '+role);
 assert.equal(retreat.distance,0);
 for(const mode of ['side','center','peek']){
  const initial=disengagePose({id:role,lane:.42,leaveSide:1,leaveMode:mode,motion:contact},0);
  let previous=initial.distance;
  for(let ms=100;ms<2300;ms+=100){
   const pose=disengagePose({id:role,lane:.42,leaveSide:1,leaveMode:mode,motion:contact},ms);
   assert(pose.distance>=previous-.00001,'retreat should back away smoothly '+role+'/'+mode);
   previous=pose.distance;
  }
  assert(previous>0,'retreat depth visible '+mode);
 }
 const beat=entityContactMotion(1000,400,{at:1050},{at:740});
 const response=entityContactPose(role,ENTITY_BEHAVIOR[role].contact,beat,1);
 assert(response&&Number.isFinite(response.rotation)&&Number.isFinite(response.scale));
}

const compositor=readFileSync(new URL('../src/art/front-compositor.mjs',import.meta.url),'utf8');
const adapter=readFileSync(new URL('../src/art/front-lab.mjs',import.meta.url),'utf8');
const board=readFileSync(new URL('../dev/core-quality-board.html',import.meta.url),'utf8');
assert(compositor.includes('civilianGlassImpulse(s.heldActors,side)'));
assert(compositor.includes('civilianGlassImpulse(s.heldActors)'));
assert(adapter.includes("audibleCivilianContact(e,state)"));
assert(!adapter.includes("e.type!=='door-knock'||compositor.hasDistress(e.appearance)"),
 'silencing unapproved civilian roles must not return');
for(const marker of ["id=\"sheet\"","id=\"anchors\"","updateSheetOptions()","state.anchors","catalogPlacement(","value=\"flat\""]){
 assert(board.includes(marker),'native asset review element missing: '+marker);
}
console.log('Core polish: 27 identity-neutral glass reactions, original boarding continuity, 20 grounded entity arrivals/retreats and native art board passed.');
