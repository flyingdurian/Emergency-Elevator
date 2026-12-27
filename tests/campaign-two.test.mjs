import assert from 'node:assert/strict';
import {campaignTwoEncounter,campaignTwoLighting,campaignTwoOptions,CAMPAIGN_TWO_LEVEL_COUNT} from '../src/core/campaign-two.mjs';
import {validateEncounter,createSession} from '../src/core/session.mjs';
import {activeModules} from '../src/core/mutation-matrix.mjs';
import {belowWaist,catalogConflicts} from '../src/core/mutation-catalog.mjs';

assert.equal(CAMPAIGN_TWO_LEVEL_COUNT,8);
let steady=0,special=0,blackout=0,dark=0,floors=0,creatures=0,empty=0,multi=0;
const specials=new Set(['flicker','swinging-light','smoke','fire','storm','cascade']);
const darks=new Set(['blackout','low-light','smoke']);
for(let level=1;level<=CAMPAIGN_TWO_LEVEL_COUNT;level++)for(let stage=1;stage<=12;stage++){
 const lighting=campaignTwoLighting(level,stage);
 floors++;
 if(lighting==='steady')steady++;
 else if(lighting==='blackout')blackout++;
 else if(specials.has(lighting))special++;
 if(darks.has(lighting))dark++;
 const encounter=campaignTwoEncounter(stage,level);
 validateEncounter(encounter,350,250,true);
 if(!encounter.runners.length)empty++;
 const ents=encounter.runners.filter(r=>String(r.appearance).startsWith('entity-'));
 if(ents.length>1)multi++;
 if(ents.length)creatures++;
 assert(encounter.runners.some(r=>r.nature==='hostile'&&((r.profile.mutationMask??0)||(r.profile.mutationTags??[]).length||String(r.appearance).startsWith('entity-'))));
}
assert.equal(empty,0);
assert.equal(multi,0);
assert(steady/floors>=.55);
assert(dark/floors>=.25&&dark/floors<=.33);
assert(blackout<=Math.ceil(floors*2/15)+1);
assert(special/floors>=.12&&special/floors<=.28);
assert(creatures>=8&&creatures<=40);
const roles=new Set(),masks=new Set(),firsts=new Set();
let hostileFloors=0,tagged=0;
for(let level=1;level<=CAMPAIGN_TWO_LEVEL_COUNT;level++)for(let stage=1;stage<=12;stage++){
 const encounter=campaignTwoEncounter(stage,level);
 assert(encounter.runners.length<=4);
 firsts.add(encounter.runners[0].nature);
 const hostiles=encounter.runners.filter(r=>r.nature==='hostile');
 if(hostiles.length)hostileFloors++;
 const lanes=hostiles.map(r=>r.lane);
 assert.equal(new Set(lanes).size,lanes.length);
 for(const runner of encounter.runners){
  roles.add(runner.appearance);
  if(runner.nature!=='hostile'||String(runner.appearance).startsWith('entity-'))continue;
  const tags=runner.profile?.mutationTags??[];
  const mask=runner.profile?.mutationMask??0;
  const bits=mask?activeModules(mask).length:0;
  assert(bits+tags.length>=1&&bits+tags.length<=4);
  assert.equal(catalogConflicts(tags),false);
  assert.equal(tags.some(belowWaist),false);
  if(tags.length)tagged++;
  masks.add(mask+'|'+tags.join(','));
 }
}
assert(roles.size>=12);
assert(!roles.has('surgeon'));
assert(masks.size>=8);
assert(tagged>0);
assert(firsts.has('human')&&firsts.has('hostile'));
assert(hostileFloors>=CAMPAIGN_TWO_LEVEL_COUNT*8);

const game=createSession(campaignTwoOptions(1,{level:1}));
assert.equal(game.snapshot().campaignLevelName,'Mutation ward');
assert.equal(game.advanceTo(800).phase,'encounter');
console.log('Campaign 2 modular plus catalog mutation route, bright-hall mix, and blackout budget passed.');
