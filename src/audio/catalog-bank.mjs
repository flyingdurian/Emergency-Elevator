import {SOUND_SPACES,catalogEntry} from './sound-catalog.mjs';
import {listSounds,auditionRevision} from '../dev/audition-store.mjs';
export function createCatalogBank(ctx,destination){
 const clips=new Map();
 async function load(root='/audio/'){
  let manifest={clips:{}};
  try{manifest=await fetch(root+'catalog.json').then(r=>{if(!r.ok)throw Error('missing');return r.json();});}catch{}
  for(const [id,file] of Object.entries(manifest.clips??{})){
   try{
    const data=await fetch(root+file).then(r=>{if(!r.ok)throw Error('missing');return r.arrayBuffer();});
    clips.set(id,await ctx.decodeAudioData(data.slice(0)));
   }catch{clips.delete(id);}
  }
  try{for(const row of await listSounds()){const data=await row.blob.arrayBuffer();clips.set(row.id,await ctx.decodeAudioData(data.slice(0)));}}catch{}
  return clips;
 }
 function revision(){return auditionRevision();}
 function play(id,{space,gain=1,pan=0}={}){
  const buffer=clips.get(id);if(!buffer)return false;
  const spec=SOUND_SPACES[space]??SOUND_SPACES[catalogEntry(id)?.space]??SOUND_SPACES.dry;
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain(),panner=ctx.createStereoPanner();
  filter.type=spec.type;filter.frequency.value=spec.cutoff;filter.Q.value=spec.q??0.7;
  amp.gain.value=Math.max(0,Math.min(1,gain*(spec.gain??1)));
  panner.pan.value=Math.max(-1,Math.min(1,pan||0));
  source.buffer=buffer;source.connect(filter).connect(amp).connect(panner).connect(destination);
  source.onended=()=>{source.disconnect();filter.disconnect();amp.disconnect();panner.disconnect();};
  source.start();return true;
 }
 function loop(id,{space,gain=1}={}){
  const buffer=clips.get(id);if(!buffer)return null;
  const spec=SOUND_SPACES[space]??SOUND_SPACES[catalogEntry(id)?.space]??SOUND_SPACES.dry;
  const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),amp=ctx.createGain();
  filter.type=spec.type;filter.frequency.value=spec.cutoff;filter.Q.value=spec.q??0.7;amp.gain.value=gain*(spec.gain??1);
  source.buffer=buffer;source.loop=true;source.connect(filter).connect(amp).connect(destination);source.start();
  return {gain:amp,stop(){try{source.stop();}catch{}source.disconnect();filter.disconnect();amp.disconnect();}};
 }
 return {load,play,loop,revision,has:id=>!!clips.get(id),duration:id=>clips.get(id)?.duration??0};
}
