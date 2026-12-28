import assert from 'node:assert/strict';
import {readRunSave,writeRunSave,clearRunSave,runSaveSummary,RUN_SAVE_KEY} from '../src/core/run-save.mjs';
import {createSession} from '../src/core/session.mjs';
import {campaign02Options} from '../src/core/campaign-route.mjs';

const memory=new Map();
const storage={getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,String(value)),removeItem:key=>memory.delete(key)};

assert.equal(readRunSave(storage),null);
assert(writeRunSave({seed:7,stage:4,floor:44,mode:'classic',cabin:[{id:'a',nature:'human',appearance:'nurse',slot:0,variant:0}]},storage));
const loaded=readRunSave(storage);
assert.equal(loaded.seed,7);
assert.equal(loaded.stage,4);
assert.equal(loaded.mode,'classic');
assert.equal(runSaveSummary(loaded),'Campaign 1 · Classic · level 1 · floor 44 · 1 aboard');
clearRunSave(storage);
assert.equal(storage.getItem(RUN_SAVE_KEY),null);

const restored=createSession({...campaign02Options(3,{startStage:3,mode:'nightmare',savedCabin:[{id:'keep-1',nature:'human',appearance:'doctor',variant:0,slot:2,boardedStage:1,seenReveal:false,profile:{appearance:'doctor',mutationMask:0}}],savedStats:{boarded:1,abandoned:0,purgedHumans:0,purgedMimics:0},savedOpportunities:1})});
const snap=restored.snapshot();
assert.equal(snap.stage,3);
assert.equal(snap.cabin.length,1);
assert.equal(snap.cabin[0].appearance,'doctor');
assert.equal(snap.cabin[0].slot,2);
assert.equal(snap.boardingActors.length,0);
const stage3=createSession({...campaign02Options(3,{startStage:3,mode:'nightmare',savedCabin:[{id:'campaign-1-3-0',nature:'human',appearance:'doctor',variant:0,slot:2,boardedStage:3,seenReveal:false,profile:{appearance:'doctor',mutationMask:0}}],savedStats:{boarded:1,abandoned:0,purgedHumans:0,purgedMimics:0},savedOpportunities:1})});
stage3.advanceTo(600);
assert.equal(stage3.snapshot().runners.some(r=>r.id==='campaign-1-3-0'),false);
stage3.advanceTo(9000);
const after=stage3.snapshot();
assert.equal(after.cabin.length,1);
assert.equal(after.cabin[0].id,'campaign-1-3-0');
assert.equal(after.runners.some(r=>r.id==='campaign-1-3-0'),false);
console.log('Campaign save, continue restore, and cabin occupancy passed.');
