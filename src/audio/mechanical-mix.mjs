// Cabin-fixed continuous physical layers; independent of actor identity and game logic.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function mechanicalMix(s){
 const power=clamp(s.cabinPower??1),door=clamp(s.doorProgress??0),rear=(1-Math.cos((s.cameraAngle??0)*Math.PI/180))/2;
 const moving=s.phase==='descent'&&!s.departurePending&&!!s.travel,p=clamp(s.travel?.progress??0);
 // Matches transitView smoothstep derivative rather than a constant-speed loop.
 const velocity=moving?4*p*(1-p):0;
 const near=moving?Math.max(0,...(s.travel?.portals??[]).map(q=>clamp(1-Math.abs(q.offsetY)/1.4))):0;
 const travellingGain=moving?.035+.095*velocity:0;
 return {velocity,near,
  ventilation:.026+.025*power,ventCutoff:240+power*280+door*260,
  ballast:.009*power*(1-.3*rear),ballastHz:120,
  shaft:travellingGain*(.72+.28*near),shaftCutoff:180+velocity*620+near*350,
  motor: moving?.012+.035*velocity:0,motorHz:42+54*velocity,
  motorCutoff:100+velocity*150,
  hallway:door*(1-.42*rear)*.021,hallCutoff:480+door*1350};
}
