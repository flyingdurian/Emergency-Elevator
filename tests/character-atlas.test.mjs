import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runnerProjection} from '../src/art/character-atlas.mjs';
const m=JSON.parse(readFileSync(new URL('../public/art/characters/manifest.json',import.meta.url)));
for(const a of Object.values(m.atlases)){
 assert.equal(a.frames,8);assert.equal(a.width,a.cellWidth*4);assert.equal(a.height,a.cellHeight*2);
 const b=readFileSync(new URL('../public/art/characters/'+a.file,import.meta.url));assert.equal(b.length,a.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),a.sha256);
}
const rect=[497,210,678,665],near=runnerProjection({distance:.1,lane:0},rect),far=runnerProjection({distance:4,lane:0},rect);
assert.ok(near.body>far.body&&near.feet>far.feet);assert.equal(near.cx,836);
console.log('Anime atlas hashes, dimensions and perspective projection passed.');

import {solidMatteRgba} from '../src/art/character-atlas.mjs';
const matte=new Uint8ClampedArray(9*9*4);for(let y=1;y<8;y++)for(let x=1;x<8;x++){const i=(y*9+x)*4;matte.set([35,110,40,185],i);}matte[(4*9+4)*4+3]=0;
solidMatteRgba(matte,9,9);assert.equal(matte[(2*9+2)*4+3],255);assert.equal(matte[(1*9+1)*4+3],185);assert.equal(matte[(4*9+4)*4+3],0);assert.equal(matte[3],0);assert(matte[(2*9+2)*4+1]<110);
console.log('Solid sprite interiors restored without filling genuine transparent cutouts.');

import {repairSpriteMatte} from '../src/art/sprite-matte.mjs';
const synthetic=new Uint8ClampedArray(15*15*4);
for(let y=2;y<13;y++)for(let x=2;x<13;x++){const i=(y*15+x)*4;synthetic.set([68,86,62,195],i);}
synthetic.set([10,238,12,200],(7*15+1)*4);
synthetic.set([30,114,32,210],(7*15+2)*4);
synthetic.fill(0,(7*15+7)*4,(7*15+8)*4);
const corrected=repairSpriteMatte(synthetic.slice(),15,15);
assert.equal(corrected[(7*15+1)*4+3],0);
assert.equal(corrected[(7*15+7)*4+3],0);
assert.equal(corrected[(4*15+5)*4+3],255);
assert.deepEqual([...corrected.slice((4*15+5)*4,(4*15+5)*4+3)],[68,86,62]);
assert(corrected[(7*15+2)*4+3]<210);
assert(corrected[(7*15+2)*4+1]-corrected[(7*15+2)*4]<35);
assert.equal(repairSpriteMatte(synthetic.slice(),15,15,{solid:false})[(4*15+5)*4+3],195);
console.log('Fringe rejection, antialiased coverage, preserved fabric, holes and spectral alpha passed.');

const {polishSpriteEdge}=await import('../src/art/sprite-matte.mjs');
const weak=new Uint8ClampedArray(9*9*4);
for(let y=1;y<8;y++)for(let x=1;x<8;x++)weak.set([80,91,82,255],(y*9+x)*4);
const e=polishSpriteEdge(weak.slice(),9,9);
assert(e[(1*9+1)*4+1]<=82);assert(e[(1*9+1)*4+3]<255);assert.equal(e[(4*9+4)*4+1],91);assert.equal(e[(4*9+4)*4+3],255);assert.equal(e[3],0);
assert.equal(polishSpriteEdge(weak.slice(),9,9,false)[(1*9+1)*4+3],255);
console.log('Weak opaque fringe removal and local-only antialiasing; solid interiors and spectral alpha preserved.');

import {clearKeyPockets,reconstructContour} from '../src/art/contour.mjs';
const gap=new Uint8ClampedArray(13*13*4);
for(let y=1;y<12;y++)for(let x=1;x<12;x++)gap.set([45,52,43,255],(y*13+x)*4);
for(let y=3;y<10;y++)for(let x=5;x<=7;x++)gap.set([22,170,24,255],(y*13+x)*4);
clearKeyPockets(gap,13,13);assert.equal(gap[(6*13+6)*4+3],0);assert.equal(gap[(6*13+4)*4+3],255);
reconstructContour(gap,13,13);assert.equal(gap[(6*13+6)*4+3],0);assert(gap[(6*13+4)*4+3]<255);assert.equal(gap[(6*13+2)*4+3],255);
console.log('Enclosed key pockets, rounded inner/outer coverage and untouched solid interior checked.');

import {mergeCharacterExpansion} from '../src/art/character-expansion.mjs';
const native=JSON.parse(readFileSync(new URL('../public/art/characters/character-expansion.json',import.meta.url)));
const full=mergeCharacterExpansion(m,native);
if(native.enabled){
 for(const role of Object.keys({...native.atlases,...(native.specialized??{})})){
  const a=full.atlases[role],b=readFileSync(new URL('../public/art/characters/'+a.file,import.meta.url));
  assert.equal(b.length,a.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),a.sha256);
 }
}else assert.equal(full,m);
assert.throws(()=>mergeCharacterExpansion(m,{version:1,enabled:true,atlases:{}}),/Invalid character expansion/);
const fringe=new Uint8ClampedArray(15*15*4);
for(let y=1;y<14;y++)for(let x=1;x<14;x++)fringe.set([50,x<5?82:60,51,255],(y*15+x)*4);
polishSpriteEdge(fringe,15,15,false);
assert.equal(fringe[(7*15+3)*4+1],51);assert.equal(fringe[(7*15+7)*4+1],60);
console.log('Native-alpha expansion integrity, opt-in fallback and extended fringe removal passed.');

import {refineLegacyOutline} from '../src/art/contour.mjs';
import {nativePose} from '../src/art/native-pose.mjs';
const target=new Uint8ClampedArray(15*15*4);
for(let y=2;y<13;y++)for(let x=2;x<13;x++)target.set([50,50,49,170],(y*15+x)*4);
for(let y=4;y<11;y++)target.fill(0,(y*15+7)*4,(y*15+8)*4);
target.set([45,58,46,170],(7*15+6)*4);
const refined=refineLegacyOutline(target.slice(),15,15,'entity-apparition');
assert.equal(refined[(7*15+7)*4+3],0);assert(refined[(7*15+6)*4+1]<=Math.max(refined[(7*15+6)*4],refined[(7*15+6)*4+2]));assert(refined[(7*15+6)*4+3]<170);assert.equal(refined[(7*15+3)*4+3],170);
for(let i=3;i<target.length;i+=4)assert(refined[i]<=target[i]);
const na={nativeAlpha:true,idleFrame:0};
assert.equal(nativePose(na,{appearance:'schoolgirl',motion:{remainingMs:600}},5),5);
assert.equal(nativePose(na,{appearance:'schoolgirl',motion:{remainingMs:50}},5),0);
assert.equal(nativePose(na,{contact:true},5),0);assert.equal(nativePose(na,{impactPose:7,contact:true},5),7);
console.log('Targeted inner contour, spectral coverage preservation and native state-based poses passed.');

import {recoverSoftKeyGaps} from '../src/art/contour.mjs';
// The actual Heavy armpit failure was mild green on partial source alpha,
// surrounded by pixels above the old interior-restoration threshold.
const soft=new Uint8ClampedArray(11*11*4);
for(let y=1;y<10;y++)for(let x=1;x<10;x++)soft.set([68,77,65,255],(y*11+x)*4);
soft.set([127,154,129,144],(5*11+5)*4);soft.set([22,46,24,199],(5*11+6)*4);
recoverSoftKeyGaps(soft,11,11,'entity-heavy');
assert.equal(soft[(5*11+5)*4+3],0);assert(soft[(5*11+6)*4+3]<199);
repairSpriteMatte(soft,11,11);assert.equal(soft[(5*11+5)*4+3],0);assert.equal(soft[(3*11+3)*4+3],255);
const genuine=new Uint8ClampedArray([68,90,65,255]);recoverSoftKeyGaps(genuine,1,1,'young-man');assert.deepEqual([...genuine],[68,90,65,255]);
console.log('Enclosed partial-alpha key slivers survive solid interior recovery as real cutouts.');

import {walkerRow} from '../src/art/native-reaction-rig.mjs';
import {createBloodTrail,bloodEligible} from '../src/art/blood-trail.mjs';
assert.deepEqual(walkerRow(7,178),{x:0,y:178,scale:1});
assert(walkerRow(7,48).y-walkerRow(2,48).y>25);
assert.equal(nativePose({nativeAlpha:true,reactionRig:true,role:'entity-backturned-impact'},{contactMotion:{strike:.95}},0),7);
assert.equal(nativePose({nativeAlpha:true,reactionRig:true,role:'entity-backturned-impact'},{contactMotion:{wind:.9}},0),2);
const ledger=createBloodTrail(),actor={id:'heavy',appearance:'entity-heavy',motion:{frame:0}};
const proj=r=>({cx:100+r.motion.frame*5,feet:400+(r.motion.frame*3)+(r.motion.offset??0),body:250});
for(let i=0;i<40;i++){const a={...actor,motion:{frame:i%2?4:0,offset:i*20}};ledger.update('1',100+i*400,[a],proj);}
assert(ledger.stats().skipped>0&&ledger.stats().skipped<ledger.stats().steps);assert(ledger.inspect().some(m=>m.kind==='foot'));assert(ledger.inspect().some(m=>m.kind==='drip'));assert(ledger.stats().landed>0);
ledger.update('2',17000,[],proj);assert.equal(ledger.inspect().length,0);assert.equal(ledger.inspectDrops().length,0);assert(!bloodEligible({appearance:'schoolgirl'}));
console.log('Articulated hand endpoints, head-led strike, fixed feet and floor decal lifetime passed.');


import {CIVILIAN_ROLES,ADDITIONAL_CIVILIANS} from '../src/core/civilian-roster.mjs';
import {mergeCivilianExpansion} from '../src/art/civilian-expansion.mjs';
const extra=JSON.parse(readFileSync(new URL('../public/art/characters/civilian-expansion.json',import.meta.url)));
const all=mergeCivilianExpansion(full,extra);
if(extra.enabled)for(const role of Object.keys(extra.atlases)){const a=all.atlases[role],b=readFileSync(new URL('../public/art/characters/'+a.file,import.meta.url));assert.equal(b.length,a.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),a.sha256);}
else assert.equal(all,full);
assert(!bloodEligible({appearance:'entity-heavy',bloodEffects:false}));assert(bloodEligible({appearance:'entity-heavy',bloodEffects:true}));
console.log('Civilian walking expansion integrity checked; authored reactions optional.');

assert(bloodEligible({appearance:'visitor',motion:{mutationMask:262144}}));
assert(!bloodEligible({appearance:'visitor',motion:{mutationMask:0}}));

import {impactOnGlass,createGlassBlood,glassBloodAppearance} from '../src/art/glass-blood.mjs';
const glassReg={aperture:[497,210,678,665],doorWidths:[339,339],windowBoxes:[[67,49,270,503],[73,50,270,500]]};
const strike={at:1000,index:0,kind:'punch',side:1,strength:.68,coupling:1};
const good={cx:1000,feet:820,body:480};
assert(impactOnGlass(glassReg,good,strike));assert.equal(impactOnGlass(glassReg,{...good,cx:836},strike),null);
assert.equal(impactOnGlass(glassReg,good,{...strike,kind:'stare'}),null);
const glass=createGlassBlood(glassReg),sample={seed:1,stage:1,floor:1,now:1050,phase:'sealed',doorProgress:0,heldActors:[{id:'x',contact:true}],doorThreats:[{id:'x',hit:strike}]};
glass.update({...sample,phase:'encounter'},()=>good);assert.equal(glass.inspect().length,0);
glass.update(sample,()=>good);glass.update({...sample,now:1100},()=>good);assert.equal(glass.inspect().length,1);
assert(glass.inspect()[0].alpha>0);assert(glassBloodAppearance(strike,4000).drip>0);
glass.update({...sample,now:7600,doorThreats:[]},()=>good);assert.equal(glass.inspect().length,0);
console.log('Visible glass impact bounds, no off-window deposits, deduplication and lifetime passed.');

import {toneBloodPixels} from '../src/art/blood-decal-tone.mjs';
const rgba=new Uint8ClampedArray([196,152,40,180,62,40,20,95,9,8,7,0]);toneBloodPixels(rgba);
assert(rgba[0]>rgba[1]*3&&rgba[0]<154&&rgba[4]<rgba[0]);assert.equal(rgba[3],180);assert.equal(rgba[7],95);assert.deepEqual([...rgba.slice(8)],[9,8,7,0]);
const stale=createGlassBlood(glassReg);stale.update({...sample,now:7600},()=>good);assert.equal(stale.inspect().length,0);stale.update({...sample,now:900},()=>good);assert.equal(stale.inspect().length,0);
console.log('Blood decal luminance and alpha preserved; stale/future impacts cannot create marks.');

// Independent dripping and directional, intermittent ground transfers.
import {heavyBladeTip} from '../src/art/heavy-blade.mjs';
import {printHeading} from '../src/art/blood-trail.mjs';
assert.equal(printHeading(0,1),0);assert(Math.abs(printHeading(1,0)+Math.PI/2)<1e-9);
const dripping=createBloodTrail(),fixed=()=>({cx:300,feet:500,body:250});
dripping.update('x',0,[actor],fixed);dripping.update('x',600,[actor],fixed);
assert.equal(dripping.inspectDrops().length,1);const first=dripping.inspectDrops()[0];assert.equal(first.x,heavyBladeTip(fixed(),0).x);
dripping.update('x',700,[actor],()=>({cx:350,feet:500,body:250}));const falling=dripping.inspectDrops()[0];assert.equal(first.x,falling.x);assert(falling.drawY>first.drawY);
dripping.update('x',1200,[],fixed);assert(dripping.inspect().some(m=>m.kind==='drip'&&m.x===first.x));assert.equal(dripping.inspectDrops().length,0);
const subtle={...actor,appearance:'visitor',motion:{frame:0,mutationMask:262144}},plain=createBloodTrail();
for(let i=0;i<40;i++)plain.update('x',i*400,[{...subtle,motion:{...subtle.motion,frame:i%2?4:0,offset:i*20}}],proj);
assert(plain.inspect().length>0&&plain.inspect().every(m=>m.kind==='foot'));assert.equal(plain.stats().emitted,0);
import {mergeDistressExpansion} from '../src/art/distress-expansion.mjs';
const authored=JSON.parse(readFileSync(new URL('../public/art/characters/distress-expansion.json',import.meta.url)));
const authoredBank=mergeDistressExpansion(all,authored);
for(const [role,a] of Object.entries(authored.atlases)){const b=readFileSync(new URL('../public/art/characters/'+a.file,import.meta.url));assert.equal(b.length,a.bytes);assert.equal(createHash('sha256').update(b).digest('hex'),a.sha256);assert.equal(authoredBank.atlases[role].poseSource,'authored');}
assert.throws(()=>mergeDistressExpansion(all,{version:1,atlases:{'patient-distress':{}}}));

import {GLASS_BLOOD_MS,SEEP_MS,sealLeak,seepAppearance} from '../src/art/glass-blood.mjs';
import {impactDust} from '../src/art/impact-dust.mjs';
assert.equal(GLASS_BLOOD_MS,6000);assert.equal(SEEP_MS,13000);
assert.equal(glassBloodAppearance(strike,6999).alpha>0,true);assert.equal(glassBloodAppearance(strike,7000).alpha,0);
const edge={...impactOnGlass(glassReg,good,strike),x:78,strength:1,index:0};const leak=sealLeak(glassReg,edge);assert(leak);assert(seepAppearance(leak,leak.at+5500).alpha>0);assert.equal(seepAppearance(leak,leak.at+13000).alpha,0);
assert.equal(sealLeak(glassReg,{...edge,index:1}),null);
const dustState={extendedWorld:true,now:1100,doorThreats:[{hit:strike}]};assert(impactDust(dustState,glassReg).length>0);assert.equal(impactDust({...dustState,now:1800},glassReg).length,0);
console.log('Six-second glass clearing, independent thirteen-second gasket seep and bounded hit dust passed.');

const seamGlass=createGlassBlood(glassReg),seamHit={...strike,kind:'ram',strength:1};seamGlass.update({...sample,doorThreats:[{id:'x',hit:seamHit}]},()=>({...good,cx:836}));assert.equal(seamGlass.inspect().length,0);assert.equal(seamGlass.inspectSeep().length,1);seamGlass.update({...sample,stage:2,floor:2,now:7000,phase:'descent',travel:{},doorThreats:[]},()=>good);assert(seamGlass.inspectSeep()[0].alpha>0);seamGlass.update({...sample,now:14500,phase:'encounter',doorThreats:[]},()=>good);assert.equal(seamGlass.inspectSeep().length,0);

import {floorPrintHeading} from '../src/art/blood-trail.mjs';
assert(Math.abs(floorPrintHeading(10,10,.5))<Math.abs(printHeading(10,10)));assert.equal(floorPrintHeading(0,10,.5),0);

// Successive strikes increase a local stain, retain earlier flow and refresh the quiet timer.
const accumulating=createGlassBlood(glassReg);accumulating.update(sample,()=>good);
const firstMark=accumulating.inspect()[0];
accumulating.update({...sample,now:2050,doorThreats:[{id:'x',hit:{...strike,at:2000,index:1}}]},()=>good);
const grown=accumulating.inspect()[0];assert.equal(grown.at,firstMark.at);assert.equal(grown.lastAt,2000);assert.equal(grown.hits,2);assert(grown.spread>firstMark.spread);
accumulating.update({...sample,now:7500,doorThreats:[]},()=>good);assert(accumulating.inspect()[0].alpha>0);
accumulating.update({...sample,now:8000,doorThreats:[]},()=>good);assert.equal(accumulating.inspect().length,0);
assert(bloodEligible({...actor,bloodEffects:false,bloodTrail:true}));assert(!bloodEligible({...actor,bloodEffects:true,bloodTrail:false}));
const axeOnly=createBloodTrail();for(let i=0;i<40;i++)axeOnly.update('1',100+i*400,[{...actor,bloodEffects:true,bloodTrail:false,motion:{frame:i%2?4:0,offset:i*20}}],proj);assert(axeOnly.inspect().some(m=>m.kind==='drip'));assert(axeOnly.inspect().every(m=>m.kind==='drip'));
const feetOnly=createBloodTrail();for(let i=0;i<40;i++)feetOnly.update('1',100+i*400,[{...actor,bloodEffects:false,bloodTrail:true,motion:{frame:i%2?4:0,offset:i*20}}],proj);assert(feetOnly.inspect().length>0);assert(feetOnly.inspect().every(m=>m.kind==='foot'));assert.equal(feetOnly.stats().emitted,0);assert(new Set(feetOnly.inspect().map(m=>m.variant)).size>4);

const depthLedger=createBloodTrail();for(let i=0;i<40;i++)depthLedger.update('1',100+i*400,[{...actor,distance:6-i*.15,motion:{frame:i%2?4:0,offset:i*20}}],proj);assert(depthLedger.inspect().every(m=>Number.isFinite(m.depth)&&m.depth>=0));assert(new Set(depthLedger.inspect().filter(m=>m.kind==='foot').map(m=>m.depth)).size>1);assert(depthLedger.inspectDrops().every(m=>Number.isFinite(m.depth)));

const weighted=feetOnly.inspect();assert(Math.max(...weighted.map(m=>m.weight))-Math.min(...weighted.map(m=>m.weight))>.25);assert(weighted.some(m=>m.heel>m.toe*2));assert(weighted.some(m=>m.toe>m.heel*2));assert(weighted.every(m=>m.alpha>=.34&&m.alpha<=.94));assert(weighted.at(-1).transfer<weighted[0].transfer);
