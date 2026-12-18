// Mirror remembers ONLY a clue physically shown in the real rear view.
// Its mask is never queried for ordinary passengers or before the player's
// visible inspection; blinking occlusion cannot create a recorded observation.
export function rememberVisibleMirrorCue(store,{id,clue=null,mask=0,rear=false,blink=0}){
 if(rear&&clue&&blink<=.15&&Number.isInteger(mask)&&mask>0)store.set(id,mask);
 return store.get(id)??0;
}
