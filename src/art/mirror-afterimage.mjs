// Afterimage only for an anomaly that the player has already OBSERVED.
// The mirror never checks hidden nature, profiles or any unrevealed mask.
export function publicMirrorAfterimage({reveals=0,looks=0,now=0,reducedMotion=false}={}){
 if(!reveals||looks<2||reducedMotion||!Number.isFinite(now))return {alpha:0,dx:0};
 const wave=Math.sin(now/155),strength=Math.min(1,reveals/2);
 return {alpha:(.07+.045*(wave+1)/2)*strength,dx:wave*2.6};
}
