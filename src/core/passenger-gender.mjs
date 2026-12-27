const FEMALE=new Set(['nurse','patient','schoolgirl','russian-schoolgirl','athletic-woman','grandmother','young-woman','teacher','relative','visitor']);

export function passengerGender(appearance=''){
 return FEMALE.has(appearance)?'female':'male';
}
