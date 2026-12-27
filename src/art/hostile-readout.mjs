export function smokeHall(lighting,format){
 return lighting==='smoke'||['smoke','smoke-screen'].includes(format);
}
export function fogSilhouette(r){
 return !!(r?.fogHold||r?.motion?.fogHold);
}
export function fogMutating(r){
 return !!(r?.fogMutate||r?.fogHold||r?.motion?.fogHold);
}
export function redrawHostileAfterLight(){
 return false;
}
export function hostileHallVisibility(base,r,{lighting=null,format=null}={}){
 const hold=fogSilhouette(r),smoke=smokeHall(lighting,format);
 if(hold)return {...base,alpha:Math.max(base.alpha??0,.55),detail:Math.min(base.detail??1,.22)};
 if(smoke)return {...base,detail:Math.min(base.detail??1,.42),legsFirst:!fogMutating(r)};
 return base;
}
