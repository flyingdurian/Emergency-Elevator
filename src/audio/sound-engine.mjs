// Original synthesized sound-design scaffolding. No external samples.
// All playback is unlocked by explicit interaction; never drive game timing from audio.
export function createSoundEngine({volume=.65}={}){
 let ctx,master,compressor,ambience,air,turnBus,turnOsc,turnFilter,shaftBus,shaftOsc,noise,disposed=false;
 const active=new Set();let lastDrip=0;
 const gain=(v=0)=>{const g=ctx.createGain();g.gain.value=v;return g;};
 const filter=(type,f,q=.7)=>{const x=ctx.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q;return x;};
 const pan=(v)=>{const p=ctx.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,v));return p;};
 function smooth(param,v,time=.15){const t=ctx.currentTime;param.cancelScheduledValues(t);param.setTargetAtTime(v,t,time);}
 function tone(freq,type,duration,level,position=0,to=freq,delay=0){
  if(!ctx||disposed)return;
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=gain(),p=pan(position);o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(Math.max(10,to),t+duration);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,level),t+Math.min(.035,duration*.24));g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g).connect(p).connect(master);active.add(o);o.onended=()=>{active.delete(o);o.disconnect();g.disconnect();p.disconnect();};o.start(t);o.stop(t+duration+.015);
 }
 function burst({duration=.5,freq=800,q=.8,level=.09,position=0,delay=0,type='bandpass'}={}){
  if(!ctx||disposed)return;const t=ctx.currentTime+delay,o=ctx.createBufferSource(),f=filter(type,freq,q),g=gain(),p=pan(position);o.buffer=noise;o.loop=true;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+Math.min(.03,duration*.2));g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(f).connect(g).connect(p).connect(master);active.add(o);o.onended=()=>{active.delete(o);o.disconnect();f.disconnect();g.disconnect();p.disconnect();};o.start(t,Math.random()*.9);o.stop(t+duration+.015);
 }
 async function unlock(){
  if(disposed)throw Error('Audio disposed');
  if(!ctx){
   ctx=new (window.AudioContext||window.webkitAudioContext)();
   noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);const d=noise.getChannelData(0);let s=0;for(let i=0;i<d.length;i++){s=.985*s+.015*(Math.random()*2-1);d[i]=.55*(Math.random()*2-1)+s*2;}
   master=gain(Math.max(0,Math.min(1,volume)));compressor=ctx.createDynamicsCompressor();compressor.threshold.value=-18;compressor.ratio.value=5;master.connect(compressor).connect(ctx.destination);
   ambience=ctx.createBufferSource();ambience.buffer=noise;ambience.loop=true;air=gain(.055);ambience.connect(filter('lowpass',510)).connect(air).connect(master);ambience.start();
   shaftOsc=ctx.createOscillator();shaftOsc.type='sine';shaftOsc.frequency.value=46;shaftBus=gain(0);shaftOsc.connect(shaftBus).connect(master);shaftOsc.start();
   turnOsc=ctx.createOscillator();turnOsc.type='triangle';turnOsc.frequency.value=34;turnBus=gain(0);turnFilter=filter('lowpass',100);turnOsc.connect(turnFilter).connect(turnBus).connect(master);turnOsc.start();
  }
  await ctx.resume();return ctx.state==='running';
 }
 function event(name,opts={}){
  if(!ctx||disposed||ctx.state!=='running')return;
  switch(name){
   case 'doors-opening':burst({duration:.51,freq:480,q:1.1,level:.12});tone(142,'triangle',.48,.055,0,85);burst({duration:.12,freq:1900,level:.07,delay:.38});break;
   case 'doors-closing':burst({duration:.34,freq:330,q:1.4,level:.13});tone(110,'triangle',.34,.065,0,54);break;
   case 'latch':burst({duration:.12,freq:1150,q:1.7,level:.19});tone(72,'sine',.19,.10,0,37);break;
   case 'footstep':burst({duration:.12,freq:190+Math.random()*90,level:Math.min(.17,opts.level??.08),position:opts.pan??0});tone(83,'sine',.10,.035,opts.pan??0,45);break;
   case 'drip':tone(1120,'sine',.095,.025,opts.pan??-.45,540);tone(430,'sine',.24,.012,opts.pan??-.45,230,.03);break;
   case 'relay':burst({duration:.045,freq:2400,q:2,level:.09});break;
   case 'brownout':burst({duration:.17,freq:170,q:.8,level:.05});smooth(air.gain,.009,.025);break;
   case 'recovery':smooth(air.gain,.055,.35);event('relay');break;
   case 'breach':burst({duration:.65,freq:1000,q:.7,level:.16});tone(67,'triangle',.7,.09,0,29);break;
  }
 }
 function update(state,{turning=false}={}){
  if(!ctx||disposed||ctx.state!=='running')return;
  const descent=state.phase==='descent';smooth(shaftBus.gain,descent?.055:0,.35);
  smooth(shaftOsc.frequency,descent?45:32,.7);
  smooth(turnBus.gain,turning?.045:0,turning?.32:.55);smooth(turnFilter.frequency,turning?135:70,.35);
  const t=ctx.currentTime;if(t-lastDrip>5+Math.random()*2){lastDrip=t;event('drip',{pan:Math.random()*.9-.45});}
 }
 function setVolume(v){volume=Math.max(0,Math.min(1,v));if(ctx&&!disposed)smooth(master.gain,volume,.08);}
 async function dispose(){disposed=true;if(!ctx)return;for(const o of active){try{o.stop();}catch{}}active.clear();await ctx.close();}
 return {unlock,event,update,setVolume,dispose};
}
