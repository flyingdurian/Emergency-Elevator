export const SETTINGS_KEY='ee.settings.v1';

const defaults=()=>({volume:.48,tilt:true});

export function readSettings(storage=globalThis.localStorage){
 try{
  const raw=storage?.getItem?.(SETTINGS_KEY);
  if(!raw)return defaults();
  const parsed=JSON.parse(raw);
  const volume=Number(parsed?.volume);
  return {volume:Number.isFinite(volume)?Math.max(0,Math.min(1,volume)):defaults().volume,tilt:parsed?.tilt!==false};
 }catch{return defaults();}
}

export function writeSettings(settings,storage=globalThis.localStorage){
 const next={volume:Math.max(0,Math.min(1,Number(settings?.volume)||0)),tilt:settings?.tilt!==false};
 storage?.setItem?.(SETTINGS_KEY,JSON.stringify(next));
 return next;
}
