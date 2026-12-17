// Player-only eyelids and peripheral tension. No flashing, target highlight
// based on hidden truth, or gameplay-time modification.
export function drawInspectionTension(ctx,s,w,h,reduced=false){
 const t=s.tension;if(!t)return;
 const edge=t.edge*(reduced?.55:1);
 if(edge>0){const v=ctx.createRadialGradient(w*.5,h*.48,h*.28,w*.5,h*.48,w*.60);v.addColorStop(0,'rgba(65,0,0,0)');v.addColorStop(.7,'rgba(57,4,7,'+edge*.5+')');v.addColorStop(1,'rgba(48,0,4,'+edge+')');ctx.fillStyle=v;ctx.fillRect(0,0,w,h);}
 const b=t.blink;if(b>0){ctx.save();ctx.fillStyle='#080606';const mid=h*.5,depth=mid*b;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w,0);ctx.lineTo(w,depth*.8);ctx.quadraticCurveTo(w*.5,depth*1.2,0,depth*.8);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(w,h);ctx.lineTo(w,h-depth*.8);ctx.quadraticCurveTo(w*.5,h-depth*1.2,0,h-depth*.8);ctx.closePath();ctx.fill();ctx.restore();}
 // Identical neutral disposal feedback for every selected passenger. Never
 // confirm mimic truth before extraction. Ghost animation already fades out.
 if(s.ejection){const age=Math.max(0,s.now-s.ejection.at),a=Math.max(0,1-age/230);if(a){ctx.save();const edge=ctx.createLinearGradient(0,h*.72,0,h);edge.addColorStop(0,'rgba(30,25,21,0)');edge.addColorStop(1,'rgba(30,25,21,'+(.12*a)+')');ctx.fillStyle=edge;ctx.fillRect(0,h*.72,w,h*.28);ctx.restore();}}
}

// The selected actor's movement has no input from hidden truth. The early
// recoil and drop use existing sprite pixels; no other passenger moves.
export function disposalPose(alpha,reduced=false){const p=1-Math.max(0,Math.min(1,alpha)),recoil=Math.sin(Math.PI*Math.min(1,p/.23))*(1-Math.min(1,p/.23));return {drop:(reduced?.09:.23)*p*p,recoil:recoil*(reduced?.012:.035),opacity:Math.max(0,1-p*1.18),squash:1-(reduced?.018:.065)*Math.sin(Math.PI*p),tilt:(reduced?0:.035)*Math.sin(Math.PI*p)};}
