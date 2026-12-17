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
 if(t<1310)return 6;
 if(t<1420)return 3;
 if(t<1530)return 4;
 if(t<1660)return 5;
 if(t<1770)return 3;
 if(t<1880)return 4;
 if(t<2300)return 5;
 if(t<3700)return 6;
 if(t<5100)return 2;
 return 7;
}

// Visible small tap impulse follows the exact same clock as the knock event.
// Shared by humans and mimics; never changes latch or rescue timing.
export function distressVibration(age){
 const t=Math.max(0,age)%DISTRESS_CYCLE_MS;
 const last=events.filter(e=>e.type==='knock'&&e.at<=t).at(-1);
 if(!last||t-last.at>240)return 0;
 const dt=(t-last.at)/1000;
 return 1.8*Math.exp(-dt*13)*Math.sin(dt*95);
}


// Role-specific performances reuse registered contact frames, not new rigs.
// The Patient remains the original reference. No input includes hidden nature.
const performance=(cycle,knocks,pleas,strength)=>({cycle,strength,events:[...knocks.map(at=>({at,type:'knock'})),...pleas.map(at=>({at,type:'plea'}))].sort((a,b)=>a.at-b.at)});
const performances=Object.freeze({
 nurse:performance(7200,[420,2160],[920,3750],.72),
 doctor:performance(8100,[260,640,3300],[1280,4600],.84),
 janitor:performance(6800,[150,480,1950],[1020,3480],1),
 businessman:performance(7500,[220,540,870],[1550,4200],.90),
 salaryman:performance(7400,[310,1630],[830,3520],.76),
 visitor:performance(7100,[190,1520],[750,2950],.78),
 orderly:performance(6900,[240,580,2300],[1100,3900],.94),
 security:performance(8300,[220,620,3650],[1420,4900],1)
});
export function roleDistress(role){return performances[role]??null;}
export function contactEvent(index,role){const p=roleDistress(role);if(!p)return distressEvent(index);const e=p.events[index%p.events.length],cycle=Math.floor(index/p.events.length);return {...e,at:e.at+cycle*p.cycle,variant:index%2,strength:p.strength};}
export function contactPose(age,role){const p=roleDistress(role);if(!p)return distressPose(age);const t=Math.max(0,age)%p.cycle;const knock=p.events.find(e=>e.type==='knock'&&t>=e.at-105&&t<e.at+245);if(knock){const dt=t-knock.at;return dt<0?3:dt<105?4:5;}const plea=p.events.find(e=>e.type==='plea'&&t>=e.at-110&&t<e.at+1100);if(plea)return 6;return t<110?1:t>p.cycle-1100?7:2;}
export function contactVibration(age,role){const p=roleDistress(role);if(!p)return distressVibration(age);const t=Math.max(0,age)%p.cycle,last=p.events.filter(e=>e.type==='knock'&&e.at<=t).at(-1);if(!last||t-last.at>240)return 0;const dt=(t-last.at)/1000;return p.strength*1.8*Math.exp(-dt*13)*Math.sin(dt*95);}
