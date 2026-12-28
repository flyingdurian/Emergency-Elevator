import assert from 'node:assert/strict';
import {createSession,validateEncounter} from '../src/core/session.mjs';
import {antiTurtleLanding,civilianLeavePlan,ANTI_TURTLE,returnStyle,peekEdge,peekBeat,GLASS_PEEK_EDGES,shouldUseAntiTurtleHostile,sharedCivilianWindow,lingerReturnHit,peekScareMask,PEEK_SCARE_MASK,peekFaceAppears} from '../src/core/anti-turtle.mjs';
import {DOOR_HITS} from '../src/core/door-threat.mjs';
import {reentryDuration,reentryPose,uncannyPeekPose} from '../src/core/continuous-presentation.mjs';
import {ingressPose,glassPeekClip,ingressVisibility} from '../src/art/ingress-motion.mjs';
import {hallLight} from '../src/art/hall-light.mjs';
import {holdOptions} from '../src/core/hold-route.mjs';
import {catalogEntry} from '../src/audio/sound-catalog.mjs';

const landing=antiTurtleLanding(1);
validateEncounter(landing,350,250,true);
assert.equal(landing.runners.filter(r=>r.nature==='human').length,2);
assert.equal(landing.runners.find(r=>r.nature==='hostile').postReject,undefined);
const hostileFirst=antiTurtleLanding(1,{fixture:'hostile-first'});
validateEncounter(hostileFirst,350,250,true);
assert(hostileFirst.runners[0].nature==='hostile');
assert(hostileFirst.runners.find(r=>r.id==='turtle-patient').crossingMs>hostileFirst.runners[0].crossingMs+ANTI_TURTLE.shareLeadMs);

const plan=civilianLeavePlan(1,1,'turtle-patient',7000,{firstLanding:true});
assert.equal(plan.panicAt,11000);
assert(plan.leaveAt>=7000+ANTI_TURTLE.leaveMin+ANTI_TURTLE.firstGrace);
assert(plan.leaveAt<=7000+ANTI_TURTLE.leaveMax+ANTI_TURTLE.firstGrace);
assert.equal(plan.leaveEnd,plan.leaveAt+ANTI_TURTLE.leaveSpan);
assert.equal(returnStyle('peek',1,1,'turtle-nurse'),'peek');
assert.equal(returnStyle('center',1,1,'turtle-nurse'),'center');
assert(['peek','side'].includes(returnStyle('side',1,1,'turtle-nurse')));
assert(GLASS_PEEK_EDGES.includes(peekEdge(1,1,'turtle-nurse')));
assert.notEqual(peekEdge(1,1,'turtle-nurse'),peekEdge(2,1,'turtle-nurse'));
assert.equal(peekEdge(1,1,'turtle-nurse','bottom'),'bottom');
assert.equal(peekEdge(15,1,'turtle-nurse'),'left');
assert(DOOR_HITS.includes('heavier'));
assert(DOOR_HITS.includes(lingerReturnHit(1,1,'turtle-nurse'))&&lingerReturnHit(1,1,'turtle-nurse')!=='stare');
assert.equal(lingerReturnHit(1,1,'turtle-nurse'),lingerReturnHit(1,1,'turtle-nurse'));
assert(new Set(Array.from({length:24},(_,i)=>lingerReturnHit(i+1,1,'turtle-nurse'))).size>1,'linger return hits should vary by seed');
assert.equal(peekBeat(200,ANTI_TURTLE.peekSpan),'head');
assert.equal(peekBeat(Math.round(ANTI_TURTLE.peekSpan*.82),ANTI_TURTLE.peekSpan),'torso');
assert.equal(ANTI_TURTLE.peekFaceAt,.84);
assert.equal(ANTI_TURTLE.peekSpan,2550);
assert.equal(ANTI_TURTLE.peekFaceHoldMs,720);
assert.equal(ANTI_TURTLE.blackoutMs,1500);
assert.equal(peekScareMask(true,false),0);
assert.equal(peekScareMask(true,true),0);
assert.equal(peekScareMask(true,true,4|16),4|16);
assert.equal(peekScareMask(false,true,4),4);
assert(sharedCivilianWindow({waiting:[{id:'turtle-patient',nature:'human',waitingAt:7000}],now:8000,openedAt:500}));
assert(!sharedCivilianWindow({approaching:[{id:'turtle-patient',nature:'human',crossingMs:11800}],now:5600,openedAt:500}));
assert(shouldUseAntiTurtleHostile({seed:1,stage:1,id:'turtle-nurse',waiting:[{id:'turtle-patient',nature:'human',waitingAt:7000}],now:8000,openedAt:500}));
assert(!shouldUseAntiTurtleHostile({seed:1,stage:1,id:'turtle-nurse',waiting:[],approaching:[{id:'turtle-patient',nature:'human',crossingMs:11800}],now:5600,openedAt:500}));
assert(!shouldUseAntiTurtleHostile({seed:2,stage:1,id:'turtle-nurse',waiting:[{id:'turtle-patient',nature:'human',waitingAt:7000}],now:8000,openedAt:500}));
assert.equal(catalogEntry('anti-turtle-peek')?.id,'anti-turtle-peek');
assert.equal(catalogEntry('anti-turtle-scream')?.id,'anti-turtle-scream');
assert.equal(catalogEntry('anti-turtle-reveal')?.id,'anti-turtle-reveal');
assert(hallLight('blackout',0).power===0&&hallLight('blackout',0).ambient>.9);
const aperture=[497,210,678,665],proj={x:497,w:678,h:665,portalY:210,distance:0,body:532,cx:836,feet:835};
const glassHead=ingressPose({entry:'glass-peek-right',ingressAgeMs:400,remainingMs:3000},proj);
assert(glassHead&&Number.isFinite(glassHead.cx)&&Number.isFinite(glassHead.feet));
assert.equal(glassHead.phase,'glass-head');
assert(glassHead.cx>497+678,'right peek body stays behind the right jamb');
assert(Math.abs(glassHead.rotation)>.48&&Math.abs(glassHead.rotation)<.64,'head peek tilts without drooping the body');
const glassCollar=ingressPose({entry:'glass-peek-right',ingressAgeMs:3000,remainingMs:400},proj);
assert.equal(glassCollar.phase,'glass-emerge');
assert(glassCollar.cx<glassHead.cx,'collarbone slides a little farther out from behind the jamb');
assert(glassCollar.cx>497+678,'collarbone beat still keeps the feet behind the jamb');
const glassFace=ingressPose({entry:'glass-peek-right',ingressAgeMs:3300,remainingMs:100},proj);
assert(glassHead.reveal<.2&&glassFace.reveal>.7,'peek stays in shadow until the late face reveal');
assert(ingressVisibility({entry:'glass-peek-right',ingressAgeMs:400,remainingMs:3000},{}).detail<.08,'early peek stays a pitch-black silhouette');
assert(ingressVisibility({entry:'glass-peek-right',ingressAgeMs:2720,remainingMs:680},{}).detail>.08,'near 80% the silhouette lightens a tad');
assert(ingressVisibility({entry:'glass-peek-right',ingressAgeMs:3300,remainingMs:100},{}).detail>.28&&ingressVisibility({entry:'glass-peek-right',ingressAgeMs:3300,remainingMs:100},{}).detail<.58,'late peek shows the face while remaining shadowy');
assert(ingressVisibility({entry:'glass-peek-right',ingressAgeMs:3300,remainingMs:100},{}).detail>ingressVisibility({entry:'glass-peek-right',ingressAgeMs:400,remainingMs:3000},{}).detail+.2,'face reveal lifts the peek out of the black silhouette');
const topHead=ingressPose({entry:'glass-peek-top',ingressAgeMs:500,remainingMs:2900},proj);
assert.equal(topHead.rotation,Math.PI);
assert(topHead.feet<210,'top peek keeps the legs above the header');
assert(topHead.feet+532>210&&topHead.feet+532<210+665*.38,'top peek shows the head first, not a dropped torso');
assert(topHead.cx>497+678*.58,'top peek must sit in a glass pane, not the door seam');
const topCollar=ingressPose({entry:'glass-peek-top',ingressAgeMs:3000,remainingMs:400},proj);
assert(topCollar.feet<210&&topCollar.feet+532>topHead.feet+532,'top collarbone beat lowers only a little more from the header');
assert(topCollar.feet+532<210+665*.44,'top collarbone beat still hides the legs above the header');
const bottomHead=ingressPose({entry:'glass-peek-bottom',ingressAgeMs:500,remainingMs:2900},proj);
assert(bottomHead.cx>497+678*.58&&bottomHead.phase==='glass-head');
assert(bottomHead.feet>210+665,'bottom peek keeps the legs below the sill');
assert(bottomHead.feet-532<210+665&&bottomHead.feet-532>210+665*.68,'bottom peek raises the head first, never the legs');
const bottomCollar=ingressPose({entry:'glass-peek-bottom',ingressAgeMs:3000,remainingMs:400},proj);
assert(bottomCollar.feet>210+665&&bottomCollar.feet-532<bottomHead.feet-532,'bottom collarbone beat lifts only a little more from the sill');
assert(bottomCollar.feet-532>210+665*.58,'bottom collarbone beat still hides the legs below the sill');
const leftHead=ingressPose({entry:'glass-peek-left',ingressAgeMs:400,remainingMs:3000},proj);
assert(leftHead.cx<497,'left peek body stays behind the left jamb');
assert(leftHead.rotation>.48&&leftHead.rotation<.64,'left head peek tilts the same way as the right');
const leftClip=glassPeekClip('glass-peek-left','head',aperture);
const rightClip=glassPeekClip('glass-peek-right','torso',aperture);
assert.deepEqual(leftClip,[497,210,339,665]);
assert.deepEqual(rightClip,[836,210,339,665]);
const peekPose=uncannyPeekPose({id:'h',lane:.42,motion:{}},200,'bottom',ANTI_TURTLE.peekSpan);
assert(peekPose.peeking);assert.equal(peekPose.motion.entry,'glass-peek-bottom');
assert.equal(peekPose.peekBeat,'head');assert.equal(peekPose.emerging,false);assert.equal(peekPose.peekFace,false);
const torsoPose=uncannyPeekPose({id:'h',lane:.42,motion:{}},Math.round(ANTI_TURTLE.peekSpan*.90),'bottom',ANTI_TURTLE.peekSpan);
assert.equal(torsoPose.peekBeat,'torso');assert.equal(torsoPose.emerging,true);assert.equal(torsoPose.peekFace,true);
const hiddenFace=uncannyPeekPose({id:'h',lane:.42,motion:{}},Math.round(ANTI_TURTLE.peekSpan*.90),'bottom',ANTI_TURTLE.peekSpan,false);
assert.equal(hiddenFace.peekBeat,'torso');assert.equal(hiddenFace.peekFace,false);
assert.equal(peekFaceAppears(1,1,'turtle-nurse'),peekFaceAppears(1,1,'turtle-nurse'));
assert(new Set(Array.from({length:40},(_,i)=>peekFaceAppears(i+1,1,'turtle-nurse'))).size===2,'face peek should be able to appear or stay hidden');

const sideBack=reentryPose({id:'h',lane:.42,leaveSide:1,leaveMode:'side',returnMode:'side',motion:{}},0);
assert(sideBack.reentering);assert(sideBack.lane>1);assert(Math.abs(sideBack.distance-.88)<.001,'side reentry begins at retreat end depth');
const sideIn=reentryPose({id:'h',lane:.42,leaveSide:1,leaveMode:'side',returnMode:'side',motion:{}},reentryDuration('side'));
assert(Math.abs(sideIn.lane-.42)<.001);
const peekBack=reentryPose({id:'h',lane:.42,leaveSide:1,leaveMode:'peek',returnMode:'peek',motion:{}},200);
assert(peekBack.peeking);assert(peekBack.lane>.85);assert(peekBack.motion.entry==='corridor');
const centerBack=reentryPose({id:'h',lane:.42,leaveSide:1,leaveMode:'center',returnMode:'center',motion:{}},0);
assert(centerBack.distance>.5);assert(centerBack.distance<1.2);

const opts=(antiTurtle=true,seed=1,factory=()=>antiTurtleLanding(seed))=>({seed,stages:1,startFloor:1,holdMode:true,extendedWorld:true,persistentBarrier:true,continuousPresentation:true,characterDistress:true,antiTurtle,encounterFactory:factory});
const actor=(g,id)=>g.snapshot().heldActors.find(a=>a.id===id);
const closeEarly=g=>{g.advanceTo(500);assert.equal(g.snapshot().phase,'encounter');assert(g.input({type:'close'},5600));g.advanceTo(5950);assert.equal(g.snapshot().phase,'sealed');};

let g=createSession(opts(false));closeEarly(g);g.advanceTo(22000);
assert(g.snapshot().heldActors.some(a=>a.id==='turtle-patient'&&a.waiting));
assert.equal(g.snapshot().stats.abandoned,0);
assert(!g.drainEvents().some(e=>e.type==='civilian-leave'||e.type==='door-panic'));

g=createSession(opts(true));closeEarly(g);g.drainEvents();
g.advanceTo(12000);
assert(g.snapshot().heldActors.some(a=>a.id==='turtle-patient'&&a.waitPhase==='panic'&&a.distressPose===7));
assert(g.drainEvents().some(e=>e.type==='door-panic'&&e.id==='turtle-patient'));

g=createSession(opts(true));closeEarly(g);
let leaveAt=null,goneAt=null;
for(let t=6000;t<=36000;t+=50){
 g.advanceTo(t);
 const patient=actor(g,'turtle-patient');
 if(!leaveAt&&patient?.leaving)leaveAt=t;
 if(leaveAt&&!goneAt&&!patient){goneAt=t;break;}
}
assert(leaveAt,'civilian should step off the glass');
assert(goneAt&&goneAt-leaveAt>=ANTI_TURTLE.leaveSpan-80);
assert(goneAt-leaveAt<=ANTI_TURTLE.leaveSpan+80);
assert(g.snapshot().stats.abandoned>=1);
assert(g.drainEvents().some(e=>e.type==='civilian-gone'&&e.id==='turtle-patient'));

g=createSession(opts(true));closeEarly(g);
leaveAt=null;
for(let t=6000;t<=36000;t+=50){g.advanceTo(t);if(actor(g,'turtle-patient')?.leaving){leaveAt=t;break;}}
assert(leaveAt);
assert(g.input({type:'reopen'},leaveAt+400));
g.advanceTo(leaveAt+400+500+700);
assert(g.snapshot().cabin.some(p=>p.id==='turtle-patient'));
assert.equal(g.snapshot().phase,'encounter');
assert(!g.snapshot().lunge);

g=createSession(opts(true));closeEarly(g);
let hiddenAt=null,returnAt=null,blackoutAt=null,revealAt=null,arriveAt=null,leaveSide=null,peekEntry=null,headBeat=false,torsoBeat=false;
for(let t=6000;t<=40000;t+=50){
 g.advanceTo(t);
 const nurse=actor(g,'turtle-nurse');
 const light=g.snapshot().exterior.encounterLighting;
 if(nurse?.disengaging)leaveSide=nurse.leaveSide;
 if(!hiddenAt&&!nurse&&t>9000)hiddenAt=t;
 if(hiddenAt&&!returnAt&&nurse?.peeking){
  returnAt=t;peekEntry=nurse.motion?.entry;
  assert(nurse.distance<1.3,'return must stay near the door edge, not walk the hallway');
  assert(String(peekEntry).startsWith('glass-peek-'));
 }
 if(nurse?.peeking&&nurse.peekBeat==='head')headBeat=true;
 if(nurse?.peeking&&nurse.peekBeat==='torso')torsoBeat=true;
 if(returnAt&&!blackoutAt&&light==='blackout'){blackoutAt=t;assert(!nurse);}
 if(blackoutAt&&!revealAt&&nurse?.staring){revealAt=t;assert.equal(light,'steady');assert(Math.abs(nurse.lane)>=.4);}
 if(revealAt&&!arriveAt&&nurse?.contact){arriveAt=t;assert.equal(light,'steady');break;}
}
assert(hiddenAt,'linger hostile should leave the glass');
assert(returnAt&&returnAt-hiddenAt>=ANTI_TURTLE.lingerMin-50);
assert(headBeat&&torsoBeat,'peek must show head first, then torso');
assert(blackoutAt&&revealAt&&arriveAt);
assert.equal(peekFaceAppears(1,1,'turtle-nurse'),false);
assert(blackoutAt-returnAt>=ANTI_TURTLE.peekSpan-80,'hidden face peek still holds the torso beat before blackout');
assert(blackoutAt-returnAt<ANTI_TURTLE.peekSpan+ANTI_TURTLE.peekFaceHoldMs-40,'hidden face peek should not add the face hold');
assert(actor(g,'turtle-nurse')?.contact);
assert.equal(g.snapshot().doorThreats?.find(t=>t.id==='turtle-nurse')?.mode??g.snapshot().doorThreat?.mode,lingerReturnHit(1,1,'turtle-nurse'));
const lingerEvents=g.drainEvents();
assert(lingerEvents.some(e=>e.type==='anti-turtle-peek'));
assert(!lingerEvents.some(e=>e.type==='anti-turtle-scream'));
assert(lingerEvents.some(e=>e.type==='anti-turtle-reveal'));

g=createSession(opts(true,5));closeEarly(g);
hiddenAt=null;returnAt=null;blackoutAt=null;revealAt=null;arriveAt=null;headBeat=false;torsoBeat=false;
let faceBeat=false;
for(let t=6000;t<=40000;t+=50){
 g.advanceTo(t);
 const nurse=actor(g,'turtle-nurse');
 const light=g.snapshot().exterior.encounterLighting;
 if(!hiddenAt&&!nurse&&t>9000)hiddenAt=t;
 if(hiddenAt&&!returnAt&&nurse?.peeking)returnAt=t;
 if(nurse?.peeking&&nurse.peekBeat==='head')headBeat=true;
 if(nurse?.peeking&&nurse.peekBeat==='torso')torsoBeat=true;
 if(nurse?.peeking&&nurse.peekFace)faceBeat=true;
 if(returnAt&&!blackoutAt&&light==='blackout'){blackoutAt=t;assert(!nurse);}
 if(blackoutAt&&!revealAt&&nurse?.staring){revealAt=t;assert.equal(light,'steady');}
 if(revealAt&&!arriveAt&&nurse?.contact){arriveAt=t;break;}
}
assert.equal(peekFaceAppears(5,1,'turtle-nurse'),true);
assert(hiddenAt&&returnAt&&headBeat&&torsoBeat&&faceBeat);
assert(blackoutAt&&revealAt&&arriveAt);
assert(blackoutAt-returnAt>=ANTI_TURTLE.peekSpan+ANTI_TURTLE.peekFaceHoldMs-80,'face reveal should hold longer before blackout');
const faceEvents=g.drainEvents();
assert(faceEvents.some(e=>e.type==='anti-turtle-scream'));
g.advanceTo(arriveAt+8000);
if(actor(g,'turtle-nurse')?.disengaging)assert.equal(g.snapshot().exterior.encounterLighting,'steady');

g=createSession(opts(true));closeEarly(g);
hiddenAt=null;
for(let t=6000;t<=36000;t+=50){g.advanceTo(t);if(!actor(g,'turtle-nurse')&&t>9000){hiddenAt=t;break;}}
assert(hiddenAt);
assert(g.input({type:'reopen'},hiddenAt+200));
g.advanceTo(hiddenAt+200+500+700);
assert(g.snapshot().cabin.some(p=>p.id==='turtle-patient'||p.id==='turtle-doctor'));
const returning=g.snapshot().heldActors.find(a=>a.id==='turtle-nurse')??g.snapshot().runners.find(a=>a.id==='turtle-nurse');
if(returning)assert((returning.distance??0)<1.4,'opened linger return must not restart from the far hallway');
assert(!g.snapshot().lunge);

g=createSession(opts(true));closeEarly(g);g.advanceTo(10000);
assert(g.input({type:'depart'}));
g.advanceTo(11000);
assert.equal(g.snapshot().phase,'descent');
assert(g.snapshot().stats.abandoned>=1);

g=createSession(opts(true,2));closeEarly(g);
let sawPeek=false,sawLingerReturn=false;
for(let t=6000;t<=36000;t+=50){
 g.advanceTo(t);
 if(actor(g,'turtle-nurse')?.peeking)sawPeek=true;
}
const seed2Events=g.drainEvents();
sawLingerReturn=seed2Events.some(e=>e.type==='linger-return'||e.type==='anti-turtle-peek'||e.type==='anti-turtle-scream'||e.type==='linger-peek');
assert(!sawPeek&&!sawLingerReturn,'shared-window seed 2 should keep legacy hostile behavior');

g=createSession(opts(true,1,()=>antiTurtleLanding(1,{fixture:'hostile-first'})));
g.advanceTo(500);assert.equal(g.snapshot().phase,'encounter');
assert(g.input({type:'close'},4000));g.advanceTo(4350);assert.equal(g.snapshot().phase,'sealed');
sawPeek=false;
for(let t=4400;t<=28000;t+=50){
 g.advanceTo(t);
 if(actor(g,'turtle-nurse')?.peeking)sawPeek=true;
}
const firstEvents=g.drainEvents();
assert(!sawPeek,'hostile-first landing must not start a glass-peek linger');
assert(!firstEvents.some(e=>e.type==='linger-return'||e.type==='anti-turtle-peek'||e.type==='anti-turtle-scream'||e.type==='linger-peek'));
assert(!g.snapshot().heldActors.some(a=>a.id==='turtle-nurse'&&a.peeking));

const hold=createSession({...holdOptions(1,true),stages:1,startFloor:3});
hold.input({type:'close'},4800);hold.advanceTo(9600);
assert(hold.snapshot().heldActors.some(r=>r.waiting));
assert.equal(hold.snapshot().stats.abandoned,0);
assert(hold.input({type:'reopen'},9600));hold.advanceTo(10800);
assert.equal(hold.snapshot().cabin.length,1);

console.log('Anti-turtle selective linger, glass peek, blackout reveal, hesitant civilian leave, save, miss, and unchanged hold route passed.');
