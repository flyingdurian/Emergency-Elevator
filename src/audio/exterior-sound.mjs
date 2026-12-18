import {noiseBand,finiteAudio} from './cue-parameters.mjs';
import {createDiscoveryTracker,disposalPan,discoveryStyle} from './inspection-cues.mjs';
import {createStructuralCueTracker} from './structural-cues.mjs';
import {createJamRattleTracker} from '../core/door-fault-atmosphere.mjs';
import {createCabinWitnessVoiceTracker} from '../core/cabin-witness-voice.mjs';
import {createPassingFloorTracker,createCabinMurmurTracker} from '../core/passing-floor-horror.mjs';
import {createVisiblePart4SoundTracker} from './visible-part4-sound.mjs';
import {spatialCue} from './spatial-cue.mjs';
import {createFoleyBank} from './foley-bank.mjs';
import {loadRecordedFoley} from './recorded-foley.mjs';
import {createPhysicalCues} from './physical-cues.mjs';
import {mechanicalMix} from './mechanical-mix.mjs';
import {createAudioLifecycle} from './audio-lifecycle.mjs';
import {loadCharacterVoices} from './character-voices.mjs';
// Original synthesized Foley and offline synthetic intercom. No music.
import {loadFloorVoice,createFloorVoice,voiceDistorted} from "./floor-voice.mjs";
export function createExteriorSound({volume=.48,contextFactory=()=>new (window.AudioContext||window.webkitAudioContext)()}={}){
 const structuralTracker=createStructuralCueTracker(),jamRattleTracker=createJamRattleTracker(),witnessVoiceTracker=createCabinWitnessVoiceTracker(),passingFloorTracker=createPassingFloorTracker(),murmurTracker=createCabinMurmurTracker(),part4Tracker=createVisiblePart4SoundTracker(),discoveryTracker=createDiscoveryTracker();let lastDiscovery=null;
 let ctx,master,limiter,ambient,ambientFilter,motor,motorGain,motorFilter,room,roomGain,noise,analyser,voiceBus,foleyBus,mechanicalBus,ambienceBus,ventGain,ballast,ballastGain,shaftGain,shaftFilter,traction,tractionGain,tractionFilter,hallGain,hallFilter,hallHumOsc,hallHumGain,lastMix,disposed=false,previous=null,lastPulse=-Infinity,lastBreathAt=-1e9;
 let voice=null,voiceError=null,lastAnnouncement=null,lastImpact=null,pleas=[],pleaError=null,lastPlea=null,characterVoices=null,characterVoiceError=null,playerSource=null;const activePleas=new Map();
 const active=new Set(),counts={},physical=createPhysicalCues(),lifecycle=createAudioLifecycle();let foley=null,lastFoley=null,foleyIndex=0,recordedFoley=null,recordedFoleyError=null;const seenPeeks=new Set();
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 // Guard the WebAudio boundary: one malformed optional transient must never
 // crash a player input or interrupt the elevator session.
 const safe=finiteAudio;
 const gain=v=>{const g=ctx.createGain();g.gain.value=safe(v);return g;};
 const filter=(type,f,q=.7)=>{const x=ctx.createBiquadFilter();x.type=type;x.frequency.value=Math.max(10,safe(f,440));x.Q.value=Math.max(.01,Math.min(18,safe(q,.7)));return x;};
 const pan=v=>{const p=ctx.createStereoPanner();p.pan.value=clamp(safe(v),-1,1);return p;};
 function smooth(p,v,t=.15){if(!Number.isFinite(v))return;p.cancelScheduledValues(ctx.currentTime);p.setTargetAtTime(v,ctx.currentTime,Math.max(.01,safe(t,.15)));}
 function cue(freqs,duration,level,position=0,delay=0,kind='metal'){
  if(!ctx||disposed||ctx.state!=='running')return;const t=ctx.currentTime+delay,g=gain(.0001),p=pan(position),nodes=[];
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,level),t+Math.min(.018,duration*.2));g.gain.exponentialRampToValueAtTime(.0001,t+duration);g.connect(p).connect(master);g.connect(roomGain);
  if(kind==='noise'){
   const source=ctx.createBufferSource();
   // Noise expects [center Hz, Q]. Some panel-click/witness callers supply
   // [[start Hz,end Hz]] (an oscillator-style pair). Previously that nested
   // array was written to AudioParam.frequency => NaN => throws on click.
   const band=noiseBand(freqs),f=filter('bandpass',band.hz,band.q);source.buffer=noise;source.loop=true;source.connect(f).connect(g);nodes.push(source,f);source.start(t,(ctx.currentTime*0.47)%1.5);source.stop(t+duration+.015);active.add(source);source.onended=()=>{active.delete(source);nodes.forEach(n=>n.disconnect());g.disconnect();p.disconnect();};
  }else{
   for(let i=0;i<freqs.length;i++){const [start,end]=Array.isArray(freqs[i])?freqs[i]:[freqs[i],freqs[i]*.92];const o=ctx.createOscillator(),part=gain(1/(i+1)/freqs.length);o.type='sine';o.frequency.setValueAtTime(Math.max(12,safe(start,440)),t);o.frequency.exponentialRampToValueAtTime(Math.max(12,safe(end,440)),t+duration);o.connect(part).connect(g);o.start(t);o.stop(t+duration+.015);nodes.push(o,part);active.add(o);o.onended=()=>{active.delete(o);o.disconnect();part.disconnect();if(i===freqs.length-1){g.disconnect();p.disconnect();}};}
  }
 }
 function playFoley(name,{gain:level=.1,pan:position=0,cutoff=6500,variant=0,reflection=.08,rate=1}={}){
  if(!ctx||!foley||disposed||ctx.state!=='running'||level<=0)return;
  const source=ctx.createBufferSource(),g=gain(Math.min(.48,level)),p=pan(position),f=filter('lowpass',Math.max(200,cutoff)),send=gain(Math.max(0,Math.min(.24,reflection))/.08);
  source.buffer=foley.get(name,variant);source.playbackRate.value=rate;source.connect(f).connect(g).connect(p).connect(foleyBus);p.connect(send).connect(roomGain);
  active.add(source);source.onended=()=>{active.delete(source);source.disconnect();f.disconnect();g.disconnect();p.disconnect();send.disconnect();};source.start();
  counts['foley-'+name]=(counts['foley-'+name]??0)+1;lastFoley={name,variant,source:foley.source(name,variant),pan:position,gain:level,cutoff,reflection,rate};
 }
 async function unlock(){
  if(disposed)throw Error('Audio disposed');if(!ctx){
   ctx=contextFactory();foley=createFoleyBank(ctx);noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);const d=noise.getChannelData(0);let n=1234567,b=0;for(let i=0;i<d.length;i++){n=(Math.imul(n,1664525)+1013904223)>>>0;const x=n/4294967296*2-1;b=.985*b+.015*x;d[i]=.48*x+2*b;}
   master=gain(volume);voiceBus=gain(.92);foleyBus=gain(.85);mechanicalBus=gain(.85);ambienceBus=gain(.8);for(const bus of [voiceBus,foleyBus,mechanicalBus,ambienceBus])bus.connect(master);limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-16;limiter.knee.value=10;limiter.ratio.value=12;limiter.attack.value=.004;limiter.release.value=.17;analyser=ctx.createAnalyser();analyser.fftSize=1024;master.connect(limiter).connect(analyser).connect(ctx.destination);
   room=ctx.createConvolver();const ir=ctx.createBuffer(2,Math.round(ctx.sampleRate*.65),ctx.sampleRate);for(let c=0;c<2;c++){let z=9876+c*179;const a=ir.getChannelData(c);for(let i=0;i<a.length;i++){z=(Math.imul(z,1664525)+1013904223)>>>0;a[i]=(z/4294967296*2-1)*Math.pow(1-i/a.length,3)*.14;}}room.buffer=ir;roomGain=gain(.08);roomGain.connect(room).connect(master);
   ambient=ctx.createBufferSource();ambient.buffer=noise;ambient.loop=true;ambientFilter=filter('lowpass',350);ventGain=gain(.055);ambient.connect(ambientFilter).connect(ventGain).connect(ambienceBus);ambient.start();
   motor=ctx.createBufferSource();motor.buffer=noise;motor.loop=true;motor.playbackRate.value=.72;motorFilter=filter('lowpass',120);motorGain=gain(0);motor.connect(motorFilter).connect(motorGain).connect(mechanicalBus);motor.start();
   const loop=(cutoff,bus,offset)=>{const source=ctx.createBufferSource(),f=filter('lowpass',cutoff),g=gain(0);source.buffer=noise;source.loop=true;source.connect(f).connect(g).connect(bus);source.start(0,offset);return [g,f];};
   [shaftGain,shaftFilter]=loop(300,mechanicalBus,1.3);[hallGain,hallFilter]=loop(1500,ambienceBus,2.2);
   ballast=ctx.createOscillator();ballast.type='triangle';ballast.frequency.value=120;ballastGain=gain(0);ballast.connect(filter('lowpass',340)).connect(ballastGain).connect(ambienceBus);ballast.start();hallHumOsc=ctx.createOscillator();hallHumOsc.type='triangle';hallHumOsc.frequency.value=90;hallHumGain=gain(0);hallHumOsc.connect(filter('lowpass',240)).connect(hallHumGain).connect(ambienceBus);hallHumOsc.start();
   traction=ctx.createOscillator();traction.type='triangle';traction.frequency.value=42;tractionFilter=filter('lowpass',160);tractionGain=gain(0);traction.connect(tractionFilter).connect(tractionGain).connect(mechanicalBus);traction.start();
  }await ctx.resume();if(!recordedFoley&&!recordedFoleyError){try{recordedFoley=await loadRecordedFoley(ctx,foley);}catch(e){recordedFoleyError=e.message;}}if(!voice&&!voiceError){try{voice=createFloorVoice(ctx,await loadFloorVoice(ctx),voiceBus);}catch(e){voiceError=e.message;}}if(!pleas.length&&!pleaError){try{const m=await fetch('/audio/patient-plea.json').then(r=>{if(!r.ok)throw Error('Missing plea manifest');return r.json();});pleas=await Promise.all(m.clips.map(async c=>ctx.decodeAudioData(await fetch('/audio/'+c.file).then(r=>{if(!r.ok)throw Error('Missing plea audio');return r.arrayBuffer();}))));}catch(e){pleaError=e.message;}}if(!characterVoices&&!characterVoiceError){try{characterVoices=await loadCharacterVoices(ctx);}catch(e){characterVoiceError=e.message;}}return ctx.state==='running';
 }
 function event(name,{position=0,enhanced=false,style='original'}={}){
  if(!ctx||disposed||ctx.state!=='running')return;counts[name]=(counts[name]??0)+1;
  if(['opening','closing','latch','motor-start','motor-stop'].includes(name))playFoley(name==='latch'?'latch':'rail',{gain:name==='latch'?.13:.065,variant:foleyIndex++%3,cutoff:2500});
  switch(name){
   case 'opening':cue([540,1.8],.48,.13,0,0,'noise');cue([[135,89],[281,221],[472,337]],.48,.10,.06);cue([1700,3],.10,.045,0,.37,'noise');break;
   case 'closing':cue([390,2.1],.34,.17,0,0,'noise');cue([[112,78],[241,190],[600,335]],.34,.11,-.06);break;
   case 'latch':cue([1400,1.8],.12,.19,0,0,'noise');cue([[72,35],[183,122],[515,279]],.25,.16);break;
   case 'drip':playFoley('drip',{gain:.038,pan:-.52,cutoff:2900,variant:foleyIndex++%3,reflection:.055});break;
   case 'creak':playFoley('hinge',{gain:.035,pan:.47,cutoff:1050,variant:foleyIndex++%3,rate:.76,reflection:.12});break;
   case 'cabin-structure-tick':playFoley('hinge',{gain:.019,pan:position,cutoff:820,variant:foleyIndex++%3,rate:.61,reflection:.09});break;
   case 'passing-floor-whisper':cue([630,1.9],.42,.038,position,0,'noise');cue([[108,69],[181,110]],.48,.030,position,.06);break;
   case 'passing-floor-glass-tap':cue([[340,190],[760,410]],.18,.038,position);cue([820,.9],.20,.026,position,.035,'noise');break;
   case 'passing-floor-light-recoil':cue([[480,650],[820,1140]],.20,.035,position);cue([1450,1.2],.14,.024,position,.03,'noise');break;
   case 'cabin-civilian-gasp':cue([790,1.5],.26,.040,position,0,'noise');cue([[260,175]],.25,.016,position,.06);break;
   case 'arrival':cue([ [880,879],[1760,1758],[2641,2638] ],.72,.14,.15);cue([[1320,1319]],.40,.035,.15,.015);break;
   case 'motor-start':cue([[85,125],[168,201]],.55,.08,0);cue([180,1.3],.62,.045,0,0,'noise');break;
   case 'motor-stop':cue([[105,36],[210,73]],.48,.10,0);cue([730,2.8],.16,.09,0,.14,'noise');break;
   case 'intercom-static':cue([1800,1.2],.23,.07,.38,.38,'noise');break;
   case 'intercom-call':cue([1050,1.9],.13,.052,.55);cue([1850,2.3],.16,.042,.55,.14,'noise');break;
   case 'intercom-response':cue([420,1.5],.44,.045,.62,0,'noise');cue([[950,760],[1120,620]],.42,.035,.62,.12);break;
   case 'panel-diagnostic':cue([[540,440],[900,710]],.24,.048,.45);break;
   case 'emergency-lamp':cue([1300,2],.08,.032,.4);break;
   case 'inspection-start':cue([[74,46],[123,79],[213,151]],1.25,.095,0);cue([580,1.4],.65,.037,0,.18,'noise');cue([[395,253],[527,333]],.75,.045,0,.48);break;
   case 'inspection-breath':cue([450,1.3],.6,.038,0,.05,'noise');cue([330,1.7],.7,.024,0,.65,'noise');break;
   case 'face-clasp-motion':cue([680,1.1],.23,.038,position,0,'noise');cue([[145,88],[230,115]],.28,.035,position,.035);cue([1120,1.7],.14,.024,position,.14,'noise');break;
   case 'rib-cavity-motion':cue([[132,83],[245,121]],.26,.035,position);cue([580,1.9],.32,.031,position,.08,'noise');playFoley('scratch',{gain:.024,pan:position,cutoff:850,variant:foleyIndex++%3,reflection:.10,rate:.65});break;
   case 'discovery':if(style==='organic'){cue([[250,84],[345,120]],.55,.066,position);cue([920,1.4],.35,.042,position,.04,'noise');}else if(style==='sharp'){cue([[680,380],[932,490],[1310,630]],.40,.060,position);cue([2100,2.2],.18,.037,position,0,'noise');}else{cue([[415,190],[622,290],[831,390]],.48,.070,0);cue([1850,2.2],.22,.045,0,0,'noise');}break;
   case 'inspection-reveal':cue([[211,145],[263,178],[311,202]],.65,.055,0);cue([970,2.2],.26,.035,0,0,'noise');break;
   case 'cabin-power-loss':cue([1450,1.8],.20,.08,0,0,'noise');cue([[108,32]],.35,.075);break;
   case 'ejection':if(enhanced){cue([780,1.6],.17,.047,position,0,'noise');cue([[185,67],[94,37]],.31,.085,position,.07);cue([480,1.8],.24,.037,position,.16,'noise');cue([[92,32]],.34,.06,position,.19);}else{cue([470,1.1],.42,.046,0,0,'noise');cue([[140,38]],.48,.06);}break;
   case 'panel-dead':cue([125,42],.10,.035);break;
   case 'panel-door-press':case 'panel-down-press':cue([[2600,1800]],.027,.038,.42);cue([1050,.9],.043,.023,.42,.012,'noise');break;
   case 'door-malfunction':cue([1150,3.8],.22,.12,.35,0,'noise');cue([[160,65],[315,117]],.37,.09,.35);break;
   case 'door-repair-press':cue([2200,2.4],.07,.045,.35,0,'noise');break;
   case 'door-repaired':cue([[245,420],[510,690]],.14,.05,.35);break;
   case 'jam-pressure-rattle':cue([[120,66],[340,190]],.22,.027,position);playFoley('hinge',{gain:.022,pan:position,cutoff:710,rate:.78,variant:foleyIndex++%3,reflection:.16});break;
   case 'heartbeat':cue([[57,32]],.16,.055);cue([[49,29]],.12,.034,0,.16);break;
   case 'relay':cue([2200,2],.06,.045,0,0,'noise');break;
  }
 }
 function impact(e,s){
  const q=spatialCue(e.side*24,s.cameraAngle,e.coupling),a=q.gain;
  lastImpact={kind:e.kind,pan:q.pan,gain:a,rear:q.rear,at:e.at};
  counts["impact-"+e.kind]=(counts["impact-"+e.kind]??0)+1;
  if(['tap','scratch','punch','headbang','ram'].includes(e.kind))playFoley(e.kind,{gain:.19*a,pan:q.pan,cutoff:q.rear?1100:3800,variant:(e.index??0)%3});
  if(e.kind==='tap'){cue([q.rear?850:2450,3],.12,.11*a,q.pan,0,'noise');cue([[1800,1300]],.15,.045*a,q.pan);}
  else if(e.kind==='scratch'){cue([q.rear?650:1750,2.4],.34,.062*a,q.pan,0,'noise');cue([[890,460]],.24,.016*a,q.pan);}
  else if(e.kind==='punch'){cue([[102,43],[230,115]],.25,.20*a,q.pan);cue([q.rear?480:1100,1.8],.14,.14*a,q.pan,0,'noise');}
  else if(e.kind==='headbang'){cue([[92,35],[185,77]],.29,.23*a,q.pan);cue([q.rear?420:980,1.4],.19,.13*a,q.pan,0,'noise');}
  else{cue([[67,25],[131,66],[282,143]],.46,.26*a,q.pan);cue([q.rear?400:850,1.3],.28,.17*a,q.pan,0,'noise');}
  if(e.strength>=.6){cue([[58,24],[128,55]],.32,.17*a*e.strength,q.pan);cue([q.rear?360:680,1.1],.19,.11*a,q.pan,.006,'noise');}
  cue([q.rear?650:2100,3],.24,.045*a,q.pan,.045,'noise');
 }
 function cancelPleas(){for(const source of activePleas.keys())try{source.stop();}catch{}activePleas.clear();}
 function distress(e,s){
  const q=spatialCue(e.lane*29,s.cameraAngle,1);
  if(e.type==='door-knock'){counts['civilian-knock']=(counts['civilian-knock']??0)+1;const strength=e.strength??1;cue([1050,2.5],.10,.075*q.gain*strength,q.pan,0,'noise');cue([[420,240]],.14,.045*q.gain*strength,q.pan);return;}
  const clips=e.appearance==='patient'?pleas:characterVoices?.roles.get(e.appearance);if(!clips?.length||activePleas.size>=2||[...activePleas.values()].some(v=>v.id===e.id))return;
  const source=ctx.createBufferSource(),f=filter('lowpass',1100),g=gain(.42*q.gain),p=pan(q.pan);
  source.buffer=clips[(e.variant??0)%clips.length];source.connect(f).connect(g).connect(p).connect(voiceBus);activePleas.set(source,{id:e.id,lane:e.lane,filter:f,gain:g,panner:p});source.onended=()=>{activePleas.delete(source);source.disconnect();f.disconnect();g.disconnect();p.disconnect();};source.start();
  counts['civilian-plea']=(counts['civilian-plea']??0)+1;lastPlea={pan:q.pan,gain:q.gain,at:e.at,appearance:e.appearance,variant:e.variant??0};
 }
 function playWitnessVoice(witness){
  // Existing identity-specific recorded civilian voice clips, not new generic
  // dialogue purporting to identify a hidden threat.
  const clips=characterVoices?.roles?.get(witness.role);
  if(!clips?.length||activePleas.size>=2){cue([620,.8],.19,.027,witness.position,0,'noise');return;}
  const source=ctx.createBufferSource(),f=filter('lowpass',1700),g=gain(.21),p=pan(witness.position);
  source.buffer=clips[0];source.connect(f).connect(g).connect(p).connect(voiceBus);
  active.add(source);
  source.onended=()=>{active.delete(source);source.disconnect();f.disconnect();g.disconnect();p.disconnect();};source.start();
  counts['cabin-witness-voice']=(counts['cabin-witness-voice']??0)+1;
 }
 function update(s,events=[]){
  if(!ctx||disposed||ctx.state!=='running')return;
  for(const e of events){if(['door-malfunction','door-repair-press','door-repaired','panel-dead','panel-door-press','panel-down-press'].includes(e.type))event(e.type);if(e.type==='inspection-start'){event('inspection-start');if(s.extendedWorld)event('inspection-breath');}if(e.type==='ejected'&&s.urgentInspection)event('ejection',{enhanced:!!s.tensionReview,position:s.tensionReview?disposalPan(s.inspectionLayout,e.id):0});if((e.type==='door-knock'||e.type==='door-plea')&&s.phase==='sealed'&&s.now-e.at<500)distress(e,s);if(e.type==='door-impact'&&s.now-e.at<500)impact(e,s);if(e.type==='arrival'){event('arrival');if(voice){const distorted=voiceDistorted(s.seed,e.floor,s.stage,s.stages,s.stress);if(distorted)event('intercom-static');lastAnnouncement=voice.speak(e.floor,distorted);counts.announcement=(counts.announcement??0)+1;if(distorted)counts.distorted=(counts.distorted??0)+1;}}if(e.type==='phase'){if(e.phase==='opening'||e.phase==='reopening')event('opening');else if(e.phase==='closing')event('closing');else if(e.phase==='sealed')event('latch');else if(e.phase==='descent'){if(!s.holdMode)event('latch');}}}
  for(const name of lifecycle.update(s,events))event(name);
  for(const tick of structuralTracker.update(s))event('cabin-structure-tick',{position:tick.index===0?-.72:.67});
  const rattle=jamRattleTracker.update(s);if(rattle)event('jam-pressure-rattle',{position:rattle.pan});
  for(const omen of passingFloorTracker.update(s)){event('passing-floor-whisper',{position:omen.pan});if(omen.kind==='near-glass'&&s.cameraAngle<85)event(s.operator?.lamp?'passing-floor-light-recoil':'passing-floor-glass-tap',{position:omen.pan});}
  const murmur=murmurTracker.update(s);if(murmur)event('cabin-civilian-gasp',{position:murmur.pan});
  const witness=witnessVoiceTracker.update(s);if(witness)playWitnessVoice(witness);
  for(const c of physical.update(s)){playFoley(c.material,{gain:c.gain*(c.kind==='step'?(s.enhancedBoarding?(c.boarding?.32:.23):.15):.24),pan:c.pan,cutoff:c.cutoff,variant:c.variant,reflection:c.reflection,rate:c.rate});counts['physical-'+c.kind]=(counts['physical-'+c.kind]??0)+1;if(c.boarding)counts['boarding-step']=(counts['boarding-step']??0)+1;}
  for(const r of s.runners??[]){if(!['peek-left','peek-right'].includes(r.motion?.entry))continue;const k=s.stage+':'+r.id;if(seenPeeks.has(k))continue;seenPeeks.add(k);counts['peripheral-emerge']=(counts['peripheral-emerge']??0)+1;const side=r.motion.entry==='peek-left'?-1:1;cue([520,1.6],.75,.045,side*.8,0,'noise');cue([[91,44]],.65,.032,side*.8);}
  if(s.urgentInspection){
   if(s.cabinPower<.5&&(previous?.cabinPower??1)>=.5)event('cabin-power-loss');
   if(s.inspectionBeat==='reveal'&&previous?.inspectionBeat!=='reveal')event('inspection-reveal');
  }
  const visibleAnomaly=(s.cameraAngle>=160||s.cabin.some(p=>p.clue&&p.publicReveal==='glimpse'))&&(!s.tensionReview||s.tension.blink<.15)&&s.cabin.some(p=>p.clue);
  const newlyVisible=s.tensionReview?discoveryTracker.update(s):[];
  if(s.extendedWorld&&(s.tensionReview?newlyVisible.length>0:visibleAnomaly&&!previous?.visibleAnomaly)){const style=s.roleIdle?discoveryStyle(s.cabin,newlyVisible):'original';event('discovery',{style});lastDiscovery={at:s.now,stage:s.stage,count:s.tensionReview?newlyVisible.length:1,style};}
  if(!['sealed','reopening','encounter','closing'].includes(s.phase))cancelPleas();
  else for(const v of activePleas.values()){const q=spatialCue(v.lane*29,s.cameraAngle,1);smooth(v.filter.frequency,(1100+5400*s.doorProgress)*(q.rear?.64:1),.12);smooth(v.panner.pan,q.pan,.12);smooth(v.gain.gain,.42*q.gain,.12);}
  const travelling=s.phase==='descent'&&!s.departurePending,travel=s.travel,velocity=travel?Math.sin(Math.PI*travel.progress):0;
  lastMix=mechanicalMix(s);smooth(ventGain.gain,lastMix.ventilation,.20);smooth(ballastGain.gain,lastMix.ballast,.20);smooth(hallHumGain.gain,lastMix.hallHum??0,.24);smooth(hallHumOsc.frequency,lastMix.hallHumHz??90,.25);smooth(shaftGain.gain,lastMix.shaft,.16);smooth(shaftFilter.frequency,lastMix.shaftCutoff,.16);smooth(tractionGain.gain,lastMix.motor,.18);smooth(traction.frequency,lastMix.motorHz,.16);smooth(tractionFilter.frequency,lastMix.motorCutoff,.18);smooth(hallGain.gain,lastMix.hallway,.18);smooth(hallFilter.frequency,lastMix.hallCutoff,.18);
  const near=travel?Math.max(0,...travel.portals.map(p=>1-Math.abs(p.offsetY)/1.0)):0;
  if(previous?.phase!==s.phase||Math.abs((previous?.doorProgress??0)-s.doorProgress)>.03||travelling){
   smooth(ambientFilter.frequency,travelling?170+near*400:lastMix.ventCutoff,.12);
   smooth(motorGain.gain,travelling?.07+.105*velocity:0,.20);
   smooth(motorFilter.frequency,travelling?75+80*velocity:75,.22);
   smooth(motor.playbackRate,travelling?.58+.21*velocity:.58,.25);
  }
  const t=ctx.currentTime;
  if(s.phase==='descent'&&s.cameraAngle>=160&&s.now-(lastBreathAt??-1e9)>3200){lastBreathAt=s.now;event('inspection-breath');}
  const living=s.tensionReview&&s.tension&&['opening','encounter','sealed','closing','reopening','descent','door-fault'].includes(s.phase);
  if(living&&t-lastPulse>=60/Math.max(64,s.tension.bpm)){lastPulse=t;event('heartbeat');}
  if(!s.tensionReview&&s.crowdMode&&s.phase==='descent'&&s.cameraAngle>0&&t-lastPulse>1.05-.38*s.stress){lastPulse=t;cue([[57,32]],.16,.045*s.stress);cue([[49,29]],.12,.03*s.stress,0,.18);}
  if(s.crowdMode)smooth(ambientFilter.frequency,s.cameraAngle>0?240:travelling?280:230+1800*s.doorProgress,.25);

  previous={phase:s.phase,doorProgress:s.doorProgress,cabinPower:s.cabinPower,inspectionBeat:s.inspectionBeat,visibleAnomaly,heartbeatBpm:s.tension?.bpm};
 }
 // Only trigger from modules that were actually rendered. No nature or concealed mask reads.
 function visibleMutation(s,art){if(!ctx||ctx.state!=='running'||disposed)return;for(const cue of part4Tracker.update(s,art,ctx.currentTime))event(cue.sound,{position:cue.position});}
 function cancelPlayer(){if(playerSource){try{playerSource.stop();}catch{}playerSource=null;}}
 function playerDialogue(index){const b=characterVoices?.player.get(index);if(!b||!ctx||ctx.state!=='running'||disposed)return false;cancelPlayer();const source=ctx.createBufferSource(),g=gain(.62);source.buffer=b;source.connect(g).connect(voiceBus);playerSource=source;source.onended=()=>{source.disconnect();g.disconnect();if(playerSource===source)playerSource=null;};source.start();counts['player-dialogue']=(counts['player-dialogue']??0)+1;return true;}
 function setVolume(v){volume=clamp(Number(v)||0,0,1);if(ctx&&!disposed)smooth(master.gain,volume,.08);}
 function reset(){structuralTracker.reset();jamRattleTracker.reset();witnessVoiceTracker.reset();passingFloorTracker.reset();murmurTracker.reset();part4Tracker.reset();discoveryTracker.reset();lastDiscovery=null;cancelPlayer();physical.reset();lifecycle.reset();lastPulse=-Infinity;lastBreathAt=-1e9;foleyIndex=0;for(const source of active)try{source.stop();}catch{}active.clear();lastFoley=null;lastMix=null;seenPeeks.clear();cancelPleas();lastPlea=null;voice?.cancel();lastAnnouncement=null;lastImpact=null;previous=null;if(ctx&&!disposed){for(const g of [motorGain,shaftGain,tractionGain,hallGain,hallHumGain])smooth(g.gain,0,.05);}}
 function inspect(){if(!analyser)return {state:'locked',counts:{...counts},peak:0};const samples=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(samples);return {state:ctx.state,counts:{...counts},peak:Math.max(...samples.map(Math.abs)),voiceReady:!!voice,voiceError,lastAnnouncement,lastImpact,lastDiscovery,foleyReady:!!foley,foleyCached:foley?.size??0,lastFoley,recordedFoley:recordedFoley?.loaded??[],recordedFoleyErrors:recordedFoley?.errors??[],recordedFoleyError,mix:lastMix,activeOneShots:active.size,pleaReady:pleas.length===2,pleaError,lastPlea,characterVoiceRoles:characterVoices?[...characterVoices.roles.keys()]:[],playerVoiceLines:characterVoices?[...characterVoices.player.keys()]:[],characterVoiceErrors:characterVoices?.errors??[],characterVoiceError};}
 async function dispose(){disposed=true;cancelPlayer();cancelPleas();voice?.cancel();if(!ctx)return;for(const o of active)try{o.stop();}catch{}await ctx.close();}
 // Director-only isolated dispatch through the actual contact handlers. No live state changes.
 function reviewContact(name,{lane=0,rear=false,variant=0}={}){if(!ctx||disposed||ctx.state!=='running')return false;const s={cameraAngle:rear?180:0},kind=name.slice(7);
  if(name.startsWith('impact-')&&['tap','scratch','punch','headbang','ram'].includes(kind)){impact({kind,side:clamp(lane,-1,1),coupling:1,strength:.72,index:variant,at:0},s);return true;}
  if(name==='civilian-knock'||name==='patient-plea'){distress({type:name==='civilian-knock'?'door-knock':'door-plea',appearance:'patient',id:'director-review',lane:clamp(lane,-1,1),variant,at:0},s);return true;}return false;
 }
 return {unlock,update,event,setVolume,inspect,dispose,reset,playerDialogue,reviewContact,visibleMutation,heartbeatPhase:()=>ctx&&Number.isFinite(lastPulse)?Math.max(0,(ctx.currentTime-lastPulse)/(60/Math.max(64,previous?.heartbeatBpm??106))):null};
}
