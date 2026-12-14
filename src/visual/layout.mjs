export const layout = {
  "cabin": {
    "halfWidth": 1.85,
    "height": 2.65,
    "depth": 4.55
  },
  "door": {
    "opening": 1.9,
    "height": 2.23,
    "panelWidth": 0.96,
    "travel": 0.97,
    "windowWidth": 0.29,
    "windowBottom": 1.04,
    "windowHeight": 0.79
  },
  "camera": {
    "x": 0,
    "y": 1.62,
    "z": 1.65,
    "baseVFov": 58,
    "minHFov": 64
  },
  "corridor": {
    "halfWidth": 1.61,
    "height": 2.83,
    "length": 33
  }
};

export function doorPose(p,d=layout.door){p=Math.max(0,Math.min(1,p));return {left:-d.panelWidth/2-d.travel*p,right:d.panelWidth/2+d.travel*p,gap:Math.max(0,2*d.travel*p),progress:p};}

export function verticalFov(aspect,c=layout.camera){if(!(aspect>0))throw Error("Invalid aspect");return Math.min(108,Math.max(c.baseVFov,2*Math.atan(Math.tan(c.minHFov*Math.PI/360)/aspect)*180/Math.PI));}

export function transition(from,to,elapsed,duration){if(duration<=0)return to;const p=Math.max(0,Math.min(1,elapsed/duration));return from+(to-from)*p*p*(3-2*p);}

export function lightingState(mode,reduced=false){return mode==="blackout"?{main:reduced?.32:.035,red:0,hall:1}:mode==="red"?{main:reduced?.32:.06,red:reduced?.65:1,hall:1}:{main:1,red:0,hall:1};}
