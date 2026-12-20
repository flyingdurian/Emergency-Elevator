const speeds=new Map(),strides=new Map(),approaches=new Map(),bobs=new Map(),shadows=new Map(),intensities=new Map();
function put(map,role,value){if(Number.isFinite(value)&&value>0)map.set(role,value);else map.delete(role);}
export function setCastCadence(role,value){put(speeds,role,value);}
export function setCastMotion(role,settings={}){
 setCastCadence(role,settings.cadence);
 put(strides,role,settings.stride);
 put(approaches,role,settings.approach);
 put(bobs,role,settings.bob);
 put(shadows,role,settings.shadow);
 put(intensities,role,settings.intensity);
}
export function castCadence(role){return speeds.has(role)?speeds.get(role):null;}
export function castStride(role){return strides.has(role)?strides.get(role):null;}
export function castApproach(role){return approaches.has(role)?approaches.get(role):null;}
export function castBob(role){return bobs.has(role)?bobs.get(role):1;}
export function castShadow(role){return shadows.has(role)?shadows.get(role):1;}
export function castIntensity(role){return intensities.has(role)?intensities.get(role):1;}
