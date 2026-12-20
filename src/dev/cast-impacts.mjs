const impacts=new Map();
export function setCastImpact(role,mode){if(mode)impacts.set(role,mode);else impacts.delete(role);}
export function castImpact(role){return impacts.get(role)??null;}
