import {readRunSave,runSaveSummary} from '../core/run-save.mjs';
import {readSettings,writeSettings} from '../core/player-settings.mjs';
import {CAMPAIGN_LEVELS,CAMPAIGN_LEVEL_COUNT} from '../core/campaign-route.mjs';
import {CAMPAIGN_TWO_LEVELS,CAMPAIGN_TWO_LEVEL_COUNT} from '../core/campaign-two.mjs';
import {readCampaignProgress} from '../core/campaign-progress.mjs';
import {CASUAL_LEVELS,CASUAL_LEVEL_COUNT} from '../core/casual-route.mjs';

function playUrl({mode='nightmare',continueRun=false,seed=null,level=1,campaign='02'}={}){
 const params=new URLSearchParams({cast:'supernatural',candidate:'02',play:'1',mode});
 if(campaign)params.set('campaign',campaign);
 if(continueRun)params.set('continue','1');
 if(Number.isInteger(seed))params.set('seed',String(seed));
 if(Number.isInteger(level)&&level>1)params.set('campaignLevel',String(level));
 if(globalThis.matchMedia?.('(orientation:portrait)')?.matches||innerHeight>innerWidth)params.set('portrait','1');
 return '/?'+params.toString();
}

async function enterFullscreen(){
 const phone=globalThis.matchMedia?.('(pointer:coarse)')?.matches||globalThis.matchMedia?.('(max-width:700px)')?.matches;
 if(phone&&globalThis.matchMedia?.('(orientation:portrait)')?.matches){try{await screen.orientation?.lock?.('portrait');}catch{}}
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
 const campaign=document.createElement('button');
 campaign.type='button';
 campaign.id='title-campaign';
 campaign.textContent='Campaign 1';
 const campaign2=document.createElement('button');
 campaign2.type='button';
 campaign2.id='title-campaign-2';
 campaign2.textContent='Campaign 2';
 const campaign3=document.createElement('button');
 campaign3.type='button';
 campaign3.id='title-campaign-3';
 campaign3.textContent='Campaign 3 · Keyholder';
 const nightmare=document.createElement('button');
 nightmare.type='button';
 nightmare.id='title-nightmare';
 nightmare.textContent='Nightmare';
 nightmare.hidden=true;
 const classic=document.createElement('button');
 classic.type='button';
 classic.id='title-classic';
 classic.textContent='Classic';
 classic.hidden=true;
 const casual=document.createElement('button');
 casual.type='button';
 casual.id='title-casual';
 casual.textContent='Casual';
 const cont=document.createElement('button');
 cont.type='button';
 cont.id='title-continue';
 cont.textContent='Continue';
 cont.disabled=!save;
 const options=document.createElement('button');
 options.type='button';
 options.id='title-options';
 options.textContent='Options';
 const note=document.createElement('p');
 note.className='title-save';
 note.textContent=save?runSaveSummary(save):'No saved run yet.';
 const hint=document.createElement('p');
 hint.className='title-hint';
 hint.textContent='Campaign 1 has '+CAMPAIGN_LEVEL_COUNT+' levels. Campaign 2 has '+CAMPAIGN_TWO_LEVEL_COUNT+' mutation-heavy levels. Keyholder 2.0 opens one showcase encounter; its 8×12 procedural experiment remains accessible separately. Casual has '+CASUAL_LEVEL_COUNT+' levels. Version 0.0.6';
 const levels=document.createElement('div');
 levels.id='title-levels';
 levels.hidden=true;
 const go=async href=>{await enterFullscreen();location.href=href;};
 let chosenMode='nightmare',chosenBook='02';
 const progress=readCampaignProgress();
 const showLevels=mode=>{
  chosenMode=mode;
  actions.hidden=true;
  levels.hidden=false;
  levels.replaceChildren();
  const plans=chosenBook==='casual'?CASUAL_LEVELS:chosenBook==='2'?CAMPAIGN_TWO_LEVELS:CAMPAIGN_LEVELS;
  const heading=document.createElement('h2');
  heading.textContent=(chosenBook==='casual'?'Casual':chosenBook==='2'?'Campaign 2 · '+(mode==='classic'?'Classic':'Nightmare'):(mode==='classic'?'Classic':'Nightmare'))+' · choose a level';
  levels.append(heading);
  for(const plan of plans){
   const button=document.createElement('button');
   button.type='button';
   button.dataset.level=String(plan.id);
   const best=chosenBook==='02'?progress.best[String(plan.id)]:null;
   button.textContent=plan.id+'. '+plan.name+(best?' · '+best.points+' pts':'');
   button.disabled=chosenBook==='02'&&plan.id>progress.unlocked;
   button.onclick=()=>go(playUrl({mode:chosenMode,level:plan.id,campaign:chosenBook}));
   levels.append(button);
  }
  const back=document.createElement('button');
  back.type='button';
  back.id='title-levels-back';
  back.textContent='Back';
  back.onclick=()=>{levels.hidden=true;actions.hidden=false;nightmare.hidden=true;classic.hidden=true;campaign.hidden=false;campaign2.hidden=false;campaign3.hidden=false;casual.hidden=false;};
  levels.append(back);
 };
 campaign.onclick=()=>{chosenBook='02';campaign.hidden=true;campaign2.hidden=true;campaign3.hidden=true;casual.hidden=true;nightmare.hidden=false;classic.hidden=false;};
 campaign2.onclick=()=>{chosenBook='2';campaign.hidden=true;campaign2.hidden=true;campaign3.hidden=true;casual.hidden=true;nightmare.hidden=false;classic.hidden=false;};
 campaign3.onclick=()=>go('/keyholder.html?showcase=1');
 nightmare.onclick=()=>showLevels('nightmare');
 classic.onclick=()=>showLevels('classic');
 casual.onclick=()=>{chosenBook='casual';chosenMode='casual';showLevels('casual');};
 cont.onclick=()=>{if(save)go(playUrl({mode:save.mode,continueRun:true,seed:save.seed,level:save.level??1,campaign:save.mode==='casual'?'casual':save.mode==='classic'||save.mode==='nightmare'?'02':'02'}));};
 const settings=readSettings();
 const sheet=document.createElement('div');
 sheet.id='title-options-sheet';
 sheet.hidden=true;
 const sheetTitle=document.createElement('h2');
 sheetTitle.textContent='Options';
 const volumeLabel=document.createElement('label');
 volumeLabel.textContent='Volume';
 const volume=document.createElement('input');
 volume.type='range';
 volume.min='0';
 volume.max='1';
 volume.step='0.01';
 volume.value=String(settings.volume);
 volume.id='title-volume';
 volumeLabel.append(volume);
 const tiltLabel=document.createElement('label');
 const tilt=document.createElement('input');
 tilt.type='checkbox';
 tilt.id='title-tilt';
 tilt.checked=settings.tilt;
 tiltLabel.append(tilt,document.createTextNode(' Tilt to look'));
 const back=document.createElement('button');
 back.type='button';
 back.id='title-options-back';
 back.textContent='Back';
 const persist=()=>writeSettings({volume:Number(volume.value),tilt:tilt.checked});
 volume.oninput=persist;
 tilt.onchange=persist;
 options.onclick=()=>{sheet.hidden=false;actions.hidden=true;note.hidden=true;hint.hidden=true;};
 back.onclick=()=>{persist();sheet.hidden=true;actions.hidden=false;note.hidden=false;hint.hidden=false;};
 sheet.append(sheetTitle,volumeLabel,tiltLabel,back);
 actions.append(campaign,campaign2,campaign3,casual,nightmare,classic,cont,options);
 panel.append(kicker,title,copy,actions,levels,sheet,note,hint);
 screen.append(media,veil,panel);
 main.append(screen);
 video.play?.().catch(()=>{});
 return screen;
}

export function queryFlag(name,params=new URLSearchParams(location.search),href=location.href){
 if(params.get(name)==='1'||params.get('?'+name)==='1')return true;
 return new RegExp('[?&]\\??'+name+'=1(?:&|$)').test(href)||new RegExp('[?&]\\??'+name+'=1(?:&|$)').test(location.search);
}

export function retailPlayRequested(params=new URLSearchParams(location.search)){
 if(params.get('cast')==='director-console'||params.get('cast')==='audio-console')return false;
 if(params.get('scenario')||queryFlag('tuner',params)||params.get('audit')==='1')return false;
 const cast=params.get('cast');
 if(cast&&!['supernatural'].includes(cast))return false;
 if(params.get('candidate')&&params.get('candidate')!=='02')return false;
 return params.get('play')==='1'||params.get('campaign')==='02'||!cast||params.get('candidate')==='02';
}

export function shouldShowTitle(params=new URLSearchParams(location.search)){
 return retailPlayRequested(params)&&params.get('play')!=='1';
}
