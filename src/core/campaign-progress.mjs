// Local campaign unlocks and best level scores. Hidden natures are never stored here.
export const CAMPAIGN_PROGRESS_KEY='ee.campaign.progress.v1';

export function readCampaignProgress(storage=globalThis.localStorage){
 try{
  const raw=storage?.getItem?.(CAMPAIGN_PROGRESS_KEY);
  const parsed=raw?JSON.parse(raw):null;
  const unlocked=Number.isInteger(parsed?.unlocked)?Math.max(1,parsed.unlocked):1;
  const best=parsed?.best&&typeof parsed.best==='object'?parsed.best:{};
  return {unlocked,best};
 }catch{
  return {unlocked:1,best:{}};
 }
}

export function writeCampaignProgress(progress,storage=globalThis.localStorage){
 if(!storage?.setItem||!progress)return false;
 storage.setItem(CAMPAIGN_PROGRESS_KEY,JSON.stringify({schema:CAMPAIGN_PROGRESS_KEY,unlocked:progress.unlocked,best:progress.best??{}}));
 return true;
}

export function recordLevelClear(level,result,levelCount,storage=globalThis.localStorage){
 const progress=readCampaignProgress(storage);
 const next=Math.min(levelCount,Math.max(progress.unlocked,level+1));
 const prev=progress.best[String(level)];
 const score={points:result?.points??0,stars:result?.stars??0,delivered:result?.delivered??0,opportunities:result?.opportunities??0};
 if(!prev||score.points>=(prev.points??0))progress.best[String(level)]=score;
 progress.unlocked=Math.max(progress.unlocked,level>=levelCount?levelCount:next);
 writeCampaignProgress(progress,storage);
 return progress;
}

export function levelUnlocked(level,storage=globalThis.localStorage){
 return level<=readCampaignProgress(storage).unlocked;
}
