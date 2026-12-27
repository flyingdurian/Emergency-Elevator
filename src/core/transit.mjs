export function routeFloor(startFloor,stages,stage){
 if(!Number.isInteger(startFloor)||!Number.isInteger(stages)||!Number.isInteger(stage)||stages<1||startFloor<stages||startFloor>100||stage<1||stage>stages+1)throw Error("Invalid route");
 return Math.ceil((stages-stage+1)*startFloor/stages);
}

export function floorSeed(seed,floor,salt=0){
 let x=(seed^Math.imul(floor+1,0x9e3779b1)^salt)>>>0;
 x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return ((x^(x>>>15))>>>0)/4294967296;
}

export function floorAppearance(seed,floor,extended=false){
 const halls=["patient-ward","isolation-wing","surgical-ward","maintenance","utility"];
 const bank=["school","patient-ward","library","maintenance","basement","surgical-ward"];
 return {floor,hallId:floor===0?"extraction":extended?bank[(floor+Math.floor(floorSeed(seed,0,17)*bank.length))%bank.length]:halls[Math.floor(floorSeed(seed,floor,17)*halls.length)],lighting:floorSeed(seed,floor,29)<.18?"dim":"normal"};
}

export const PASSING_WATCHERS=Object.freeze(['entity-tall','entity-apparition','entity-crawler','entity-chorus','entity-heavy','entity-mannequin','entity-plague','entity-shadow','entity-needle','entity-ward','entity-jaw','entity-asymmetric','entity-shadow-bare','entity-display-doll','entity-nurse','entity-tongue','entity-red-knife','entity-dragger','entity-painted-doll','entity-backturned']);

export function passingSight(seed,floor){
 const roll=floorSeed(seed,floor,173);
 if(roll>=.11)return null;
 const kinds=["motionless","near-glass","head-tracking"];
 const appearance=PASSING_WATCHERS[Math.floor(floorSeed(seed,floor,201)*PASSING_WATCHERS.length)];
 return {id:`pass-${floor}`,kind:kinds[Math.floor(floorSeed(seed,floor,181)*kinds.length)],lane:floorSeed(seed,floor,192)*.9-.45,appearance};
}

export function transitView({seed,fromFloor,toFloor,elapsedMs,durationMs,floorHeight=3.6,extended=false,holdHall=null,hallAt=null}){
 if(!Number.isInteger(fromFloor)||!Number.isInteger(toFloor)||fromFloor===toFloor||fromFloor<0||toFloor<0||!Number.isFinite(elapsedMs)||!Number.isFinite(durationMs)||durationMs<=0||!Number.isFinite(floorHeight)||floorHeight<=0)throw Error("Invalid transit");
 const p=Math.max(0,Math.min(1,elapsedMs/durationMs)), eased=p*p*(3-2*p), position=fromFloor+(toFloor-fromFloor)*eased;
 const direction=toFloor<fromFloor?"down":"up",displayFloor=direction==="down"?Math.ceil(position-1e-9):Math.floor(position+1e-9);
 const lower=Math.min(fromFloor,toFloor),upper=Math.max(fromFloor,toFloor);
 const portals=[];
 for(let floor=lower;floor<=upper;floor++){
  // Basement floor labels count upward as physical elevation goes down.
  // Negative offset is above the viewer in screen coordinates; positive is below.
  const offsetY=(position-floor)*floorHeight;
  if(Math.abs(offsetY)>floorHeight)continue;
  const passing=floor!==fromFloor&&floor!==toFloor;
  const appearance=floorAppearance(seed,floor,extended);
  const authored=hallAt?.(floor)??(holdHall?.hallId?holdHall:null);
  if(authored?.hallId){appearance.hallId=authored.hallId;appearance.authoredHall=true;if(authored.lighting)appearance.lighting=authored.lighting;if('format' in authored)appearance.format=authored.format??null;if('weather' in authored)appearance.weather=authored.weather??null;if(authored.cascade)appearance.cascade=authored.cascade;}
  portals.push({...appearance,offsetY,passing,sighting:passing?passingSight(seed,floor):null});
 }
 return {direction,fromFloor,toFloor,progress:p,position,displayFloor,portals};
}
