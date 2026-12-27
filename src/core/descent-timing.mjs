// Authorable descent timing. Pause follows the door close. Travel scales with floor delta.
export const DESCENT_TIMING=Object.freeze({
 pauseMs:1100,
 baseMs:4800,
 perFloorMs:420,
 minMs:5200,
 maxMs:12000,
 overrides:Object.freeze({
  '50-48':4800,
  '50-46':6400,
  '50-45':6000,
  '50-42':6200,
  '50-40':7400,
  '50-38':6600,
  '50-37':8200,
  '14-8':6800,
  '8-1':7400
 })
});

export function descentPauseMs(config=DESCENT_TIMING){
 const pause=Number(config?.pauseMs);
 return Number.isFinite(pause)?Math.max(0,pause):DESCENT_TIMING.pauseMs;
}

export function descentTravelMs(fromFloor,toFloor,config=DESCENT_TIMING){
 const from=Number(fromFloor),to=Number(toFloor);
 const key=Number.isFinite(from)&&Number.isFinite(to)?from+'-'+to:null;
 const override=key&&config?.overrides?config.overrides[key]:null;
 if(Number.isFinite(override))return override;
 const delta=Number.isFinite(from)&&Number.isFinite(to)&&to>0?Math.max(1,from-to):Math.max(1,from||1);
 const raw=(config?.baseMs??DESCENT_TIMING.baseMs)+delta*(config?.perFloorMs??DESCENT_TIMING.perFloorMs);
 const min=config?.minMs??DESCENT_TIMING.minMs,max=config?.maxMs??DESCENT_TIMING.maxMs;
 return Math.max(min,Math.min(max,Math.round(raw)));
}
