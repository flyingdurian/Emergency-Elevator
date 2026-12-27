import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createSession} from '../src/core/session.mjs';
import {campaign02Options} from '../src/core/campaign-route.mjs';
import {presentGroundExit} from '../src/art/building-exit.mjs';
import {mergeHallExpansion} from '../src/art/hall-expansion.mjs';
import {passingSight} from '../src/core/transit.mjs';
import {queryFlag} from '../src/art/title-screen.mjs';
import {rescueResult} from '../src/core/rescue-score.mjs';

const game=createSession({...campaign02Options(1,{level:1,mode:'classic',startStage:12}),encounterFactory:()=>({runners:[],lighting:'steady',hallId:'patient-ward',authoredHall:true})});
game.advanceTo(900);
assert.equal(game.snapshot().floor,1);
assert.equal(game.input({type:'close'},1200),true);
game.advanceTo(1600);
assert.equal(game.input({type:'depart'},1700),true);
let snap=game.snapshot();
for(let t=1700;t<40000&&snap.phase!=='extracted'&&snap.phase!=='failed';t+=200)snap=game.advanceTo(t);
assert.equal(snap.phase,'extracted');
assert.equal(snap.displayFloor,0);
assert.equal(snap.reason,'ground-floor');
const later=game.advanceTo(snap.now+8000);
assert.equal(later.phase,'extracted');
assert.equal(later.displayFloor,0);
assert.equal(later.stage,snap.stage);

const shown=presentGroundExit({...later,now:later.now+900},later.now);
assert.equal(shown.doorProgress,1);
assert.equal(shown.exterior.hallId,'building-exit');
assert.equal(shown.displayFloor,0);

const reg=JSON.parse(readFileSync(new URL('../public/art/front-registration.json',import.meta.url),'utf8'));
const ext=JSON.parse(readFileSync(new URL('../public/art/hall-expansion.json',import.meta.url),'utf8'));
const merged=mergeHallExpansion(reg,ext);
assert.equal(merged.exterior.halls['building-exit'],'building-exit.webp');

const seen=new Set();
for(let floor=1;floor<=40;floor++){const sight=passingSight(7,floor);if(sight)seen.add(sight.appearance);}
assert(seen.size>=2,'passing floors should show more than one creature');

assert.equal(queryFlag('tuner',new URLSearchParams('tuner=1'),'/?tuner=1'),true);
assert.equal(queryFlag('tuner',new URLSearchParams('?tuner=1'),'/?play=1&?tuner=1'),true);
assert.equal(rescueResult({phase:'extracted',opportunities:10,delivered:6,missed:4,lateMissed:0,purged:0}).stars,0);
assert.equal(rescueResult({phase:'extracted',opportunities:10,delivered:10,missed:0,lateMissed:0,purged:0}).stars,3);
console.log('Ground floor ends the level, exit hall registers, and star floor holds.');
