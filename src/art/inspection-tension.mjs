// Player-only eyelids and peripheral tension. No flashing, target highlight
// based on hidden truth, or gameplay-time modification.
export function drawInspectionTension(ctx,s,w,h,reduced=false){
 const t=s.tension;if(!t)return;
 const edge=t.edge*(reduced?.55:1);
 if(edge>0){const v=ctx.createRadialGradient(w*.5,h*.48,h*.28,w*.5,h*.48,w*.60);v.addColorStop(0,'rgba(65,0,0,0)');v.addColorStop(.7,'rgba(57,4,7,'+edge*.5+')');v.addColorStop(1,'rgba(48,0,4,'+edge+')');ctx.fillStyle=v;ctx.fillRect(0,0,w,h);}
 const b=t.blink;if(b>0){ctx.save();ctx.fillStyle='#080606';const mid=h*.5,depth=mid*b;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(w,0);ctx.lineTo(w,depth*.8);ctx.quadraticCurveTo(w*.5,depth*1.2,0,depth*.8);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(0,h);ctx.lineTo(w,h);ctx.lineTo(w,h-depth*.8);ctx.quadraticCurveTo(w*.5,h-depth*1.2,0,h-depth*.8);ctx.closePath();ctx.fill();ctx.restore();}
 // Identical neutral disposal feedback for every selected passenger. Never
 // confirm mimic truth before extraction. Ghost animation already fades out.
 if(s.ejection){const age=Math.max(0,s.now-s.ejection.at),alpha=Math.max(0,1-age/300);if(alpha){ctx.save();ctx.strokeStyle='rgba(215,209,190,'+(.28*alpha)+')';ctx.lineWidth=2;ctx.strokeRect(10,10,w-20,h-20);ctx.restore();}}
}
