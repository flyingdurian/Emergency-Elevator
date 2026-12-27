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
 const level=state.campaignLevel?('L'+state.campaignLevel+(state.campaignLevelName?' '+state.campaignLevelName:''))+' · ':'';
 return level+(d.direction?d.floor+' '+d.arrow+'  '+d.destination:d.floor+' · STOPPED');
}

// Roll into the next physical floor just before the boundary; no separate timer.
export function floorRoll(state){
 const {travel:t,displayFloor:floor}=state;
 if(!t||state.departurePending||floor===t.toFloor||!Number.isFinite(t.position))return {floor,next:floor,progress:0,direction:0};
 const direction=t.direction==='down'?-1:1,next=floor+direction,remaining=Math.abs(t.position-next);
 const p=Math.max(0,Math.min(1,1-remaining/.38));return {floor,next,progress:p*p*(3-2*p),direction};
}
export function drawFloorDisplay(ctx,state,[x,y,w,h],reducedMotion=false){
 const f=floorRoll(state),d=floorDisplay(state),p=reducedMotion?0:f.progress,dir=-f.direction;
 const number=n=>n===0?'G':String(n).padStart(2,'0');
 ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.fillStyle='#110e0b';ctx.fillRect(x,y,w,h);
 ctx.font='600 '+Math.round(h*.73)+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.shadowColor='#ff622f';ctx.shadowBlur=6;ctx.fillStyle='#f69b59';
 if(d.arrow)ctx.fillText(d.arrow,x+w*.19,y+h*.5,w*.29);
 const cx=x+w*(d.arrow?.61:.5),dy=h*dir;
 ctx.fillText(number(f.floor),cx,y+h*.5+dy*p,w*(d.arrow?.67:.94));
 if(p>0)ctx.fillText(number(f.next),cx,y+h*.5+dy*(p-1),w*.67);
 ctx.restore();
}
