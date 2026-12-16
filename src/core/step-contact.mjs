// Deterministic presentation-only contact pressure, not a physics solver.
// Identical public motion and identity produce identical pressure for art/audio.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
function rand(key){let h=2166136261;for(const c of String(key)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}h^=h>>>16;h=Math.imul(h,0x7feb352d);h^=h>>>15;h=Math.imul(h,0x846ca68b);return ((h^(h>>>16))>>>0)/4294967296;}
export function stepContact(key,actor,ordinal){
 const style=actor.motion?.entityStyle??actor.motion?.gait??'walk';
 const id=key+':'+actor.id+':'+ordinal,roll=s=>rand(id+':'+s);
 const bias=style==='heavy'?.12:style==='drag'?.04:style==='crawl'?-.12:0;
 const side=ordinal%2?1:-1,asymmetry=(rand(key+':'+actor.id+':balance')-.5)*.14*side;
 const weight=clamp(.18+.77*roll('weight')+bias+asymmetry,.12,1);
 // Distribution, not a repeated tread pattern. Light contacts can leave only one end.
 const strike=roll('strike'),heel=clamp((.38+.62*weight)*(strike<.32?1:strike>.68?.19: .75),.08,1);
 const toe=clamp((.38+.62*weight)*(strike>.68?1:strike<.32?.19:.75),.08,1);
 return {weight,heel,toe,side,variant:Math.floor(roll('transfer')*2147483647),soundGain:.85+.26*weight};
}
export const RESIDUE_PROFILES=Object.freeze({
 blood:{loss:.12,reserve:.28},water:{loss:.24,reserve:0},mud:{loss:.075,reserve:.12}
});
// Reserve models a continuing source (e.g. bleeding feet), not automatic refills.
// Call with refresh > 0 only on actual source contact. Water/mud not yet enabled.
export function residueTransfer(material,load,contact,refresh=0){
 const p=RESIDUE_PROFILES[material];if(!p)throw Error('Unknown step residue');
 const available=clamp(Math.max(p.reserve,load)+refresh);
 const density=clamp(available*(.30+.70*contact.weight));
 return {density,remaining:Math.max(p.reserve,available-p.loss*(.35+.65*contact.weight))};
}
