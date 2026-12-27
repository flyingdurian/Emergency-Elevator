// Timed, identity-neutral inspection sequence. No clue or sound identifies a hidden mimic before the reveal.
export const INSPECTION=Object.freeze({transitMs:7000,turnMs:550,returnMs:650,latestStartMs:3000,dimMs:350,revealMs:1650,fadeMs:450});
export function inspectionBeat(firstTurnAt,now){
 if(firstTurnAt===null)return null;
 const age=now-firstTurnAt-INSPECTION.turnMs;
 if(age<0)return 'turning';
 if(age<INSPECTION.dimMs)return 'dim';
 if(age<INSPECTION.dimMs+INSPECTION.revealMs)return 'reveal';
 return 'quiet';
}
export function cabinPower(now,openedAt,faultMs){
 if(faultMs===undefined||faultMs===null)return 1;
 return Math.max(0,Math.min(1,1-(now-openedAt-faultMs)/240));
}

// Five of ten descents, including the final leg, get a seeded, independent lighting event.
// Event timing is not triggered by looking, or by the presence of a mimic.
export function scheduledFlicker(seed,stage,stages){
 const mix=n=>{let x=(seed^Math.imul(n,0x9e3779b1))>>>0;x=Math.imul(x^(x>>>16),0x85ebca6b);return (x^(x>>>13))>>>0;};
 const ranked=Array.from({length:stages-1},(_,i)=>i+1).sort((a,b)=>mix(a)-mix(b)||a-b);
 const chosen=new Set([...ranked.slice(0,Math.max(0,Math.ceil(stages/2)-1)),stages]);
 return chosen.has(stage)?{start:3150+mix(stage+113)%450,dim:350,reveal:1650}:null;
}
// Public tell only. Glimpse is a turn-flash the player has to remember.
// Pulse is two short looks after the turn settles. Neither names the passenger.
export function publicInspectionCue({nature,mode,beat,settled,turning,turnAge,turnMs,scheduled,revealAfterTurn}){
 if(nature!=='mimic')return false;
 const age=turnAge??0;
 if(mode==='glimpse')return !!turning&&age>turnMs*.28&&age<turnMs*.62;
 if(revealAfterTurn&&!settled)return false;
 if(beat==='reveal')return true;
 if(scheduled&&mode==='persistent')return true;
 if(mode==='pulse'&&settled){const slot=(age-turnMs)%4600;return (slot>500&&slot<1100)||(slot>2400&&slot<3100);}
 return false;
}
export function scheduledBeat(elapsed,plan){
 if(!plan||elapsed<plan.start)return 'quiet';
 if(elapsed<plan.start+plan.dim)return 'dim';
 return elapsed<plan.start+plan.dim+plan.reveal?'reveal':'quiet';
}
