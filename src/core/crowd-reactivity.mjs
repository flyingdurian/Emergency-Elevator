// A public, identity-neutral physical reaction when the player turns around.
// It moves only an already rendered atlas by a few pixels and never changes
// the approved cabin slot, pose anchor, passenger order or inspection deadline.
const hash=s=>{let n=2166136261;for(const ch of String(s))n=Math.imul(n^ch.charCodeAt(0),16777619)>>>0;return n/4294967296;};
const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
export function inspectionReaction(id,role,elapsedMs,{visibleAnomaly=false,impact=0,reducedMotion=false}={}){
 if(reducedMotion||elapsedMs<0)return {dx:0,dy:0,lean:0,blink:0};
 const natureNeutral=hash(role+':'+id),delay=90+Math.round(natureNeutral*180);
 const age=Math.max(0,elapsedMs-delay),start=smooth(age/240),recovery=1-smooth((age-520)/900);
 const flinch=Math.sin(Math.PI*Math.min(1,age/530))*start*recovery;
 const still=1-smooth((age-850)/1300);
 const profile=.62+.52*natureNeutral;
 const impactMotion=Math.min(1,Math.abs(impact)/4)*Math.sin(Math.min(age,250)/40)*.65;
 // Public-only anomaly: a small late counter-movement after the visible cue;
 // no access to nature, mutation recipes or hidden inspector truth.
 const witnessed=visibleAnomaly&&age>1200?Math.sin((age-1200)/85)*.65:0;
 return {dx:(flinch*1.7+impactMotion+witnessed)*profile,dy:-flinch*.95*profile,
  lean:(natureNeutral-.5)*still*.002,blink:flinch*.12};
}
