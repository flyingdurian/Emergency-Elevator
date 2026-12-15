import {ENVIRONMENT_ENTRANCES} from './environment-entrance.mjs';
import {characterProfile} from './character-profile.mjs';
import {ENTITIES} from './supernatural-route.mjs';
import {ENTITY_BEHAVIOR} from './entity-behavior.mjs';
// Controlled real-session encounter for inspecting physical ingress before
// committing these events to the campaign. 3.8s visible crossing window.
export function entranceTrial(kind,{human=false}={}){
 const e=ENVIRONMENT_ENTRANCES[kind];if(!e)throw Error('Unknown physical entrance');
 if(human&&kind!=='side')throw Error('Only side doors allow civilian entrance');
 const appearance=human?'retiree':kind==='side'?'entity-ward':'entity-crawler',a=ENTITIES[appearance]??{speed:1.2,cadence:1.35,morph:null},nature=human?'human':'hostile';
 return {lighting:'steady',entrance:{kind,startMs:200,openMs:800},runners:[{id:'physical-'+kind,nature,appearance,lane:kind==='side'?-.96: .42,variant:0,speed:a.speed,crossingMs:4800,visibleFromMs:1000,entry:e.entry,impactMode:ENTITY_BEHAVIOR[appearance]?.contact,postReject:'retreat',profile:{...characterProfile(6,1,0,nature),appearance,speed:a.speed,cadence:a.cadence,morph:a.morph,alreadyHostile:!human,tellLeadMs:3800,mutationMask:0}}]};
}
