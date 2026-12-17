import directorPreset from './presets/ee-cabin-layout-director-27.json';
import directorPlate from './presets/cabin_backplate_gemini.webp?url';
// Isolated Vite-dev visual tuner. Never imported from production gameplay.
import {STAGGERED_FILL,STAGGERED_SLOTS,staggeredFace} from '../art/staggered-cabin.mjs';
import {loadCharacterAtlases} from '../art/character-atlas.mjs';
import {CIVILIAN_ROLES} from '../core/civilian-roster.mjs';
const $=id=>document.getElementById(id), canvas=$('scene'),ctx=canvas.getContext('2d'),W=1280,H=720;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v)),round=(n,p=5)=>Number(n.toFixed(p));
const guidesDefault={
 floor:[[.08,.92],[.92,.92]],'left-wall':[[.12,.15],[.055,.93]],'right-wall':[[.88,.15],[.945,.93]],
 'left-rail':[[.08,.51],[.38,.38]],'right-rail':[[.92,.51],[.62,.38]],
 ceiling:[[.09,.105],[.91,.105]]
};
const defaults=()=>({
 schema:'ee.dev.cabin-layout.v1',width:W,height:H,
 slots:Array.from({length:26},(_,slot)=>{
  const f=staggeredFace(slot,W,H);
  return {slot,physical:STAGGERED_FILL[slot],row:f.row,x:round(f.x/W),y:round(f.y/H),
   scale:round(f.scale),zIndex:f.zIndex,brightness:f.brightness};
 }),
 rows:Array.from({length:5},(_,row)=>({row,yOffset:0,scale:1,spread:1})),
 lighting:{overheadOpacity:.12,overheadFalloff:.64,edgeDarkening:.37,contactStrength:1,contactBlur:1,lowerDarkening:.22},
 plate:{offsetX:0,offsetY:0,scale:1,rotation:0,source:'default'},
 camera:{panX:0,panY:0,maxPanX:.10,maxPanY:.10,minRotation:-3,maxRotation:3},
 guides:structuredClone(guidesDefault)
});
let state=validate(directorPreset),count=27,slot=0,row=0,guide='left-rail',showGuides=true,mode='sprite',drag=null;
let atlases=null,plate=null,replacementURL=null,facePoints=[];
const status=(s,error=false)=>{$('status').textContent=s;$('status').style.color=error?'#ff9a8b':'#e4b47c';};
function loadImage(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Could not load image'));im.src=src;});}
function shape(slotIndex){
 const s=state.slots[slotIndex],m=state.rows[s.row];
 return {...s,x:(.5+(s.x-.5)*m.spread)*W,y:(s.y+m.yOffset)*H,scale:s.scale*m.scale};
}
const cssToCanvas=e=>{const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};};
function framePlate(){
 if(!plate)return;
 const f=state.plate,cam=state.camera;
 const a=clamp(f.rotation,cam.minRotation,cam.maxRotation)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
 const iw=plate.naturalWidth,ih=plate.naturalHeight;
 const requiredX=(W*Math.abs(c)+H*Math.abs(s))/2,requiredY=(W*Math.abs(s)+H*Math.abs(c))/2;
 const imageScale=Math.max(W/iw,H/ih,2*requiredX/iw,2*requiredY/ih)*f.scale;
 const dx=clamp(f.offsetX+cam.panX,-W*cam.maxPanX,W*cam.maxPanX);
 const dy=clamp(f.offsetY+cam.panY,-H*cam.maxPanY,H*cam.maxPanY);
 const u=dx*c+dy*s,v=-dx*s+dy*c;
 const mx=Math.max(0,iw*imageScale/2-requiredX),my=Math.max(0,ih*imageScale/2-requiredY);
 // Scale the requested translation along its original direction to satisfy both rotated image axes.
 const factor=Math.min(1,Math.abs(u)>0?mx/Math.abs(u):1,Math.abs(v)>0?my/Math.abs(v):1);
 ctx.save();ctx.translate(W/2+dx*factor,H/2+dy*factor);ctx.rotate(a);
 ctx.drawImage(plate,-iw*imageScale/2,-ih*imageScale/2,iw*imageScale,ih*imageScale);ctx.restore();
}
function vignette(){
 const l=state.lighting;
 const g=ctx.createRadialGradient(W*.5,H*.12,18,W*.5,H*.40,W*clamp(l.overheadFalloff,.25,1.25));
 g.addColorStop(0,'rgba(243,200,144,'+clamp(l.overheadOpacity,0,.5)+')');
 g.addColorStop(1,'rgba(240,178,116,0)');
 ctx.save();ctx.globalCompositeOperation='screen';ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore();
}
function canvasLayer(){const c=document.createElement('canvas');c.width=W;c.height=H;return c;}
const crowd=canvasLayer(),cg=crowd.getContext('2d');
function shadeCrowd(){
 const l=state.lighting;
 cg.save();cg.globalCompositeOperation='source-atop';
 const edge=cg.createRadialGradient(W*.5,H*.2,50,W*.5,H*.44,W*.75);
 edge.addColorStop(0,'rgba(11,8,7,0)');
 edge.addColorStop(.65,'rgba(11,8,7,'+round(l.edgeDarkening*.24)+')');
 edge.addColorStop(1,'rgba(10,7,6,'+round(l.edgeDarkening)+')');
 cg.fillStyle=edge;cg.fillRect(0,0,W,H);
 const lower=cg.createLinearGradient(0,H*.35,0,H);
 lower.addColorStop(0,'rgba(16,10,9,0)');
 lower.addColorStop(1,'rgba(13,8,7,'+l.lowerDarkening+')');
 cg.fillStyle=lower;cg.fillRect(0,0,W,H);cg.restore();
}
function contactShadow(p,rect){
 const strength=state.lighting.contactStrength,blur=state.lighting.contactBlur;
 if(strength<=0)return;
 const rx=Math.max(20,rect.w*(.65+blur*.18)),ry=Math.max(15,rect.h*(.13+blur*.05));
 cg.save();cg.translate(p.x,rect.y+rect.h*.24);cg.scale(rx,ry);
 const g=cg.createRadialGradient(0,0,.025,0,0,1);
 g.addColorStop(0,'rgba(15,11,9,'+clamp(strength*.41,0,.8)+')');
 g.addColorStop(.6,'rgba(16,12,10,'+clamp(strength*.2,0,.5)+')');
 g.addColorStop(1,'rgba(16,12,10,0)');
 cg.fillStyle=g;cg.fillRect(-1,-1,2,2);cg.restore();
}
function renderActors(){
 facePoints=[];if(!atlases)return;
 const visible=state.slots.slice(0,count).map(s=>shape(s.slot)).sort((a,b)=>a.zIndex-b.zIndex||b.row-a.row);
 cg.clearRect(0,0,W,H);
 for(const p of visible){
  const atlas=atlases[CIVILIAN_ROLES[p.slot%CIVILIAN_ROLES.length]];
  if(!atlas)continue;
  const frame=atlas.idleFrame??3,anchor=atlas.anchors[frame];
  if(!anchor)continue;
  const sh=H*p.scale,sw=sh*atlas.cellWidth/atlas.cellHeight;
  const headX=anchor.head.x/atlas.cellWidth,headY=(anchor.head.y+anchor.h*.065)/atlas.cellHeight;
  const x=p.x-headX*sw,y=p.y-headY*sh,rect={x,y,w:sw,h:sh};
  contactShadow(p,rect);
  cg.save();cg.filter='brightness('+clamp(p.brightness,.25,1.5)+') saturate('+(1-p.row*.024)+')';
  cg.drawImage(atlas.image,frame%atlas.columns*atlas.cellWidth,Math.floor(frame/atlas.columns)*atlas.cellHeight,
    atlas.cellWidth,atlas.cellHeight,x,y,sw,sh);
  cg.restore();
  facePoints.push({slot:p.slot,x:p.x,y:p.y,r:Math.max(15,sh*.047),row:p.row});
 }
 shadeCrowd();ctx.drawImage(crowd,0,0);
}
function overlayGuides(){
 if(!showGuides)return;
 ctx.save();ctx.lineWidth=2;ctx.setLineDash([9,6]);ctx.strokeStyle='#71d7b6';
 for(const [name,points] of Object.entries(state.guides)){
  const selected=mode==='guide'&&name===guide;
  ctx.strokeStyle=selected?'#ffd183':'#71d7b6';
  ctx.beginPath();ctx.moveTo(points[0][0]*W,points[0][1]*H);
  ctx.lineTo(points[1][0]*W,points[1][1]*H);ctx.stroke();
  if(selected)for(const p of points){ctx.setLineDash([]);ctx.beginPath();ctx.arc(p[0]*W,p[1]*H,6,0,2*Math.PI);ctx.fillStyle='#ffd183';ctx.fill();ctx.setLineDash([9,6]);}
 }
 ctx.restore();
}
function overlaySelection(){
 const p=facePoints.find(x=>x.slot===slot);
 if(!p)return;ctx.save();ctx.strokeStyle='#ffd086';ctx.lineWidth=2;
 ctx.beginPath();ctx.ellipse(p.x,p.y,p.r+8,p.r+10,0,0,2*Math.PI);ctx.stroke();
 ctx.fillStyle='rgba(13,12,9,.82)';ctx.fillRect(p.x-23,p.y-p.r-29,46,19);
 ctx.fillStyle='#ffd086';ctx.font='bold 13px monospace';ctx.fillText('#'+String(slot+1).padStart(2,'0'),p.x-16,p.y-p.r-15);ctx.restore();
}
function redraw(){
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#090909';ctx.fillRect(0,0,W,H);
 framePlate();vignette();renderActors();overlayGuides();overlaySelection();
}
const change=(path,value)=>{let o=state;for(let i=0;i<path.length-1;i++)o=o[path[i]];o[path.at(-1)]=value;redraw();};
const controls=(container,defs)=>{container.replaceChildren();for(const [label,path,min,max,step] of defs){
 const wrap=document.createElement('label');wrap.className='r';wrap.textContent=label;
 const out=document.createElement('output'),input=document.createElement('input');input.type='range';
 input.min=min;input.max=max;input.step=step;input.value=path.reduce((x,k)=>x[k],state);
 out.textContent=Number(input.value).toFixed(step<.01?3:2);
 input.oninput=()=>{change(path,Number(input.value));out.textContent=Number(input.value).toFixed(step<.01?3:2);};
 wrap.append(out,input);container.append(wrap);
}};
function syncControls(){
 const s=state.slots[slot];
 $('selection').textContent='Slot '+String(slot+1).padStart(2,'0')+' · row '+(s.row+1)+' · '+CIVILIAN_ROLES[slot%CIVILIAN_ROLES.length];
 $('slot').value=String(slot);$('row').value=String(row);
 controls($('slot-controls'),[['X',['slots',slot,'x'],.02,.98,.001],['Y',['slots',slot,'y'],.02,.98,.001],
 ['Scale',['slots',slot,'scale'],.4,1.4,.005],['Z index',['slots',slot,'zIndex'],0,30,1],
 ['Brightness',['slots',slot,'brightness'],.25,1.5,.01]]);
 controls($('row-controls'),[['Y offset',['rows',row,'yOffset'],-.15,.15,.001],['Row scale',['rows',row,'scale'],.6,1.4,.005],
 ['Horizontal spread',['rows',row,'spread'],.5,1.5,.005]]);
 controls($('light-controls'),[['Overhead opacity',['lighting','overheadOpacity'],0,.5,.005],
 ['Overhead falloff radius',['lighting','overheadFalloff'],.25,1.25,.01],['Edge darkening',['lighting','edgeDarkening'],0,.8,.01],
 ['Contact strength',['lighting','contactStrength'],0,2,.01],['Contact blur',['lighting','contactBlur'],0,2,.01],
 ['Lower-body darkening',['lighting','lowerDarkening'],0,.7,.01]]);
 controls($('plate-controls'),[['Offset X (px)',['plate','offsetX'],-200,200,1],['Offset Y (px)',['plate','offsetY'],-160,160,1],
 ['Scale',['plate','scale'],1,1.7,.005],['Rotation (degrees)',['plate','rotation'],-3,3,.05]]);
 controls($('camera-controls'),[['Camera pan X',['camera','panX'],-120,120,1],['Camera pan Y',['camera','panY'],-120,120,1],
 ['Safe max X (frame fraction)',['camera','maxPanX'],0,.3,.005],['Safe max Y (frame fraction)',['camera','maxPanY'],0,.3,.005],
 ['Min rotation',['camera','minRotation'],-6,0,.1],['Max rotation',['camera','maxRotation'],0,6,.1]]);
 const g=state.guides[guide];controls($('guide-controls'),[['Endpoint A X',['guides',guide,0,0],0,1,.001],
 ['Endpoint A Y',['guides',guide,0,1],0,1,.001],['Endpoint B X',['guides',guide,1,0],0,1,.001],
 ['Endpoint B Y',['guides',guide,1,1],0,1,.001]]);
}
for(let i=0;i<27;i++){$('slot').add(new Option('Slot '+String(i+1).padStart(2,'0'),String(i)));}
for(let i=0;i<5;i++){$('row').add(new Option('Row '+(i+1),String(i)));}
for(const key of Object.keys(guidesDefault))$('guide').add(new Option(key,key));
$('slot').onchange=()=>{slot=Number($('slot').value);row=state.slots[slot].row;syncControls();redraw();};
$('row').onchange=()=>{row=Number($('row').value);syncControls();};
$('guide').onchange=()=>{guide=$('guide').value;mode='guide';syncControls();redraw();};
$('guides').onchange=e=>{showGuides=e.target.checked;redraw();};
for(const n of [1,5,10,15,20,26,27]){const b=document.createElement('button');b.textContent=n+' occupants';b.dataset.occupancy=n;b.onclick=()=>{count=Math.min(n,state.slots.length);setOccupancy();redraw();};$('occupancies').append(b);}
function setOccupancy(){for(const b of $('occupancies').children){b.disabled=Number(b.dataset.occupancy)>state.slots.length;b.setAttribute('aria-pressed',String(Number(b.dataset.occupancy)===count));} $('slot').options[26].disabled=state.slots.length<27;}
function moveSlot(p){const s=state.slots[slot],m=state.rows[s.row];s.x=round(clamp(.5+(p.x/W-.5)/m.spread,.015,.985));s.y=round(clamp(p.y/H-m.yOffset,.015,.985));syncControls();redraw();}
function distanceToLine(point,line){const [a,b]=line,A={x:a[0]*W,y:a[1]*H},B={x:b[0]*W,y:b[1]*H};
 const dx=B.x-A.x,dy=B.y-A.y,t=clamp(((point.x-A.x)*dx+(point.y-A.y)*dy)/(dx*dx+dy*dy||1),0,1);
 return Math.hypot(point.x-A.x-t*dx,point.y-A.y-t*dy);}
canvas.addEventListener('pointerdown',e=>{
 const p=cssToCanvas(e);
 if(showGuides&&(e.altKey||mode==='guide')){
  const candidate=Object.keys(state.guides).map(name=>({name,d:distanceToLine(p,state.guides[name])})).sort((a,b)=>a.d-b.d)[0];
  if(candidate&&candidate.d<28){mode='guide';guide=candidate.name;$('guide').value=guide;const g=state.guides[guide];
   const end=Math.hypot(p.x-g[0][0]*W,p.y-g[0][1]*H)<Math.hypot(p.x-g[1][0]*W,p.y-g[1][1]*H)?0:1;
   drag={type:'guide',end};syncControls();canvas.setPointerCapture(e.pointerId);redraw();return;}
 }
 const chosen=[...facePoints].reverse().find(q=>Math.hypot(p.x-q.x,p.y-q.y)<Math.max(26,q.r+14));
 if(chosen){mode='sprite';slot=chosen.slot;row=state.slots[slot].row;drag={type:'sprite',dx:chosen.x-p.x,dy:chosen.y-p.y};
 canvas.setPointerCapture(e.pointerId);syncControls();redraw();}
});
canvas.addEventListener('pointermove',e=>{if(!drag)return;const p=cssToCanvas(e);
 if(drag.type==='sprite')moveSlot({x:p.x+drag.dx,y:p.y+drag.dy});
 else {state.guides[guide][drag.end]=[round(clamp(p.x/W,0,1)),round(clamp(p.y/H,0,1))];syncControls();redraw();}
});
for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>{drag=null;});
document.addEventListener('keydown',e=>{
 if(e.target.closest('input,select,textarea')||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();const step=(e.shiftKey?10:1)/W/state.rows[state.slots[slot].row].spread,sy=(e.shiftKey?10:1)/H,s=state.slots[slot];
 if(e.key==='ArrowLeft')s.x=round(clamp(s.x-step,.015,.985));
 if(e.key==='ArrowRight')s.x=round(clamp(s.x+step,.015,.985));
 if(e.key==='ArrowUp')s.y=round(clamp(s.y-sy,.015,.985));
 if(e.key==='ArrowDown')s.y=round(clamp(s.y+sy,.015,.985));
 syncControls();redraw();
});
function validate(j){
 if(!j||j.schema!=='ee.dev.cabin-layout.v1'||j.width!==W||j.height!==H||
  !Array.isArray(j.slots)||![26,27].includes(j.slots.length)||!Array.isArray(j.rows)||j.rows.length!==5)throw Error('Unsupported cabin tuner JSON schema');
 for(let i=0;i<j.slots.length;i++){
  const s=j.slots[i];if(!s||s.slot!==i||(i===26?(s.physical!==26||s.row!==4):(s.physical!==STAGGERED_FILL[i]||s.row!==STAGGERED_SLOTS[s.physical].row)))throw Error('Slot identity/row mismatch '+i);
  for(const [k,lo,hi] of [['x',0,1],['y',0,1],['scale',.3,2],['zIndex',0,30],['brightness',.2,2]])if(!Number.isFinite(s[k])||s[k]<lo||s[k]>hi)throw Error('Invalid slot '+i+': '+k);
 }
 for(let i=0;i<5;i++){const r=j.rows[i];if(r.row!==i||!Number.isFinite(r.yOffset)||Math.abs(r.yOffset)>.2||!Number.isFinite(r.scale)||r.scale<.5||r.scale>1.5||!Number.isFinite(r.spread)||r.spread<.4||r.spread>1.6)throw Error('Invalid row '+i);}
 const model=defaults();
 for(const [section,keys] of [['lighting',Object.keys(model.lighting)],['plate',['offsetX','offsetY','scale','rotation']],['camera',Object.keys(model.camera)]]){
  if(!j[section])throw Error('Missing '+section);
  for(const key of keys)if(!Number.isFinite(j[section][key]))throw Error('Invalid '+section+'.'+key);
 }
 if(j.plate.scale<1||j.plate.scale>2||Math.abs(j.plate.rotation)>6||
  j.lighting.contactStrength<0||j.lighting.contactStrength>3||
  j.lighting.overheadFalloff<=0||j.lighting.edgeDarkening<0||j.lighting.edgeDarkening>1||
  j.camera.maxPanX<0||j.camera.maxPanY<0)throw Error('Framing/lighting out of safe range');
 for(const key of Object.keys(model.guides)){const g=j.guides?.[key];
  if(!Array.isArray(g)||g.length!==2||g.some(p=>!Array.isArray(p)||p.length!==2||p.some(v=>!Number.isFinite(v)||v<0||v>1)))throw Error('Invalid guide '+key);
 }
 return structuredClone({schema:model.schema,width:W,height:H,slots:j.slots,rows:j.rows,lighting:j.lighting,
 plate:{...j.plate,source:typeof j.plate.source==='string'?j.plate.source:'default'},camera:j.camera,guides:j.guides});
}
const json=()=>JSON.stringify(state,null,2)+'\n';
function download(name,contents,mime){const url=URL.createObjectURL(new Blob([contents],{type:mime}));const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(json());status('Copied '+state.slots.length+'-slot layout JSON.');}catch{status('Clipboard blocked; use Download JSON.',true);}};
$('download').onclick=()=>{download('ee-cabin-layout-v1.json',json(),'application/json');status('Downloaded layout JSON.');};
$('load').onclick=()=>$('json-file').click();
$('json-file').onchange=async e=>{try{const f=e.target.files[0];if(!f||f.size>150000)throw Error('Select a layout JSON under 150 KB');
 const next=validate(JSON.parse(await f.text()));state=next;count=next.slots.length;slot=0;row=0;guide='left-rail';setOccupancy();syncControls();redraw();
 status('Imported validated '+state.slots.length+'-slot layout. Backplate photo requires separate upload.');}catch(err){status(err.message,true);}e.target.value='';};
$('replace-plate').onclick=()=>$('file').click();
$('file').onchange=async e=>{let url;try{const f=e.target.files[0];if(!f||f.size>15000000||!/^image\/(png|jpeg|webp)$/.test(f.type))throw Error('Use PNG, JPEG or WEBP under 15 MB');
 url=URL.createObjectURL(f);const img=await loadImage(url);if(img.naturalWidth<640||img.naturalHeight<360)throw Error('Backplate must be at least 640×360');
 if(replacementURL)URL.revokeObjectURL(replacementURL);replacementURL=url;plate=img;state.plate.source=f.name;redraw();status('Local backplate loaded: '+f.name);}catch(err){if(url)URL.revokeObjectURL(url);status(err.message,true);}e.target.value='';};
$('default-plate').onclick=async()=>{try{plate=await loadImage(import.meta.env.BASE_URL+'art/interior/rear.webp');if(replacementURL)URL.revokeObjectURL(replacementURL);replacementURL=null;state.plate.source='default';redraw();status('Original registered rear.webp restored.');}catch(err){status(err.message,true);}};
$('reset').onclick=()=>{const source=state.plate.source;state=validate(directorPreset);state.plate.source=source;slot=0;row=0;guide='left-rail';count=27;syncControls();setOccupancy();redraw();status('Director layout reset; loaded backplate retained.');};
globalThis.__eeTuner=Object.freeze({renderedSlots:()=>facePoints.map(p=>p.slot),plateCoverage:()=>{const f=state.plate,c=state.camera,a=clamp(f.rotation,c.minRotation,c.maxRotation)*Math.PI/180;const co=Math.cos(a),si=Math.sin(a),rx=(W*Math.abs(co)+H*Math.abs(si))/2,ry=(W*Math.abs(si)+H*Math.abs(co))/2;const scale=Math.max(W/plate.naturalWidth,H/plate.naturalHeight,2*rx/plate.naturalWidth,2*ry/plate.naturalHeight)*f.scale;return {marginX:plate.naturalWidth*scale/2-rx,marginY:plate.naturalHeight*scale/2-ry};},snapshot:()=>structuredClone(state),preview:n=>{count=clamp(Math.round(n),1,state.slots.length);setOccupancy();redraw();},import:j=>{state=validate(j);count=state.slots.length;slot=0;row=0;setOccupancy();syncControls();redraw();},guideNames:Object.keys(guidesDefault)});
async function initialize(){
 // This page is served only in Vite dev. Production builds never include it.
 if(!import.meta.env.DEV && import.meta.env.VITE_EE_TUNER_PREVIEW !== '1'){document.body.replaceChildren(document.createTextNode('Developer tuner disabled.'));return;}
 syncControls();setOccupancy();
 [plate,atlases]=await Promise.all([loadImage(directorPlate),loadCharacterAtlases(import.meta.env.BASE_URL+'art/characters/')]);
 redraw();status('Ready · 27 registered slots · edits isolated to this page.');
}
initialize().catch(e=>status('Tuner initialization failed: '+e.message,true));
