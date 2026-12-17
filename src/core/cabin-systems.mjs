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
 const canBlink=rear&&beat==='quiet'&&remaining>=850;
 const blink=canBlink?smooth((age-turnMs*.69)/(turnMs*.20))*smooth((turnMs+180-age)/230):0;
 const level=clamp(fault?.active?.90:rear?.36+.30*angle/180+(beat==='reveal'?.20:0)+.13*(1-clamp(remaining/2200)):.14+stress*.32);
 return {level,bpm:Math.round(64+level*64),blink,edge:rear?clamp((level-.4)*.42):fault?.active?.14:0};
}

// Dedicated emergency circuit: temporary outage, not a permanent softlock.
// Natural cabin failures affect panel power during descent; controlled fixture
// can exercise a stationary outage without adding random pre-close unfairness.
export function panelPowerAt(now,openedAt,phase,departureAt,cabinFaultMs,forcedMs){const start=forcedMs!=null?openedAt+forcedMs:phase==='descent'&&cabinFaultMs!=null?Math.max(departureAt??openedAt,openedAt+cabinFaultMs):Infinity;return now<start||now>=start+900;}
