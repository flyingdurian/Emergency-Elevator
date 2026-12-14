
import './lab.css';
import {createElevatorScene} from './scene.mjs';
import {transition} from './layout.mjs';

const $=id=>document.getElementById(id);
const canvas=$('world'),error=$('error');
let view;
try{view=createElevatorScene(canvas);}catch(e){error.hidden=false;error.textContent='The internal environment lab could not start. WebGL 2 is required. '+e.message;for(const b of document.querySelectorAll('button'))b.disabled=true;throw e;}
const state={doorProgress:0,cameraAngle:0,phase:'encounter',floor:10,brownout:null,reducedFlash:true,now:0};
let door={from:0,to:0,start:0,ms:350},turn={from:0,to:0,start:0,ms:550},shaft=false,red=false,raf=0;
const interpolate=(a,t)=>transition(a.from,a.to,t-a.start,a.ms);
function sync(t){state.doorProgress=interpolate(door,t);state.cameraAngle=interpolate(turn,t);state.now=t;state.brownout=red?'red':null;state.reducedFlash=$('reduced').checked;state.phase=shaft?'descent':'encounter';}
function refresh(){
 $('door').textContent=door.to?'Close doors':'Open doors';$('door').disabled=shaft;
 $('turn').textContent=turn.to?'Face doors':'Turn around';$('shaft').textContent=shaft?'Corridor view':'Shaft view';$('light').textContent=red?'Normal light':'Emergency light';
 $('shaft').setAttribute('aria-pressed',String(shaft));$('light').setAttribute('aria-pressed',String(red));$('status').textContent=(shaft?'SHAFT':'CORRIDOR')+' / '+(red?'EMERGENCY':'NORMAL');
}
function toggleDoor(){if(shaft)return;const t=performance.now();sync(t);const to=door.to?0:1;door={from:state.doorProgress,to,start:t,ms:(to?500:350)*Math.abs(to-state.doorProgress)};refresh();}
function toggleTurn(){const t=performance.now();sync(t);const to=turn.to?0:180;turn={from:state.cameraAngle,to,start:t,ms:550*Math.abs(to-state.cameraAngle)/180};refresh();}
function toggleShaft(){const t=performance.now();sync(t);if(!shaft&&(state.doorProgress>.001||door.to!==0)){door={from:state.doorProgress,to:0,start:t,ms:350*Math.abs(state.doorProgress)};$('note').textContent='Close doors before entering shaft view; press again after latch.';refresh();return;}shaft=!shaft;$('note').textContent='Geometry and lighting review only · No passengers or game outcomes';refresh();}
function toggleLight(){red=!red;refresh();}
$('door').onclick=toggleDoor;$('turn').onclick=toggleTurn;$('shaft').onclick=toggleShaft;$('light').onclick=toggleLight;
window.addEventListener('keydown',e=>{if(e.repeat||['BUTTON','INPUT'].includes(document.activeElement?.tagName))return;const key=e.key.toLowerCase();if(key===' '){e.preventDefault();toggleTurn();}else if(key==='d')toggleDoor();else if(key==='s')toggleShaft();else if(key==='l')toggleLight();});
const observer=new ResizeObserver(()=>view.resize(canvas.clientWidth,canvas.clientHeight));observer.observe(canvas);view.resize(canvas.clientWidth,canvas.clientHeight);
function frame(t){sync(t);view.render(state);raf=requestAnimationFrame(frame);}refresh();raf=requestAnimationFrame(frame);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(raf);error.hidden=false;error.textContent='Graphics context lost. Reload the internal lab to restart.';});
window.addEventListener('pagehide',()=>{cancelAnimationFrame(raf);observer.disconnect();view.dispose();},{once:true});
