export function projectDoor(p,d={doorWidth:.96,doorTravel:.97}){p=Math.max(0,Math.min(1,p));return {left:-d.doorWidth/2-d.doorTravel*p,right:d.doorWidth/2+d.doorTravel*p};}

export function spriteFrame(elapsedMs,fps,frameCount,loop=true){if(!Number.isFinite(elapsedMs)||!Number.isFinite(fps)||fps<=0||!Number.isInteger(frameCount)||frameCount<1)throw Error("invalid sprite timing");const n=Math.floor(Math.max(0,elapsedMs)*fps/1000);return loop?n%frameCount:Math.min(frameCount-1,n);}

export function yawUv(degrees,frontU=.5){const u=frontU+degrees/360;return ((u%1)+1)%1;}

export function spriteCell(index,columns,rows){if(!Number.isInteger(index)||index<0||index>=columns*rows||!Number.isInteger(columns)||columns<1||!Number.isInteger(rows)||rows<1)throw Error("invalid atlas cell");return {x:index%columns/columns,y:1-(Math.floor(index/columns)+1)/rows,w:1/columns,h:1/rows};}
