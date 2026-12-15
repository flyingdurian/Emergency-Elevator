import {floorSeed} from '../core/transit.mjs';
export function voiceWords(floor){
 if(!Number.isInteger(floor)||floor<0||floor>100)throw Error('Invalid announcement floor');
 return floor===0?['ground']:['basement',...String(floor)];
}
export function voiceDistorted(seed,floor,stage,stages=10,stress=0){
 const progress=Math.max(0,Math.min(1,(stage-1)/Math.max(1,stages-1))),pressure=Math.max(0,Math.min(1,stress??0));
 return floorSeed(seed,floor,0x713a+stage*109)<.12+.28*progress+.10*pressure;
}
export async function loadFloorVoice(ctx,root='/audio/'){
 const meta=await fetch(root+'floor-voice.json').then(r=>{if(!r.ok)throw Error('Missing floor voice manifest');return r.json();});
 const bytes=await fetch(root+meta.asset).then(r=>{if(!r.ok)throw Error('Missing floor voice audio');return r.arrayBuffer();});
 const buffer=await ctx.decodeAudioData(bytes);
 for(const key of ['ground','basement',...'0123456789']){
  const s=meta.segments[key];if(!s||s.start<0||s.duration<=0||s.start+s.duration>buffer.duration+.03)throw Error('Invalid floor voice segment: '+key);
 }
 return {buffer,segments:meta.segments};
}
export function createFloorVoice(ctx,pack,destination){
 const active=new Set();
 function cancel(){for(const source of active)try{source.stop();}catch{}active.clear();}
 function speak(floor,distorted=false,delay=.44){
  cancel();
  let at=ctx.currentTime+delay;const words=voiceWords(floor);
  for(const key of words){
   const segment=pack.segments[key],source=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter();
   source.buffer=pack.buffer;source.playbackRate.value=distorted?.92:1;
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
  }
  return {floor,words,distorted};
 }
 return {speak,cancel};
}
