const HAZARD=new Set(['fire-hall','rain-hall','smoke-hall']);

export const DEFAULT_PA=Object.freeze({
 goingDown:{
  normal:{text:'Going down',audio:null},
  broken:{text:'Going... down',audio:null},
  creepy:{text:'Going down.',audio:null}
 },
 arrivalPrefix:'Floor',
 unknownHall:'Unknown',
 halls:{
  'isolation-ward':'Mental Ward',
  'nurse-station':'Nurse Ward',
  'nurses-station':'Nurse Ward',
  'observation-ward':'Sick Bay',
  library:'Library',
  school:'School Hallway',
  'school-night':'School Hallway',
  'fire-hall':null,
  'rain-hall':null,
  'smoke-hall':null
 },
 hazardHalls:['fire-hall','rain-hall','smoke-hall'],
 floorOverrides:{}
});

export function mergePaConfig(raw={}){
 return {
  ...DEFAULT_PA,
  ...raw,
  goingDown:{...DEFAULT_PA.goingDown,...(raw.goingDown??{})},
  halls:{...DEFAULT_PA.halls,...(raw.halls??{})},
  hazardHalls:Array.isArray(raw.hazardHalls)?raw.hazardHalls:DEFAULT_PA.hazardHalls,
  floorOverrides:{...(raw.floorOverrides??{})}
 };
}

export function goingDownVariant(stress=0,lighting=''){
 if(stress>=.72||lighting==='blackout')return 'creepy';
 if(stress>=.48||['smoke','flicker','burnout','low-burnout'].includes(lighting))return 'broken';
 return 'normal';
}

export function spokenHallName(hallId,config=DEFAULT_PA){
 const hazard=new Set(config.hazardHalls??[...HAZARD]);
 if(!hallId||hazard.has(hallId))return config.unknownHall??'Unknown';
 const mapped=config.halls?.[hallId];
 if(mapped===null||mapped==='')return config.unknownHall??'Unknown';
 return mapped??hallId;
}

const HALL_VOICE=Object.freeze({
 'Mental Ward':'mental-ward',
 'Nurse Ward':'nurse-ward',
 'Sick Bay':'sick-bay',
 Library:'library',
 'School Hallway':'school-hallway',
 'Patient Ward':'patient-ward',
 'Service Hall':'service-hall',
 Construction:'construction',
 Unknown:'unknown'
});

export function hallVoiceKey(hallId,config=DEFAULT_PA){
 return HALL_VOICE[spokenHallName(hallId,config)]??'unknown';
}

export function arrivalLine(floor,hallId,config=DEFAULT_PA){
 const override=config.floorOverrides?.[String(floor)];
 if(override?.text)return override.text;
 if(floor===0||hallId==='building-exit')return 'Ground floor.';
 const hall=spokenHallName(hallId,config);
 const prefix=config.arrivalPrefix??'Floor';
 return hall?prefix+' '+floor+'. '+hall+'.':prefix+' '+floor+'.';
}

export function goingDownLine(variant,config=DEFAULT_PA){
 const row=config.goingDown?.[variant]??config.goingDown?.normal??DEFAULT_PA.goingDown.normal;
 return row?.text??'Going down';
}

export async function loadPaConfig(root='/studio/pa-announcements.json'){
 try{
  const raw=await fetch(root).then(r=>{if(!r.ok)throw Error('Missing PA config');return r.json();});
  return mergePaConfig(raw);
 }catch{
  return mergePaConfig();
 }
}

export function speakPa(text,{rate=1,pitch=1}={}){
 if(!text||!globalThis.speechSynthesis)return false;
 const utter=new SpeechSynthesisUtterance(text);
 utter.rate=rate;utter.pitch=pitch;utter.volume=1;
 globalThis.speechSynthesis.cancel();
 globalThis.speechSynthesis.speak(utter);
 return true;
}

export function paVoiceFor(variant){
 if(variant==='creepy')return {rate:.82,pitch:.72};
 if(variant==='broken')return {rate:.9,pitch:.86};
 return {rate:1,pitch:1};
}
