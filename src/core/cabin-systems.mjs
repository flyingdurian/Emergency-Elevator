import {floorSeed} from './transit.mjs';
// Opt-in CD001 systems trial, tunable before normal-route assignment.
export const DOOR_FAULT=Object.freeze({chance:.18,presses:4,minPressMs:95,minThreatLeadMs:2400});
export function chooseDoorFault(seed,stage,mode,leadMs){
 if(!['random','open','half'].includes(mode)||leadMs<DOOR_FAULT.minThreatLeadMs)return null;
 if(mode==='random'&&floorSeed(seed,stage,0xd00f)>=DOOR_FAULT.chance)return null;
 return mode==='random'?(floorSeed(seed,stage,0xd010)<.5?'open':'half'):mode;
}
const clamp=n=>Math.max(0,Math.min(1,n));
const smooth=n=>{const t=clamp(n);return t*t*(3-2*t);};
export function inspectionTension({phase,angle,now,firstTurnAt,turnMs,remaining,beat,fault,stress=0}){
 const rear=phase==='descent'&&angle>0,age=firstTurnAt===null?Infinity:now-firstTurnAt;
 // Close near completion of the initial turn, reopen promptly. Do not hide
 // already visible scheduled reveals or the final decision interval.
 // One slow lid close as the cabin comes into view, open again before a reveal.
 // A full blink during the reveal would hide the thing the player turned to see.
 const blinkStart=turnMs*.78,blinkClose=120,blinkHold=50,blinkOpen=280;
 const blinkT=age-blinkStart;
 const blink=rear&&beat!=='reveal'&&remaining>=850&&blinkT>=0&&blinkT<blinkClose+blinkHold+blinkOpen
  ?(blinkT<blinkClose?smooth(blinkT/blinkClose):blinkT<blinkClose+blinkHold?1:1-smooth((blinkT-blinkClose-blinkHold)/blinkOpen)):0;
 const level=clamp(fault?.active?.90:rear?.36+.30*angle/180+(beat==='reveal'?.20:0)+.13*(1-clamp(remaining/2200))+stress*.22:.16+stress*.48);
 return {level,bpm:Math.round(64+level*64),blink,edge:rear?clamp((level-.4)*.42):fault?.active?.14:stress>.45?.08:0};
}

// Dedicated emergency circuit: temporary outage, not a permanent softlock.
// Natural cabin failures affect panel power during descent; controlled fixture
// can exercise a stationary outage without adding random pre-close unfairness.
export function panelPowerAt(now,openedAt,phase,departureAt,cabinFaultMs,forcedMs){const start=forcedMs!=null?openedAt+forcedMs:phase==='descent'&&cabinFaultMs!=null?Math.max(departureAt??openedAt,openedAt+cabinFaultMs):Infinity;return now<start||now>=start+900;}

export function doorJamMotion(fault,now,reducedMotion=false){
 if(!fault?.active||!Number.isFinite(now)||now<fault.readyAt||reducedMotion)return {left:0,right:0,pulse:0};
 const age=now-fault.readyAt,kick=Number.isFinite(fault.lastPressAt)&&fault.lastPressAt>=0?Math.max(0,1-(now-fault.lastPressAt)/210):0;
 const resistance=Math.max(.15,1-(fault.presses??0)/Math.max(1,fault.required??4));
 const amount=Math.max(-4,Math.min(4,Math.sin(age*.087)*Math.sin(age*.039)*1.8*resistance+Math.sin(Math.max(0,now-(fault.lastPressAt??-1e9))*.075)*2.8*kick));
 return {left:amount*(fault.kind==='half'?1:-.65),right:amount*(fault.kind==='open'?1:-.78),pulse:Math.min(1,Math.abs(amount)/4+kick*.4)};
}
