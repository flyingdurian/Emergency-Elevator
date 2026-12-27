import {floorSeed} from './transit.mjs';
// Active gameplay upper bound. Frozen 26-person releases are pinned separately.
export const MAX_CABIN_CAPACITY=27;
export const LEGACY_CABIN_CAPACITY=26;
export const DIRECTOR_REVIEW_CAPACITY=MAX_CABIN_CAPACITY;
// Capacity is an upper bound, NOT the number of arrivals or a rescue quota.
export function seededStageCapacity(seed,stage,hardMax=MAX_CABIN_CAPACITY){
 if(!Number.isInteger(stage)||stage<1)throw Error('Invalid stage');
 if(!Number.isInteger(hardMax)||hardMax<10||hardMax>DIRECTOR_REVIEW_CAPACITY)throw Error('Invalid variable capacity maximum');
 return 10+Math.min(hardMax-10,Math.floor(floorSeed(seed,stage,0xc026)*(hardMax-9)));
}
export function safeStageCapacity(hardMax,requested,occupied,boardable){
 if(!Number.isInteger(hardMax)||hardMax<1||!Number.isInteger(requested)||requested<1||requested>hardMax||occupied<0||boardable<0)throw Error('Invalid stage capacity plan');
 // Caps are upper bounds, not quotas. A full cabin never crashes the landing.
 // Already boarded passengers stay. Overflow arrivals are denied at the door.
 return Math.min(hardMax,Math.max(requested,occupied));
}

// Optional director-authored caps; unspecified landings retain deterministic
// variation. This never changes the number of scripted arrivals.
export function authoredStageCapacity(caps=[],hardMax=MAX_CABIN_CAPACITY){
 if(!Array.isArray(caps)||caps.length>100||caps.some(c=>c!=null&&(!Number.isInteger(c)||c<10||c>hardMax)))throw Error('Landing caps must be integers 10–'+hardMax);
 return (seed,stage)=>caps[stage-1]??seededStageCapacity(seed,stage,hardMax);
}
