// Campaign identity is persistent-state metadata, not a gameplay ruleset.
export const CAMPAIGN_IDS=Object.freeze(['02','2','casual']);
export function campaignId(value='02'){
 if(value==='02'||value==='1'||value===1)return '02';
 if(value==='2'||value===2)return '2';
 if(value==='casual')return 'casual';
 throw new Error('Unknown campaign: '+String(value));
}
export function campaignDisplayName(value='02'){
 const id=campaignId(value);
 return id==='02'?'Campaign 1':id==='2'?'Campaign 2':'Casual';
}
export function campaignLevelLimit(value='02'){
 const id=campaignId(value);
 return id==='02'?15:id==='2'?8:10;
}
