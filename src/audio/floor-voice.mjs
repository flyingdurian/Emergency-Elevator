import {floorSeed} from '../core/transit.mjs';
export function voiceWords(floor){
 if(!Number.isInteger(floor)||floor<0||floor>100)throw Error('Invalid announcement floor');
 return floor===0?['ground']:['basement',...String(floor)];
}
export function voiceDistorted(seed,floor,stage,stages=10,stress=0){
 const progress=Math.max(0,Math.min(1,(stage-1)/Math.max(1,stages-1))),pressure=Math.max(0,Math.min(1,stress??0));
 return floorSeed(seed,floor,0x713a+stage*109)<.12+.28*progress+.10*pressure;
}
async function loadPack(ctx,root,manifest,required){
 const meta=await fetch(root+manifest).then(r=>{if(!r.ok)throw Error('Missing '+manifest);return r.json();});
 const bytes=await fetch(root+meta.asset).then(r=>{if(!r.ok)throw Error('Missing '+meta.asset);return r.arrayBuffer();});
 const buffer=await ctx.decodeAudioData(bytes);
 for(const key of required){
  const s=meta.segments[key];
  if(!s||s.start<0||s.duration<=0||s.start+s.duration>buffer.duration+.08)throw Error('Invalid voice segment: '+key);
 }
 return {buffer,segments:meta.segments};
}
export async function loadFloorVoice(ctx,root='/audio/'){
 const pack=await loadPack(ctx,root,'floor-voice.json',['ground','basement',...'0123456789']);
 let lines=null;
 try{lines=await loadPack(ctx,root,'floor-lines.json',['going-down','unknown']);}catch{lines=null;}
 return {...pack,lines};
}
export function createFloorVoice(ctx,pack,destination){
 const active=new Set();
 function cancel(){for(const source of active)try{source.stop();}catch{}active.clear();}
 function segmentFor(key){
  if(pack.segments[key])return {buffer:pack.buffer,segment:pack.segments[key]};
  if(pack.lines?.segments?.[key])return {buffer:pack.lines.buffer,segment:pack.lines.segments[key]};
  return null;
 }
 function speakKeys(keys,distorted=false,delay=.44){
  cancel();
  let at=ctx.currentTime+delay;
  const spoken=[];
  for(const key of keys){
   const found=segmentFor(key);
   if(!found)continue;
   const {buffer,segment}=found;
   const source=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
   source.buffer=buffer;source.playbackRate.value=distorted?.92:1;
   gain.gain.value=distorted?.40:.58;
   filter.type='bandpass';filter.frequency.value=distorted?1050:1550;filter.Q.value=distorted?1.3:.55;
   source.connect(filter);
   let shaper;
   if(distorted){shaper=ctx.createWaveShaper();shaper.curve=Float32Array.from({length:257},(_,i)=>Math.tanh((i-128)/128*5)*.8);shaper.oversample='2x';filter.connect(shaper).connect(gain);}
   else filter.connect(gain);
   const panner=ctx.createStereoPanner?.();if(panner){panner.pan.value=.38;gain.connect(panner).connect(destination);}else gain.connect(destination);
   const duration=segment.duration/source.playbackRate.value;
   if(distorted){gain.gain.setValueAtTime(.40,at);gain.gain.setValueAtTime(.08,at+duration*.43);gain.gain.setValueAtTime(.40,at+duration*.53);}
   source.start(at,segment.start,segment.duration);active.add(source);
   source.onended=()=>{active.delete(source);source.disconnect();filter.disconnect();shaper?.disconnect();gain.disconnect();panner?.disconnect();};
   at+=duration+.075;
   spoken.push(key);
  }
  return {words:spoken,distorted,endsAt:at};
 }
 function speak(floor,distorted=false,delay=.44){
  const words=voiceWords(floor);
  return {floor,...speakKeys(words,distorted,delay)};
 }
 function speakArrival(floor,hallKey,distorted=false,delay=.44){
  const words=[...voiceWords(floor),hallKey].filter(Boolean);
  return {floor,hallKey,...speakKeys(words,distorted,delay)};
 }
 function speakGoingDown(distorted=false,delay=.58){
  return speakKeys(['going-down'],distorted,delay);
 }
 return {speak,speakArrival,speakGoingDown,speakKeys,cancel};
}
