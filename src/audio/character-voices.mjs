import {CIVILIAN_ROLES} from '../core/civilian-roster.mjs';
// Only manually approved clips with explicit identity and provenance.
// Empty registries are valid; never substitute another civilian's voice.
function checkClip(c,prefix){
 if(!c||typeof c.file!=='string'||!c.file.startsWith(prefix)||!(/^[a-z0-9-]+\.(wav|mp3|ogg)$/).test(c.file)||typeof c.line!=='string'||!c.line.trim()||typeof c.source!=='string'||!c.source.trim()||typeof c.license!=='string'||!c.license.trim()||!Number.isInteger(c.bytes)||c.bytes<=0||!(/^[0-9a-f]{64}$/).test(c.sha256))throw Error('Invalid approved voice metadata: '+prefix);
 return c;
}
export function validateVoiceManifest(m){
 if(m?.version!==1||!m.roles||!m.player||Array.isArray(m.roles)||Array.isArray(m.player))throw Error('Invalid character voice manifest');
 for(const [role,clips] of Object.entries(m.roles)){
  if(role==='patient'||!CIVILIAN_ROLES.includes(role)||!Array.isArray(clips)||!clips.length||clips.length>8)throw Error('Invalid role voice: '+role);
  for(const c of clips)checkClip(c,'civilian-'+role+'-plea-');
 }
 for(const [index,c] of Object.entries(m.player)){if(!/^[0-5]$/.test(index))throw Error('Invalid player dialogue index');checkClip(c,'player-line-'+index+'.');}
 return m;
}
export async function loadCharacterVoices(ctx,root='/audio/'){
 const m=validateVoiceManifest(await fetch(root+'character-voices.json').then(r=>{if(!r.ok)throw Error('Missing character voice manifest');return r.json();}));
 const decode=async c=>{
  const bytes=await fetch(root+c.file).then(r=>{if(!r.ok)throw Error('Missing voice: '+c.file);return r.arrayBuffer();});
  if(bytes.byteLength!==c.bytes)throw Error('Voice bytes differ: '+c.file);
  const buffer=await ctx.decodeAudioData(bytes);if(buffer.duration<.15||buffer.duration>12)throw Error('Voice duration outside contract: '+c.file);
  return buffer;
 };
 const roles=new Map(),player=new Map(),errors=[];
 await Promise.all(Object.entries(m.roles).map(async ([role,clips])=>{try{roles.set(role,await Promise.all(clips.map(decode)));}catch(e){errors.push({role,message:e.message});}}));
 await Promise.all(Object.entries(m.player).map(async ([index,c])=>{try{player.set(Number(index),await decode(c));}catch(e){errors.push({index,message:e.message});}}));
 return {roles,player,errors};
}
