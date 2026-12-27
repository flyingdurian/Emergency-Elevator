// Door emergency lights. Available on every floor. Battery drains while lit,
// recovers 1% a second while off, and gains 25% on each descent.
export const FLOODLIGHT_MS=14000;
export const EMERGENCY_START_MS=1000;

export function emergencyBrightness(battery){
 const level=Math.max(0,Math.min(1,battery));
 if(level>=.7)return 1;
 if(level>=.5)return .45+.55*((level-.5)/.2);
 if(level>=.25)return .18+.27*((level-.25)/.25);
 return Math.max(0,level/.25)*.18;
}

export function emergencyFlicker(battery,now,reduced=false){
 if(reduced||battery>=.5)return 1;
 const rate=battery<.1?18:battery<.25?11:6;
 const dip=battery<.1?.15:battery<.25?.35:.62;
 return (Math.sin(now/1000*rate)>.15)?1:dip;
}

export function emergencyStartup(ageMs,now,reduced=false){
 if(ageMs>=EMERGENCY_START_MS)return {left:1,right:1,ready:true};
 const flicker=reduced?1:((Math.sin(now/1000*22)>.05)?1:.18);
 if(ageMs<400)return {left:flicker,right:0,ready:false};
 if(ageMs<800)return {left:1,right:flicker,ready:false};
 return {left:1,right:1,ready:false};
}

export function createFloodlight({durationMs=FLOODLIGHT_MS}={}){
 let battery=1,on=false,last=null,floorKey='',stageKey='',litAt=null;
 return {
  resetFloor(key,lighting){
   if(key!==floorKey){
    const descended=floorKey!=='';
    floorKey=key;
    if(descended)battery=Math.min(1,battery+.25);
    on=false;last=null;litAt=null;
   }
   stageKey=lighting??stageKey;
  },
  toggle(){
   if(battery<=0){on=false;litAt=null;return false;}
   on=!on;
   litAt=on?(last??0):null;
   return on;
  },
  tick(now,drainScale=1){
   if(last!=null){
    const dt=Math.max(0,now-last),scale=Math.max(1,drainScale);
    if(on){battery=Math.max(0,battery-dt/durationMs*scale);if(battery<=0){on=false;litAt=null;}}
    else battery=Math.min(1,battery+dt/100000/scale);
   }
   last=now;
   if(on&&litAt==null)litAt=now;
   return this.inspect(now);
  },
  inspect(now=0){
   const brightness=emergencyBrightness(battery)*emergencyFlicker(battery,now);
   const start=on?emergencyStartup(Math.max(0,now-(litAt??now)),now):{left:0,right:0,ready:false};
   return {on,battery,available:true,brightness,left:start.left,right:start.right,ready:start.ready,dying:battery>0&&battery<.1,dead:battery<=0,charging:!on&&battery<1};
  }
 };
}
