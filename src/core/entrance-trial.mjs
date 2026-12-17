import {ENVIRONMENT_ENTRANCES} from './environment-entrance.mjs';
import {characterProfile} from './character-profile.mjs';
import {ENTITIES} from './supernatural-route.mjs';
import {ENTITY_BEHAVIOR} from './entity-behavior.mjs';
// Controlled real-session encounter for inspecting physical ingress before
// committing these events to the campaign. Side 3.8s, hatch/grate 2.5s visible.
export function entranceTrial(kind,{human=false}={}){
 const e=ENVIRONMENT_ENTRANCES[kind];if(!e)throw Error('Unknown physical entrance');
 if(human&&kind!=='side')throw Error('Only side doors allow civilian entrance');
 const fast=kind!=='side',crossingMs=fast?3500:4800;
 const appearance=human?'retiree':kind==='side'?'entity-ward':'entity-crawler',a=ENTITIES[appearance]??{speed:1.2,cadence:1.35,morph:null},nature=human?'human':'hostile';
 return {lighting:'steady',entrance:{kind,startMs:200,openMs:800},runners:[{id:'physical-'+kind,nature,appearance,lane:kind==='side'?-.96: .42,variant:0,speed:fast?2.6:a.speed,crossingMs,visibleFromMs:1000,entry:e.entry,impactMode:ENTITY_BEHAVIOR[appearance]?.contact,postReject:'retreat',profile:{...characterProfile(6,1,0,nature),appearance,speed:fast?2.6:a.speed,cadence:fast?3.6:a.cadence,morph:a.morph,alreadyHostile:!human,tellLeadMs:crossingMs-1000,...(fast?{pace:'ground-charge'}:{}),mutationMask:0}}]};
}
