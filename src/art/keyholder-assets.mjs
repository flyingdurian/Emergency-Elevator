// Campaign 3 uses the same CURRENT photographic registration as Campaigns 1/2.
// public/art/manifest.json is an obsolete contract-only schema with /art/halls/
// placeholders; none of those paths are valid game assets.
import {mergeHallExpansion,selectHall} from './hall-expansion.mjs';

export const KEYHOLDER_HALL_IDS=Object.freeze([
 'maintenance','patient-ward','isolation-wing','utility','surgical-ward'
]);
export const KEYHOLDER_CABIN_FILES=Object.freeze([
 'front-cabin.png','door-left.png','door-right.png','interior/right.webp'
]);
const filename=file=>typeof file==='string'&&/^[a-z0-9-]+\.webp$/.test(file);
export function keyholderAssetPlan(front,expansion=null){
 if(front?.version!==4||!Array.isArray(front.aperture)||front.aperture.length!==4||
    front.width<=0||front.height<=0||!front.exterior?.halls)throw Error('Keyholder requires active front-registration.json');
 const registry=expansion?.enabled?mergeHallExpansion(front,expansion):front;
 const floors={};
 const files=new Set();
 for(let stop=1;stop<=12;stop++){
  for(const id of KEYHOLDER_HALL_IDS){
   const selected=selectHall(registry,id,stop,true);
   if(!filename(selected))throw Error('Missing registered hall for '+id+' at stop '+stop);
   if(!registry.assets?.[selected])throw Error('Hall asset not listed in current registration: '+selected);
   floors[stop+':'+id]=selected;
   files.add(selected);
  }
 }
 return {files:[...files].sort(),floors,
  aperture:{x:front.aperture[0]/front.width,y:front.aperture[1]/front.height,
   w:front.aperture[2]/front.width,h:front.aperture[3]/front.height},
  cabin:KEYHOLDER_CABIN_FILES};
}
export const keyholderAssetURL=file=>{
 if(typeof file!=='string'||!/^[-a-z0-9/]+\.(?:webp|png)$/.test(file)||file.includes('..'))
  throw Error('Unsafe or unregistered image filename: '+file);
 return '/art/'+file;
};
