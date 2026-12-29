import {noiseBand,finiteAudio} from './cue-parameters.mjs';
import {createDiscoveryTracker,disposalPan,discoveryStyle} from './inspection-cues.mjs';
import {createStructuralCueTracker} from './structural-cues.mjs';
import {createJamRattleTracker} from '../core/door-fault-atmosphere.mjs';
import {createCabinWitnessVoiceTracker} from '../core/cabin-witness-voice.mjs';
import {createPassingFloorTracker,createCabinMurmurTracker} from '../core/passing-floor-horror.mjs';
import {createVisiblePart4SoundTracker} from './visible-part4-sound.mjs';
import {spatialCue} from './spatial-cue.mjs';
import {createFoleyBank} from './foley-bank.mjs';
import {createCatalogBank} from './catalog-bank.mjs';
import {catalogEntry} from './sound-catalog.mjs';
import {loadRecordedFoley} from './recorded-foley.mjs';
import {createPhysicalCues} from './physical-cues.mjs';
import {mechanicalMix} from './mechanical-mix.mjs';
import {createAudioLifecycle} from './audio-lifecycle.mjs';
import {loadCharacterVoices} from './character-voices.mjs';
// Original synthesized Foley and offline synthetic intercom. No music.
import {loadFloorVoice,createFloorVoice,voiceDistorted} from "./floor-voice.mjs";
import {loadPaConfig,goingDownVariant,arrivalLine,hallVoiceKey} from "./pa-announcements.mjs";
import {cascadeStage} from "../core/cascade-blackout.mjs";
export function createExteriorSound({volume=.48,beds=true,audition=false,contextFactory=()=>new (window.AudioContext||window.webkitAudioContext)()}={}){
 const structuralTracker=createStructuralCueTracker(),jamRattleTracker=createJamRattleTracker(),witnessVoiceTracker=createCabinWitnessVoiceTracker(),passingFloorTracker=createPassingFloorTracker(),murmurTracker=createCabinMurmurTracker(),part4Tracker=createVisiblePart4SoundTracker(),discoveryTracker=createDiscoveryTracker();let lastDiscovery=null;const seenMutations=new Set();let lastWeatherAt=-1e9,lastCabinMimicAt=-1e9,lastRevealKey='';
 let ctx,master,limiter,previewFilter,previewGain,previewSpace='full',ambient,ambientFilter,motor,motorGain,motorFilter,room,roomGain,noise,analyser,voiceBus,foleyBus,mechanicalBus,ambienceBus,ventGain,ballast,ballastGain,shaftGain,shaftFilter,traction,tractionGain,tractionFilter,hallGain,hallFilter,hallHumOsc,hallHumGain,lastMix,catalog=null,hallBed=null,hallBedId=null,disposed=false,previous=null,lastPulse=-Infinity,lastBreathAt=-1e9,lastMonsterAt=-1e9,lastTurnHeart=-1,lastFireAt=-1e9,lastThreatAt=-1e9,hushed=false;
 let voice=null,voiceError=null,lastAnnouncement=null,lastImpact=null,pleas=[],pleaError=null,lastPlea=null,characterVoices=null,characterVoiceError=null,playerSource=null,lastCabinTalkAt=-1e9,paConfig=null;const activePleas=new Map(),lineCursor={};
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
  if(catalog?.play('foley-'+name,{space:'dry',gain:level,pan:position}))return;
  const source=ctx.createBufferSource(),g=gain(Math.min(.48,level)),p=pan(position),f=filter('lowpass',Math.max(200,cutoff)),send=gain(Math.max(0,Math.min(.24,reflection))/.08);
  source.buffer=foley.get(name,variant);source.playbackRate.value=rate;source.connect(f).connect(g).connect(p).connect(foleyBus);p.connect(send).connect(roomGain);
  active.add(source);source.onended=()=>{active.delete(source);source.disconnect();f.disconnect();g.disconnect();p.disconnect();send.disconnect();};source.start();
  counts['foley-'+name]=(counts['foley-'+name]??0)+1;lastFoley={name,variant,source:foley.source(name,variant),pan:position,gain:level,cutoff,reflection,rate};
 }
 async function unlock(){
  if(disposed)throw Error('Audio disposed');if(!ctx){
   ctx=contextFactory();foley=createFoleyBank(ctx);noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);const d=noise.getChannelData(0);let n=1234567,b=0;for(let i=0;i<d.length;i++){n=(Math.imul(n,1664525)+1013904223)>>>0;const x=n/4294967296*2-1;b=.985*b+.015*x;d[i]=.48*x+2*b;}
   master=gain(volume);voiceBus=gain(.92);foleyBus=gain(.85);mechanicalBus=gain(.85);ambienceBus=gain(.8);for(const bus of [voiceBus,foleyBus,mechanicalBus,ambienceBus])bus.connect(master);limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-16;limiter.knee.value=10;limiter.ratio.value=12;limiter.attack.value=.004;limiter.release.value=.17;analyser=ctx.createAnalyser();analyser.fftSize=1024;if(audition){previewFilter=ctx.createBiquadFilter();previewGain=gain(1);master.connect(previewFilter).connect(previewGain).connect(limiter);}else master.connect(limiter);limiter.connect(analyser).connect(ctx.destination);applyPreviewSpace();
   room=ctx.createConvolver();const ir=ctx.createBuffer(2,Math.round(ctx.sampleRate*.65),ctx.sampleRate);for(let c=0;c<2;c++){let z=9876+c*179;const a=ir.getChannelData(c);for(let i=0;i<a.length;i++){z=(Math.imul(z,1664525)+1013904223)>>>0;a[i]=(z/4294967296*2-1)*Math.pow(1-i/a.length,3)*.14;}}room.buffer=ir;roomGain=gain(.08);roomGain.connect(room).connect(master);
   ambient=ctx.createBufferSource();ambient.buffer=noise;ambient.loop=true;ambientFilter=filter('lowpass',350);ventGain=gain(beds?.055:0);ambient.connect(ambientFilter).connect(ventGain).connect(ambienceBus);ambient.start();
   motor=ctx.createBufferSource();motor.buffer=noise;motor.loop=true;motor.playbackRate.value=.72;motorFilter=filter('lowpass',120);motorGain=gain(0);motor.connect(motorFilter).connect(motorGain).connect(mechanicalBus);motor.start();
   const loop=(cutoff,bus,offset)=>{const source=ctx.createBufferSource(),f=filter('lowpass',cutoff),g=gain(0);source.buffer=noise;source.loop=true;source.connect(f).connect(g).connect(bus);source.start(0,offset);return [g,f];};
   [shaftGain,shaftFilter]=loop(300,mechanicalBus,1.3);[hallGain,hallFilter]=loop(1500,ambienceBus,2.2);
   ballast=ctx.createOscillator();ballast.type='triangle';ballast.frequency.value=120;ballastGain=gain(0);ballast.connect(filter('lowpass',340)).connect(ballastGain).connect(ambienceBus);ballast.start();hallHumOsc=ctx.createOscillator();hallHumOsc.type='triangle';hallHumOsc.frequency.value=90;hallHumGain=gain(0);hallHumOsc.connect(filter('lowpass',240)).connect(hallHumGain).connect(ambienceBus);hallHumOsc.start();
   traction=ctx.createOscillator();traction.type='triangle';traction.frequency.value=42;tractionFilter=filter('lowpass',160);tractionGain=gain(0);traction.connect(tractionFilter).connect(tractionGain).connect(mechanicalBus);traction.start();
  }await ctx.resume();if(!catalog){catalog=createCatalogBank(ctx,master);try{await catalog.load();}catch{}}if(!recordedFoley&&!recordedFoleyError){try{recordedFoley=await loadRecordedFoley(ctx,foley);}catch(e){recordedFoleyError=e.message;}}if(!voice&&!voiceError){try{voice=createFloorVoice(ctx,await loadFloorVoice(ctx),voiceBus);}catch(e){voiceError=e.message;}}if(!paConfig){try{paConfig=await loadPaConfig();}catch{paConfig=null;}}if(!pleas.length&&!pleaError){try{const m=await fetch('/audio/patient-plea.json').then(r=>{if(!r.ok)throw Error('Missing plea manifest');return r.json();});pleas=await Promise.all(m.clips.map(async c=>ctx.decodeAudioData(await fetch('/audio/'+c.file).then(r=>{if(!r.ok)throw Error('Missing plea audio');return r.arrayBuffer();}))));}catch(e){pleaError=e.message;}}if(!characterVoices&&!characterVoiceError){try{characterVoices=await loadCharacterVoices(ctx);}catch(e){characterVoiceError=e.message;}}return ctx.state==='running';
 }
 function event(name,{position=0,enhanced=false,style='original',gain:level=1}={}){
  if(!ctx||disposed||ctx.state!=='running')return;counts[name]=(counts[name]??0)+1;
  if(catalog?.play(name,{space:catalogEntry(name)?.space??'dry',gain:level,pan:position}))return;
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
   case 'descent-bing':cue([[659,658],[988,986]],.62,.07,.12);cue([[1318,1316]],.28,.02,.12,.02);break;
   case 'motor-start':cue([[85,125],[168,201]],.55,.08,0);cue([180,1.3],.62,.045,0,0,'noise');break;
   case 'motor-stop':cue([[105,36],[210,73]],.48,.10,0);cue([730,2.8],.16,.09,0,.14,'noise');break;
   case 'intercom-static':cue([1800,1.2],.23,.07,.38,.38,'noise');break;
   case 'intercom-call':cue([1050,1.9],.13,.052,.55);cue([1850,2.3],.16,.042,.55,.14,'noise');break;
   case 'intercom-response':cue([420,1.5],.44,.045,.62,0,'noise');cue([[950,760],[1120,620]],.42,.035,.62,.12);break;
   case 'panel-diagnostic':cue([[540,440],[900,710]],.24,.048,.45);break;
   case 'emergency-lamp':cue([1300,2],.08,.032,.4);break;
   case 'inspection-start':cue([[74,46],[123,79],[213,151]],1.25,.095,0);cue([580,1.4],.65,.037,0,.18,'noise');cue([[395,253],[527,333]],.75,.045,0,.48);break;
   case 'inspection-breath':cue([240,1.15],.85,.12+.16*Math.max(0,Math.min(1,level)),0,0,'noise');cue([140,1.5],1.05,.08+.12*Math.max(0,Math.min(1,level)),0,.5,'noise');break;
   case 'face-clasp-motion':cue([680,1.1],.23,.038,position,0,'noise');cue([[145,88],[230,115]],.28,.035,position,.035);cue([1120,1.7],.14,.024,position,.14,'noise');break;
   case 'rib-cavity-motion':cue([[132,83],[245,121]],.26,.035,position);cue([580,1.9],.32,.031,position,.08,'noise');playFoley('scratch',{gain:.024,pan:position,cutoff:850,variant:foleyIndex++%3,reflection:.10,rate:.65});break;
   case 'discovery':cue([[92,48],[140,74]],.7,.11,position);cue([180,1.6],.45,.06,position,0,'noise');if(style==='sharp')cue([[740,520]],.28,.04,position,.05);else cue([[310,220]],.32,.045,position,.08);break;
   case 'inspection-reveal':cue([[78,42],[118,63]],.82,.18,0);cue([140,1.8],.5,.10,0,0,'noise');cue([[220,180]],.36,.07,0,.12);break;
   case 'mutation-bone-snap':cue([380,.55],.08,.11,position,0,'noise');cue([[160,62],[84,34]],.18,.12,position);cue([1400,2.1],.04,.05,position,.015,'noise');break;
   case 'mutation-torso-rip':cue([220,1.4],.28,.12,position,0,'noise');cue([[90,40],[140,55]],.32,.10,position,.04);cue([680,1.8],.16,.06,position,.08,'noise');break;
   case 'mutation-screech':cue([[1180,420],[1760,510]],.42,.16,position);cue([2400,1.8],.18,.08,position,0,'noise');break;
   case 'mutation-bone-crack':cue([[210,90],[340,120]],.16,.11,position);cue([900,2.2],.08,.05,position,0,'noise');break;
   case 'mutation-fog-shift':cue([[70,36],[110,48]],.55,.10,position);cue([480,1.5],.40,.06,position,0,'noise');cue([[190,80]],.28,.05,position,.12);break;
   case 'mimic-cabin-snap':cue([260,.7],.10,.10,position,0,'noise');cue([[120,48],[70,28]],.26,.11,position,.03);cue([980,1.6],.12,.05,position,.06,'noise');break;
   case 'mimic-jumpscare':cue([[980,220],[1460,280]],.48,.28,0);cue([2200,1.5],.22,.14,0,0,'noise');cue([[80,32]],.36,.16);break;
   case 'mimic-flicker-reveal':cue([[64,28],[96,40]],.46,.18,0);cue([720,1.3],.28,.10,0,0,'noise');cue([[180,70]],.22,.08,0,.08);break;
   case 'weather-exhaust':cue([420,1.3],.55,.035,position,0,'noise');cue([180,.8],.48,.02,position,.04,'noise');break;
   case 'weather-leak':cue([1400,2.4],.08,.03,position,0,'noise');cue([[620,280]],.12,.02,position,.02);break;
   case 'cabin-power-loss':cue([1450,1.8],.20,.08,0,0,'noise');cue([[108,32]],.35,.075);break;
   case 'ejection':if(enhanced){cue([780,1.6],.17,.047,position,0,'noise');cue([[185,67],[94,37]],.31,.085,position,.07);cue([480,1.8],.24,.037,position,.16,'noise');cue([[92,32]],.34,.06,position,.19);}else{cue([470,1.1],.42,.046,0,0,'noise');cue([[140,38]],.48,.06);}break;
   case 'panel-dead':cue([125,42],.10,.035);break;
   case 'panel-door-press':cue([[1680,920]],.09,.09,.25);cue([1500,1.1],.07,.045,.25,0,'noise');break;
   case 'panel-down-press':cue([[240,110]],.16,.12,-.2);cue([180,1.5],.12,.06,-.2,0,'noise');break;
   case 'door-malfunction':cue([1150,3.8],.22,.12,.35,0,'noise');cue([[160,65],[315,117]],.37,.09,.35);break;
   case 'uncanny-snap':cue([380,.55],.08,.09,0,0,'noise');cue([[160,62],[84,34]],.18,.1);cue([1400,2.1],.04,.04,0,.015,'noise');break;
   case 'door-repair-press':cue([2200,2.4],.07,.045,.35,0,'noise');break;
   case 'door-repaired':cue([[245,420],[510,690]],.14,.05,.35);break;
   case 'jam-pressure-rattle':cue([[120,66],[340,190]],.22,.027,position);playFoley('hinge',{gain:.022,pan:position,cutoff:710,rate:.78,variant:foleyIndex++%3,reflection:.16});break;
   case 'heartbeat':cue([[62,34]],.2,.045+.055*Math.max(0,Math.min(1.4,level)));cue([[54,30]],.16,.03+.04*Math.max(0,Math.min(1.4,level)),0,.15);break;
   case 'heartbeat-turn':cue([[96,58]],.34,.42);cue([[64,36]],.46,.36,0,.13);cue([120,.9],.16,.1,0,.02,'noise');break;
   case 'relay':cue([2200,2],.06,.045,0,0,'noise');break;
   case 'still-there':cue([180,1.1],.22,.04,0,0,'noise');cue([[90,40]],.18,.03);break;
   case 'door-panic':cue([980,2.2],.12,.09,0,0,'noise');cue([[380,190]],.16,.05);cue([240,.7],.22,.035,0,.04,'noise');break;
   case 'civilian-leave':cue([420,1.4],.28,.04,0,0,'noise');cue([[160,90]],.34,.03,0,.08);break;
   case 'civilian-gone':cue([280,.9],.4,.022,0,0,'noise');break;
   case 'linger-return':cue([140,1.2],.2,.05,0,0,'noise');cue([[70,36]],.26,.04);break;
   case 'linger-peek':
   case 'anti-turtle-peek':cue([[38,16],[76,30]],.62,.30);cue([1280,2.2],.28,.18,0,0,'noise');cue([210,.55],.42,.14,0,.03,'noise');cue([2650,3.6],.09,.16,0,.01,'noise');cue([640,.8],.18,.08,0,.06,'noise');break;
   case 'anti-turtle-scream':cue([[1180,340],[1760,410]],.62,.34);cue([2800,1.6],.28,.20,0,0,'noise');cue([[740,190]],.48,.16,0,.03);cue([3600,3.2],.10,.14,0,.01,'noise');cue([190,.7],.36,.10,0,.05,'noise');break;
   case 'linger-blackout':cue([[48,18],[92,28]],.62,.38);cue([1400,2.4],.18,.16,0,0,'noise');cue([[36,14]],.88,.28);break;
   case 'linger-reveal':
   case 'anti-turtle-reveal':cue([[38,72],[76,118]],.46,.32);cue([980,1.4],.22,.14,0,0,'noise');cue([[160,.8]],.28,.10,0,.08);cue([1900,2.4],.10,.08,0,.04,'noise');break;
   case 'hostile-present':cue([[55,22],[110,40]],.46,.22);cue([160,.6],.28,.1,0,0,'noise');break;
   case 'hostile-clear':cue([[520,180],[780,240]],.22,.08);cue([1400,1.6],.16,.05,0,.04,'noise');break;
  }
 }
 function deathSting(role){if(role&&playCatalogLine('death-'+role,{space:'dry',gain:1}))return;cue([[55,40],[82,48]],.7,.55);cue([140,1.6],.55,.4,0,.05,'noise');}
 function impact(e,s){
  const q=spatialCue(e.side*24,s.cameraAngle,e.coupling),a=q.gain;
  // The real glass hit causes a visible civilian to catch their breath.
  // Select by publicly visible appearance and proximity, never hidden truth.
  if(e.strength>=.55&&['punch','ram','headbang','heavy','heavier'].includes(e.kind)&&s.cameraAngle<85){
   const witness=[...(s.runners??[]),...(s.heldActors??[])].filter(r=>r.appearance&&!r.appearance.startsWith('entity-')&&!r.contact&&r.distance<=1.5)
    .sort((u,v)=>u.distance-v.distance)[0];
   if(witness){const wp=spatialCue((witness.lane??0)*24,s.cameraAngle,e.coupling).pan;
    playFoley('breath',{gain:.078*a,pan:wp,cutoff:q.rear?780:1700,rate:1.32,variant:(e.index??0)%3,reflection:.13});
    counts['glass-civilian-brace']=(counts['glass-civilian-brace']??0)+1;
   }
  }
  if(e.appearance)playCatalogLine('attack-'+e.appearance,{space:'behind-door',gain:Math.max(.45,a),pan:q.pan});
  if(catalog?.play('impact-'+e.kind,{space:s.doorProgress<.2?'behind-door':'dry',gain:a,pan:q.pan})){counts['impact-'+e.kind]=(counts['impact-'+e.kind]??0)+1;lastImpact={kind:e.kind,pan:q.pan,gain:a,rear:q.rear,at:e.at};return;}
  lastImpact={kind:e.kind,pan:q.pan,gain:a,rear:q.rear,at:e.at};
  counts["impact-"+e.kind]=(counts["impact-"+e.kind]??0)+1;
  if(['tap','scratch','punch','headbang','ram'].includes(e.kind))playFoley(e.kind,{gain:.19*a,pan:q.pan,cutoff:q.rear?1100:3800,variant:(e.index??0)%3});
  if(e.kind==='tap'){cue([q.rear?850:2450,3],.12,.11*a,q.pan,0,'noise');cue([[1800,1300]],.15,.045*a,q.pan);}
  else if(e.kind==='scratch'){cue([q.rear?650:1750,2.4],.34,.062*a,q.pan,0,'noise');cue([[890,460]],.24,.016*a,q.pan);}
  else if(e.kind==='ram'){
   // Existing heavy-body Foley and a delayed steel-frame rebound remain on
   // the same public impact beat; preserve stereo wall occlusion and budgets.
   cue([[58,27],[108,47],[238,97]],.42,.29*a,q.pan);
   cue([q.rear?260:770,1.1],.30,.13*a,q.pan,0,'noise');
   cue([[305,105],[610,230]],.40,.062*a,q.pan,.11);
   playFoley('hinge',{gain:.075*a,pan:q.pan,cutoff:q.rear?670:1700,rate:.73,variant:(e.index??0)%3});
  }
  else if(e.kind==='punch'){cue([[102,43],[230,115]],.25,.20*a,q.pan);cue([q.rear?480:1100,1.8],.14,.14*a,q.pan,0,'noise');}
  else if(e.kind==='headbang'){cue([[92,35],[185,77]],.29,.23*a,q.pan);cue([q.rear?420:980,1.4],.19,.13*a,q.pan,0,'noise');}
  else if(e.kind==='sparks'){cue([2800,3.4],.58,.14*a,q.pan,0,'noise');cue([4200,2.2],.42,.09*a,q.pan,.03,'noise');cue([[2100,700]],.36,.07*a,q.pan);cue([900,1.6],.5,.05*a,q.pan,.08,'noise');}
  else if(e.kind==='jar'){playFoley('hinge',{gain:.16*a,pan:q.pan,cutoff:q.rear?1100:2800,variant:(e.index??0)%3,rate:.72});cue([[70,28],[130,48]],.42,.2*a,q.pan);cue([280,1.1],.38,.12*a,q.pan,0,'noise');cue([2400,3],.28,.08*a,q.pan,.04,'noise');cue([[1600,820]],.18,.05*a,q.pan,.06);}
  else if(e.kind==='blood'||e.kind==='blood-smear'||e.kind==='blood-heavy'||e.kind==='blood-slather'||e.kind==='blood-slather-2'){const slather=e.kind==='blood-slather'||e.kind==='blood-slather-2',wet=e.kind==='blood-slather-2'?.2:e.kind==='blood-slather'?.16:e.kind==='blood-heavy'?.12:e.kind==='blood-smear'?.09:.07;cue([700,1.4],slather?.42:.22,wet*a,q.pan,0,'noise');cue([[140,60]],.18,.05*a,q.pan);if(slather||e.kind==='blood-heavy')cue([420,1.2],.28,.08*a,q.pan,.05,'noise');}
  else if(e.kind==='dust'){cue([500,1.1],.16,.1*a,q.pan,0,'noise');}
  else if(e.kind==='glass'){cue([[2800,900]],.28,.11*a,q.pan);cue([2400,2.4],.18,.08*a,q.pan,0,'noise');cue([[1600,520]],.22,.06*a,q.pan,.03);cue([900,1.6],.3,.05*a,q.pan,.06,'noise');cue([[4200,1800]],.12,.04*a,q.pan,.08);}
  else if(e.kind==='menace'||e.kind==='rattle'){cue([[110,48],[210,90]],.26,.16*a,q.pan);cue([q.rear?480:980,1.5],.14,.1*a,q.pan,0,'noise');cue([360,1.3],.2,.04*a,q.pan,.08,'noise');}
  else if(e.kind==='blackout'){cue([[62,24],[118,46]],.34,.26*a,q.pan);cue([q.rear?340:760,1.2],.18,.14*a,q.pan,0,'noise');cue([1450,1.8],.22,.1*a,0,0,'noise');cue([[108,32]],.38,.09*a);cue([1800,2.2],.16,.07*a,0,.52,'noise');cue([[90,140],[160,220]],.18,.05*a,0,.58);}
  else if(e.kind==='light'){cue([[140,70],[260,120]],.18,.1*a,q.pan);cue([700,1.4],.1,.06*a,q.pan,0,'noise');}
  else if(e.kind==='heavy'){cue([[78,30],[150,58]],.32,.26*a,q.pan);cue([q.rear?360:820,1.3],.2,.16*a,q.pan,0,'noise');cue([220,1.1],.18,.08*a,q.pan,.04,'noise');}
  else if(e.kind==='heavier'){cue([[48,18],[96,36],[180,70]],.52,.4*a,q.pan);cue([q.rear?280:640,1.1],.34,.22*a,q.pan,0,'noise');cue([90,1.4],.4,.12*a,q.pan,.05,'noise');playFoley('hinge',{gain:.12*a,pan:q.pan,cutoff:900,rate:.6,variant:(e.index??0)%3});}
  else{cue([[67,25],[131,66],[282,143]],.46,.26*a,q.pan);cue([q.rear?400:850,1.3],.28,.17*a,q.pan,0,'noise');}
  if(e.strength>=.6){cue([[58,24],[128,55]],.32,.17*a*e.strength,q.pan);cue([q.rear?360:680,1.1],.19,.11*a,q.pan,.006,'noise');}
  cue([q.rear?650:2100,3],.24,.045*a,q.pan,.045,'noise');
 }
 function cancelPleas(){for(const source of activePleas.keys())try{source.stop();}catch{}activePleas.clear();}
 function catalogLines(base){return catalog?[base,base+'-2',base+'-3'].filter(id=>catalog.has(id)):[];}
 function playCatalogLine(base,opts){const ids=catalogLines(base);if(!ids.length)return false;const n=lineCursor[base]??0;lineCursor[base]=n+1;return catalog.play(ids[n%ids.length],opts);}
 function distress(e,s){
  const q=spatialCue(e.lane*29,s.cameraAngle,1);
  if(e.type==='door-knock'){counts['civilian-knock']=(counts['civilian-knock']??0)+1;if(catalog?.play('distress-knock-'+(e.appearance||'patient'),{space:'behind-door',gain:q.gain,pan:q.pan})||catalog?.play('civilian-knock',{space:'behind-door',gain:q.gain,pan:q.pan}))return;const strength=e.strength??1;cue([1050,2.5],.10,.075*q.gain*strength,q.pan,0,'noise');cue([[420,240]],.14,.045*q.gain*strength,q.pan);return;}
  if(playCatalogLine('distress-'+(e.appearance||'patient'),{space:'behind-door',gain:q.gain,pan:q.pan}))return;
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
 let catalogRev='';
 function update(s,events=[]){
  if(!ctx||disposed||ctx.state!=='running')return;
  const rev=catalog?.revision?.()??'';if(catalog&&rev!==catalogRev){catalogRev=rev;void catalog.load();}
  const hallDark=s.exterior?.encounterLighting==='blackout';
  const silent=false;
  if(hushed){hushed=false;master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(Math.max(.0001,volume),ctx.currentTime);}
  smooth(master.gain,Math.max(.0001,volume),.08);
  if(ambienceBus)smooth(ambienceBus.gain,hallDark?.0001:.8,.12);
  if(!silent)for(const e of events){if(e.type==='boarded'){const person=(s.cabin??[]).find(p=>p.id===e.id);if(person&&(s.cabinAudition||((s.seed??0)+(s.now??0)+person.slot)%5===0))playCatalogLine('board-'+person.appearance,{space:'dry',gain:.7});}if(['door-malfunction','door-repair-press','door-repaired','panel-dead','panel-door-press','panel-down-press','still-there','door-panic','civilian-leave','civilian-gone','linger-return','linger-blackout','linger-reveal','anti-turtle-peek','anti-turtle-scream','anti-turtle-reveal','hostile-present','hostile-clear'].includes(e.type))event(e.type);if(e.type==='inspection-start'){event('inspection-start');if(s.extendedWorld)event('inspection-breath');}if(e.type==='ejected'&&s.urgentInspection)event('ejection',{enhanced:!!s.tensionReview,position:s.tensionReview?disposalPan(s.inspectionLayout,e.id):0});if((e.type==='door-knock'||e.type==='door-plea')&&s.phase==='sealed'&&s.now-e.at<500)distress(e,s);if(e.type==='door-impact'&&s.now-e.at<500)impact(e,s);if(e.type==='arrival'){event('arrival');const hallId=e.floor===0?'building-exit':s.exterior?.hallId,line=arrivalLine(e.floor,hallId,paConfig??undefined);lastAnnouncement={floor:e.floor,hallId,text:line};if(voice){const distorted=e.floor!==0&&voiceDistorted(s.seed,e.floor,s.stage,s.stages,s.stress);if(distorted)event('intercom-static');voice.speakArrival(e.floor,e.floor===0?'unknown':hallVoiceKey(hallId,paConfig??undefined),distorted);}counts.announcement=(counts.announcement??0)+1;}if(e.type==='phase'&&e.phase==='descent'){event('descent-bing');const variant=goingDownVariant(s.stress,s.exterior?.encounterLighting);if(voice)voice.speakGoingDown(variant!=='normal');counts.goingDown=(counts.goingDown??0)+1;lastAnnouncement={text:'Going down',variant};}if(e.type==='phase'){if(e.phase==='opening'||e.phase==='reopening')event('opening');else if(e.phase==='closing')event('closing');else if(e.phase==='sealed')event('latch');else if(e.phase==='descent'){if(!s.holdMode)event('latch');}}}
  for(const name of lifecycle.update(s,events))event(name);
  for(const tick of structuralTracker.update(s))event('cabin-structure-tick',{position:tick.index===0?-.72:.67});
  const rattle=jamRattleTracker.update(s);if(rattle)event('jam-pressure-rattle',{position:rattle.pan});
  for(const omen of passingFloorTracker.update(s)){event('passing-floor-whisper',{position:omen.pan});if(omen.kind==='near-glass'&&s.cameraAngle<85)event(s.operator?.lamp?'passing-floor-light-recoil':'passing-floor-glass-tap',{position:omen.pan});}
  const murmur=murmurTracker.update(s);if(murmur)event('cabin-civilian-gasp',{position:murmur.pan});
  if(s.cabinAudition&&s.phase==='descent'&&s.cabin?.length&&s.now-lastCabinTalkAt>8000){lastCabinTalkAt=s.now;const person=s.cabin[Math.floor(s.now/8000)%s.cabin.length];playCatalogLine('board-'+person.appearance,{space:'dry',gain:.55});}
  const witness=witnessVoiceTracker.update(s);if(witness)playWitnessVoice(witness);
  for(const c of physical.update(s)){
   if(c.kind==='breakout'){cue([[48,18],[92,34],[180,70]],.62,.34,c.pan);cue([2200,1.4],.28,.16,c.pan,0,'noise');cue([[70,28]],.4,.18,c.pan,.04);counts['breakout-impact']=(counts['breakout-impact']??0)+1;continue;}
   if(c.kind==='splash'){cue([900,1.8],.12,.08,c.pan,0,'noise');cue([[420,180]],.16,.05,c.pan);playFoley('drip',{gain:.06,pan:c.pan,cutoff:2400,variant:c.variant,rate:1.15});counts['water-splash']=(counts['water-splash']??0)+1;}
   const step=c.kind==='step'||c.kind==='splash',hall=step&&c.material==='cement',closeness=step?Math.max(0,Math.min(1,(c.gain??0)/.35)):1;playFoley(c.material,{gain:hall?c.gain*.8:c.gain*(step?(c.boarding?.5:.28)+.35*closeness:.24),pan:c.pan,cutoff:hall?Math.max(1700,c.cutoff):step?800+1800*(1-closeness):c.cutoff,variant:c.variant,reflection:hall?.08:c.boarding?.32:c.reflection,rate:hall?1.04:step?.9:c.rate});counts['physical-'+c.kind]=(counts['physical-'+c.kind]??0)+1;if(c.boarding)counts['boarding-step']=(counts['boarding-step']??0)+1;
  }
  for(const peek of s.peekCues??[]){if(peek.remainingMs>1900||peek.remainingMs<800)continue;const k='warn:'+s.stage+':'+peek.id;if(seenPeeks.has(k))continue;seenPeeks.add(k);counts['peek-warning']=(counts['peek-warning']??0)+1;const side=peek.entry==='peek-left'||(peek.lane??0)<0?-1:1;cue([[48,22],[96,40]],1.35,.42,side*.7);cue([180,.4],1.05,.2,side*.6,0,'noise');cue([[70,36]],.85,.24,side*.5,.12);}
  for(const r of [...(s.runners??[]),...(s.heldActors??[])]){if(!['peek-left','peek-right'].includes(r.motion?.entry)&&!r.peeking)continue;const k=s.stage+':'+r.id;if(seenPeeks.has(k))continue;seenPeeks.add(k);counts['peripheral-emerge']=(counts['peripheral-emerge']??0)+1;const side=r.motion?.entry==='peek-left'||(r.leaveSide??r.lane)<0?-1:1;cue([[36,14],[72,28]],1.05,.34,side*.8);cue([640,1.4],.85,.14,side*.8,0,'noise');cue([[110,48]],.7,.16,side*.7,.08);}
  for(const r of s.runners??[]){if(!['side-left','side-right','environment-side'].includes(r.motion?.entry))continue;const k='side-burst:'+s.stage+':'+r.id;if(seenPeeks.has(k))continue;seenPeeks.add(k);const side=r.motion.entry==='side-left'||(r.lane??0)<0?-1:1;counts['side-door-burst']=(counts['side-door-burst']??0)+1;if(!catalog?.play('side-door-burst',{space:'dry',gain:.92,pan:side*.7})){cue([[70,28],[140,48]],.55,.42,side*.75);cue([900,1.6],.28,.22,side*.7,0,'noise');}}
  if(s.exterior?.encounterLighting==='cascade'){const stage=cascadeStage(s.exterior.lightElapsedMs,s.exterior.cascade);const key='cascade:'+s.stage+':'+stage;if(stage>1&&!seenPeeks.has(key)){seenPeeks.add(key);const fixture=6-stage,close=stage-1,level=Math.min(1,.58+close*.14);counts['cascade-shutoff']=(counts['cascade-shutoff']??0)+1;counts['cascade-fixture-'+fixture]=(counts['cascade-fixture-'+fixture]??0)+1;if(!catalog?.play('cascade-shutoff',{space:'dry',gain:level})){cue([[96-close*12,34]],.38+close*.05,.42+close*.08);cue([1500-close*160,2.2],.2,.14+close*.05,0,0,'noise');cue([[42,20]],.62,.26+close*.07);}if(stage===5)cue([[36,18]],1.35,.28);}}
  for(const r of s.runners??[]){if(!r.narrowReveal||!r.idleHold)continue;const k='neck:'+s.stage+':'+r.id;if(seenPeeks.has(k))continue;seenPeeks.add(k);counts['neck-crack']=(counts['neck-crack']??0)+1;cue([[210,.4],[92,38]],.16,.22);cue([1800,3.2],.05,.12,0,0,'noise');cue([[70,28]],.28,.18);}
  if(s.doorThreatCue==='present'&&(s.now??0)-lastThreatAt>820){lastThreatAt=s.now??0;cue([[62,24]],.2,.07);cue([140,.45],.1,.035,0,0,'noise');}
  if(s.urgentInspection){
   if(s.cabinPower<.5&&(previous?.cabinPower??1)>=.5)event('cabin-power-loss');
   if(s.inspectionBeat==='reveal'&&previous?.inspectionBeat!=='reveal')event('inspection-reveal');
  }
  for(const r of s.runners??[]){
   const mask=r.motion?.mutationMask??0,tags=r.motion?.mutationTags??[];if(!mask&&!tags.length)continue;
   const key=s.stage+':'+r.id+':'+mask+':'+tags.join(',');if(seenMutations.has(key))continue;seenMutations.add(key);
   const fog=r.fogMutate||r.fogHold||r.motion?.fogHold||['smoke-screen','smoke','exhaust-1','exhaust-2'].includes(s.exterior?.format)||s.exterior?.encounterLighting==='smoke';
   const offscreen=(s.cameraAngle??0)>=8||(s.doorProgress??1)<.22;
   if(fog||offscreen)continue;
   const sound=(mask&1048576)?'mutation-torso-rip':(mask&(8|32|64)||tags.some(id=>/neck|spine|clavicle|jaw|nape/.test(id)))?'mutation-bone-crack':(mask&(256|1024|2048)||tags.some(id=>/mouth|tongue|maw|scream/.test(id)))?'mutation-screech':'mutation-bone-snap';
   event(sound,{position:Math.max(-1,Math.min(1,r.lane??0))});
  }
  if(s.phase==='descent'&&s.cameraAngle<80&&(s.mirrorGlimpse||s.cabin?.some(p=>p.mirrorMutationMask))&&(s.now??0)-lastCabinMimicAt>2400){lastCabinMimicAt=s.now??0;event('mimic-cabin-snap');}
  const revealed=(s.cabin??[]).filter(p=>p.clue);
  if(revealed.length){
   const key=s.stage+':'+revealed.map(p=>p.id).join(',');
   if(key!==lastRevealKey){
    lastRevealKey=key;
    event(revealed.some(p=>p.publicReveal==='glimpse'||p.publicReveal==='brief')?'mimic-jumpscare':'mimic-flicker-reveal');
    event('inspection-reveal');
   }
  }else if(s.phase!=='descent')lastRevealKey='';
  const visibleAnomaly=(s.cameraAngle>=160||s.cabin.some(p=>p.clue&&p.publicReveal==='glimpse'))&&(!s.tensionReview||s.tension.blink<.15)&&s.cabin.some(p=>p.clue);
  const newlyVisible=s.tensionReview?discoveryTracker.update(s):[];
  if(s.extendedWorld&&(s.tensionReview?newlyVisible.length>0:visibleAnomaly&&!previous?.visibleAnomaly)){const style=s.roleIdle?discoveryStyle(s.cabin,newlyVisible):'original';event('discovery',{style});lastDiscovery={at:s.now,stage:s.stage,count:s.tensionReview?newlyVisible.length:1,style};}
  if(!['sealed','reopening','encounter','closing'].includes(s.phase))cancelPleas();
  else for(const v of activePleas.values()){const q=spatialCue(v.lane*29,s.cameraAngle,1);smooth(v.filter.frequency,(1100+5400*s.doorProgress)*(q.rear?.64:1),.12);smooth(v.panner.pan,q.pan,.12);smooth(v.gain.gain,.42*q.gain,.12);}
  const travelling=s.phase==='descent'&&!s.departurePending,travel=s.travel,velocity=travel?Math.sin(Math.PI*travel.progress):0;
  if((['fire','fire-1','fire-2'].includes(s.exterior?.format)||s.exterior?.hallId==='fire-hall')&&(s.doorProgress??0)>.18&&s.cameraAngle<80&&(s.now??0)-lastFireAt>160){lastFireAt=s.now??0;cue([2100,1.5],.11,.028,((s.now??0)%7)/7-.5,0,'noise');if(((s.now??0)%3)===0)cue([[78,42]],.16,.018,0,0);}
  if(['exhaust-1','exhaust-2','burst-pipe','smoke-screen'].includes(s.exterior?.format)&&(s.doorProgress??0)>.18&&s.cameraAngle<80&&(s.now??0)-lastWeatherAt>420){lastWeatherAt=s.now??0;event('weather-exhaust',{position:((s.now??0)%5)/5-.5});}
  if(['leak-clear','leak-muddy','rain-muddy'].includes(s.exterior?.format)&&(s.doorProgress??0)>.18&&s.cameraAngle<80&&(s.now??0)-lastWeatherAt>700){lastWeatherAt=s.now??0;event('weather-leak',{position:((s.now??0)%3)/3-.5});}
  lastMix=mechanicalMix(s);smooth(ventGain.gain,lastMix.ventilation,.20);smooth(ballastGain.gain,lastMix.ballast,.20);smooth(hallHumGain.gain,lastMix.hallHum??0,.24);smooth(hallHumOsc.frequency,lastMix.hallHumHz??90,.25);smooth(shaftGain.gain,lastMix.shaft,.16);smooth(shaftFilter.frequency,lastMix.shaftCutoff,.16);smooth(tractionGain.gain,lastMix.motor,.18);smooth(traction.frequency,lastMix.motorHz,.16);smooth(tractionFilter.frequency,lastMix.motorCutoff,.18);const hallFile=lastMix.hallContext&&catalog?.has('hall-'+lastMix.hallContext);if(hallFile){smooth(hallGain.gain,0,.18);const id='hall-'+lastMix.hallContext;if(hallBedId!==id){hallBed?.stop();hallBed=catalog.loop(id,{space:'dry',gain:Math.max(.02,lastMix.hallway??.04)});hallBedId=id;}else if(hallBed)hallBed.gain.gain.value=Math.max(.02,lastMix.hallway??.04);}else{if(hallBed){hallBed.stop();hallBed=null;hallBedId=null;}smooth(hallGain.gain,lastMix.hallway,.18);}smooth(hallFilter.frequency,lastMix.hallCutoff,.18);
  const near=travel?Math.max(0,...travel.portals.map(p=>1-Math.abs(p.offsetY)/1.0)):0;
  if(previous?.phase!==s.phase||Math.abs((previous?.doorProgress??0)-s.doorProgress)>.03||travelling){
   smooth(ambientFilter.frequency,travelling?170+near*400:lastMix.ventCutoff,.12);
   smooth(motorGain.gain,travelling?.07+.105*velocity:0,.20);
   smooth(motorFilter.frequency,travelling?75+80*velocity:75,.22);
   smooth(motor.playbackRate,travelling?.58+.21*velocity:.58,.25);
  }
  const t=ctx.currentTime;
  const looking=s.phase==='descent'&&s.cameraAngle>=140;
  const stress=Math.max(0,Math.min(1,s.stress??s.tension?.level??0));
  const breathGap=Math.max(720,2300-stress*1450);
  if(looking&&s.now-(lastBreathAt??-1e9)>Math.max(breathGap,1600)){lastBreathAt=s.now;event('inspection-breath',{gain:Math.max(.35,stress)});}
  if(stress>.22&&s.now-(lastBreathAt??-1e9)>breathGap){lastBreathAt=s.now;event('inspection-breath',{gain:stress});}
  if(s.tension?.monster&&s.now-(lastMonsterAt??-1e9)>3800){lastMonsterAt=s.now;event('passing-floor-whisper',{position:(s.stage%2?-.4:.4)});}
  const inbound=s.phase==='descent'&&s.cameraAngle>12&&s.cameraAngle<176&&s.cameraAngle+1>=(previous?.cameraAngle??0);
  const beat=inbound?.56:.82;
  if((inbound||looking)&&t-lastTurnHeart>=beat){lastTurnHeart=t;event('heartbeat-turn');}
  const living=s.tensionReview&&s.tension&&['opening','encounter','sealed','closing','reopening','descent','door-fault'].includes(s.phase);
  const bpm=Math.max(48,s.tension?.bpm??72);
  if(!silent&&!inbound&&living&&t-lastPulse>=60/bpm){lastPulse=t;event('heartbeat',{gain:.55+Math.min(1,Math.max(0,(bpm-64)/120))});}
  if(!s.tensionReview&&s.crowdMode&&s.phase==='descent'&&s.cameraAngle>0&&t-lastPulse>1.05-.38*s.stress){lastPulse=t;cue([[57,32]],.16,.045*s.stress);cue([[49,29]],.12,.03*s.stress,0,.18);}
  if(s.crowdMode)smooth(ambientFilter.frequency,s.cameraAngle>0?240:travelling?280:230+1800*s.doorProgress,.25);

  previous={phase:s.phase,doorProgress:s.doorProgress,cabinPower:s.cabinPower,inspectionBeat:s.inspectionBeat,visibleAnomaly,cameraAngle:s.cameraAngle,heartbeatBpm:s.tension?.bpm};
 }
 // Only trigger from modules that were actually rendered. No nature or concealed mask reads.
 function visibleMutation(s,art){if(!ctx||ctx.state!=='running'||disposed)return;for(const cue of part4Tracker.update(s,art,ctx.currentTime))event(cue.sound,{position:cue.position});}
 function cancelPlayer(){if(playerSource){try{playerSource.stop();}catch{}playerSource=null;}}
 function playerDialogue(index){const b=characterVoices?.player.get(index);if(!b||!ctx||ctx.state!=='running'||disposed)return false;cancelPlayer();const source=ctx.createBufferSource(),g=gain(.62);source.buffer=b;source.connect(g).connect(voiceBus);playerSource=source;source.onended=()=>{source.disconnect();g.disconnect();if(playerSource===source)playerSource=null;};source.start();counts['player-dialogue']=(counts['player-dialogue']??0)+1;return true;}
 function setVolume(v){volume=clamp(Number(v)||0,0,1);if(ctx&&!disposed&&!hushed)smooth(master.gain,volume,.08);}
 function reset(){structuralTracker.reset();jamRattleTracker.reset();witnessVoiceTracker.reset();passingFloorTracker.reset();murmurTracker.reset();part4Tracker.reset();discoveryTracker.reset();lastDiscovery=null;seenMutations.clear();lastWeatherAt=-1e9;lastCabinMimicAt=-1e9;lastRevealKey='';cancelPlayer();physical.reset();lifecycle.reset();lastPulse=-Infinity;lastBreathAt=-1e9;lastTurnHeart=-1;foleyIndex=0;for(const source of active)try{source.stop();}catch{}active.clear();lastFoley=null;lastMix=null;seenPeeks.clear();cancelPleas();lastPlea=null;voice?.cancel();lastAnnouncement=null;lastImpact=null;previous=null;hushed=false;if(ctx&&!disposed){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setValueAtTime(Math.max(.0001,volume),ctx.currentTime);for(const g of [motorGain,shaftGain,tractionGain,hallGain,hallHumGain])smooth(g.gain,0,.05);}}
 function inspect(){if(!analyser)return {state:'locked',counts:{...counts},peak:0};const samples=new Float32Array(analyser.fftSize);analyser.getFloatTimeDomainData(samples);return {state:ctx.state,counts:{...counts},peak:Math.max(...samples.map(Math.abs)),hushed,voiceReady:!!voice,voiceError,lastAnnouncement,lastImpact,lastDiscovery,foleyReady:!!foley,foleyCached:foley?.size??0,lastFoley,recordedFoley:recordedFoley?.loaded??[],recordedFoleyErrors:recordedFoley?.errors??[],recordedFoleyError,mix:lastMix,activeOneShots:active.size,pleaReady:pleas.length===2,pleaError,lastPlea,characterVoiceRoles:characterVoices?[...characterVoices.roles.keys()]:[],playerVoiceLines:characterVoices?[...characterVoices.player.keys()]:[],characterVoiceErrors:characterVoices?.errors??[],characterVoiceError};}
 async function dispose(){disposed=true;cancelPlayer();cancelPleas();voice?.cancel();if(!ctx)return;for(const o of active)try{o.stop();}catch{}await ctx.close();}
 // Director-only isolated dispatch through the actual contact handlers. No live state changes.
 function reviewContact(name,{lane=0,rear=false,variant=0}={}){if(!ctx||disposed||ctx.state!=='running')return false;const s={cameraAngle:rear?180:0},kind=name.slice(7);
  if(name.startsWith('impact-')&&['tap','scratch','punch','headbang','ram'].includes(kind)){impact({kind,side:clamp(lane,-1,1),coupling:1,strength:.72,index:variant,at:0},s);return true;}
  if(name==='civilian-knock'||name==='patient-plea'){distress({type:name==='civilian-knock'?'door-knock':'door-plea',appearance:'patient',id:'director-review',lane:clamp(lane,-1,1),variant,at:0},s);return true;}return false;
 }
 let previewPlea=0;
 function playBuffer(buffer,level=.75){const source=ctx.createBufferSource(),amp=gain(level);source.buffer=buffer;source.connect(amp).connect(master);source.onended=()=>{source.disconnect();amp.disconnect();};source.start();}
 function applyPreviewSpace(){if(!previewFilter)return;const spec=previewSpace==='far'?{type:'lowpass',cutoff:650,q:.7,gain:.32}:previewSpace==='behind-door'?{type:'lowpass',cutoff:380,q:.9,gain:.2}:previewSpace==='intercom'?{type:'bandpass',cutoff:1500,q:1.2,gain:.85}:{type:'lowpass',cutoff:18000,q:.7,gain:1};previewFilter.type=spec.type;previewFilter.frequency.value=spec.cutoff;previewFilter.Q.value=spec.q;previewGain.gain.value=spec.gain;}
 function setPreviewSpace(space){previewSpace=space||'full';applyPreviewSpace();}
 function preview(id,space){
  if(!ctx||ctx.state!=='running')return 'locked';
  if(space)setPreviewSpace(space);
  if(catalog?.play(id,{space:'dry',gain:1}))return 'file';
  if(id==='distress-patient'||id==='patient-plea'){if(!pleas.length)return 'none';playBuffer(pleas[previewPlea++%pleas.length],.8);return 'recorded';}
  if(id==='floor-voice'){if(!voice)return 'none';voice.speak(4,false,0);return 'recorded';}
  if(id==='pa-ground'){if(!voice)return 'none';voice.speakKeys(['ground'],false,0);return 'recorded';}
  if(id==='pa-basement'){if(!voice)return 'none';voice.speakKeys(['basement'],false,0);return 'recorded';}
  if(id.startsWith('pa-digit-')){if(!voice)return 'none';voice.speakKeys([id.slice(9)],false,0);return 'recorded';}
  if(id==='going-down'||id==='floor-lines'||id==='pa-going-down'){if(!voice)return 'none';voice.speakGoingDown(false,0);return 'recorded';}
  if(id.startsWith('pa-')){if(!voice)return 'none';voice.speakArrival(1,id.slice(3),false,0);return 'recorded';}
  if(id.startsWith('impact-')){const kind=id.slice(7);impact({kind,side:0,coupling:1,strength:.9,index:0,at:0},{cameraAngle:0,doorProgress:1});return 'engine';}
  if(id==='civilian-knock'||id.startsWith('distress-knock-')){cue([1050,2.2],.16,.45,0,0,'noise');cue([[420,240]],.18,.34,0);return 'engine';}
  if(id.startsWith('foley-')){playFoley(id.slice(6),{gain:.42});return 'engine';}
  if(id.startsWith('hall-')||id==='hall-hum'||id==='cabin-ventilation'||id==='cabin-ballast'||id==='shaft-travel'||id==='motor-travel'){
   const hz=id.includes('basement')||id.includes('fire')?48:id.includes('maintenance')?59:id.includes('surgical')?112:90;
   cue([[hz,hz*.92]],1.4,.08,0);
   cue([420,1.1],1.2,.03,0,0,'noise');
   return 'engine';
  }
  if(id.startsWith('board-')||id.startsWith('player-')||id==='mimic-murmur'||id.startsWith('distress-'))return 'none';
  if(id==='door-breakout'){cue([[48,18],[92,34],[180,70]],.62,.34,0);cue([2200,1.4],.28,.16,0,0,'noise');return 'engine';}
  event(id);return 'engine';
 }
 function playClip(id,space){return !!catalog?.play(id,{space:space||catalogEntry(id)?.space||'dry',gain:.8});}
 return {unlock,update,event,preview,setPreviewSpace,playClip,setVolume,inspect,dispose,reset,playerDialogue,reviewContact,visibleMutation,deathSting,heartbeatPhase:()=>ctx&&Number.isFinite(lastPulse)?Math.max(0,(ctx.currentTime-lastPulse)/(60/Math.max(64,previous?.heartbeatBpm??106))):null};
}
