import {floorSeed} from './transit.mjs';
export const MAX_CABIN_CAPACITY=26;
// Capacity is an upper bound, NOT the number of arrivals or a rescue quota.
export function seededStageCapacity(seed,stage){
 if(!Number.isInteger(stage)||stage<1)throw Error('Invalid stage');
 return 10+Math.min(16,Math.floor(floorSeed(seed,stage,0xc026)*17));
}
export function safeStageCapacity(hardMax,requested,occupied,boardable){
 if(!Number.isInteger(hardMax)||hardMax<1||!Number.isInteger(requested)||requested<1||requested>hardMax||occupied<0||boardable<0)throw Error('Invalid stage capacity plan');
 if(occupied+boardable>hardMax)throw Error('Authored route exceeds maximum cabin capacity');
 // A randomized cap must not unexpectedly strand an already authored rescue.
 return Math.max(requested,occupied+boardable);
}

// Optional director-authored caps; unspecified landings retain deterministic
// variation. This never changes the number of scripted arrivals.
export function authoredStageCapacity(caps=[]){
 if(!Array.isArray(caps)||caps.length>100||caps.some(c=>c!=null&&(!Number.isInteger(c)||c<10||c>26)))throw Error('Landing caps must be integers 10–26');
 return (seed,stage)=>caps[stage-1]??seededStageCapacity(seed,stage);
}
