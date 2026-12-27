// Linger-based cabin tension. Leaving soon after a rescue lets it fall.
// Spikes raise heart rate, breath, fog, flicker, and distant creature sound.
const clamp=n=>Math.max(0,Math.min(1,n));

export function createCabinTension(){
 let level=.18,last=null,spikeUntil=0,rescued=false,envBoost=0;
 return {
  resetFloor(){rescued=false;spikeUntil=0;},
  tick(now,info={}){
   const dt=last==null?0:Math.max(0,now-last);last=now;
   const phase=info.phase??'';
   if(info.rescued)rescued=true;
   if(info.hit>.12||info.scare||info.reveal||info.doorThreat)spikeUntil=Math.max(spikeUntil,now+(info.doorThreat?900:1600));
   const lingering=phase==='encounter'&&rescued&&!info.remainingHumans;
   const calm=['sealed','descent','opening','closing'].includes(phase)&&!info.hit&&!info.hostile;
   if(phase==='descent')level-=dt/7800;
   else if(lingering)level+=dt/11000;
   else if(info.doorThreat)level=Math.max(level,.74);
   else if(info.doorClear)level=Math.min(level,.34);
   else if(info.hostile)level+=dt/16000;
   else if(calm)level-=dt/9000;
   else level+=dt/28000;
   if(info.hit>.12)level+=info.hit*.16;
   if(info.scare||info.reveal)level=Math.max(level,.78);
   if(now<spikeUntil)level=Math.max(level,.7);
   envBoost=info.lighting==='blackout'||info.lighting==='cascade'?16:info.lighting&&info.lighting!=='steady'?8:0;
   if(info.lighting==='blackout'||info.lighting==='cascade')level=Math.max(level,.4);
   else if(info.lighting&&info.lighting!=='steady')level=Math.max(level,.28);
   if(info.doorThreat)level=Math.max(level,.82);
   level=clamp(level);
   return this.inspect(now);
  },
  inspect(now=0){
   const spike=now<spikeUntil||level>.74;
   return {
    level,
    rescued,
    spike,
    fog:clamp((level-.42)/.5),
    flicker:level>.6,
    breathing:level>.55,
    monster:level>.62,
    bpmBoost:Math.round(level*36+(spike?18:0)+envBoost)
   };
  }
 };
}
