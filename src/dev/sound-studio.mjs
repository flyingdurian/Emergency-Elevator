import {SOUND_CATALOG} from '../audio/sound-catalog.mjs';
import {createExteriorSound} from '../audio/exterior-sound.mjs';
import {listSounds,saveSound,deleteSound} from './audition-store.mjs';
import {zipStore,downloadBlob} from './pack-zip.mjs';

const LABELS={patient:'Patient',doors:'Doors',elevator:'Elevator',cabin:'Cabin',panel:'Panel',intercom:'Intercom',pa:'PA',dread:'Dread',attacks:'Attacks on the door',footsteps:'Footsteps',people:'People',monsters:'Monsters',halls:'Hallways',voices:'Your radio'};

function parseLength(text=''){
 const nums=[...String(text).matchAll(/(\d+(?:\.\d+)?)/g)].map(m=>Number(m[1]));
 if(nums.length<2)return null;
 return {min:Math.min(nums[0],nums[1]),max:Math.max(nums[0],nums[1])};
}

function relaxed(slot,seconds){
 const range=parseLength(slot.length);
 if(!range||!Number.isFinite(seconds))return '';
 if(seconds<range.min*0.45)return 'Shorter than the usual '+slot.length+'. You can still keep it.';
 if(seconds>range.max*1.8)return 'Longer than the usual '+slot.length+'. Crop it if the game should use only part.';
 return '';
}

function wavBlob(buffer){
 const samples=buffer.getChannelData(0),view=new DataView(new ArrayBuffer(44+samples.length*2));
 const str=(o,s)=>{for(let i=0;i<s.length;i++)view.setUint8(o+i,s.charCodeAt(i));};
 str(0,'RIFF');view.setUint32(4,36+samples.length*2,true);str(8,'WAVE');str(12,'fmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,buffer.sampleRate,true);view.setUint32(28,buffer.sampleRate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);str(36,'data');view.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++){const s=Math.max(-1,Math.min(1,samples[i]));view.setInt16(44+i*2,s<0?s*0x8000:s*0x7fff,true);}
 return new Blob([view.buffer],{type:'audio/wav'});
}

async function decode(file){
 const ctx=new AudioContext();
 const audio=await ctx.decodeAudioData(await file.arrayBuffer());
 await ctx.close();
 return audio;
}

function sliceBuffer(audio,start,end){
 const rate=audio.sampleRate;
 const from=Math.max(0,Math.floor(start*rate));
 const to=Math.min(audio.length,Math.ceil(end*rate));
 const out=new AudioBuffer({length:Math.max(1,to-from),sampleRate:rate,numberOfChannels:1});
 const dest=out.getChannelData(0);
 const src=audio.getChannelData(0);
 dest.set(src.subarray(from,to));
 return out;
}

export function mountSoundStudio(root){
 const sound=createExteriorSound({volume:.8,beds:false,audition:true});
 const groups=[...new Set(SOUND_CATALOG.map(s=>s.group))];
 let current=groups[0],installed=new Map(),space='full';
 root.innerHTML='';
 const nav=document.createElement('nav');
 const list=document.createElement('section');
 const spacePick=document.createElement('select');
 spacePick.innerHTML='<option value="full">Clear — the sound itself</option><option value="far">Far down the hall</option><option value="behind-door">Through the closed door</option><option value="intercom">Through the intercom</option>';
 spacePick.onchange=()=>{space=spacePick.value;sound.setPreviewSpace(space);};
 const exportBtn=document.createElement('button');
 exportBtn.type='button';
 exportBtn.textContent='Export package';
 exportBtn.onclick=async()=>{
  const rows=await listSounds();
  const files=[{name:'catalog.json',data:new TextEncoder().encode(JSON.stringify({version:1,clips:Object.fromEntries(rows.map(r=>[r.id,{file:r.name,duration:r.duration}]))},null,2))}];
  for(const row of rows)files.push({name:'audio/'+row.id+'-'+row.name.replace(/[^\w.-]+/g,'_'),data:new Uint8Array(await row.blob.arrayBuffer())});
  downloadBlob(zipStore(files),'sound-audition.zip');
 };
 const bar=document.createElement('div');
 bar.className='row';
 bar.append(spacePick,exportBtn);
 root.append(bar,nav,list);
 for(const group of groups){
  const b=document.createElement('button');
  b.type='button';
  b.textContent=LABELS[group]||group;
  b.onclick=()=>{current=group;render();};
  nav.append(b);
 }
 async function refresh(){installed=new Map((await listSounds()).map(row=>[row.id,row]));render();}
 function openEditor(slot,file){
  const dialog=document.createElement('dialog');
  dialog.style.cssText='width:min(720px,94vw);background:#1c1814;color:#f0e6d6;border:1px solid #8a7b66;padding:16px';
  const title=document.createElement('strong');
  title.textContent='Crop '+slot.id;
  const note=document.createElement('p');
  note.textContent='Usual length '+slot.length+'. The limit is a guide. Choose the part to save.';
  const canvas=document.createElement('canvas');
  canvas.width=680;canvas.height=120;
  const start=document.createElement('input');start.type='range';start.min='0';start.max='1000';start.value='0';
  const end=document.createElement('input');end.type='range';end.min='0';end.max='1000';end.value='1000';
  const status=document.createElement('p');
  const play=document.createElement('button');play.type='button';play.textContent='Play selection';
  const save=document.createElement('button');save.type='button';save.textContent='Save selection';
  const close=document.createElement('button');close.type='button';close.textContent='Cancel';
  dialog.append(title,note,canvas,start,end,status,play,save,close);
  document.body.append(dialog);
  dialog.showModal();
  let audio=null;
  decode(file).then(buf=>{
   audio=buf;
   const g=canvas.getContext('2d'),data=buf.getChannelData(0);
   g.fillStyle='#0c0b09';g.fillRect(0,0,canvas.width,canvas.height);
   g.strokeStyle='#d7c4a3';g.beginPath();
   for(let x=0;x<canvas.width;x++){
    const i=Math.floor(x/canvas.width*data.length);
    const y=canvas.height/2-data[i]*canvas.height*0.45;
    x?g.lineTo(x,y):g.moveTo(x,y);
   }
   g.stroke();
   status.textContent=buf.duration.toFixed(2)+' s loaded. '+ (relaxed(slot,buf.duration)||'Length is usable.');
  });
  const bounds=()=>{
   const a=Number(start.value)/1000*audio.duration,b=Number(end.value)/1000*audio.duration;
   return [Math.min(a,b),Math.max(a,b)];
  };
  play.onclick=()=>{
   if(!audio)return;
   const [a,b]=bounds();
   const ctx=new AudioContext(),src=ctx.createBufferSource();
   src.buffer=audio;src.connect(ctx.destination);src.start(0,a,Math.max(0.02,b-a));
   src.onended=()=>ctx.close();
  };
  save.onclick=async()=>{
   if(!audio)return;
   const [a,b]=bounds();
   const cropped=sliceBuffer(audio,a,b);
   const blob=wavBlob(cropped);
   await saveSound(slot.id,new File([blob],slot.id+'.wav',{type:'audio/wav'}));
   dialog.close();dialog.remove();await refresh();
  };
  close.onclick=()=>{dialog.close();dialog.remove();};
 }
 function render(){
  list.replaceChildren();
  for(const slot of SOUND_CATALOG.filter(s=>s.group===current)){
   const row=document.createElement('article');
   const file=installed.get(slot.id);
   const name=document.createElement('div');
   name.innerHTML='<strong>'+slot.id+'</strong><div>'+slot.note+'</div><div class="meta">File: '+(slot.file||('catalog/'+slot.id+'.wav'))+' · usual '+slot.length+' · '+(file?'saved locally':slot.source)+'</div>';
   const play=document.createElement('button');
   play.type='button';
   play.textContent=file||slot.status!=='empty'?'Play current':'No sound yet';
   play.disabled=!file&&slot.status==='empty';
   play.onclick=async()=>{
    await sound.unlock();
    if(file){const url=URL.createObjectURL(file.blob);const audio=new Audio(url);audio.onended=()=>URL.revokeObjectURL(url);audio.play();return;}
    const heard=sound.preview(slot.id,space);
    if(heard==='none')play.textContent='No sound yet';
   };
   const label=document.createElement('label');
   label.textContent=file?'Replace':'Upload and crop';
   const input=document.createElement('input');
   input.type='file';input.accept='audio/*';input.hidden=true;
   input.onchange=()=>{if(input.files[0])openEditor(slot,input.files[0]);};
   label.append(input);
   row.append(name,play,label);
   if(file){
    const clear=document.createElement('button');
    clear.type='button';clear.textContent='Remove';
    clear.onclick=async()=>{await deleteSound(slot.id);await refresh();};
    row.append(clear);
   }
   list.append(row);
  }
 }
 refresh();
}
