import assert from 'node:assert/strict';
import {visibleInspectionActing,publicWitnessReaction} from '../src/core/inspection-performance.mjs';
import {createPassingFloorTracker,createCabinMurmurTracker} from '../src/core/passing-floor-horror.mjs';
import {panelPresentation} from '../src/art/modular-control-panel.mjs';
import {watcherPerformance} from '../src/art/passing-sighting.mjs';

// The acting engine accepts only PUBLIC clue and role, never hidden nature.
for(const role of ['nurse','doctor','patient','security','student','grandmother','schoolgirl']){
 const base={id:'S2-1',role,elapsedMs:1700};
 const normal=visibleInspectionActing(base);
 const exposed=visibleInspectionActing({...base,clue:'eyes'});
 assert.equal(normal.posture!=='revealed-stillness',true);
 assert.equal(exposed.posture,'revealed-stillness');
 assert.deepEqual(visibleInspectionActing({...base,clue:null}),normal);
 assert(Math.abs(normal.dx)<3&&Math.abs(normal.dy)<3);
 assert(Math.abs(exposed.dx)<3&&Math.abs(exposed.dy)<3);
 assert.deepEqual(visibleInspectionActing({...base,reducedMotion:true}),{dx:0,dy:0,breath:1,blink:0,posture:'neutral'});
}
const alone=publicWitnessReaction({id:'friend',role:'nurse',slot:3,visibleClueSlots:[],elapsedMs:1800});assert.equal(alone.active,false);
const before=publicWitnessReaction({id:'friend',role:'nurse',slot:3,visibleClueSlots:[4],elapsedMs:500});assert.equal(before.active,false);
const after=publicWitnessReaction({id:'friend',role:'nurse',slot:3,visibleClueSlots:[4],elapsedMs:1750});assert(after.active);assert(after.dx<0);
assert.equal(publicWitnessReaction({id:'friend',role:'nurse',slot:3,visibleClueSlots:[4],elapsedMs:1750,reducedMotion:true}).active,false);
assert.equal(watcherPerformance('motionless',0,800,450).driftX,0);
assert.equal(watcherPerformance('head-tracking',0,800,450).driftX>0,true);
assert(watcherPerformance('near-glass',0,800,450).scale>watcherPerformance('near-glass',2.2,800,450).scale);
const floors=createPassingFloorTracker(),travel={portals:[
 {floor:7,offsetY:1.2,sighting:{id:'pass-7',kind:'motionless',lane:-.3}},
 {floor:8,offsetY:.18,sighting:{id:'pass-8',kind:'head-tracking',lane:.4}}
]},s={seed:15,stage:2,phase:'descent',travel};
assert.deepEqual(floors.update(s),[{floor:8,kind:'head-tracking',pan:.67}]);
assert.deepEqual(floors.update(s),[]);
assert.equal(floors.update({...s,travel:{portals:[{...travel.portals[0],offsetY:.1}]}}).length,1);
assert.deepEqual(floors.update({...s,phase:'sealed'}),[]);
assert.equal(floors.update({...s,stage:3}).length,1,'new stage can encounter another sighting');
floors.reset();assert.equal(floors.update(s).length,1);
const gasp=createCabinMurmurTracker(),people=[{id:'a',appearance:'nurse',slot:0},{id:'b',appearance:'doctor',slot:3}];
const state={seed:15,stage:1,phase:'descent',now:1850,inspectionStartedAt:1000,cameraAngle:180,cabin:people};
assert.equal(gasp.update({...state,cameraAngle:90}),null);
const first=gasp.update(state);assert(people.some(p=>p.id===first.id));
assert.equal(gasp.update(state),null);
assert.equal(gasp.update({...state,stage:2}).id!=null,true);
gasp.reset();assert.equal(gasp.update(state).id!=null,true);
assert.equal(panelPresentation({phase:'closing',panelPower:true,doorRecovery:{kind:'half',age:600}}).recovery.kind,'half');
console.log('Visible-only role acting, passing-floor omen audio, neutral civilian gasp, door recovery presentation passed.');
