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
