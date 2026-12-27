import assert from 'node:assert/strict';
import {cascadeStage,cascadeEntityLight,triggerCascadingBlackout,CASCADE_DEFAULT} from '../src/core/cascade-blackout.mjs';
import {hallLight,hallLightField} from '../src/art/hall-light.mjs';
import {passingSight} from '../src/core/transit.mjs';
import {campaignEncounter} from '../src/core/campaign-route.mjs';

assert.equal(cascadeStage(0),1);
assert.equal(cascadeStage(CASCADE_DEFAULT.farMs),2);
assert.equal(cascadeStage(CASCADE_DEFAULT.midFarMs),3);
assert.equal(cascadeStage(CASCADE_DEFAULT.midNearMs),4);
assert.equal(cascadeStage(CASCADE_DEFAULT.nearMs),5);
assert.equal(cascadeEntityLight(6.2,0).lit,true);
assert.equal(cascadeEntityLight(6.2,CASCADE_DEFAULT.farMs).lit,false);
assert.equal(cascadeEntityLight(4.2,CASCADE_DEFAULT.farMs).lit,true);
assert.equal(cascadeEntityLight(4.2,CASCADE_DEFAULT.midFarMs).lit,false);
assert.equal(cascadeEntityLight(2.2,CASCADE_DEFAULT.midFarMs).lit,true);
assert.equal(cascadeEntityLight(2.2,CASCADE_DEFAULT.midNearMs).lit,false);
assert.equal(cascadeEntityLight(1.1,CASCADE_DEFAULT.midNearMs).lit,true);
assert.equal(cascadeEntityLight(1.1,CASCADE_DEFAULT.nearMs).lit,false);
assert.equal(triggerCascadingBlackout().lighting,'cascade');
assert.equal(hallLight('cascade',0).cascadeStage,1);
assert.equal(hallLight('cascade',1000).cascadeStage,2);
assert.equal(hallLight('cascade',1900).cascadeStage,3);
assert.equal(hallLight('cascade',2800).cascadeStage,4);
assert.equal(hallLight('cascade',4100).cascadeStage,5);
assert(hallLight('cascade',0).ambient<.1);
const farOff=hallLightField('cascade',1000,false,32,32);
assert(farOff[2*32+16]>.85);
assert(farOff[28*32+16]>.7);
assert(farOff[14*32+16]<.25);
const midOff=hallLightField('cascade',1900,false,32,32);
assert(midOff[2*32+16]>.85);
assert(midOff[14*32+16]<.25);
assert(midOff[28*32+16]>.7);
const nearOnly=hallLightField('cascade',2800,false,32,32);
assert(nearOnly[3*32+16]>.85);
assert(nearOnly[28*32+16]>.7);
assert(nearOnly[14*32+16]<.25);
const dark=hallLightField('cascade',4100,false,32,32);
assert(dark[2*32+16]<.16);
assert(dark[21*32+16]<.16);
assert.equal(hallLight('flicker',100).power>0,true);

let sights=0;
for(let seed=0;seed<1000;seed++)if(passingSight(seed,8))sights++;
assert(sights>40&&sights<160);

const firsts=new Set();
for(let level=1;level<=8;level++)for(let stage=2;stage<=6;stage++){
 const encounter=campaignEncounter(1,stage,{level});
 if(encounter.runners[0])firsts.add(encounter.runners[0].nature);
}
assert(firsts.has('human'));
assert(firsts.has('hostile')||firsts.has('mimic'));
console.log('Cascade stages, halved passing sights, and mixed first arrivals passed.');
