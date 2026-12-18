// Public door-fault pressure effects: visual stress and occasional contact
// rattle use repair state only, never change the door timeline or hit geometry.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function jamAtmosphere(fault,now,reducedMotion=false){
 if(!fault?.active||!Number.isFinite(now)||now<fault.readyAt)return {intensity:0,pulse:0,pan:0};
 const remaining=clamp(1-(fault.presses??0)/Math.max(1,fault.required??4),0,1),age=Math.max(0,now-fault.readyAt),recent=Math.max(0,1-(now-(fault.lastPressAt??-1e9))/400);
 const pulse=reducedMotion?0:(.5+.5*Math.sin(age*.028))*(.35+.65*remaining)+recent*.4;
 return {intensity:Math.min(.65,.11+.25*remaining+.16*recent),pulse:clamp(pulse,0,1),pan:fault.kind==='half'?-0.75:0.75};
}
export function createJamRattleTracker(){let stage=-1,at=-Infinity;return {reset(){stage=-1;at=-Infinity;},update(s){
 if(!s||s.phase!=='door-fault'||!s.doorFault?.active)return null;
 if(stage!==s.stage){stage=s.stage;at=-Infinity;}
 if(s.now<s.doorFault.readyAt||s.now-at<1550)return null;
 at=s.now;return {pan:s.doorFault.kind==='half'?-.7:.7,presses:s.doorFault.presses??0};
 }};}
