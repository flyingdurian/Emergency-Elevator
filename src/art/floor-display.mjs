// One source for the in-cabin display and accessible external readout.
export function floorLabel(floor){
 if(!Number.isInteger(floor)||floor<0)throw Error('Invalid display floor');
 return floor===0?'G':'B'+String(floor).padStart(2,'0');
}
export function floorDisplay(state){
 const floor=state.displayFloor,travel=state.travel;
 const direction=state.departurePending?null:travel?.direction??null;
 const arrow=direction==='down'?'▼':direction==='up'?'▲':'';
 return {floor:floorLabel(floor),direction,arrow,destination:travel?floorLabel(travel.toFloor):null,
   diegetic:(arrow?arrow+' ':'')+(floor===0?'G':String(floor).padStart(2,'0'))};
}
export function overlayText(state){
 const d=floorDisplay(state);
 return d.direction?d.floor+' '+d.arrow+'  '+d.destination:d.floor+' · STOPPED';
}
