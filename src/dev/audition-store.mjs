// Browser-only replacements. Nothing here is a manifest the director has to edit.
const DB='ee-audition',REV='ee-audition-rev';
function open(){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open(DB,1);
  req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains('sounds'))db.createObjectStore('sounds',{keyPath:'id'});if(!db.objectStoreNames.contains('sheets'))db.createObjectStore('sheets',{keyPath:'id'});};
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
}
function done(req){return new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
function bump(){try{localStorage.setItem(REV,String(Date.now()));}catch{}}
export function auditionRevision(){try{return localStorage.getItem(REV)||'';}catch{return '';}}
export async function listSounds(){if(typeof indexedDB==='undefined')return [];const db=await open();return done(db.transaction('sounds').objectStore('sounds').getAll());}
export async function saveSound(id,file){
 const db=await open(),copy=file.slice(0,file.size,file.type||'audio/wav');
 const ctx=new AudioContext(),audio=await ctx.decodeAudioData(await file.arrayBuffer());await ctx.close();
 await done(db.transaction('sounds','readwrite').objectStore('sounds').put({id,name:file.name,duration:audio.duration,type:copy.type,blob:copy,updated:Date.now()}));
 bump();return audio.duration;
}
export async function deleteSound(id){const db=await open();await done(db.transaction('sounds','readwrite').objectStore('sounds').delete(id));bump();}
export async function listSheets(){if(typeof indexedDB==='undefined')return [];const db=await open();return done(db.transaction('sheets').objectStore('sheets').getAll());}
export async function saveSheet(record){const db=await open();await done(db.transaction('sheets','readwrite').objectStore('sheets').put({...record,updated:Date.now()}));bump();}
export async function deleteSheet(id){const db=await open();await done(db.transaction('sheets','readwrite').objectStore('sheets').delete(id));bump();}
