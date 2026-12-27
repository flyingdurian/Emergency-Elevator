// Five-stage corridor shutoff. Four fixtures die from the vanishing point toward the elevator.
export const CASCADE_DEFAULT=Object.freeze({
 farMs:900,
 midFarMs:1800,
 midNearMs:2700,
 nearMs:4000,
 flickerMs:70,
 holdMs:2800,
 recover:false
});

export function cascadeConfig(overrides={}){
 return {...CASCADE_DEFAULT,...overrides};
}

export function cascadeStage(elapsedMs,config=CASCADE_DEFAULT){
 const t=Math.max(0,elapsedMs),c=cascadeConfig(config);
 if(c.recover&&t>=c.nearMs+c.holdMs)return 1;
 if(t>=c.nearMs)return 5;
 if(t>=c.midNearMs)return 4;
 if(t>=c.midFarMs)return 3;
 if(t>=c.farMs)return 2;
 return 1;
}

export function cascadeNearFlicker(){
 return false;
}

export function triggerCascadingBlackout(overrides={}){
 const config=cascadeConfig(overrides);
 return {lighting:'cascade',cascade:config,started:true};
}

export function cascadeZone(distance){
 const d=Math.max(0,distance);
 if(d>=5.2)return 'far';
 if(d>=3.4)return 'mid-far';
 if(d>=1.6)return 'mid-near';
 return 'near';
}

export function cascadeEntityLight(distance,elapsedMs,config=CASCADE_DEFAULT){
 const stage=cascadeStage(elapsedMs,config),zone=cascadeZone(distance);
 if(stage>=5)return {lit:false,silhouette:true};
 if(stage>=4&&zone!=='near')return {lit:false,silhouette:true};
 if(stage>=3&&(zone==='far'||zone==='mid-far'))return {lit:false,silhouette:true};
 if(stage>=2&&zone==='far')return {lit:false,silhouette:true};
 return {lit:true,silhouette:false};
}
