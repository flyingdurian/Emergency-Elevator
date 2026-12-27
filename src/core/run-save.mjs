// Local campaign save. Hidden natures stay in the save blob and are never shown on the landing.
export const RUN_SAVE_KEY='ee.campaign.run.v1';

export function readRunSave(storage=globalThis.localStorage){
 try{
  const raw=storage?.getItem?.(RUN_SAVE_KEY);
  if(!raw)return null;
  const save=JSON.parse(raw);
  if(!save||save.schema!=='ee.campaign.run.v1')return null;
  if(!Number.isInteger(save.seed)||!Number.isInteger(save.stage)||save.stage<1||save.stage>12)return null;
  if(save.level!=null&&(!Number.isInteger(save.level)||save.level<1||save.level>15))return null;
  if(save.mode!=='classic'&&save.mode!=='nightmare')return null;
  if(!Array.isArray(save.cabin))return null;
  return save;
 }catch{return null;}
}

export function writeRunSave(save,storage=globalThis.localStorage){
 if(!storage?.setItem||!save)return false;
 storage.setItem(RUN_SAVE_KEY,JSON.stringify({schema:'ee.campaign.run.v1',savedAt:Date.now(),...save}));
 return true;
}

export function clearRunSave(storage=globalThis.localStorage){
 storage?.removeItem?.(RUN_SAVE_KEY);
}

export function runSaveSummary(save){
 if(!save)return '';
 const mode=save.mode==='classic'?'Classic':'Nightmare';
 const floor=Number.isInteger(save.floor)?save.floor:'?';
 const aboard=Array.isArray(save.cabin)?save.cabin.length:0;
 const level=Number.isInteger(save.level)?save.level:1;
 return mode+' · level '+level+' · floor '+floor+' · '+aboard+' aboard';
}
