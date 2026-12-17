// Optional owner-delivered photographic bank. A disabled manifest preserves
// the existing six environments and requires no missing binary fetches.
export function mergeHallExpansion(reg,ext){
 if(!ext?.enabled)return reg;
 if(ext.version!==1||Object.keys(ext.halls??{}).length!==6)throw Error('Invalid hallway expansion');
 const halls={...reg.exterior.halls},variants={};
 for(const [id,file] of Object.entries(ext.halls)){
  if(halls[id]||!/^[-a-z]+\.webp$/.test(file)||!ext.assets?.[file]||ext.assets[file].width!==678||ext.assets[file].height!==665)throw Error('Invalid hallway registration '+id);
  halls[id]=file;
 }
 for(const [base,next] of Object.entries(ext.variants??{})){
  if(!reg.exterior.halls[base]||!ext.halls[next])throw Error('Invalid hallway variant '+base);
  variants[base]=next;
 }
 if(new Set(Object.values(variants)).size!==6||Object.keys(variants).length!==6)throw Error('Incomplete hallway variant bank');
 return {...reg,assets:{...reg.assets,...ext.assets},exterior:{...reg.exterior,halls,variants}};
}
export function selectHall(reg,id,floor,extended){
 const e=reg.exterior;
 const variant=extended&&floor>0&&(floor-1)%12>=6?e.variants?.[id]:null;
 return e.halls[variant??id]??e.halls[e.aliases[id]]??e.halls['patient-ward'];
}
