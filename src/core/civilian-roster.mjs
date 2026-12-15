import {CROWD_ROLES} from './crowd-route.mjs';
export const ADDITIONAL_CIVILIANS=Object.freeze(['athletic-man','athletic-woman','russian-schoolgirl','salaryman','delivery-man','japanese-schoolboy']);
export const CIVILIAN_ROLES=Object.freeze([...CROWD_ROLES,'schoolgirl',...ADDITIONAL_CIVILIANS]);
