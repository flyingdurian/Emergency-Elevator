import {characterProfile} from '../core/character-profile.mjs';
import {createSession} from '../core/session.mjs';
import {createFrontCompositor} from './front-compositor.mjs';
import {overlayText} from './floor-display.mjs';
import {createExteriorSound} from '../audio/exterior-sound.mjs';
const canvas=document.querySelector('#view'),status=document.querySelector('#status'),close=document.querySelector('#close'),error=document.querySelector('#error'),start=document.querySelector('#start'),vol=document.querySelector('#volume');
const readout=document.querySelector('#floor-readout');
async function initialize(){
 const compositor=await createFrontCompositor(canvas,'/art/',globalThis.__EE_ASSETS??null),sound=createExteriorSound({volume:Number(vol.value)});
 // Empty visual review, not rescue gameplay. Fixed seed ensures a near-glass sighting in first leg.
 const fixture=(_seed,stage)=>({runners:[{id:'unrendered-safe-fixture-'+stage,nature:'human',appearance:'doctor',variant:0,speed:4,lane:0,crossingMs:1000}],brownout:false});
 const castMode=new URLSearchParams(location.search).get('cast');
 const castReview=castMode==='1'||castMode==='dread';
 const castFixture=(seed,stage)=>({runners:['nurse','doctor'].map((appearance,i)=>({id:'cast-'+stage+'-'+i,nature:'human',appearance,variant:0,speed:1.2,lane:i===0?-.6:.6,crossingMs:3500+i*1200,profile:{...characterProfile(seed,stage,i,'human'),appearance,speed:1.2}})),brownout:false});
 const dreadFixture=(seed,stage)=>{
  const roles=stage===1?['doctor','janitor']:stage===2?['patient','visitor']:[];
  const runners=roles.map((appearance,i)=>({id:'cast-dread-'+stage+'-'+i,nature:'human',appearance,variant:0,speed:1.2,lane:i===0?-.55:.55,crossingMs:3000+i*1100,profile:{...characterProfile(seed,stage,i,'human'),appearance,speed:1.2}}));
  if(stage===1){const appearance='nurse';runners.push({id:'cast-dread-threat',nature:'hostile',appearance,variant:0,speed:1.2,lane:0,crossingMs:6800,visibleFromMs:3600,profile:{...characterProfile(seed,stage,2,'hostile'),appearance,speed:1.2,morph:'sudden-rush',tellLeadMs:2700}});}
  return {runners,lighting:stage===1?'swinging-light':stage===2?'low-light':'steady',brownout:false};
 };
 if(castReview)document.querySelector('footer span').textContent=castMode==='dread'?'Dread review · staged threat and lighting · rear not installed':'Front cast review · nurse and doctor · rear not installed';
 let game,epoch,state,running=false,raf=0;
 function reset(){sound.reset();game=createSession({seed:100,stages:3,startFloor:9,encounterFactory:castMode==='dread'?dreadFixture:castReview?castFixture:fixture});state=game.snapshot();epoch=performance.now();compositor.render(state);status.value='B09 / READY';readout.value=overlayText(state);close.disabled=true;}
 function update(t){state=game.advanceTo(Math.max(state.now,Math.floor(t-epoch)));const events=game.drainEvents();sound.update(state,events);compositor.render(state);status.value=state.phase.toUpperCase()+' · '+(state.displayFloor===0?'G':'B'+String(state.displayFloor).padStart(2,'0'));readout.value=overlayText(state);close.disabled=state.phase!=='encounter';}
 function frame(t){if(!running)return;try{update(t);raf=requestAnimationFrame(frame);}catch(e){running=false;error.textContent=e.message;}}
 async function begin(){start.disabled=true;try{await sound.unlock();}catch(e){error.textContent='Audio unavailable: '+e.message;}reset();running=true;start.textContent='Running';raf=requestAnimationFrame(frame);}
 function requestClose(){if(!running)return;game.input({type:'close'},Math.max(state.now,Math.floor(performance.now()-epoch)));state=game.snapshot();}
 start.onclick=begin;canvas.addEventListener('pointerup',e=>{if(compositor.closeHit(e.clientX,e.clientY))requestClose();});close.onclick=requestClose;document.querySelector('#reset').onclick=()=>{cancelAnimationFrame(raf);if(running){reset();raf=requestAnimationFrame(frame);}else reset();};vol.oninput=()=>sound.setVolume(vol.value);window.addEventListener('keydown',e=>{if(e.key.toLowerCase()==='e'&&!e.repeat)requestClose();});reset();
 // Internal inspection only: allows browser smoke tests to inspect event delivery without modifying simulation.
 globalThis.__eeReview=()=>({state, sound:sound.inspect(),art:compositor.inspect()});
 window.addEventListener('pagehide',()=>{running=false;cancelAnimationFrame(raf);sound.dispose();},{once:true});
}
initialize().catch(e=>{error.textContent=e.message;console.error(e);});
