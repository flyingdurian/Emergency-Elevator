// Cabin-fixed continuous physical layers; independent of actor identity and game logic.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function mechanicalMix(s){
 const power=clamp(s.cabinPower??1),door=clamp(s.doorProgress??0),rear=(1-Math.cos((s.cameraAngle??0)*Math.PI/180))/2;
 const moving=s.phase==='descent'&&!s.departurePending&&!!s.travel,p=clamp(s.travel?.progress??0);
 // Matches transitView smoothstep derivative rather than a constant-speed loop.
 const velocity=moving?4*p*(1-p):0;
 const near=moving?Math.max(0,...(s.travel?.portals??[]).map(q=>clamp(1-Math.abs(q.offsetY)/1.4))):0;
 const travellingGain=moving?.035+.095*velocity:0;
 const context=s.contextualAudio?hallwayContext(s):null,leak=context?(.045+.955*door)*(1-.42*rear):door*(1-.42*rear);
 return {velocity,near,...(context?{hallContext:context.id,hallHum:context.hum*leak,hallHumHz:context.hz??90}:{}),
  ventilation:.026+.025*power,ventCutoff:240+power*280+door*260,
  ballast:.009*power*(1-.3*rear),ballastHz:120,
  shaft:travellingGain*(.72+.28*near),shaftCutoff:180+velocity*620+near*350,
  motor: moving?.012+.035*velocity:0,motorHz:42+54*velocity,
  motorCutoff:100+velocity*150,
  hallway:context?context.gain*leak:door*(1-.42*rear)*.021,hallCutoff:context?120+door*(context.cutoff-120):480+door*1350};
}

// Environment-only palette: derived from visible floor, never from encounter truth.
// Low-pass texture rather than prominent static; preserve original mix when off.
const rooms=Object.freeze([{id:'quiet',gain:.006,cutoff:310,hum:.002},{id:'ventilation',gain:.018,cutoff:430,hum:.003},{id:'equipment',gain:.011,cutoff:650,hum:.009},{id:'infrastructure',gain:.016,cutoff:350,hum:.006}]);
const hallProfiles=Object.freeze({'school':{id:'school',hz:86,gain:.007,cutoff:380,hum:.002},'patient-ward':{id:'ward',hz:96,gain:.012,cutoff:420,hum:.004},'library':{id:'library',hz:76,gain:.004,cutoff:260,hum:.001},'maintenance':{id:'maintenance',hz:59,gain:.018,cutoff:570,hum:.008},'basement':{id:'basement',hz:43,gain:.016,cutoff:320,hum:.006},'surgical-ward':{id:'surgical',hz:112,gain:.010,cutoff:610,hum:.007}});
export function hallwayContext(s){const hall=hallProfiles[s.exterior?.hallId];if(hall)return hall;const index=((Math.trunc(s.floor??0)+Math.trunc(s.seed??0))%rooms.length+rooms.length)%rooms.length;return rooms[index];}
