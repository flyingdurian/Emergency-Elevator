import assert from 'node:assert/strict';
import {campaignDisplayName,campaignLevelLimit} from '../src/core/campaign-identity.mjs';
import {readRunSave,writeRunSave,clearRunSave,runSaveKey,RUN_SAVE_KEY,runSaveSummary} from '../src/core/run-save.mjs';
import {readCampaignProgress,recordLevelClear,campaignProgressKey,CAMPAIGN_PROGRESS_KEY} from '../src/core/campaign-progress.mjs';

// No browser storage, network, or gameplay mocks: exercise persistent state directly.
const records=new Map();
const storage={
 getItem:key=>records.get(key)??null,
 setItem:(key,value)=>records.set(key,String(value)),
 removeItem:key=>records.delete(key)
};
const make=(campaign,level,mode='nightmare')=>({
 campaign,seed:2718,stage:3,floor:42,level,mode,
 cabin:[{id:'safe',nature:'human',appearance:'patient',slot:0}],stats:{boarded:1}
});
assert.equal(campaignDisplayName('02'),'Campaign 1');
assert.equal(campaignDisplayName('2'),'Campaign 2');
assert.equal(campaignLevelLimit('casual'),10);
assert(writeRunSave(make('02',6),storage));
assert(writeRunSave(make('2',3,'classic'),storage));
assert(writeRunSave(make('casual',9,'casual'),storage));
assert.equal(readRunSave(storage,'02').level,6);
assert.equal(readRunSave(storage,'2').level,3);
assert.equal(readRunSave(storage,'casual').level,9);
assert.equal(readRunSave(storage).campaign,'casual');
assert.match(runSaveSummary(readRunSave(storage,'2')),/Campaign 2 · Classic/);
assert.equal(writeRunSave(make('2',9,'nightmare'),storage),false,'Campaign 2 does not have nine levels');
assert.equal(writeRunSave(make('casual',2,'nightmare'),storage),false,'Casual cannot resume as Nightmare');

recordLevelClear(4,{points:530,stars:2,delivered:6,opportunities:8},15,storage,'02');
recordLevelClear(7,{points:900,stars:3,delivered:9,opportunities:9},8,storage,'2');
recordLevelClear(8,{points:300,stars:1,delivered:3,opportunities:6},10,storage,'casual');
assert.equal(readCampaignProgress(storage,'02').unlocked,5);
assert.equal(readCampaignProgress(storage,'2').unlocked,8);
assert.equal(readCampaignProgress(storage,'casual').unlocked,9);
assert.equal(readCampaignProgress(storage,'2').best['4'],undefined);
assert.equal(readCampaignProgress(storage,'02').best['7'],undefined);
assert(records.has(campaignProgressKey('2')));

clearRunSave(storage,'2');
assert.equal(readRunSave(storage,'2'),null);
assert.equal(readRunSave(storage,'02').level,6);
assert.equal(readRunSave(storage,'casual').level,9);
assert.equal(readRunSave(storage).campaign,'casual','Continue must target surviving active run');
clearRunSave(storage,'casual');
assert.equal(readRunSave(storage).campaign,'02','Continue must fall back to another saved campaign');

// Old installs had no campaign identity. Retain their run and best scores as Campaign 1 only.
const legacy=new Map();
const legacyStorage={
 getItem:key=>legacy.get(key)??null,
 setItem:(key,value)=>legacy.set(key,String(value)),
 removeItem:key=>legacy.delete(key)
};
legacyStorage.setItem(RUN_SAVE_KEY,JSON.stringify({
 schema:RUN_SAVE_KEY,seed:9,stage:2,floor:46,mode:'nightmare',cabin:[]}));
legacyStorage.setItem(CAMPAIGN_PROGRESS_KEY,JSON.stringify({unlocked:5,best:{4:{points:400}}}));
assert.equal(readRunSave(legacyStorage,'02').campaign,'02');
assert.equal(readRunSave(legacyStorage,'2'),null);
assert.equal(readRunSave(legacyStorage,'casual'),null);
assert.equal(readCampaignProgress(legacyStorage,'02').unlocked,5);
assert.equal(readCampaignProgress(legacyStorage,'2').unlocked,1);
assert(writeRunSave({...readRunSave(legacyStorage,'02'),campaign:'02'},legacyStorage));
assert(legacy.has(runSaveKey('02')));
assert.equal(legacy.has(RUN_SAVE_KEY),false,'Migrated run must not leave a stale v1 slot');
assert.equal(readCampaignProgress(legacyStorage,'02').best['4'].points,400);
clearRunSave(legacyStorage,'02');
assert.equal(readRunSave(legacyStorage),null);
console.log('Core candidate campaign-specific saves, legacy migration, progression and Continue checks passed.');
