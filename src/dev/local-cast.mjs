import {atlasAnchors} from '../art/mutation-art.mjs';
import {listSheets} from './audition-store.mjs';
import {setCastMotion} from './cast-timing.mjs';
import {setCastImpact} from './cast-impacts.mjs';
const POSES=['wait','raise','pressed','windup','strike','recoil','plea','exhausted'];
function loadBlob(blob){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('sheet'));im.src=URL.createObjectURL(blob);});}
function keyWhite(data){for(let i=0;i<data.length;i+=4)if(data[i]>236&&data[i+1]>236&&data[i+2]>236)data[i+3]=0;}
// Flat magenta (#FF00FF) and the pink fringe compression leaves on the outline.
export function keyMagenta(data){
 for(let i=0;i<data.length;i+=4){
  const r=data[i],g=data[i+1],b=data[i+2],a=data[i+3];
  if(!a)continue;
  const rb=Math.min(r,b),mag=rb-g;
  if(mag<16)continue;
  const purity=mag/Math.max(1,rb);
  if(purity>0.40&&mag>28){data[i]=data[i+1]=data[i+2]=data[i+3]=0;continue;}
  if(purity>0.16&&mag>22){
   const t=Math.min(1,(purity-0.16)/0.28),nr=Math.round(r-(r-g)*t*0.85),nb=Math.round(b-(b-g)*t*0.85),na=Math.round(a*(1-t*0.92));
   if(na<12){data[i]=data[i+1]=data[i+2]=data[i+3]=0;continue;}
   data[i]=nr;data[i+2]=nb;data[i+3]=na;
  }
 }
 return data;
}
export function frameGrid(width,height,record={}){
 const aspect=width/Math.max(1,height);
 if(aspect>=3)return {columns:8,rows:1};
 if(aspect<=1/3)return {columns:1,rows:8};
 return {columns:record.columns||4,rows:record.rows||2};
}
function sheetGrid(image,record){return frameGrid(image.naturalWidth,image.naturalHeight,record);}
function buildDeath(image,record){
 const c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight;
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(image,0,0);
 const rgba=g.getImageData(0,0,c.width,c.height);if(record.magentaKey!==false)keyMagenta(rgba.data);g.putImageData(rgba,0,0);
 return {image:c,role:record.role+'-death',death:true};
}
function build(image,record){
 const {columns,rows}=sheetGrid(image,record);
 const srcW=Math.floor(image.naturalWidth/columns),srcH=Math.floor(image.naturalHeight/rows);
 if(!srcW||!srcH)throw Error('empty sheet');
 const limit=480,scale=Math.min(1,limit/srcW,limit/srcH);
 const cellW=Math.max(1,Math.round(srcW*scale)),cellH=Math.max(1,Math.round(srcH*scale));
 const order=Array.isArray(record.poses)&&record.poses.length===POSES.length?record.poses:POSES.map((_,i)=>i);
 const c=document.createElement('canvas');c.width=cellW*4;c.height=cellH*2;const g=c.getContext('2d',{willReadFrequently:true});
 order.forEach((source,i)=>{const sx=(source%columns)*srcW,sy=Math.floor(source/columns)*srcH,dx=(i%4)*cellW,dy=Math.floor(i/4)*cellH;g.drawImage(image,sx,sy,srcW,srcH,dx,dy,cellW,cellH);});
 const rgba=g.getImageData(0,0,c.width,c.height);if(record.magentaKey!==false)keyMagenta(rgba.data);if(record.whiteKey)keyWhite(rgba.data);g.putImageData(rgba,0,0);
 const meta={role:record.atlasRole,file:record.atlasRole+'.local',width:c.width,height:c.height,cellWidth:cellW,cellHeight:cellH,columns:4,frames:8,footAnchor:.96,bodyHeightFraction:.9,poseSource:'authored',nativeAlpha:true};
 const anchors=atlasAnchors(rgba.data,c.width,c.height,meta);
 const body=anchors.reduce((sum,a)=>sum+a.h,0)/anchors.length/cellH;
 meta.bodyHeightFraction=Math.max(.75,Math.min(.98,body||.9));
 return {image:c,undead:c,anchors,...meta,local:true};
}
export async function applyLocalCast(atlases){
 if(typeof indexedDB==='undefined')return atlases;
 let rows=[];try{rows=await listSheets();}catch{return atlases;}
 for(const row of rows){
  if(row.kind==='settings'&&row.role){setCastMotion(row.role,row);setCastImpact(row.role,row.impact||null);continue;}
  if(!row.blob||!row.role||!row.kind)continue;
  try{
   const image=await loadBlob(row.blob);
   if(row.kind==='death'){atlases[row.role+'-death']=buildDeath(image,row);URL.revokeObjectURL(image.src);continue;}
   const atlasRole=row.kind==='walk'?row.role:row.role+'-'+row.kind;
   atlases[atlasRole]=build(image,{...row,atlasRole});
   URL.revokeObjectURL(image.src);
  }catch(e){const note=row.role+' '+row.kind+' did not load'+(e?.message?': '+e.message:'');(globalThis.__eeCastErrors??=[]).push(note);}
 }
 return atlases;
}
export const DISTRESS_POSES=POSES;
