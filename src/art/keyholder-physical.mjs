// Keyholder 2.0 physical interaction: pure geometry and resistance logic.
// Pointer and keyboard adapters use exactly the same existing session commands.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function keyholderKeyFan(index,count=5){
 const mid=(count-1)/2,offset=index-mid;
 return {degrees:offset*14,x:offset*29,y:Math.abs(offset)*8,z:count-Math.abs(offset)};
}
export function keyholderDropAccept(pointer,lockRect,start,minimumTravel=24){
 if(!pointer||!lockRect||!start)return false;
 const travel=Math.hypot(pointer.x-start.x,pointer.y-start.y);
 const cx=lockRect.left+lockRect.width/2,cy=lockRect.top+lockRect.height/2;
 const distance=Math.hypot(pointer.x-cx,pointer.y-cy);
 const radius=Math.max(lockRect.width,lockRect.height)*.68+16;
 return travel>=minimumTravel&&distance<=radius;
}
export function keyholderTurnTorque(dx,dy,progress,stiff=false){
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||dx<=0)return 0;
 // The hand must turn to the RIGHT. Drags that are largely vertical give
 // little torque rather than accumulating an accidental completed turn.
 const direction=clamp((Math.abs(dx)*1.6-Math.abs(dy))/Math.max(1,Math.abs(dx)),.15,1);
 const notch=([.18,.61].some(x=>Math.abs(progress-x)<.09))?.54:1;
 const stiffness=stiff?.82:1;
 return clamp(dx/75*direction*notch*stiffness,0,1.5);
}
export function keyholderPhysicalPrompt(snapshot){
 if(snapshot.jamRemainingMs>0)return 'KEY BIND · REMOVE AND TRY AGAIN';
 if(snapshot.insertedKey)return 'HOLD THE CYLINDER · TURN CLOCKWISE';
 if(snapshot.armed)return 'INTERLOCK ARMED · LOOK BACK';
 if(snapshot.selectedKey)return 'DRAG KEY TO THE SLOT · OR HOLD SEAT';
 return 'GRAB A KEY · DRAG IT INTO THE LOCK';
}
