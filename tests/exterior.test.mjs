import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {exteriorFrame} from '../src/art/front-compositor.mjs';
import {createSession} from '../src/core/session.mjs';
const reg=JSON.parse(readFileSync(new URL('../public/art/front-registration.json',import.meta.url),'utf8'));
const game=createSession({seed:100,stages:3,startFloor:9,encounterFactory:()=>({runners:[{id:'h',nature:'human',appearance:'doctor',variant:0,speed:4,lane:0,crossingMs:1000}],brownout:false})});
let s=game.advanceTo(500);assert.equal(exteriorFrame(s,reg,1256).portals[0].asset,'patient-ward.webp');
game.input({type:'close'},1500);s=game.advanceTo(1850);assert.equal(s.doorProgress,0);
const frames=[];for(let t=1850;t<7850;t+=50){const s=game.advanceTo(t);const f=exteriorFrame(s,reg,1256);assert.equal(f.left,497);assert.equal(f.right,836);assert.ok(f.shaftOffset>=0&&f.shaftOffset<f.repeat);frames.push(f);}
assert.ok(frames.some(f=>f.portals.some(p=>p.asset==='surgical-ward.webp'&&p.watcher)));
assert.ok(frames.some(f=>f.portals.some(p=>p.asset==='maintenance.webp')));
// The seeded pass is head-tracking (312px); only a *near-glass* watcher
// should be taller than 400px. Test both without changing photographic scale.
assert.ok(frames.some(f=>f.portals.some(p=>p.sighting?.kind==='head-tracking'&&p.watcher?.h>300)));
const nearGlass=exteriorFrame({...s,travel:{position:0,portals:[{...s.exterior,offsetY:0,sighting:{kind:'near-glass',lane:.2}}]}},reg,1256);
assert.ok(nearGlass.portals.some(p=>p.sighting?.kind==='near-glass'&&p.watcher?.h>400));
const next=game.advanceTo(7850);assert.equal(next.floor,6);assert.equal(exteriorFrame(next,reg,1256).portals[0].asset,'maintenance.webp');
console.log('Exterior layer mapping, independent doors, continuous shaft offset and seeded watcher checks passed.');

import {mergeHallExpansion,selectHall} from '../src/art/hall-expansion.mjs';
import {floorAppearance} from '../src/core/transit.mjs';
const extra={version:1,enabled:true,halls:{},variants:{},assets:{}};
for(const base of Object.keys(reg.exterior.halls)){
 const id='new-'+base,file=id+'.webp';extra.halls[id]=file;extra.variants[base]=id;extra.assets[file]={width:678,height:665};
}
const full=mergeHallExpansion(reg,extra);
assert.equal(Object.keys(full.exterior.halls).length,12);
assert.equal(mergeHallExpansion(reg,{enabled:false}),reg);
for(let seed=1;seed<=20;seed++){
 const chosen=Array.from({length:12},(_,i)=>{const p=floorAppearance(seed,i+1,true);return selectHall(full,p.hallId,p.floor,true)});
 assert.equal(new Set(chosen).size,12);assert.equal(new Set(Array.from({length:12},(_,i)=>{const p=floorAppearance(seed,i+1,true);return selectHall(reg,p.hallId,p.floor,true)})).size,6);
}
assert.throws(()=>mergeHallExpansion(reg,{...extra,halls:{}}),/Invalid hallway expansion/);
console.log('Optional hall bank retains six without binaries and rotates twelve distinct plates when installed.');
