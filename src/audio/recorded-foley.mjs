import {FOLEY} from './foley-bank.mjs';
// Optional individually approved recordings. No network sources are loaded at
// runtime; all clips are local, provenance-checked and bounded in size/duration.
export function validateFoleyManifest(m){
 if(m?.version!==1||!m.samples||typeof m.samples!=='object'||Array.isArray(m.samples))throw Error('Invalid Foley recording manifest');
 const files=new Set();
 for(const [key,c] of Object.entries(m.samples)){
  const match=/^([a-z]+):([0-2])$/.exec(key);
  if(!match||!Object.hasOwn(FOLEY,match[1])||!c||!new RegExp('^foley-'+match[1]+'-'+match[2]+'\\.(wav|ogg|mp3)$').test(c.file)||files.has(c.file)||typeof c.source!=='string'||!c.source.trim()||typeof c.license!=='string'||!c.license.trim()||typeof c.credit!=='string'||!c.credit.trim()||!Number.isInteger(c.bytes)||c.bytes<45||c.bytes>2000000||!(/^[0-9a-f]{64}$/).test(c.sha256))throw Error('Invalid Foley recording '+key);
  files.add(c.file);
 }
 return m;
}
export function normalizeRecording(channels,level){
 if(!channels.length||!channels[0].length||channels.some(c=>c.length!==channels[0].length))throw Error('Invalid recorded PCM');
 const out=new Float32Array(channels[0].length);let mean=0,peak=0;
 for(let i=0;i<out.length;i++){let v=0;for(const ch of channels){if(!Number.isFinite(ch[i]))throw Error('Non-finite recorded PCM');v+=ch[i];}out[i]=v/channels.length;mean+=out[i];}
 mean/=out.length;
 for(let i=0;i<out.length;i++){out[i]-=mean;peak=Math.max(peak,Math.abs(out[i]));}
 if(peak<.003)throw Error('Recording is silent');
 const scale=Math.min(4,level/peak),edge=Math.min(128,Math.floor(out.length/2));
 for(let i=0;i<out.length;i++)out[i]*=scale*Math.min(1,i/edge,(out.length-1-i)/edge);
 out[0]=0;out[out.length-1]=0;return out;
}
export async function loadRecordedFoley(ctx,bank,root='/audio/'){
 const m=validateFoleyManifest(await fetch(root+'recorded-foley.json').then(r=>{if(!r.ok)throw Error('Missing Foley recording manifest');return r.json();}));
 const errors=[],loaded=[];
 // Sequential decode limits peak memory; bad recordings fall back individually.
 for(const [key,c] of Object.entries(m.samples)){
  try{
   const data=await fetch(root+c.file).then(r=>{if(!r.ok)throw Error('Missing recording');return r.arrayBuffer();});
   if(data.byteLength!==c.bytes)throw Error('Byte count mismatch');
   const digest=await globalThis.crypto.subtle.digest('SHA-256',data),hex=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
   if(hex!==c.sha256)throw Error('SHA-256 mismatch');
   const audio=await ctx.decodeAudioData(data);
   if(audio.duration<.04||audio.duration>3||audio.numberOfChannels>2)throw Error('Recording outside duration/channel contract');
   const [name,variant]=key.split(':'),pcm=normalizeRecording(Array.from({length:audio.numberOfChannels},(_,i)=>audio.getChannelData(i)),FOLEY[name].level);
   const b=ctx.createBuffer(1,pcm.length,audio.sampleRate);b.getChannelData(0).set(pcm);bank.install(name,Number(variant),b);loaded.push(key);
  }catch(e){errors.push({key,message:e.message});}
 }
 return {loaded,errors};
}
