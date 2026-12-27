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
const rooms=Object.freeze([{id:'quiet',gain:.022,cutoff:280,hum:.006},{id:'ventilation',gain:.05,cutoff:520,hum:.01},{id:'equipment',gain:.036,cutoff:780,hum:.02},{id:'infrastructure',gain:.044,cutoff:340,hum:.014}]);
const hallProfiles=Object.freeze({'school':{id:'school',hz:86,gain:.026,cutoff:460,hum:.006},'patient-ward':{id:'ward',hz:96,gain:.042,cutoff:390,hum:.012},'library':{id:'library',hz:76,gain:.016,cutoff:220,hum:.004},'maintenance':{id:'maintenance',hz:59,gain:.055,cutoff:240,hum:.02},'basement':{id:'basement',hz:43,gain:.048,cutoff:180,hum:.016},'surgical-ward':{id:'surgical',hz:112,gain:.034,cutoff:740,hum:.018},'fire-hall':{id:'fire',hz:54,gain:.07,cutoff:980,hum:.012},'smoke-hall':{id:'smoke',hz:62,gain:.04,cutoff:260,hum:.008},'rain-hall':{id:'rain',hz:70,gain:.05,cutoff:640,hum:.01}});
export function hallwayContext(s){const hall=hallProfiles[s.exterior?.hallId];if(hall)return hall;const index=((Math.trunc(s.floor??0)+Math.trunc(s.seed??0))%rooms.length+rooms.length)%rooms.length;return rooms[index];}
