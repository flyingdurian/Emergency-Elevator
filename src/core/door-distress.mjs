// Deterministic sparse pleading and glass contact. Shared by humans and mimics.
const events=Object.freeze([{at:180,type:'knock'},{at:680,type:'plea'},{at:1420,type:'knock'},{at:1770,type:'knock'},{at:2950,type:'plea'}]);
export const DISTRESS_CYCLE_MS=6400;
export function distressEvent(index){
 const e=events[index%events.length],cycle=Math.floor(index/events.length);
 return {...e,at:e.at+cycle*DISTRESS_CYCLE_MS,variant:e.type==='plea'?(index%2):0};
}
export function distressPose(age){
 const t=Math.max(0,age)%DISTRESS_CYCLE_MS;
 if(t<110)return 1;
 if(t<180)return 3;
 if(t<285)return 4;
 if(t<420)return 5;
 if(t<1420)return 6;
 if(t<1530)return 4;
 if(t<1770)return 5;
 if(t<1880)return 4;
 if(t<2300)return 5;
 if(t<3700)return 6;
 if(t<5100)return 2;
 return 7;
}
