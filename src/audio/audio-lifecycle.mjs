// Presentation-only lifecycle. A single traction start per departure, a single
// stop on arrival, and sparse simulation-clock ambient cues without catch-up bursts.
function random(seed,key){let h=2166136261;for(const c of seed+':'+key){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return ((h^(h>>>16))>>>0)/4294967296;}
export function createAudioLifecycle(){
 let last=null,nextDrip=Infinity,nextCreak=Infinity,n=0,seed=0;
 function reset(){last=null;nextDrip=nextCreak=Infinity;n=0;seed=0;}
 function update(s,events=[]){
  const now=s.now??0,out=[],moving=s.phase==='descent'&&!s.departurePending;
  if(!last||now<last.now||s.seed!==seed){reset();seed=s.seed;nextDrip=now+4300+random(seed,'drip-start')*4200;}
  const fresh=events.filter(e=>e.at===undefined||e.at<=now&&now-e.at<=500);
  const arrival=fresh.some(e=>e.type==='arrival');
  const departure=fresh.some(e=>e.type==='departure'||e.type==='phase'&&e.phase==='descent'&&!s.departurePending);
  // Ignore duplicate event delivery and overlapping phase/departure notices.
  if(moving&&!last?.moving&&(departure||last))out.push('motor-start');
  if(arrival&&(!last||last.moving||last.stage!==s.stage))out.push('motor-stop');
  if(moving&&!last?.moving)nextCreak=now+1100+random(seed,'creak:'+s.stage)*1000;
  if(!moving)nextCreak=Infinity;
  if(now>=nextDrip){if(last&&now-last.now<=500)out.push('drip');nextDrip=now+4800+random(seed,'drip:'+n++)*6500;}
  if(now>=nextCreak){if(last&&now-last.now<=500)out.push('creak');nextCreak=now+2100+random(seed,'creak:'+n++)*4100;}
  last={now,moving,stage:s.stage};return out;
 }
 return {update,reset};
}
