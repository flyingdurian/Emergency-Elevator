// Optional Keyhole Campaign 3 photographic plate registration.
// The binary art pack is distributed separately until the generated image
// binaries are installed in /public/art/keyholder/. Its absence must NEVER
// prevent playable Keyholder startup or affect other campaigns.
export const KEYHOLE_PLATE_MANIFEST='/art/keyholder/manifest.json';
export const KEYHOLE_PLATE_BASE='/art/keyholder/';
export const KEYHOLE_PLATE_FILES=Object.freeze([
 'front-shell.png','front-master.webp','door-left.png','door-right.png','right-wall.webp'
]);
const isName=name=>typeof name==='string'&&/^[a-z][a-z0-9-]*\.(png|webp)$/.test(name);
const safeRect=(r,w,h)=>Array.isArray(r)&&r.length===4&&r.every(Number.isFinite)&&
 r[0]>=0&&r[1]>=0&&r[2]>0&&r[3]>0&&r[0]+r[2]<=w&&r[1]+r[3]<=h;
export function validateKeyholePlate(manifest){
 if(!manifest||manifest.id!=='keyholder-master-v1'||manifest.w<1024||manifest.h<576)
  throw Error('Unsupported Keyhole plate manifest');
 if(!safeRect(manifest.aperture,manifest.w,manifest.h)||
    !safeRect(manifest.floor_display,manifest.w,manifest.h))
  throw Error('Keyhole registration outside canvas');
 const [front,left,right,side]=[
  manifest.front,manifest.doors?.[0],manifest.doors?.[1],manifest.side
 ];
 const prefix='keyholder/';
 for(const name of [front,left,right,side]){
  if(typeof name!=='string'||!name.startsWith(prefix)||!isName(name.slice(prefix.length)))
   throw Error('Invalid Keyhole plate file path: '+String(name));
 }
 if(manifest.floor_display[1]+manifest.floor_display[3]>manifest.aperture[1])
  throw Error('Keyhole floor indicator overlaps moving doorway');
 return Object.freeze({
  id:manifest.id,w:manifest.w,h:manifest.h,
  aperture:Object.freeze([...manifest.aperture]),
  display:Object.freeze([...manifest.floor_display]),
  front:'/'+('art/'+front),left:'/'+('art/'+left),
  right:'/'+('art/'+right),side:'/'+('art/'+side)
 });
}
// Use a single manifest fetch and preflight every requested image. If the pack
// is absent or incomplete, return null and retain the existing photographic
// Cabin 02 fallback rather than trapping the player on an asset-error modal.
export async function loadKeyholePlate(fetcher=fetch,imageLoader=null){
 let response;
 try{response=await fetcher(KEYHOLE_PLATE_MANIFEST,{cache:'no-store'});}
 catch{return null;}
 if(!response?.ok)return null;
 let plate;
 try{plate=validateKeyholePlate(await response.json());}
 catch(error){console.warn('Keyhole art manifest rejected:',error);return null;}
 if(typeof imageLoader==='function'){
  try{await Promise.all([plate.front,plate.left,plate.right,plate.side].map(url=>imageLoader(url)));}
  catch(error){console.warn('Incomplete Keyhole photographic pack; using approved fallback:',error);return null;}
 }
 return plate;
}
export function keyholeFloorNumber(level,stop,levelCount=8,stopsPerLevel=12){
 const l=Math.max(1,Math.min(levelCount,Math.trunc(level)||1));
 const s=Math.max(1,Math.min(stopsPerLevel,Math.trunc(stop)||1));
 return (levelCount-l)*stopsPerLevel+stopsPerLevel-s+1;
}
export function normalizedKeyholeRect(rect,w,h){
 return {x:rect[0]/w,y:rect[1]/h,w:rect[2]/w,h:rect[3]/h};
}
