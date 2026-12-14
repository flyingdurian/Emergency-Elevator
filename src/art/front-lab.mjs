import {createSession} from '../core/session.mjs';
import {createFrontCompositor} from './front-compositor.mjs';
const canvas=document.querySelector('#view'),status=document.querySelector('#status'),close=document.querySelector('#close'),error=document.querySelector('#error');
try{
 const compositor=await createFrontCompositor(canvas,'/art/');
 const fixture=(_seed,stage)=>({runners:[{id:'fixture-'+stage,nature:'human',appearance:'doctor',variant:0,speed:4,lane:0,crossingMs:1000}],brownout:false});
 let game,epoch,state;
 function reset(){game=createSession({seed:17,stages:3,startFloor:9,encounterFactory:fixture});epoch=performance.now();state=game.snapshot();}
 function tick(t){state=game.advanceTo(Math.max(state.now,Math.floor(t-epoch)));game.drainEvents();compositor.render(state);status.value=state.phase.toUpperCase()+' · '+(state.displayFloor===0?'G':'B'+String(state.displayFloor).padStart(2,'0'));close.disabled=state.phase!=='encounter';requestAnimationFrame(tick);}
 function requestClose(){game.input({type:'close'},Math.max(state.now,Math.floor(performance.now()-epoch)));state=game.snapshot();}
 canvas.addEventListener('pointerup',e=>{if(compositor.closeHit(e.clientX,e.clientY))requestClose();});close.onclick=requestClose;document.querySelector('#reset').onclick=reset;window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='e'&&!e.repeat)requestClose();});reset();requestAnimationFrame(tick);
}catch(e){error.textContent=e.message;throw e;}
