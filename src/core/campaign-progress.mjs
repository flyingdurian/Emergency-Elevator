import {campaignId,campaignLevelLimit} from './campaign-identity.mjs';
// Preserve v1 Campaign 1 progress: prior builds used one global store.
export const CAMPAIGN_PROGRESS_KEY='ee.campaign.progress.v1';
export const CAMPAIGN_PROGRESS_SCHEMA='ee.campaign.progress.v2';
export const campaignProgressKey=campaign=>CAMPAIGN_PROGRESS_SCHEMA+'.'+campaignId(campaign);
const empty=()=>({unlocked:1,best:{}});
function normalized(data,id){
 if(!data||typeof data!=='object'||Array.isArray(data))return empty();
 const best=data.best&&typeof data.best==='object'&&!Array.isArray(data.best)?data.best:{};
 return {unlocked:Number.isInteger(data.unlocked)?Math.max(1,Math.min(campaignLevelLimit(id),data.unlocked)):1,best};
}
function parse(raw){try{return raw?JSON.parse(raw):null;}catch{return null;}}
export function readCampaignProgress(storage=globalThis.localStorage,campaign='02'){
 try{
  const id=campaignId(campaign);
  const saved=parse(storage?.getItem?.(campaignProgressKey(id)));
  if(saved?.schema===CAMPAIGN_PROGRESS_SCHEMA&&saved?.campaign===id)return normalized(saved,id);
  if(id==='02')return normalized(parse(storage?.getItem?.(CAMPAIGN_PROGRESS_KEY)),id);
  return empty();
 }catch{return empty();}
}
export function writeCampaignProgress(progress,storage=globalThis.localStorage,campaign='02'){
 if(!storage?.setItem||!progress)return false;
 try{
  const id=campaignId(campaign),value=normalized(progress,id);
  storage.setItem(campaignProgressKey(id),JSON.stringify({...value,schema:CAMPAIGN_PROGRESS_SCHEMA,campaign:id}));
  return true;
 }catch{return false;}
}
export function recordLevelClear(level,result,levelCount,storage=globalThis.localStorage,campaign='02'){
 const id=campaignId(campaign);
 const progress=readCampaignProgress(storage,id);
 if(!Number.isInteger(level)||level<1||level>campaignLevelLimit(id))return progress;
 const next=Math.min(campaignLevelLimit(id),levelCount,Math.max(progress.unlocked,level+1));
 const prev=progress.best[String(level)];
 const score={points:result?.points??0,stars:result?.stars??0,delivered:result?.delivered??0,opportunities:result?.opportunities??0};
 if(!prev||score.points>=(prev.points??0))progress.best[String(level)]=score;
 progress.unlocked=Math.max(progress.unlocked,next);
 writeCampaignProgress(progress,storage,id);
 return progress;
}
export function levelUnlocked(level,storage=globalThis.localStorage,campaign='02'){
 return level<=readCampaignProgress(storage,campaign).unlocked;
}
