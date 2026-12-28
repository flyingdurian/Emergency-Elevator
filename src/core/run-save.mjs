import {CAMPAIGN_IDS,campaignId,campaignDisplayName,campaignLevelLimit} from './campaign-identity.mjs';
// v1 was a single global slot with no campaign identity. Preserve it only for Campaign 1.
export const RUN_SAVE_KEY='ee.campaign.run.v1';
export const RUN_SAVE_SCHEMA='ee.campaign.run.v2';
export const RUN_SAVE_ACTIVE_KEY='ee.campaign.run.v2.active';
export const runSaveKey=campaign=>RUN_SAVE_SCHEMA+'.'+campaignId(campaign);

function validSave(s,campaign){
 if(!s||typeof s!=='object'||Array.isArray(s))return false;
 if(s.schema!==RUN_SAVE_SCHEMA||s.campaign!==campaign)return false;
 if(!Number.isInteger(s.seed)||s.seed<0||!Number.isInteger(s.stage)||s.stage<1||s.stage>12)return false;
 if(!Number.isInteger(s.level)||s.level<1||s.level>campaignLevelLimit(campaign))return false;
 if(!Array.isArray(s.cabin))return false;
 return campaign==='casual'?s.mode==='casual':['classic','nightmare'].includes(s.mode);
}
function parse(text){try{return text?JSON.parse(text):null;}catch{return null;}}
function legacySave(storage){
 const s=parse(storage?.getItem?.(RUN_SAVE_KEY));
 if(!s||s.schema!==RUN_SAVE_KEY||!Number.isInteger(s.seed)||s.seed<0||
 !Number.isInteger(s.stage)||s.stage<1||s.stage>12||
 (s.level!=null&&(!Number.isInteger(s.level)||s.level<1||s.level>15))||
 !['classic','nightmare'].includes(s.mode)||!Array.isArray(s.cabin))return null;
 return {...s,level:s.level??1,campaign:'02'};
}
function readV2(storage,id){
 const s=parse(storage?.getItem?.(runSaveKey(id)));
 return validSave(s,id)?s:null;
}
export function readRunSave(storage=globalThis.localStorage,campaign=null){
 try{
  if(campaign!=null){
   const id=campaignId(campaign);
   return readV2(storage,id)??(id==='02'?legacySave(storage):null);
  }
  const all=CAMPAIGN_IDS.map(id=>readV2(storage,id)).filter(Boolean);
  const active=storage?.getItem?.(RUN_SAVE_ACTIVE_KEY);
  if(active&&all.some(s=>s.campaign===active))return all.find(s=>s.campaign===active);
  if(all.length)return all.sort((a,b)=>(b.savedAt??0)-(a.savedAt??0))[0];
  return legacySave(storage);
 }catch{return null;}
}
export function writeRunSave(save,storage=globalThis.localStorage){
 if(!storage?.setItem||!save)return false;
 try{
  const id=campaignId(save.campaign??(save.mode==='casual'?'casual':'02'));
  const value={...save,schema:RUN_SAVE_SCHEMA,campaign:id,level:save.level??1,savedAt:Date.now()};
  if(!validSave(value,id))return false;
  storage.setItem(runSaveKey(id),JSON.stringify(value));
  storage.setItem(RUN_SAVE_ACTIVE_KEY,id);
  if(id==='02')storage.removeItem?.(RUN_SAVE_KEY);
  return true;
 }catch{return false;}
}
export function clearRunSave(storage=globalThis.localStorage,campaign=null){
 if(!storage?.removeItem)return;
 if(campaign==null){
  for(const id of CAMPAIGN_IDS)storage.removeItem(runSaveKey(id));
  storage.removeItem(RUN_SAVE_ACTIVE_KEY);storage.removeItem(RUN_SAVE_KEY);
  return;
 }
 const id=campaignId(campaign);
 storage.removeItem(runSaveKey(id));
 if(id==='02')storage.removeItem(RUN_SAVE_KEY);
 if(storage?.getItem?.(RUN_SAVE_ACTIVE_KEY)===id){
  storage.removeItem(RUN_SAVE_ACTIVE_KEY);
  const remaining=CAMPAIGN_IDS.map(k=>readV2(storage,k)).filter(Boolean)
   .sort((a,b)=>(b.savedAt??0)-(a.savedAt??0));
  if(remaining.length)storage.setItem(RUN_SAVE_ACTIVE_KEY,remaining[0].campaign);
 }
}
export function runSaveSummary(save){
 if(!save)return '';
 const mode=save.mode==='casual'?'Casual':save.mode==='classic'?'Classic':'Nightmare';
 const floor=Number.isInteger(save.floor)?save.floor:'?';
 const aboard=Array.isArray(save.cabin)?save.cabin.length:0;
 const level=Number.isInteger(save.level)?save.level:1;
 return campaignDisplayName(save.campaign??'02')+' · '+mode+' · level '+level+' · floor '+floor+' · '+aboard+' aboard';
}
