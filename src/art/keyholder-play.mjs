// Campaign X: Keyholder (on hold). Separate gameplay adapter — never mutates Campaign 1/2
// sessions, the director's cabin geometry or existing saved-run identity.
import {createKeyholderSession,keyholderBoardAtMs,keyholderCivilianProgress,KEYHOLDER_LEVEL_COUNT,KEYHOLDER_STOPS_PER_LEVEL} from '../core/keyholder-route.mjs';
import {loadCharacterAtlases} from './character-atlas.mjs';
import {loadMutationArt} from './mutation-art.mjs';
import {composeCharacter} from './character-composite.mjs';
import {keyholderAssetPlan,keyholderAssetURL} from './keyholder-assets.mjs';
import {loadKeyholePlate,keyholeFloorNumber,normalizedKeyholeRect} from './keyhole-plate.mjs';
import {keyholderDropAccept,keyholderKeyFan,keyholderTurnTorque} from './keyholder-physical.mjs';
import {keyholderShowcaseHostileProgress} from '../core/keyholder-showcase.mjs';
import {keyholderBoardedPose} from './keyholder-passenger-placement.mjs';
import {playKeyholderFoley,keyholderFoleyPreset} from './keyholder-foley.mjs';

const params=new URLSearchParams(location.search);
const bound=(v,min,max)=>Math.min(max,Math.max(min,v));
const readInt=(key,fallback,min,max)=>{const n=Number(params.get(key));return Number.isInteger(n)?bound(n,min,max):fallback;};
const saveKey='ee.keyholder.progress.v1';
const $=id=>document.getElementById(id);
const dom=Object.fromEntries(['viewport','hall','floor','rescues','lock-status','threat','pressure','rack','sequence','cab-floor-display','shift-id','station-warning','key-progress','lock','insert','look-hall','look-keys','close-door','sound-toggle','pause','event-log','splash','splash-title','splash-body','start','hall-fx','left-door','right-door','occupants','machine'].map(id=>[id,$(id)]));
let saved=null;try{saved=JSON.parse(localStorage.getItem(saveKey)??'null');}catch{}
const hasLevel=params.has('level')||params.has('stage');
const nextSaved=!hasLevel&&params.get('continue')==='1'&&saved&&saved.schema===1?saved:null;
const initialSeed=readInt('seed',nextSaved?.seed??(Math.floor(Date.now()%0x7fffffff)+1),1,0x7fffffff);
const initialLevel=readInt('level',nextSaved?.level??1,1,KEYHOLDER_LEVEL_COUNT);
const initialStage=readInt('stage',nextSaved?.stop??1,1,KEYHOLDER_STOPS_PER_LEVEL);
const showcase=params.get('showcase')==='1';
let engine=createKeyholderSession({seed:initialSeed,level:initialLevel,stop:initialStage,carry:showcase?null:nextSaved?.carry??null,showcase});
let snapshot=engine.snapshot(),atlases={},parts={},hallways={},artPlan=null,customPlate=null;
let running=false,paused=false,ready=false,initialStarted=false,lastFrame=0,raf=0,lastUi=0,lastStep=0,lastHeartbeat=0;
let selected=null,holdTimer=null,holdStarted=0,turnStart=0,lastTurnX=0,lastTurnY=0,turnDown=false,soundEnabled=true,panicPlayed=false,closingAnnounced=false;
let keyDrag=null,ghostKey=null,lastStrain=0,pendingOutcome=null;
// Corridor filenames come from active front-registration + expansion manifests.
// Never use obsolete /art/halls/ placeholder paths from public/art/manifest.json.
class Sound {
 constructor(){this.ctx=null;this.bed=null;this.volume=.53;this.plea=null;this.currentStage=null;this.activeClips=new Set();this.activeFoley=new Set();this.paused=false;}
 start(){
  const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;
  if(!this.ctx){const ctx=new Ctx();this.ctx=ctx;const osc=ctx.createOscillator(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();osc.type='sawtooth';osc.frequency.value=45;filter.type='lowpass';filter.frequency.value=95;gain.gain.value=.002*soundEnabled;osc.connect(filter).connect(gain).connect(ctx.destination);osc.start();this.bed=gain;}
  this.ctx.resume().catch(()=>{});
 }
 tone(name){
  if(!soundEnabled||this.paused||!this.ctx)return;
  if(keyholderFoleyPreset(name)){
   const isThreat=['step','impact','breach'].includes(name);
   const distance=isThreat?(.28+.72*snapshot.threatProgress):1;
   const muffle=isThreat&&snapshot.view==='keys';
   const source=playKeyholderFoley(this.ctx,name,{
    volume:this.volume*distance*(muffle?.65:1),
    pan:isThreat?bound((snapshot.encounter.hostile.lane??0)*.7+(muffle?-.22:0),-.9,.9):0,
    variant:Math.floor(snapshot.now/160)%101,muffle
   });
   if(source){
    this.activeFoley.add(source);
    source.onended=()=>this.activeFoley.delete(source);
   }
   return;
  }
  const ctx=this.ctx,t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();
  const settings={
   select:[420,.045,.07,'triangle'],insert:[285,.085,.12,'triangle'],turn:[475,.11,.12,'square'],
   strain:[104,.16,.08,'sawtooth'],head:[73,.14,.025,'triangle'],hesitate:[137,.19,.10,'sine'],
   distant:[80,.15,.06,'sine'],near:[62,.50,.22,'sawtooth'],impact:[48,.70,.32,'sawtooth'],
   wrong:[90,.24,.22,'sawtooth'],jam:[84,.42,.26,'sawtooth'],step:[53,.10,.13,'sine'],
   pulse:[70,.13,.19,'sine'],rush:[118,.22,.16,'sawtooth'],seal:[58,.65,.26,'sawtooth'],
   breach:[47,.96,.33,'sawtooth'],board:[495,.11,.11,'triangle'],arrival:[260,.26,.11,'sine'],
   warning:[205,.24,.16,'square'],armed:[760,.29,.14,'triangle']
  };
  const [hz,len,vol,shape]=settings[name]??settings.warning;
  // Threat sound retains its own position and becomes louder with proximity.
  // Turning toward the key panel muffles the hallway without silencing it.
  const threat=['step','rush','breach','warning','near','distant','impact','hesitate'].includes(name);
  const proximity=threat?snapshot.threatProgress:1;
  const intensity=threat?(.28+.72*proximity)*(snapshot.view==='keys'?.78:1):1;
  o.type=shape;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(Math.max(18,hz*.68),t+len);
  f.type='lowpass';f.frequency.value=threat&&snapshot.view==='keys'?440:name==='breach'?480:900;
  g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(Math.max(.00002,vol*this.volume*intensity),t+.016);
  g.gain.exponentialRampToValueAtTime(.00001,t+len);
  if(threat&&typeof ctx.createStereoPanner==='function'){
   const pan=ctx.createStereoPanner();
   pan.pan.value=bound((snapshot.encounter.hostile.lane??0)*.55+(snapshot.view==='keys'?-.22:0),-.9,.9);
   o.connect(f).connect(pan).connect(g).connect(ctx.destination);
  }else o.connect(f).connect(g).connect(ctx.destination);
  o.start(t);o.stop(t+len+.03);
  this.activeFoley.add(o);o.onended=()=>this.activeFoley.delete(o);
  // Tactile broadband rattles supplement the synthetic tonal key sounds.
  if(['insert','turn','wrong','jam','seal','breach','impact','step','strain'].includes(name)){
   const length=['seal','breach','impact'].includes(name)?.34:name==='jam'?.20:name==='step'?.09:.075;
   const count=Math.max(64,Math.floor(ctx.sampleRate*length)),buffer=ctx.createBuffer(1,count,ctx.sampleRate),data=buffer.getChannelData(0);
   for(let i=0;i<count;i++){const decay=Math.pow(1-i/count,name==='seal'?1.2:2.7);data[i]=(Math.random()*2-1)*decay;}
   const noise=ctx.createBufferSource(),band=ctx.createBiquadFilter(),metal=ctx.createGain();
   noise.buffer=buffer;band.type='bandpass';band.frequency.value=['seal','breach','impact'].includes(name)?210:name==='step'?260:1400;band.Q.value=.7;
   metal.gain.setValueAtTime(.00001,t);metal.gain.exponentialRampToValueAtTime((name==='step'?.07:name==='strain'?.03:.095)*this.volume,t+.007);
   metal.gain.exponentialRampToValueAtTime(.00001,t+length);
   noise.connect(band).connect(metal).connect(ctx.destination);noise.start(t);noise.stop(t+length+.02);
  }
 }
 playClip(path,volume){
  if(!soundEnabled||this.paused)return null;
  try{
   const clip=new Audio(path);clip.volume=volume;this.activeClips.add(clip);
   const finish=()=>this.activeClips.delete(clip);
   clip.addEventListener('ended',finish,{once:true});
   clip.play().catch(finish);return clip;
  }catch{return null;}
 }
 panic(secondary=false){
  if(!soundEnabled||(panicPlayed&&!secondary))return;
  if(!secondary)panicPlayed=true;
  this.plea=this.playClip(secondary?'/audio/patient-plea-1.mp3':'/audio/patient-plea-0.mp3',
   secondary?.47:.36);
 }
 recorded(kind){
  const path=kind==='impact'?'/audio/catalog/side-door-burst.wav':
   '/audio/catalog/cascade-shutoff.wav';
  this.playClip(path,kind==='impact'?.55:.20);
 }
 tension(stage){
  if(!this.ctx||!this.bed||this.currentStage===stage)return;
  this.currentStage=stage;
  const level={quiet:.0015,uncertain:.0035,panic:.007,sprint:.010,'last-chance':.013,
   procedural:.008}[stage]??.007;
  this.bed.gain.setTargetAtTime(soundEnabled&&!this.paused?level:0,this.ctx.currentTime,.09);
 }
 stopShots(){
  for(const node of this.activeFoley){try{node.stop();}catch{}}
  this.activeFoley.clear();
 }
 setEnabled(enabled){
  soundEnabled=enabled;this.currentStage=null;
  if(!enabled){for(const clip of this.activeClips)clip.pause();this.activeClips.clear();this.stopShots();}
  if(this.bed)this.tension(snapshot.showcaseStage);
 }
 setPaused(pausedNow){
  this.paused=pausedNow;this.currentStage=null;
  if(pausedNow){for(const clip of this.activeClips)clip.pause();this.activeClips.clear();this.stopShots();}
  if(this.bed)this.tension(snapshot.showcaseStage);
 }
}
const sound=new Sound();
function keyShape(profile,label=null){
 const cut=profile.cuts;const teeth=cut.map((n,i)=>'<rect x="24" y="'+(35+i*9)+'" width="'+(5+n*3)+'" height="5" fill="#f0d6a4" />').join('');
 const metal=profile.metal==='brass'?'#b49b67':'#adbab4';
 const s='<svg viewBox="0 0 52 95" role="img" aria-label="Key cut profile '+cut.join('-')+'"><circle cx="20" cy="14" r="11" fill="none" stroke="'+metal+'" stroke-width="6"/><circle cx="20" cy="14" r="4" fill="#202e2b"/><path d="M17 27 H23 V79 H17 Z" fill="'+metal+'"/>'+teeth+'<rect x="17" y="78" width="17" height="4" fill="'+metal+'"/></svg>';
 return s+(label?'<span>'+label+'</span>':'');
}
function drawShift(){
 const e=snapshot.encounter;
 dom['shift-id'].textContent='SHIFT '+String(snapshot.level).padStart(2,'0')+' / '+String(snapshot.stop).padStart(2,'0');
 dom.sequence.replaceChildren();
 e.sequence.forEach((id,i)=>{
  const item=document.createElement('div');
  item.className='seq'+(i<snapshot.progress?' done':i===snapshot.progress?' current':'');
  item.title='Key '+(i+1)+' required cut profile';
  item.innerHTML=keyShape(e.keys.find(k=>k.id===id))+'<small>'+String(i+1).padStart(2,'0')+(i<snapshot.progress?' ✓':'')+'</small>';
  dom.sequence.append(item);
 });
 dom.rack.replaceChildren();
 e.keys.forEach((key,index)=>{
  const b=document.createElement('button');b.type='button';b.className='key'+(selected===key.id?' selected':'');
  b.innerHTML=keyShape(key,String.fromCharCode(65+index));
  b.title='Key '+String.fromCharCode(65+index)+' · compare metal cuts with shift card';
  b.setAttribute('aria-label','Select rack key '+String.fromCharCode(65+index)+' cut profile '+key.cuts.join('-'));
  b.disabled=paused||snapshot.phase!=='boarding'||snapshot.insertedKey!==null;
  const fan=keyholderKeyFan(index,e.keys.length);
  b.style.setProperty('--fan-angle',fan.degrees+'deg');
  b.style.setProperty('--fan-x',fan.x+'px');
  b.style.setProperty('--fan-y',fan.y+'px');
  b.style.setProperty('--fan-z',String(fan.z));
  b.addEventListener('pointerdown',ev=>beginKeyDrag(ev,key,b));
  b.onclick=()=>{
   if(b.dataset.dragged==='1'){b.dataset.dragged='0';return;}
   if(!paused&&engine.chooseKey(key.id)){selected=key.id;snapshot=engine.snapshot();sound.tone('select');updateUi(true);}
  };
  dom.rack.append(b);
 });
}
function logMessage(message,urgent=false){
 dom['event-log'].textContent=message;dom['event-log'].classList.toggle('unsafe',urgent);
}
function updateUi(force=false){
 const s=snapshot,readyToDepart=s.armed&&s.phase==='boarding';
 dom.floor.textContent='L'+String(s.level).padStart(2,'0')+' · STOP '+String(s.stop).padStart(2,'0');
 // The photographic display recess contains no baked numbers. This is live
 // campaign state, refreshed on every landing and during Resume.
 dom['cab-floor-display'].textContent=String(keyholeFloorNumber(s.level,s.stop,KEYHOLDER_LEVEL_COUNT,KEYHOLDER_STOPS_PER_LEVEL)).padStart(2,'0');
 dom.rescues.textContent=s.boardedCount+'/'+s.civilianCount+' HERE · '+s.rescuedTotal+' SAVED';
 dom.pressure.textContent=s.rescueDebt?'DEBT '+s.rescueDebt:s.quotaMet?'QUOTA MET':'NEED '+Math.max(0,s.requiredRescues-s.boardedCount);
 dom['lock-status'].textContent=s.armed?'ARMED':s.progress+' / '+s.encounter.sequence.length+' TURNS';
 const bpm=bound(Math.round(78+48*s.threatProgress+(s.panic?13:0)+(s.misses?7:0)),78,155);
 dom.threat.textContent=showcase?bpm+' BPM · LISTEN':(s.threatProgress<.03?'DISTANT':s.threatProgress<.48?'APPROACHING':s.threatProgress<.82?'CLOSING':'DANGER')+' · '+bpm+' BPM';
 dom['hall-fx'].classList.toggle('alert',s.panic||s.threatProgress>.80);
 dom['station-warning'].textContent=s.jamRemainingMs>0?'MECHANISM BINDING':
  s.showcase&&!s.quotaMet&&s.progress===s.encounter.sequence.length-1?
   'LOAD CONTACT · '+s.boardedCount+'/'+s.requiredRescues+' ABOARD':
   s.showcase&&s.quotaMet&&!s.armed?'LOAD CONTACT ENGAGED':
   s.armed?'READY / SEAL NOW':s.encounter.anomaly==='stiff-turn'?'HIGH TORQUE':
   s.encounter.anomaly==='relay-delay'?'SLOW RELAY':'CABIN SEAL / MANUAL';
 dom['key-progress'].textContent=s.jamRemainingMs>0?'KEY BIND · WAIT '+(s.jamRemainingMs/1000).toFixed(1)+'s':
  s.showcase&&s.insertedKey&&s.turnAmount>=.82&&!s.quotaMet?'CONTACT OPEN · WAIT FOR LAST SURVIVOR':
  s.insertedKey?'RESISTANCE '+Math.round(s.turnAmount/(s.encounter.anomaly==='stiff-turn'?1.28:1)*100)+'% · TURN RIGHT':
  s.armed?'INTERLOCK ARMED · LOOK BACK':s.progress===s.encounter.sequence.length?'WAIT FOR RELAY':
  'GRAB A KEY · DRAG INTO SLOT';
 dom['lock'].classList.toggle('inserted',!!s.insertedKey);
 dom['lock'].style.setProperty('--key-angle',(s.turnAmount/(s.encounter.anomaly==='stiff-turn'?1.28:1)*86)+'deg');
 dom['lock'].setAttribute('aria-valuenow',String(Math.round(s.turnAmount/(s.encounter.anomaly==='stiff-turn'?1.28:1)*100)));
 dom.insert.disabled=paused||!selected||!!s.insertedKey||s.jamRemainingMs>0||s.phase!=='boarding';
 dom['close-door'].disabled=paused||!readyToDepart||s.view!=='hall';
 dom['close-door'].textContent=s.phase==='closing'?'SEALING...':readyToDepart?(s.quotaMet?'SEAL & DESCEND':'EMERGENCY SEAL · QUOTA MISSED'):'INTERLOCK LOCKED';
 dom.viewport.classList.toggle('looking-keys',s.view==='keys');
 dom.viewport.classList.toggle('showcase-mode',showcase);
 dom.viewport.classList.toggle('load-contact',s.showcase&&!s.quotaMet&&s.progress===s.encounter.sequence.length-1);
 dom['look-hall'].disabled=paused||s.view==='hall';dom['look-keys'].disabled=paused||s.view==='keys';
 dom.pause.textContent=paused?'RESUME':'PAUSE';
 dom['left-door'].style.transform='translateX('+(-105+105*s.door)+'%)';
 dom['right-door'].style.transform='translateX('+(105-105*s.door)+'%)';
 if(force)drawShift();
}
function loadImage(url){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Missing environment '+url));i.src=url;});}
const canvas=dom.hall,ctx=canvas.getContext('2d');
const crowdCtx=dom.occupants.getContext('2d');
function actorProjection(actor,now){
 if(actor.kind==='human'){
  if(now<actor.startMs||now>=keyholderBoardAtMs(snapshot.encounter,actor))return null;
  const t=keyholderCivilianProgress(snapshot.encounter,actor,now);
  const frozen=snapshot.encounter.showcase&&actor.id==='civilian-2'&&now>=6900&&now<7540;
  return {role:actor.role,t,lane:actor.lane,tag:null,frame:frozen?3:Math.floor(now/(snapshot.panic?87:135)+actor.index*2)%8};
 }
 const e=snapshot.encounter;
 if(now<e.threatStartMs)return null;
 const t=bound((now-e.threatStartMs)/(e.threatArrivalMs-e.threatStartMs),0,1);
 const progress=e.showcase?keyholderShowcaseHostileProgress(e,now):t<.55?t*.78:.429+(t-.55)*1.269;
 return {role:e.hostile.role,t:bound(progress,0,1),lane:e.hostile.lane,tag:e.hostile.mutant&&t>.66?'cyclops-eye':null,frame:Math.floor(now/(t>.75?85:140))%8};
}
function drawActor(p,now){
 const a=atlases[p.role];if(!a)return;
 const t=p.t,scale=.30+.82*Math.pow(t,1.45),height=260*scale;
 const width=height*(a.cellWidth/a.cellHeight);
 const footY=306+224*t;
 const x=480+p.lane*(45+130*t);
 ctx.fillStyle='rgba(0,0,0,'+(.28+.32*t)+')';ctx.beginPath();ctx.ellipse(x,footY-2,Math.max(9,width*.4),Math.max(3,height*.025),0,0,Math.PI*2);ctx.fill();
 const tags=p.tag?[p.tag]:[];
 composeCharacter(ctx,a,p.frame,{x:x-width/2,y:footY-height,w:width,h:height},{
  parts,mask:0,tags,progress:tags.length?bound((t-.66)/.16,0,1):1,pose:p.frame,
  visibility:{alpha:1,detail:snapshot.panic?.85:1,overhead:.07}
 });
}
function drawBoarded(){
 const g=crowdCtx,curr=snapshot;g.clearRect(0,0,960,540);
 let index=0;
 for(const person of curr.encounter.civilians){
  if(!curr.boarded.includes(person.id))continue;
  const atlas=atlases[person.role];if(!atlas)continue;
  const boardTime=keyholderBoardAtMs(curr.encounter,person);
  const pos=keyholderBoardedPose(curr.encounter,person,index,curr.now,boardTime);
  if(!pos)continue;
  const width=pos.height*atlas.cellWidth/atlas.cellHeight;
  const frame=pos.inCabin?(curr.panic?3:1):
   Math.floor(curr.now/(curr.panic?87:135)+index*2)%8;
  const tremor=pos.inCabin&&curr.panic?Math.sin(curr.now*.018+index)*1.3:0;
  g.save();g.globalAlpha=1;
  composeCharacter(g,atlas,frame,
   {x:pos.x-width/2+tremor,y:pos.footY-pos.height,w:width,h:pos.height},{
    parts,mask:0,tags:[],progress:1,pose:frame,
    visibility:{alpha:1,detail:curr.panic?.80:.96,overhead:.02}
   });
  g.restore();index++;
 }
}
function drawHall(visualElapsed=0){
 const s=snapshot,e=s.encounter,file=artPlan?.floors[s.stop+':'+e.landing];
 const im=hallways[file]??Object.values(hallways).find(Boolean);
 ctx.clearRect(0,0,960,540);
 if(im){
  const iw=im.width,ih=im.height,scale=Math.max(960/iw,540/ih),sw=960/scale,sh=540/scale;
  ctx.drawImage(im,(iw-sw)/2,(ih-sh)/2,sw,sh,0,0,960,540);
 }else{const g=ctx.createLinearGradient(0,0,0,540);g.addColorStop(0,'#182722');g.addColorStop(1,'#060e0e');ctx.fillStyle=g;ctx.fillRect(0,0,960,540);}
 // Existing photo plate retains its perspective; subtle vignette keeps the
 // first-person photograph grounded behind the approved sprite atlases.
 const shade=ctx.createRadialGradient(480,240,40,480,250,570);
 shade.addColorStop(0,'rgba(7,17,15,.10)');shade.addColorStop(1,'rgba(1,6,7,.75)');
 ctx.fillStyle=shade;ctx.fillRect(0,0,960,540);
 const actors=e.civilians.map((c,index)=>actorProjection({...c,index,kind:'human'},s.now)).filter(Boolean);
 const hostile=actorProjection({kind:'hostile'},s.now);
 if(hostile){
  if(e.bonusThreats)actors.push({...hostile,role:'entity-ward',tag:null,t:bound(hostile.t-.19,0,.9),lane:hostile.lane<0?.58:-.58});
  if(!(s.phase==='failed'&&e.showcase))actors.push(hostile);
 }
 actors.sort((a,b)=>a.t-b.t);
 for(const p of actors)drawActor(p,s.now);
 if(s.phase==='failed'&&e.showcase&&hostile){
  const lunge=bound(visualElapsed/880,0,1);
  drawActor({...hostile,t:1.1+.57*lunge,lane:0,
   frame:Math.floor(visualElapsed/95)%8},s.now+visualElapsed);
 }
 drawBoarded();
 if(s.panic){ctx.fillStyle='rgba(126,18,14,'+(.05+.06*Math.abs(Math.sin(s.now/190)))+')';ctx.fillRect(0,0,960,540);}
 if(s.threatProgress>.8){ctx.strokeStyle='rgba(190,54,42,'+(.2+.28*Math.sin(s.now/95)**2)+')';ctx.lineWidth=8;ctx.strokeRect(0,0,960,540);}
}
function setView(view){
 if(paused)return;
 if(engine.look(view)){cancelKeyDrag();snapshot=engine.snapshot();selected=snapshot.selectedKey;updateUi(true);sound.tone('head');}
}
// The primary control is a physical drag from a fanned, overlapping keyring
// into the actual lock. Clicking/keyboard selection remains an accessibility
// fallback, not the main interaction.
function clearKeyGhost(){
 ghostKey?.remove();ghostKey=null;
 dom.lock.classList.remove('receiving');
}
function moveKeyGhost(x,y){
 if(!ghostKey)return;
 ghostKey.style.left=(x-43)+'px';ghostKey.style.top=(y-28)+'px';
}
function cancelKeyDrag(){
 if(keyDrag){keyDrag.button.dataset.dragged='1';keyDrag=null;}
 clearKeyGhost();
}
function beginKeyDrag(ev,key,button){
 if(paused||!running||snapshot.phase!=='boarding'||snapshot.view!=='keys'||
    snapshot.insertedKey!==null||ev.button>0||keyDrag)return;
 ev.preventDefault();
 keyDrag={key,button,start:{x:ev.clientX,y:ev.clientY},moved:false};
 try{button.setPointerCapture(ev.pointerId);}catch{}
 ghostKey=document.createElement('div');
 ghostKey.className='held-key';ghostKey.innerHTML=keyShape(key);
 ghostKey.setAttribute('aria-hidden','true');document.body.append(ghostKey);
 moveKeyGhost(ev.clientX,ev.clientY);sound.tone('select');
}
window.addEventListener('pointermove',ev=>{
 if(!keyDrag)return;
 ev.preventDefault();
 const distance=Math.hypot(ev.clientX-keyDrag.start.x,ev.clientY-keyDrag.start.y);
 if(distance>9)keyDrag.moved=true;
 moveKeyGhost(ev.clientX,ev.clientY);
 dom.lock.classList.toggle('receiving',
  keyholderDropAccept({x:ev.clientX,y:ev.clientY},
   dom.lock.getBoundingClientRect(),keyDrag.start));
},{passive:false});
window.addEventListener('pointerup',ev=>{
 if(!keyDrag)return;
 const state=keyDrag;keyDrag=null;
 if(state.moved)state.button.dataset.dragged='1';
 const accepted=keyholderDropAccept({x:ev.clientX,y:ev.clientY},
  dom.lock.getBoundingClientRect(),state.start);
 clearKeyGhost();
 if(paused||snapshot.view!=='keys')return;
 if(accepted){
  if(engine.chooseKey(state.key.id)){
   selected=state.key.id;seatKey();
  }else logMessage('The lock is not ready for another key.',true);
 }else if(!state.moved&&engine.chooseKey(state.key.id)){
  selected=state.key.id;snapshot=engine.snapshot();updateUi(true);
 }else if(state.moved){
  sound.tone('wrong');logMessage('The key missed the cylinder. Grab it again.',true);
 }
});
window.addEventListener('pointercancel',cancelKeyDrag);
const buttons={};
function cancelHold(){if(holdTimer!==null){clearTimeout(holdTimer);holdTimer=null;}dom.insert.classList.remove('pressing');}
function seatKey(){
 cancelHold();
 if(paused||!selected)return;
 const ok=engine.insertKey();snapshot=engine.snapshot();selected=null;
 sound.tone(ok?'insert':snapshot.misses%3===0?'jam':'wrong');
 if(!ok)logMessage('Wrong blade profile — mechanical resistance. Try another cut.',true);
 else logMessage('Key seated. Turn it clockwise to engage the tumblers.');
 updateUi(true);
}
dom.insert.addEventListener('pointerdown',e=>{
 if(paused||dom.insert.disabled)return;e.preventDefault();dom.insert.setPointerCapture?.(e.pointerId);
 cancelHold();dom.insert.classList.add('pressing');holdStarted=performance.now();holdTimer=setTimeout(seatKey,220);
});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])dom.insert.addEventListener(ev,cancelHold);
// Keyboard activation is accessible without timing precision.
dom.insert.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&!dom.insert.disabled){e.preventDefault();seatKey();}});
dom.lock.addEventListener('pointerdown',e=>{
 if(paused||!snapshot.insertedKey||snapshot.view!=='keys')return;
 e.preventDefault();dom.lock.setPointerCapture?.(e.pointerId);turnStart=e.clientX;lastTurnX=e.clientX;lastTurnY=e.clientY;turnDown=true;
});
dom.lock.addEventListener('pointermove',e=>{
 if(paused||!turnDown||!snapshot.insertedKey)return;
 e.preventDefault();
 const dx=e.clientX-lastTurnX,dy=e.clientY-lastTurnY;
 lastTurnX=e.clientX;lastTurnY=e.clientY;
 const torque=keyholderTurnTorque(dx,dy,snapshot.turnAmount,snapshot.encounter.anomaly==='stiff-turn');
 if(torque>0){
  const completed=engine.turnKey(torque);snapshot=engine.snapshot();
  if(completed){sound.tone('turn');turnDown=false;logMessage(snapshot.armed?'Final key turned. Interlock armed! Look back and seal.':'Tumblers released. Reach for the next key.');}
  else if(performance.now()-lastStrain>165){sound.tone('strain');lastStrain=performance.now();}
  updateUi(completed);
 }
});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])dom.lock.addEventListener(ev,()=>{turnDown=false;});
function turnKeyboard(){if(!paused&&snapshot.insertedKey&&snapshot.view==='keys'){const done=engine.turnKey(.55);snapshot=engine.snapshot();if(done){sound.tone('turn');logMessage(snapshot.armed?'Interlock armed. Look back and seal.':'Tumbler released. Next key.');}updateUi(done);}}
dom.lock.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='Enter'){e.preventDefault();e.stopPropagation();turnKeyboard();}});
dom['look-hall'].onclick=()=>setView('hall');
dom['look-keys'].onclick=()=>setView('keys');
dom['close-door'].onclick=()=>{
 if(!paused&&engine.closeDoor()){snapshot=engine.snapshot();sound.tone('seal');logMessage('Magnetic locks release — steel doors sealing.');updateUi(true);}
};
dom['sound-toggle'].onclick=()=>{sound.setEnabled(!soundEnabled);dom['sound-toggle'].textContent=soundEnabled?'SOUND ON':'SOUND OFF';};
dom.pause.onclick=()=>{paused=!paused;sound.setPaused(paused);if(paused){cancelHold();turnDown=false;cancelKeyDrag();}lastFrame=performance.now();updateUi(true);logMessage(paused?'PAUSED — danger clock and all key controls stopped':'SIMULATION RESUMED');};
window.addEventListener('keydown',e=>{
 if(paused)return;
 if(e.repeat&&e.key.toLowerCase()==='q')return;
 if(e.key.toLowerCase()==='q'){e.preventDefault();setView(snapshot.view==='hall'?'keys':'hall');}
 if(e.key==='Escape'&&snapshot.view==='keys'){e.preventDefault();setView('hall');}
 if(e.key==='ArrowRight'&&snapshot.view==='keys'&&e.target!==dom.lock){e.preventDefault();turnKeyboard();}
 if(/^[1-5]$/.test(e.key)&&snapshot.view==='keys'){const k=snapshot.encounter.keys[Number(e.key)-1];if(k&&!paused&&engine.chooseKey(k.id)){selected=k.id;snapshot=engine.snapshot();sound.tone('select');updateUi(true);}}
 if(e.key.toLowerCase()==='c'&&snapshot.view==='hall'&&snapshot.armed){e.preventDefault();dom['close-door'].click();}
});
// Desktop first-person turning: horizontal mouse drag on the scene, while
// keys/lock/shift plaques keep exclusive pointer ownership.
let lookDrag=null;
dom.viewport.addEventListener('pointerdown',ev=>{
 if(paused||!running||ev.pointerType==='touch'||ev.button!==0||
    ev.target.closest('#machine,#shift-card,button'))return;
 lookDrag={x:ev.clientX,y:ev.clientY,view:snapshot.view};
});
window.addEventListener('pointerup',ev=>{
 if(!lookDrag)return;
 const dx=ev.clientX-lookDrag.x,dy=ev.clientY-lookDrag.y;
 const from=lookDrag.view;lookDrag=null;
 if(paused||Math.abs(dx)<66||Math.abs(dx)<=Math.abs(dy)*1.25)return;
 if(dx>0&&from==='hall')setView('keys');
 else if(dx<0&&from==='keys')setView('hall');
});
window.addEventListener('pointercancel',()=>{lookDrag=null;});
let gestureStart=null;
dom.viewport.addEventListener('touchstart',e=>{gestureStart=e.target.closest('#machine,#shift-card')?null:{x:e.touches[0]?.clientX??0,y:e.touches[0]?.clientY??0};},{passive:true});
dom.viewport.addEventListener('touchend',e=>{
 if(!gestureStart){return;}
 const dx=(e.changedTouches[0]?.clientX??0)-gestureStart.x,dy=(e.changedTouches[0]?.clientY??0)-gestureStart.y;
 if(Math.abs(dx)>95&&Math.abs(dx)>Math.abs(dy)*1.7){
  if(snapshot.view==='hall'&&dx>0)setView('keys');
  else if(snapshot.view==='keys'&&dx<0)setView('hall');
 }
 gestureStart=null;
},{passive:true});
function saveNextProgress(s){
 try{
  const nextStop=s.stop>=KEYHOLDER_STOPS_PER_LEVEL?1:s.stop+1;
  const nextLevel=s.stop>=KEYHOLDER_STOPS_PER_LEVEL?Math.min(KEYHOLDER_LEVEL_COUNT,s.level+1):s.level;
  localStorage.setItem(saveKey,JSON.stringify({schema:1,seed:s.seed,level:nextLevel,stop:nextStop,
   carry:{rescued:s.rescuedTotal,abandoned:s.abandonedTotal,mistakes:s.mistakesTotal,cleared:s.cleared,rescueDebt:s.rescueDebt,emergencyEscapes:s.emergencyEscapes}}));
 }catch{}
}
function showIntermission(title,description,actionLabel,action){
 running=false;sound.setPaused(true);dom['splash-title'].textContent=title;dom['splash-body'].textContent=description;
 dom.start.textContent=actionLabel;dom.splash.hidden=false;dom.start.onclick=action;
}
function advance(){
 if(showcase&&(snapshot.phase==='clear'||snapshot.phase==='failed')){
  engine=createKeyholderSession({seed:initialSeed,level:1,stop:1,showcase:true});
  snapshot=engine.snapshot();selected=null;panicPlayed=false;pendingOutcome=null;
  lastStep=0;lastHeartbeat=0;lastStrain=0;
  dom.viewport.classList.remove('breached','door-hit');
  for(const e of engine.drainEvents())handleEvent(e);
  dom.splash.hidden=true;paused=false;sound.setPaused(false);running=true;lastFrame=performance.now();
  updateUi(true);raf=requestAnimationFrame(frame);return;
 }
 if(snapshot.phase==='clear'){
  if(!showcase)saveNextProgress(snapshot);engine.nextFloor();snapshot=engine.snapshot();selected=null;panicPlayed=false;closingAnnounced=false;lastStep=0;lastHeartbeat=0;
  if(snapshot.phase==='complete'){
   showIntermission('FINAL DESCENT COMPLETE','Eight levels completed. People rescued: '+snapshot.rescuedTotal+'. The director can review this experimental route without changing the original campaigns.','RETURN TO TITLE',()=>{try{localStorage.removeItem(saveKey);}catch{};location.href='/';});
   return;
  }
  drawShift();
 }
 else if(snapshot.phase==='failed'){engine=createKeyholderSession({seed:snapshot.seed,level:snapshot.level,stop:snapshot.stop,carry:{rescued:snapshot.rescuedTotal,abandoned:snapshot.abandonedTotal,mistakes:snapshot.mistakesTotal,cleared:snapshot.cleared,rescueDebt:snapshot.rescueDebt,emergencyEscapes:snapshot.emergencyEscapes}});snapshot=engine.snapshot();selected=null;panicPlayed=false;drawShift();}
 else if(snapshot.phase==='complete'){try{localStorage.removeItem(saveKey);}catch{};location.href='/';return;}
 dom.splash.hidden=true;paused=false;running=true;lastFrame=performance.now();updateUi(true);raf=requestAnimationFrame(frame);
}
function handleEvent(e){
 switch(e.kind){
  case 'arrival':sound.tone('arrival');break;
  case 'board':sound.tone('board');break;
  case 'distant':sound.tone('distant');break;
  case 'hesitate':sound.tone('head');break;
  case 'steps':sound.tone('step');break;
  case 'panic':sound.panic();break;
  case 'sprint':sound.tone('rush');sound.panic(true);break;
  case 'near':sound.tone('near');break;
  case 'last-chance':sound.tone('near');break;
  case 'load-hold':sound.tone('strain');break;
  case 'load-ready':sound.tone('relay');sound.recorded('relay');break;
  case 'rush':sound.tone('rush');break;
  case 'breach':sound.tone('breach');sound.recorded('impact');break;
  case 'impact':sound.tone('impact');sound.recorded('impact');
   dom.viewport.classList.add('door-hit');break;
  case 'sealed':sound.tone('relay');sound.recorded('seal');break;
  case 'armed':sound.tone('relay');break;
 }
 logMessage(e.message,['panic','sprint','near','rush','breach','wrong','load-hold','load-ready'].includes(e.kind));
}
function frame(now){
 if(!running)return;
 const dt=lastFrame?Math.min(80,Math.max(0,now-lastFrame)):0;lastFrame=now;
 if(!paused&&!document.hidden){
  const before=snapshot.phase;
  snapshot=engine.tick(dt);
  for(const ev of engine.drainEvents())handleEvent(ev);
  sound.tension(snapshot.showcaseStage);
  if(snapshot.phase==='boarding'&&snapshot.threatProgress>.06){
   const gap=showcase
    ?(snapshot.showcaseStage==='uncertain'?590:snapshot.showcaseStage==='sprint'?180:snapshot.showcaseStage==='last-chance'?125:430)
    :480-270*snapshot.threatProgress;
   if(now-lastStep>gap){sound.tone('step');lastStep=now;}
  }
  if(!showcase||snapshot.showcaseStage!=='quiet'){
   const bpm=78+56*snapshot.threatProgress;
   if(now-lastHeartbeat>60000/bpm){sound.tone('pulse');lastHeartbeat=now;}
  }
  if(snapshot.phase==='failed'&&before!=='failed'){
   engine.look('hall');snapshot=engine.snapshot();
   dom.viewport.classList.add('breached');
   pendingOutcome={kind:'failed',at:now};
  }
  if(snapshot.phase==='clear'&&before!=='clear'){
   if(!showcase)saveNextProgress(snapshot);
   pendingOutcome={kind:'clear',at:now};
  }
  if(pendingOutcome&&now-pendingOutcome.at>=1100){
   const kind=pendingOutcome.kind;pendingOutcome=null;
   if(kind==='failed'){
    showIntermission('CONTAINMENT BREACH',
     'The hostile crossed the threshold before the steel doors sealed. The sound you heard was the lock giving way.',
     showcase?'REPLAY SHOWCASE':'RETRY LANDING',advance);
   }else{
    const remaining=snapshot.encounter.civilians.length-snapshot.boardedCount;
    const verdict=snapshot.quotaMet?'Extraction secured':'Extraction compromised';
    showIntermission(verdict.toUpperCase(),
     'Rescued '+snapshot.boardedCount+' people; abandoned '+remaining+'. '+
     (!snapshot.quotaMet?'The rescue quota was missed.':
       snapshot.log.some(e=>e.kind==='impact')?'The steel took the final impact.':
       'You sealed the cabin before the hostile reached the doors.'),
     showcase?'REPLAY SHOWCASE':'NEXT LANDING',advance);
   }
   return;
  }
  if(snapshot.phase==='complete'&&before!=='complete'){
   showIntermission('FINAL DESCENT COMPLETE','Campaign complete. People rescued: '+snapshot.rescuedTotal,
    'RETURN TO TITLE',advance);return;
  }
 }
 if(snapshot.view==='hall'||snapshot.phase==='failed')drawHall(pendingOutcome?.kind==='failed'?Math.max(0,now-pendingOutcome.at):0);
 if(now-lastUi>100){updateUi(false);lastUi=now;}
 raf=requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange',()=>{lastFrame=performance.now();if(document.hidden&&running&&!paused){paused=true;sound.setPaused(true);cancelHold();turnDown=false;cancelKeyDrag();updateUi(true);logMessage('AUTO-PAUSED — returned from background to resume');}});
async function start(){
 if(initialStarted)return;initialStarted=true;dom.start.disabled=true;dom.start.textContent='LOADING CHARACTER ATLASES…';
 sound.start();
 try{
  const [front,expansion]=await Promise.all([
   fetch('/art/front-registration.json').then(r=>{if(!r.ok)throw Error('Front cabin registration unavailable');return r.json();}),
   fetch('/art/hall-expansion.json').then(r=>r.ok?r.json():null).catch(()=>null)
  ]);
  artPlan=keyholderAssetPlan(front,expansion);
  const cabin=await Promise.all(artPlan.cabin.map(file=>loadImage(keyholderAssetURL(file)).then(im=>[file,im])));
  if(cabin.length!==4)throw Error('Required photographic cabin art unavailable');
  // Align the same photographic cabin/aperture/doors as the existing main game.
  const ap=artPlan.aperture;
  for(const [key,value] of Object.entries({'--ap-x':ap.x*100+'%','--ap-y':ap.y*100+'%','--ap-w':ap.w*100+'%','--ap-half':ap.w*50+'%','--ap-h':ap.h*100+'%'}))
   dom.viewport.style.setProperty(key,value);
  $('hallside').classList.add('registered');
  // Optional, separately delivered Keyhole-specific photo layers. Fail safely:
  // the approved Candidate 02 art stays playable if no Keyhole pack is present.
  customPlate=await loadKeyholePlate(fetch,loadImage);
  if(customPlate){
   const frameRect=normalizedKeyholeRect(customPlate.aperture,customPlate.w,customPlate.h);
   const indicator=normalizedKeyholeRect(customPlate.display,customPlate.w,customPlate.h);
   for(const [key,value] of Object.entries({
    '--ap-x':frameRect.x*100+'%','--ap-y':frameRect.y*100+'%',
    '--ap-w':frameRect.w*100+'%','--ap-half':frameRect.w*50+'%',
    '--ap-h':frameRect.h*100+'%',
    '--indicator-x':indicator.x*100+'%','--indicator-y':indicator.y*100+'%',
    '--indicator-w':indicator.w*100+'%','--indicator-h':indicator.h*100+'%'
   }))dom.viewport.style.setProperty(key,value);
   $('hallside').classList.add('keyhole-master');
   $('keyside').classList.add('keyhole-master');
   // Only previously verified local asset URLs are promoted to visual layers.
   $('hallside').style.setProperty('--keyhole-front','url("'+customPlate.front+'")');
   $('keyside').style.setProperty('--keyhole-side','url("'+customPlate.side+'")');
   dom['left-door'].style.setProperty('--keyhole-door','url("'+customPlate.left+'")');
   dom['right-door'].style.setProperty('--keyhole-door','url("'+customPlate.right+'")');
   updateUi(true);
  }
  const [a,p,images]=await Promise.all([
   loadCharacterAtlases('/art/characters/'),
   loadMutationArt('/art/mutations/').catch(()=>({})),
   Promise.all(artPlan.files.map(async file=>{
    try{return [file,await loadImage(keyholderAssetURL(file))];}
    catch(error){console.warn('Registered hall missing; will use another loaded hall:',file,error);return [file,null];}
   }))
  ]);
  atlases=a;parts=p;hallways=Object.fromEntries(images);
  if(!Object.values(hallways).some(Boolean))throw Error('No registered photographic hallway could be loaded');
  if(!atlases.doctor||!atlases['entity-nurse'])throw Error('Required walking atlases unavailable');
  ready=true;dom.splash.hidden=true;sound.setPaused(false);running=true;lastFrame=performance.now();selected=null;
  for(const e of engine.drainEvents())handleEvent(e);
  updateUi(true);raf=requestAnimationFrame(frame);
 }catch(error){sound.setPaused(true);initialStarted=false;dom.start.disabled=false;dom.start.textContent='RETRY LOAD';dom['splash-body'].textContent='Asset load failed: '+String(error?.message??error);console.error(error);}
}
dom.start.onclick=start;
updateUi(true);
