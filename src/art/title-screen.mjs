import {readRunSave,runSaveSummary} from '../core/run-save.mjs';

function playUrl({mode='nightmare',continueRun=false,seed=null}={}){
 const params=new URLSearchParams({cast:'supernatural',candidate:'02',campaign:'02',play:'1',mode});
 if(continueRun)params.set('continue','1');
 if(Number.isInteger(seed))params.set('seed',String(seed));
 if(globalThis.matchMedia?.('(orientation:portrait)')?.matches||globalThis.matchMedia?.('(max-width:700px)')?.matches)params.set('portrait','1');
 return '/?'+params.toString();
}

async function enterFullscreen(){
 const root=document.documentElement;
 try{
  if(!document.fullscreenElement)await (root.requestFullscreen?.()??root.webkitRequestFullscreen?.());
 }catch{}
 try{await screen.orientation?.lock?.('portrait');}catch{}
}

export function mountTitleScreen(main=document.querySelector('main')){
 document.body.classList.add('title-screen');
 document.title='Emergency Elevator';
 const save=readRunSave();
 main.replaceChildren();
 const screen=document.createElement('section');
 screen.id='title-screen';
 screen.setAttribute('aria-label','Emergency Elevator title');
 const media=document.createElement('div');
 media.className='title-media';
 const video=document.createElement('video');
 video.src='/art/title/title-elevator-loop.mp4';
 video.poster='/art/title/title-elevator-key.jpg';
 video.muted=true;
 video.loop=true;
 video.playsInline=true;
 video.autoplay=true;
 video.setAttribute('aria-hidden','true');
 const still=document.createElement('img');
 still.src='/art/title/title-elevator-key.jpg';
 still.alt='';
 media.append(still,video);
 const veil=document.createElement('div');
 veil.className='title-veil';
 const panel=document.createElement('div');
 panel.className='title-panel';
 const kicker=document.createElement('p');
 kicker.className='title-kicker';
 kicker.textContent='BASEMENT DESCENT';
 const title=document.createElement('h1');
 title.textContent='Emergency Elevator';
 const copy=document.createElement('p');
 copy.className='title-copy';
 copy.textContent='Collect the living. Read the landing. Get them down.';
 const actions=document.createElement('div');
 actions.className='title-actions';
 const nightmare=document.createElement('button');
 nightmare.type='button';
 nightmare.id='title-nightmare';
 nightmare.textContent='Nightmare';
 const classic=document.createElement('button');
 classic.type='button';
 classic.id='title-classic';
 classic.textContent='Classic';
 const cont=document.createElement('button');
 cont.type='button';
 cont.id='title-continue';
 cont.textContent='Continue';
 cont.disabled=!save;
 const note=document.createElement('p');
 note.className='title-save';
 note.textContent=save?runSaveSummary(save):'No saved run yet.';
 const hint=document.createElement('p');
 hint.className='title-hint';
 hint.textContent='Nightmare keeps mimics. Classic keeps civilians as civilians. Both use the same authored floors.';
 const go=async href=>{await enterFullscreen();location.href=href;};
 nightmare.onclick=()=>go(playUrl({mode:'nightmare'}));
 classic.onclick=()=>go(playUrl({mode:'classic'}));
 cont.onclick=()=>{if(save)go(playUrl({mode:save.mode,continueRun:true,seed:save.seed}));};
 actions.append(nightmare,classic,cont);
 panel.append(kicker,title,copy,actions,note,hint);
 screen.append(media,veil,panel);
 main.append(screen);
 video.play?.().catch(()=>{});
 return screen;
}

export function retailPlayRequested(params=new URLSearchParams(location.search)){
 if(params.get('cast')==='director-console'||params.get('cast')==='audio-console')return false;
 if(params.get('scenario')||params.get('tuner')==='1'||params.get('audit')==='1')return false;
 const cast=params.get('cast');
 if(cast&&!['supernatural'].includes(cast))return false;
 if(params.get('candidate')&&params.get('candidate')!=='02')return false;
 return params.get('play')==='1'||params.get('campaign')==='02'||!cast||params.get('candidate')==='02';
}

export function shouldShowTitle(params=new URLSearchParams(location.search)){
 return retailPlayRequested(params)&&params.get('play')!=='1';
}
