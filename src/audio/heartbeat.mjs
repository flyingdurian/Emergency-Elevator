// Presentation-only heartbeat. Never inspect occupants, clues or encounter truth.
const clamp=n=>Math.max(0,Math.min(1,n));
export function heartbeatProfile(s){
 const active=s.phase==='descent'&&!s.departurePending&&Number.isFinite(s.arrivalRemainingMs);
 const urgency=active?clamp(1-s.arrivalRemainingMs/7000):0;
 return {active,intensity:active?.18+.42*urgency:0,bpm:68+64*urgency};
}
export function createHeartbeat(){
 let last=null,next=Infinity;
 return {reset(){last=null;next=Infinity;},update(s){
 const now=s.now,p=heartbeatProfile(s);
 if(!Number.isFinite(now)||!p.active){last=null;next=Infinity;return [];}
 if(!last||now<last.now||s.seed!==last.seed||s.stage!==last.stage||now-last.now>500){
 next=now+60000/p.bpm;last={now,seed:s.seed,stage:s.stage};return [];
 }
 last={now,seed:s.seed,stage:s.stage};
 if(now<next)return [];
 next=now+60000/p.bpm;
 return [{kind:'heartbeat',at:now,intensity:p.intensity,bpm:p.bpm}];
 }};
}
