import assert from 'node:assert/strict';
import {approachPresentation} from '../src/core/character-profile.mjs';
import {catalogConflicts,THEME_COMBOS,MUTATION_CATALOG,pickCatalogLoadout,CATALOG_READY,hostileMutationLoadout} from '../src/core/mutation-catalog.mjs';
import {activeModules} from '../src/core/mutation-matrix.mjs';
import {createSession} from '../src/core/session.mjs';

const experimental=['cyclops-eye','harlequin-smile','greasepaint-tears','slasher-mask',
 'chest-eye','porcelain-doll-face','mannequin-joints','button-eyes'];
assert.equal(MUTATION_CATALOG.length,70,'62 original mutations plus 8 experimental additions');
assert.equal(MUTATION_CATALOG.filter(m=>!experimental.includes(m.id)).length,62,'original catalog preserved');
assert.equal(MUTATION_CATALOG.filter(m=>experimental.includes(m.id)).length,8);
assert(CATALOG_READY.has('cyclops-eye'),'approved Cyclops remains live');
for(const id of experimental.filter(id=>id!=='cyclops-eye'))assert(!CATALOG_READY.has(id),'rejected variant spawned: '+id);
assert.equal(catalogConflicts(['mouth-tendrils','face-tendrils']),true);
assert.equal(catalogConflicts(['wide-stare','hollow-stare']),true);
assert.equal(catalogConflicts(['gaping-mouth','unhinged-grin']),true);
assert.equal(catalogConflicts(['sunken-sockets','bloodshot-eyes']),true);
assert.equal(catalogConflicts(['shaman-blindfold','noppera-faceless']),true);
assert.equal(catalogConflicts(['weeping-ink-tears','wet-hair-mask']),true);
assert.equal(catalogConflicts(['slit-mouth-ear','jiangshi-fangs']),true);
assert.equal(catalogConflicts(['forehead-eye','extra-eyes-brow']),true);
assert.equal(catalogConflicts(['lip-split','saliva-thread']),true);
assert.equal(catalogConflicts(['under-eye-vein','eye-twitch']),true);
assert.equal(catalogConflicts(['dislocated-long-neck','neck-snap']),true);
assert.equal(catalogConflicts(THEME_COMBOS['hopping-corpse']),false);
assert.equal(catalogConflicts(THEME_COMBOS['shrine-bound-vessel']),false);
assert(pickCatalogLoadout(3,2,1,.4).length>=1);
assert(pickCatalogLoadout(3,2,1,.4).every(id=>CATALOG_READY.has(id)));
assert(pickCatalogLoadout(3,2,1,.05).every(id=>CATALOG_READY.has(id)));
assert(pickCatalogLoadout(3,2,1,.99).length<=4);
assert(pickCatalogLoadout(8,4,2,.2).length===1);
assert(pickCatalogLoadout(8,4,2,.6).length===2);
assert(pickCatalogLoadout(8,4,2,.9).length===3);
assert(pickCatalogLoadout(8,4,2,.97).length===4);
for(const tags of [pickCatalogLoadout(1,1,1,.97),pickCatalogLoadout(9,3,0,.5),pickCatalogLoadout(4,7,2,.1)]){
 if(tags.some(id=>['leg','foot'].includes(MUTATION_CATALOG.find(m=>m.id===id)?.socket)))assert(tags.some(id=>!['leg','foot'].includes(MUTATION_CATALOG.find(m=>m.id===id)?.socket)));
}
const mixed=hostileMutationLoadout(2,23,1,.97,4|16,activeModules(4|16).length);
assert(activeModules(mixed.mutationMask).length+mixed.mutationTags.length<=4);
assert(activeModules(mixed.mutationMask).length+mixed.mutationTags.length>=1);
const bare=hostileMutationLoadout(1,4,2,.2,0,0);
assert.equal(bare.mutationTags.length,1);

const spawn={speed:1.2,crossingMs:8000,visibleFromMs:0,profile:{morph:'face-warp',alreadyHostile:true,tellLeadMs:2400,mutationMask:4|16,cadence:1.2,phase:0}};
const walk={speed:1.2,crossingMs:8000,visibleFromMs:0,profile:{morph:'face-warp',alreadyHostile:true,tellLeadMs:2400,mutationMask:0,cadence:1.2,phase:0}};
const spawnA=approachPresentation(spawn,4000,4000),spawnB=approachPresentation(spawn,3900,4100);
const walkA=approachPresentation(walk,4000,4000),walkB=approachPresentation(walk,3900,4100);
assert(Math.abs(spawnB.frame-spawnA.frame)<=Math.abs(walkB.frame-walkA.frame),'spawn mutations take longer strides');

const close={speed:1.3,crossingMs:7000,visibleFromMs:0,profile:{morph:'face-warp',alreadyHostile:false,tellLeadMs:2400,mutationMask:32|128}};
const before=approachPresentation(close,2100,4900),after=approachPresentation(close,1800,5200),later=approachPresentation(close,1700,5300);
assert(after.distance-later.distance>before.distance-approachPresentation(close,2000,5000).distance,'close mutations speed up after the sequence');

const fog={speed:1.4,crossingMs:11800,visibleFromMs:0,fogHoldMs:1400,profile:{morph:'face-warp',alreadyHostile:false,tellLeadMs:2800,mutationMask:8|128,fogMutate:true}};
const hold=approachPresentation(fog,5200,6600),held=approachPresentation(fog,5000,6800);
assert.equal(hold.fogHold,true);
assert.equal(held.distance,hold.distance,'fog mutations stand still while the change happens');
assert(hold.cueProgress>0&&held.cueProgress>hold.cueProgress);
const run=approachPresentation(fog,3600,8200);
assert.equal(run.fogHold,false);
assert(run.distance<hold.distance,'fog mutations run after the hold');

const session=createSession({seed:4,stages:1,startFloor:6,holdMode:true,extendedWorld:true,encounterFactory:()=>({lighting:'smoke',format:'smoke-screen',runners:[{id:'fog-hostile',nature:'hostile',appearance:'entity-shadow',variant:0,speed:2.1,lane:0,crossingMs:11800,visibleFromMs:0,profile:{appearance:'entity-shadow',mutationMask:8|128,alreadyHostile:false,morph:'face-warp',tellLeadMs:2800,fogMutate:true,speed:2.1}}]})});
session.advanceTo(500);
assert.equal(session.snapshot().phase,'encounter');
console.log('Mutation spawn strides, close rush, fog hold, and catalog locks passed.');
