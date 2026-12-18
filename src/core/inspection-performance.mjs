// Camera-aware civilian performance. Only public view state and visible clues
// are inputs: hidden passenger nature is neither supplied nor consulted.
const hash=(id,role)=>{let h=2166136261;for(const ch of String(role)+':'+String(id))h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;return h/4294967296;};
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export function visibleInspectionActing({id,role,clue=null,elapsedMs=0,inspectionLooks=1,reducedMotion=false}){
 if(reducedMotion||elapsedMs<0)return {dx:0,dy:0,breath:1,blink:0,posture:'neutral'};
 const seed=hash(id,role),pauseAt=460+Math.floor(seed*440),duration=370+Math.floor(seed*320),t=elapsedMs-pauseAt;
 // Every passenger, civilian or mimic, can briefly tense up when watched.
 const held=smooth(t/140)*(1-smooth((t-duration)/210)),nervous=Math.sin(elapsedMs/(530+seed*240));
 const revealed=!!clue&&elapsedMs>=1100;
 const abnormal=revealed?smooth((elapsedMs-1100)/330):0;
 // Mimic-specific action is only possible AFTER its existing visible clue.
 // A possessed actor goes unnaturally still, then drifts out of sync.
 const breath=1-held*.65-abnormal*.90;
 const returning=abnormal&&inspectionLooks>1?Math.sin(elapsedMs/(145+seed*35))*Math.min(1,inspectionLooks-1)*.92:0;
 const slip=abnormal*Math.sin(elapsedMs/(230+seed*75))*1.4+returning;
 return {dx:(nervous*.52*(1-held)+slip)*(.65+seed*.5),dy:-held*(.65+seed*.7)+abnormal*.40,
  breath:Math.max(0,breath),blink:held*.30+(revealed?0:Math.max(0,nervous)*.09),
  posture:abnormal>.75?'revealed-stillness':held>.5?'bracing':'neutral'};
}

// Other visible occupants notice an already PUBLIC anomaly. This is a
// witness reaction, never a detector or hidden-nature access path.
export function publicWitnessReaction({id,role,slot,visibleClueSlots=[],elapsedMs=0,reducedMotion=false}){
 if(reducedMotion||!visibleClueSlots.length||elapsedMs<1350)return {dx:0,dy:0,active:false};
 const other=visibleClueSlots.filter(x=>x!==slot);
 if(!other.length)return {dx:0,dy:0,active:false};
 const closest=Math.min(...other.map(x=>Math.abs(slot-x)));
 if(closest>3)return {dx:0,dy:0,active:false};
 const h=hash(id,role),delay=1350+h*360;
 const ease=smooth((elapsedMs-delay)/230)*(1-smooth((elapsedMs-delay-550)/580));
 return {dx:(slot<Math.min(...other)?-1:1)*ease*(1.1+h*.7),dy:-ease*(.8+h*.4),active:ease>.12};
}
