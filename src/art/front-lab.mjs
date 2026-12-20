import {boardingPose,CABIN_BOARDING_MS} from '../core/continuous-presentation.mjs';
import {candidate02Options,candidateCueAudit} from '../core/candidate02-review.mjs';
import {campaign02Options} from '../core/campaign-route.mjs';
import {readRunSave,writeRunSave,clearRunSave} from '../core/run-save.mjs';
import {mountTitleScreen,shouldShowTitle,retailPlayRequested} from './title-screen.mjs';
import {loadPlateSprites,doorFace,downFace,BUTTON_SHEET} from './plate-sprites.mjs';
import {PORTRAIT_STAGE,PORTRAIT_VIEW,drawPortraitFrame,portraitLayout,portraitToLandscape,portraitClientPoint,landscapeClientPoint,clampLook} from './portrait-camera.mjs';
import {antiTurtleLanding} from '../core/anti-turtle.mjs';
import {supernaturalOptions,supernaturalEncounter,entityReview,ENTITY_ROUTES,ENTITIES,NEW_RECIPES} from '../core/supernatural-route.mjs';
import {crowdOptions,CROWD_ROLES,recipeEncounter} from '../core/crowd-route.mjs';
import {trialOptions} from '../core/trial-route.mjs';
import {holdOptions} from '../core/hold-route.mjs';
import {demoOptions} from '../core/demo-route.mjs';
import {resultText} from '../core/rescue-score.mjs';
import {characterProfile} from '../core/character-profile.mjs';
import {castImpact,setCastImpact} from '../dev/cast-impacts.mjs';
import {castApproach} from '../dev/cast-timing.mjs';
import {DOOR_HITS} from '../core/door-threat.mjs';
import {createSession} from '../core/session.mjs';
import {transitView} from '../core/transit.mjs';
import {createFrontCompositor} from './front-compositor.mjs';
import {mountWallTuner} from '../dev/wall-layer-tuner.mjs';
import {ENVIRONMENT_ENTRANCES} from '../core/environment-entrance.mjs';
import {retreatReview,groundedInspectionReview,pairedInspectionReview,distressReview} from '../core/cd001-review.mjs';
import {reviewBlinkAmount} from './passenger-idle.mjs';
import {auditPlanarRegistration} from './grounded-cabin.mjs';
import {entranceTrial} from '../core/entrance-trial.mjs';
import {mutationTrial as mutationEncounter} from '../core/mutation-trial.mjs';
import {ADDITIONAL_CIVILIANS,CIVILIAN_ROLES} from '../core/civilian-roster.mjs';
import {overlayText,floorLabel} from './floor-display.mjs';
import {createExteriorSound} from '../audio/exterior-sound.mjs';
import {installVoiceWheel} from './voice-wheel.mjs';
import {mountDirectorAudio} from '../audio/director-console.mjs';
const canvas=document.querySelector('#view'),status=document.querySelector('#status'),close=document.querySelector('#close'),error=document.querySelector('#error'),start=document.querySelector('#start'),vol=document.querySelector('#volume');
const readout=document.querySelector('#floor-readout'),result=document.querySelector('#rescue-result'),turn=document.querySelector('#turn'),purge=document.querySelector('#purge'),selection=document.querySelector('#selection');
start.disabled=true;
async function initialize(){
 const compositor=await createFrontCompositor(canvas,'/art/',globalThis.__EE_ASSETS??null),sound=createExteriorSound({volume:Number(vol.value)});
 // Empty visual review, not rescue gameplay. Fixed seed ensures a near-glass sighting in first leg.
 const fixture=(_seed,stage)=>({runners:[{id:'unrendered-safe-fixture-'+stage,nature:'human',appearance:'doctor',variant:0,speed:4,lane:0,crossingMs:1000}],brownout:false});
 const castMode=new URLSearchParams(location.search).get('cast')??'supernatural';
 const extendedMode=castMode==='supernatural';
 const startFloorParam=Number(new URLSearchParams(location.search).get('startFloor'));
 const hasSchoolgirl=compositor.inspect().roles.includes('schoolgirl'),additionalCivilians=ADDITIONAL_CIVILIANS.filter(role=>compositor.inspect().roles.includes(role));
 const physicalScenario=new URLSearchParams(location.search).get('scenario')?.match(/^entrance-(side|hatch|grate)(-human)?$/);
 const mutationScenario=new URLSearchParams(location.search).get('scenario')?.match(/^mutation-(head|chest|mouth|combined|clasp)$/);
 const doorTestRole=new URLSearchParams(location.search).get('scenario')==='door-test'?(new URLSearchParams(location.search).get('role')||'nurse').toLowerCase().replace(/[^a-z0-9_-]/g,''):'';
 const doorTestHostile=!!doorTestRole&&new URLSearchParams(location.search).get('hostile')==='1';
 const uncannyRole=new URLSearchParams(location.search).get('scenario')==='uncanny-rig'?(new URLSearchParams(location.search).get('role')||'tsundere-girl1').toLowerCase().replace(/[^a-z0-9_-]/g,''):'';
 const uncannyPoseHold=new URLSearchParams(location.search).get('hold')==='1';
 let uncannyBase=null,uncannyAt=0,uncannySnapMs=220,uncannyCloseAt=0,uncannySnapped=false,uncannyLeave=['side','center','down'][Math.floor(Math.random()*3)],uncannyHold=Math.random()*2600;
 const cabinTestRole=new URLSearchParams(location.search).get('scenario')==='cabin-test'?(new URLSearchParams(location.search).get('role')||'nurse').toLowerCase().replace(/[^a-z0-9_-]/g,''):'';
 const lungeTestRole=new URLSearchParams(location.search).get('scenario')==='lunge-test'?(new URLSearchParams(location.search).get('role')||'nurse').toLowerCase().replace(/[^a-z0-9_-]/g,''):'';
 const candidate02=extendedMode&&(new URLSearchParams(location.search).get('candidate')==='02'||!new URLSearchParams(location.search).has('cast'));const director27=candidate02&&new URLSearchParams(location.search).get('layout')!=='legacy26';document.body.classList.toggle('candidate-play',candidate02);if(candidate02)document.querySelector('#reset').textContent='Restart run';const candidateSmoke=candidate02&&new URLSearchParams(location.search).get('scenario')==='candidate-smoke';const antiTurtleReview=candidate02&&new URLSearchParams(location.search).get('scenario')==='anti-turtle';const antiTurtleFixture=antiTurtleReview?new URLSearchParams(location.search).get('fixture'):null;const antiTurtlePeek=antiTurtleReview?new URLSearchParams(location.search).get('peek'):null;const campaignReview=candidate02&&new URLSearchParams(location.search).get('campaign')==='02';const campaignStageParam=Number(new URLSearchParams(location.search).get('campaignStage'));const campaignMode=new URLSearchParams(location.search).get('mode')==='classic'?'classic':'nightmare'; const cdRevision=candidate02||new URLSearchParams(location.search).get('revision')==='cd001';
 const groundedCabin=cdRevision&&new URLSearchParams(location.search).get('crowd')==='grounded';
 const torsoInspection=cdRevision&&!groundedCabin&&new URLSearchParams(location.search).get('crowd')!=='legacy';
 const systemsReview=candidate02||cdRevision&&new URLSearchParams(location.search).get('systems')==='trial';const faultParam=new URLSearchParams(location.search).get('fault');
 const distressMode=cdRevision&&/^distress-(human|mimic)$/.exec(new URLSearchParams(location.search).get('scenario')??'');
 const contactReview=new URLSearchParams(location.search).get('scenario')?.match(/^cd001-(retreat|camp|return)$/);
 const inspectionReview=cdRevision&&new URLSearchParams(location.search).get('scenario')==='cd001-inspection';
 const systemsInspection=systemsReview&&new URLSearchParams(location.search).get('scenario')==='systems-inspection';const pairedMode=systemsReview&&/^systems-(ordinary|delayed|immediate)$/.exec(new URLSearchParams(location.search).get('scenario')??'');
 const stageCapsParam=new URLSearchParams(location.search).get('stageCaps');const selectedStageCaps=stageCapsParam?stageCapsParam.split(',').map(x=>x.trim()===''?null:Number(x.trim())):null;
 const extendedOptions=seed=>uncannyRole?{...candidate02Options(seed,{schoolgirl:hasSchoolgirl,additionalCivilians,layout:'director27'},false),stages:1,startFloor:1,doorFault:null,characterDistress:true,modularPanel:true,encounterFactory:()=>({lighting:'steady',runners:[{id:'cast-uncanny',nature:'human',appearance:uncannyRole,variant:0,speed:1.1,lane:0,crossingMs:14000,visibleFromMs:0,profile:{...characterProfile(seed,1,0,'human'),appearance:uncannyRole,mutationMask:0}}]})}:doorTestRole?{...candidate02Options(seed,{schoolgirl:hasSchoolgirl,additionalCivilians,layout:'director27'},false),stages:1,startFloor:1,doorFault:null,characterDistress:true,modularPanel:true,encounterFactory:()=>{const speed=castApproach(doorTestRole)??1.2;return {lighting:'steady',runners:[{id:'cast-door-test',nature:doorTestHostile?'hostile':'human',appearance:doorTestRole,variant:0,speed,lane:.15,crossingMs:Math.max(4200,Math.round(10800/speed)),visibleFromMs:0,impactMode:doorTestHostile?(castImpact(doorTestRole)||'heavy'):undefined,profile:{...characterProfile(seed,1,0,doorTestHostile?'hostile':'human'),appearance:doorTestRole,mutationMask:0,morph:null}}]};}}:cabinTestRole?{...candidate02Options(seed,{schoolgirl:hasSchoolgirl,additionalCivilians,layout:'director27'},false),stages:10,startFloor:10,doorFault:null,characterDistress:true,modularPanel:true,encounterFactory:()=>({lighting:'steady',runners:[{id:'cast-cabin-test',nature:'human',appearance:cabinTestRole,variant:0,speed:1.2,lane:0,crossingMs:700,visibleFromMs:0,profile:{...characterProfile(seed,1,0,'human'),appearance:cabinTestRole,mutationMask:0}}]})}:lungeTestRole?{...candidate02Options(seed,{schoolgirl:hasSchoolgirl,additionalCivilians,layout:'director27'},false),stages:1,startFloor:1,doorFault:null,modularPanel:true,encounterFactory:()=>({lighting:'steady',runners:[{id:'cast-lunge-test',nature:'hostile',appearance:lungeTestRole,variant:0,speed:1.6,lane:0,crossingMs:4200,visibleFromMs:0,profile:{...characterProfile(seed,1,0,'hostile'),appearance:lungeTestRole,mutationMask:0}}]})} :antiTurtleReview?{...candidate02Options(seed,{schoolgirl:hasSchoolgirl,additionalCivilians,layout:'director27'},false),stages:1,startFloor:1,doorFault:null,antiTurtle:true,characterDistress:true,modularPanel:true,encounterFactory:s=>antiTurtleLanding(s,{fixture:antiTurtleFixture,peek:antiTurtlePeek})}:campaignReview?campaign02Options(seed,{schoolgirl:hasSchoolgirl,additionalCivilians,...(director27?{layout:'director27'}:{layout:'legacy26'}),...(Number.isInteger(campaignStageParam)&&campaignStageParam>=1&&campaignStageParam<=32?{startStage:campaignStageParam}:{}),mode:campaignMode,...(()=>{if(new URLSearchParams(location.search).get('continue')!=='1')return {};const save=readRunSave();if(!save||save.mode!==campaignMode)return {};return {startStage:save.stage,savedCabin:save.cabin,savedStats:save.stats,savedOpportunities:save.opportunities};})()}):candidate02?candidate02Options(seed,{schoolgirl:hasSchoolgirl,additionalCivilians,...(director27?{layout:'director27'}:{layout:'legacy26'}),...(selectedStageCaps?{stageCaps:selectedStageCaps}:{})},candidateSmoke):({...supernaturalOptions(seed,{schoolgirl:hasSchoolgirl,additionalCivilians}),...(systemsReview?{doorFault:faultParam==='off'?null:['open','half','random'].includes(faultParam)?faultParam:'random',modularPanel:true,tensionReview:true,...(new URLSearchParams(location.search).get('power')==='trial'?{panelPowerFaultMs:1300}: {})}:{}),...(cdRevision?{persistentBarrier:true,groundedCabin,torsoInspection,continuousPresentation:new URLSearchParams(location.search).get('motion')!=='legacy'}:{}),...(Number.isInteger(startFloorParam)&&startFloorParam>=10&&startFloorParam<=100?{startFloor:startFloorParam}:{}),...(new URLSearchParams(location.search).get('scenario')==='controls-review'?{encounterFactory:()=>({runners:[],lighting:'steady'})}:{}),...(physicalScenario&&compositor.registration.exterior.halls[ENVIRONMENT_ENTRANCES[physicalScenario[1]].hallId]&&(!physicalScenario[2]||physicalScenario[1]==='side')?{stages:1,startFloor:1,encounterFactory:()=>entranceTrial(physicalScenario[1],{human:!!physicalScenario[2]})}:{}),...(mutationScenario?{stages:1,startFloor:1,mutationReviewArtwork:['authored','original','ribs'].includes(new URLSearchParams(location.search).get('artwork'))?new URLSearchParams(location.search).get('artwork'):'director',encounterFactory:()=>mutationEncounter(mutationScenario[1],seed,{dim:new URLSearchParams(location.search).get('dim')==='1',role:new URLSearchParams(location.search).get('role'),postReject:new URLSearchParams(location.search).get('postReject')})}:{}),...(contactReview?{stages:1,startFloor:1,encounterFactory:()=>retreatReview(seed,contactReview[1])}:{}),...(distressMode?{stages:1,startFloor:1,characterDistress:true,contextualAudio:true,encounterFactory:()=>distressReview(seed,distressMode[1])}:{}),...(systemsReview?{characterDistress:true,contextualAudio:true}:{}),...(inspectionReview?{stages:2,startFloor:2,groundedCabin:true,encounterFactory:groundedInspectionReview}:{}),...(systemsInspection?{stages:1,startFloor:1,doorFault:null,encounterFactory:s=>groundedInspectionReview(s,2)}:{}),...(pairedMode?{stages:1,startFloor:1,doorFault:null,revealAfterTurn:pairedMode[1]==='immediate',encounterFactory:s=>pairedInspectionReview(s,pairedMode[1])}:{})});
 const entityPreview=castMode==='entity-preview';
 const behaviorPreview=castMode==='behavior-preview';
 const mirrorPreview=castMode==='mirror-preview';
 const lanePreview=castMode==='lane-preview';
 const floorPreview=castMode==='floor-preview';
 const followerPreview=castMode==='follower-preview';
 const fixturePreview=castMode==='fixture-preview';
 const hallPreview=castMode==='hall-preview';
 const survivorPreview=castMode==='survivor-preview';
 const nativeReactionPreview=castMode==='native-reaction-preview';
 const entrancePreview=castMode==='entrance-preview';
 const mutationTrial=castMode==='mutation-trial';
 const bloodPreview=castMode==='blood-preview';
 const glassBloodPreview=castMode==='glass-blood-preview';
 const distressPreview=castMode==='distress-preview';
 const dualPreview=castMode==='dual-preview';
 const crowdMode=castMode==='crowd'||extendedMode;
 const crowdPreview=castMode==='crowd-preview',boardingPreview=castMode==='boarding-preview';
 const recipePreview=castMode==='recipe-preview'||castMode==='new-recipe-preview';
 const facePreview=castMode==='face-preview'||castMode==='new-face-preview';
 const trialMode=castMode==='trial'||crowdMode;
 const holdMode=castMode==='hold'||trialMode;
 const holdReview=new URLSearchParams(location.search).get('scenario')==='review';
 const demoMode=castMode==='demo'||holdMode;
 const undeadMode=castMode==='undead';
 const shadowMode=castMode==='shadow'||undeadMode;
 const matrixMode=castMode==='matrix'||shadowMode||demoMode;
 const impactMode=castMode==='impact';
 const inspectMode=castMode==='inspect'||impactMode||matrixMode;
 const castReview=castMode==='1'||castMode==='dread'||castMode==='wait'||inspectMode;
 const castFixture=(seed,stage)=>({runners:['nurse','doctor'].map((appearance,i)=>({id:'cast-'+stage+'-'+i,nature:'human',appearance,variant:0,speed:1.2,lane:i===0?-.6:.6,crossingMs:3500+i*1200,profile:{...characterProfile(seed,stage,i,'human'),appearance,speed:1.2}})),brownout:false});
 const dreadFixture=(seed,stage)=>{
  const roles=stage===1?['doctor','janitor']:stage===2?['patient','visitor']:[];
  const runners=roles.map((appearance,i)=>({id:'cast-dread-'+stage+'-'+i,nature:'human',appearance,variant:0,speed:1.2,lane:i===0?-.55:.55,crossingMs:3000+i*1100,profile:{...characterProfile(seed,stage,i,'human'),appearance,speed:1.2}}));
  if(stage===1){const appearance='nurse';runners.push({id:'cast-dread-threat',nature:'hostile',appearance,variant:0,speed:1.2,lane:0,crossingMs:6800,visibleFromMs:3600,profile:{...characterProfile(seed,stage,2,'hostile'),appearance,speed:1.2,morph:'sudden-rush',tellLeadMs:2700}});}
  return {runners,lighting:stage===1?'swinging-light':stage===2?'low-light':'steady',brownout:false};
 };
 const waitFixture=(seed,stage)=>{
  const appearance='nurse',profile={...characterProfile(seed,stage,0,'human'),appearance,speed:1.2};
  return {runners:[
   {id:'cast-wait-civilian',nature:'human',appearance,variant:0,speed:1.2,lane:-.38,entry:'side-left',visibleFromMs:2500,crossingMs:5500,profile},
   {id:'cast-wait-follower',nature:'hostile',appearance,variant:0,speed:1.2,lane:-.38,entry:'shadow-follow',visibleFromMs:5000,crossingMs:8500,profile:{...profile,morph:'sudden-rush',tellLeadMs:2650}}
  ],lighting:'low-light',brownout:false};
 };
 const inspectFixture=(seed,stage)=>{
  if(stage===2)return {runners:[{id:'cast-inspect-visitor',nature:'human',appearance:'visitor',variant:0,speed:1.2,lane:.3,crossingMs:2700}],brownout:false};
  return {runners:[
   {id:'cast-inspect-doctor',nature:'human',appearance:'doctor',variant:0,speed:1.2,lane:-.4,crossingMs:2700},
   {id:'cast-inspect-nurse',nature:'mimic',appearance:'nurse',variant:0,speed:1.2,lane:.4,crossingMs:3700,clue:'neck'}
  ],brownout:true};
 };
 const impactFixture=()=>({runners:[{id:'cast-impact-doctor',nature:'human',appearance:'doctor',variant:0,speed:1.2,lane:-.4,crossingMs:2200},{id:'cast-impact-nurse',nature:'hostile',appearance:'nurse',variant:0,speed:1.2,lane:.7,crossingMs:3900,impactMode:'punch',profile:{morph:'sudden-rush',tellLeadMs:2100,cadence:1.5,phase:0}}],lighting:'low-light',brownout:false});
 const matrixFixture=(seed,stage)=>{
  const appearance=stage===1?'doctor':'janitor',human=stage===1?'patient':'visitor';
  return {runners:[
   {id:'cast-matrix-human-'+stage,nature:'human',appearance:human,variant:0,speed:1.2,lane:-.5,crossingMs:2200},
   {id:'cast-matrix-threat-'+stage,nature:'hostile',appearance,variant:0,speed:1.2,lane:.38,crossingMs:6000,profile:{...characterProfile(seed,stage,1,'hostile'),appearance,morph:'face-warp',mutationMask:stage===1?3:1,tellLeadMs:3200,cadence:1.45,phase:0}}
  ],lighting:'steady',brownout:false};
 };
 const shadowFixture=(seed,stage)=>{
  const appearance=stage===1?'doctor':'janitor',human=stage===1?'patient':'visitor';
  return {runners:[
   {id:'cast-shadow-human-'+stage,nature:'human',appearance:human,variant:0,speed:1.2,lane:-.35,crossingMs:7600,profile:{...characterProfile(seed,stage,0,'human'),appearance:human,speed:1.2}},
   {id:'cast-shadow-threat-'+stage,nature:'hostile',appearance,variant:0,speed:1.2,lane:.45,crossingMs:12500,profile:{...characterProfile(seed,stage,1,'hostile'),appearance,morph:'face-warp',alreadyHostile:stage===1,mutationMask:undeadMode?(stage===1?12:20):(stage===1?1:3),tellLeadMs:3000,cadence:1.4,phase:0}}
  ],lighting:stage===1?'steady':'low-light',brownout:false};
 };
 const passengerControls=document.querySelector('#passenger-controls'),reopen=document.querySelector('#reopen'),depart=document.querySelector('#depart');
 if(holdMode){reopen.hidden=false;depart.hidden=false;document.querySelector('#demo-help').textContent='Close (E) to shelter on this landing. Reopen (R) or depart (D) when sealed. Turn (Q) during descent.';}
 let passengerKey='';
 const seedField=document.querySelector('#demo-seed'),newRun=document.querySelector('#new-run'),demoHelp=document.querySelector('#demo-help');
 const newSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
 const seedParam=new URLSearchParams(location.search).get('seed');
 let demoSeed=seedParam!==null&&/^\d{1,10}$/.test(seedParam)?Number(seedParam)>>>0:newSeed();
 if(demoMode){document.querySelector('#demo-link').hidden=true;document.querySelector('#trial-link').hidden=true;seedField.hidden=false;newRun.hidden=false;demoHelp.hidden=false;document.querySelector('header span').textContent='EMERGENCY ELEVATOR / TECHNICAL DEMO';document.title='Emergency Elevator — technical demo';}
 if(inspectMode){turn.hidden=false;purge.hidden=trialMode;selection.hidden=trialMode;if(!trialMode){const main=document.querySelector('main'),row=document.createElement('section');main.classList.add('inspection-layout');row.className='inspection-actions';row.setAttribute('aria-label','Passenger inspection actions');document.querySelector('footer').before(row);row.append(purge,selection,passengerControls);}}
 if(trialMode){document.querySelector('#demo-help').textContent='Close (E), reopen (R), depart (D). Turn (Q) early during descent; tap a passenger to eject immediately. No confirmation. Observe before acting.';newRun.hidden=true;demoSeed=1;if(extendedMode)demoSeed=Math.max(1,Math.min(ENTITY_ROUTES.length,Number(new URLSearchParams(location.search).get('route'))||1));if(crowdMode)document.querySelector('#demo-help').textContent='Ten landings. Close (E), reopen (R), depart (D). Look back (Q) every descent; lighting can reveal a mimic independently of your turn. Tap a passenger to eject.';}
 if(antiTurtleReview&&seedParam!==null&&/^\d{1,10}$/.test(seedParam))demoSeed=Number(seedParam)>>>0;
 if(castReview)document.querySelector('footer span').textContent=holdMode?'Experimental stationary hold · reopen or depart':demoMode?'Three landings · randomized encounters · manual close and rear inspection':undeadMode?'Undead review · neck replacement and sunken face':shadowMode?'Shadow review · distant silhouettes and gradual recognition':matrixMode?'Mutation review · reusable parts, same base identities':impactMode?'Impact review · sealed doors · turn to hear threat behind you':inspectMode?'Interior review · turn, select passenger, confirm purge':castMode==='wait'?'Waiting review · delayed arrival and follower · rear not installed':castMode==='dread'?'Dread review · staged threat and lighting · rear not installed':'Front cast review · nurse and doctor · rear not installed';
 if(campaignReview)document.querySelector('footer span').textContent=campaignMode==='classic'?'Classic campaign · civilians only · rear cabin still available':'Nightmare campaign · identify mimics · rear cabin inspection';
 const systemStatus=document.createElement('output');systemStatus.id='systems-status';systemStatus.setAttribute('aria-live','polite');const pulseCanvas=document.createElement('canvas');pulseCanvas.width=170;pulseCanvas.height=36;pulseCanvas.setAttribute('aria-label','Simulated heartbeat waveform');pulseCanvas.style.cssText='width:170px;height:36px;vertical-align:middle;border:1px solid #555;border-radius:3px';const operatorButtons={},optionalEquipment=new URLSearchParams(location.search).get('operator')==='extras';pulseCanvas.hidden=!optionalEquipment;if(systemsReview){const row=document.createElement('div');row.id='operator-console';row.setAttribute('aria-label','Emergency elevator operator equipment');row.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:6px 0';for(const [key,caption] of [['panel-diagnostic','Jam diagnostic (J)'],...(optionalEquipment?[['intercom','Optional intercom (I)'],['emergency-lamp','Optional auxiliary lamp (L)']]:[])]){const b=document.createElement('button');b.type='button';b.textContent=caption;b.dataset.operator=key;b.onclick=()=>action(key);row.append(b);operatorButtons[key]=b;}close.after(row,systemStatus,pulseCanvas);document.querySelector('#demo-help').textContent='Trial controls: E toggles door / repairs a jam, D departs, Q turns. Repair presses are discrete. Departure requires a latched door.';}
 // In-game UI: reparent live controls, never create duplicate simulation routes.
 const stage=document.createElement('section');stage.id='game-stage';canvas.before(stage);stage.append(canvas);
 const portraitMode=candidate02&&(new URLSearchParams(location.search).get('portrait')==='1'||globalThis.matchMedia?.('(orientation:portrait)')?.matches);
 const portraitCanvas=document.createElement('canvas');portraitCanvas.id='portrait-view';portraitCanvas.width=PORTRAIT_STAGE.width;portraitCanvas.height=PORTRAIT_STAGE.height;portraitCanvas.tabIndex=0;portraitCanvas.setAttribute('role','application');portraitCanvas.setAttribute('aria-label','Vertical elevator view');
 const portraitControls=document.createElement('div');portraitControls.id='portrait-controls';
 const portraitDoor=document.createElement('button');portraitDoor.type='button';portraitDoor.id='portrait-door';portraitDoor.textContent='Open';portraitDoor.setAttribute('aria-label','Open or close door');
 const portraitDown=document.createElement('button');portraitDown.type='button';portraitDown.id='portrait-down';portraitDown.textContent='Down';portraitDown.setAttribute('aria-label','Descend');
 let portraitButtonArt=null;
 try{const sprites=await loadPlateSprites('/art/');const cell=BUTTON_SHEET.sw/BUTTON_SHEET.count;portraitButtonArt=Array.from({length:BUTTON_SHEET.count},(_,i)=>{const c=document.createElement('canvas');c.width=Math.round(cell);c.height=BUTTON_SHEET.sh;c.getContext('2d').drawImage(sprites.buttons,i*cell,0,cell,BUTTON_SHEET.sh,0,0,c.width,c.height);return c.toDataURL();});}catch{portraitButtonArt=null;}
 portraitControls.append(portraitDoor,portraitDown);
 if(portraitMode){document.body.classList.add('portrait-play');stage.append(portraitCanvas,portraitControls);}
 let portraitFrame=portraitLayout(false),portraitLook=clampLook(),portraitPointer=null,portraitTap=null,portraitTilt={x:0,y:0};
 function portraitView(){const angle=state?.cameraAngle??0;return angle>=90?'rear':angle>8?'turn':'front';}
 function currentLook(){return clampLook({x:(portraitLook.x??0)+portraitTilt.x,y:(portraitLook.y??0)+portraitTilt.y});}
 function paintPortrait(){if(!portraitMode)return;const view=portraitView();portraitFrame=drawPortraitFrame(portraitCanvas,canvas,view,view==='front'?currentLook():null);if(view==='rear')compositor.drawPortraitCabin(portraitCanvas,state,PORTRAIT_VIEW);}
 function portraitEvent(e){if(!portraitMode)return e;const p=portraitClientPoint(portraitCanvas,e.clientX,e.clientY),land=portraitToLandscape(portraitFrame,p.x,p.y);if(!land)return null;const mapped=landscapeClientPoint(canvas,land);return {clientX:mapped.clientX,clientY:mapped.clientY,button:e.button,pointerId:e.pointerId};}
 function syncPortraitControls(){if(!portraitMode)return;const phase=state?.phase;portraitDoor.disabled=!running||!['opening','encounter','reopening','closing','sealed','door-fault'].includes(phase);portraitDown.disabled=!running||phase!=='sealed';portraitDoor.textContent=state?.doorFault?'Repair':phase==='sealed'?'Open':phase==='encounter'||phase==='reopening'?'Close':'Door';portraitDown.textContent=phase==='descent'?'Descend':'Down';if(portraitButtonArt&&state){portraitDoor.style.backgroundImage='url('+portraitButtonArt[doorFace(state)]+')';portraitDown.style.backgroundImage='url('+portraitButtonArt[downFace(state)]+')';}}
 const hud=document.createElement('div');hud.id='game-hud';stage.append(hud);
 const topHud=document.createElement('div');topHud.id='hud-top';hud.append(topHud);
 const timer=document.createElement('output');timer.id='inspection-timer';timer.hidden=true;timer.setAttribute('aria-label','Inspection countdown');topHud.append(timer);
 const mirrorShortcut=document.createElement('button');mirrorShortcut.id='mirror-shortcut';mirrorShortcut.textContent='↶ TURN · Q';mirrorShortcut.onclick=()=>action('turn');topHud.append(mirrorShortcut);
 const controls=document.createElement('div');controls.id='game-controls';hud.append(controls);
 const footer=document.querySelector('footer');
 if(candidate02){footer.append(start,vol.parentElement,document.querySelector('#reset'));if(systemsReview)footer.append(document.querySelector('#operator-console'),systemStatus);}
 else{for(const element of [start,close,reopen,depart,turn,purge,selection,passengerControls,document.querySelector('#reset'),vol.parentElement])controls.append(element);if(systemsReview)controls.append(document.querySelector('#operator-console'));}
 const telemetry=document.createElement('div');telemetry.id='cabin-telemetry';hud.append(telemetry);telemetry.append(pulseCanvas);pulseCanvas.hidden=!(candidate02||systemsReview);
 const reticle=document.createElement('div');reticle.id='passenger-reticle';reticle.textContent='';reticle.hidden=true;hud.append(reticle);
 const clipboard=document.createElement('button');clipboard.id='clipboard-help';clipboard.textContent='?';clipboard.title='Help';clipboard.setAttribute('aria-label','Field guide');hud.append(clipboard);
 const help=document.createElement('dialog');help.id='help-modal';help.innerHTML='<h2>Emergency Elevator · Field Guide</h2><p><b>Door and Down</b> are '+(portraitMode?'the two buttons under the doors.':'on the panel under the mirror.')+'</p><p><b>Turn</b> · '+(portraitMode?'Swipe sideways, or press Q. Hold and drag, or tilt the phone, to look left, right, up, and down around the doors.':'Press the mirror, swipe sideways, or press Q.')+' The turn is slow. Looking at the cabin is not.</p><p><b>Inspect</b> · Tap a person, then tap them again. The elevator does not tell you if you were right. You stay looking until the timer ends or you turn back.</p><p><b>Pulse</b> · It keeps beating. It climbs with the landing, the lights, the doors, and while you look.</p>'+(campaignReview?'<p><b>Mode</b> · '+(campaignMode==='classic'?'Classic: civilians are civilians.':'Nightmare: some passengers may be mimics.')+'</p>':'')+(antiTurtleReview?'<p><b>Landing</b> · People at a closed door will not wait forever. Listen to the hall. Opening is a choice.</p>':'')+'<button id="close-help" type="button">Return to game</button>';stage.append(help);clipboard.onclick=()=>help.showModal();help.querySelector('#close-help').onclick=()=>help.close();
 if(candidate02)mountWallTuner(compositor,new URLSearchParams(location.search).get('tuner')==='1');
 let game,epoch,state,running=false,raf=0,lastInput=null,purgePointer=null,rearPointer=null,armedPassenger=null,armedAt=-Infinity,simNow=0,lastReal=0,lastAngle=0,taughtTurn=false,mirrorHold=false,mirrorDownAt=0,mirrorFocus=0;
 function simClock(t){if(!lastReal)lastReal=t;const dt=Math.min(80,Math.max(0,t-lastReal));lastReal=t;const angle=state?.cameraAngle??0;const reduced=!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;const inbound=candidate02&&state?.phase==='descent'&&angle>8&&angle<172&&angle+0.2>=lastAngle&&!reduced;lastAngle=angle;simNow+=dt*(inbound?.5:1);return simNow;}
 function reset(){death.hidden=true;death.style.display='none';death.style.opacity='0';deathAt=0;deathPlayed=false;deathRole='';deathShot=null;deathCabin=null;lastFrame=null;deathStung=false;lastInput=null;purgePointer=null;rearPointer=null;armedPassenger=null;reticle.hidden=true;simNow=0;lastReal=0;lastAngle=0;taughtTurn=false;mirrorHold=false;mirrorFocus=0;portraitLook=clampLook();portraitPointer=null;portraitTilt={x:0,y:0};wheel.reset();sound.reset();globalThis.speechSynthesis?.cancel();game=createSession(extendedMode?extendedOptions(demoSeed):crowdMode?crowdOptions(demoSeed):trialMode?trialOptions(demoSeed):holdMode?holdOptions(demoSeed,holdReview):demoMode?demoOptions(demoSeed):{seed:100,stages:impactMode?1:inspectMode?2:castMode==='wait'?1:3,startFloor:impactMode?3:inspectMode?6:castMode==='wait'?3:9,confirmPurge:inspectMode,doorImpactHoldMs:impactMode?2200:0,encounterFactory:shadowMode?shadowFixture:matrixMode?matrixFixture:impactMode?impactFixture:inspectMode?inspectFixture:castMode==='wait'?waitFixture:castMode==='dread'?dreadFixture:castReview?castFixture:fixture});state=game.snapshot();if(doorTestRole){state=game.advanceTo(7500);simNow=state.now;}if(uncannyRole){state=game.advanceTo(2400);simNow=state.now;uncannyBase=state;uncannyAt=performance.now();uncannyCloseAt=0;uncannySnapped=false;uncannyLeave=['side','center','down'][Math.floor(Math.random()*3)];uncannyHold=1800+Math.random()*2800;}if(lungeTestRole){state=game.advanceTo(2800);simNow=state.now;}if(cabinTestRole){game.advanceTo(900);game.input({type:'close'},1600);game.advanceTo(2100);if(game.input({type:'depart'},2200))state=game.advanceTo(2500);else state=game.snapshot();simNow=state.now;}epoch=performance.now();seedField.textContent='Run '+demoSeed;compositor.render(state,{showPassengers:inspectMode,modular:matrixMode,playable:demoMode||!!doorTestRole,atmosphere:(demoMode||shadowMode)&&state.haze!==false});paintPortrait();status.value=floorLabel(state.displayFloor)+' / READY';readout.value=overlayText(state);result.hidden=true;result.textContent='';close.disabled=true;reopen.disabled=true;depart.disabled=true;turn.disabled=true;purge.disabled=true;selection.textContent='No passenger selected';passengerControls.hidden=true;passengerKey='';}
 function syncInspectionControls(){if(inspectMode){turn.disabled=trialMode?!state.canTurn:state.phase!=='descent'||state.inspectionRemainingMs<=0;purge.disabled=turn.disabled||state.cameraAngle<160||!state.selected||state.purgeConfirmed;selection.textContent=state.selected?(state.purgeConfirmed?'Purge queued for next landing':'Passenger selected · confirm purge'):'No passenger selected';}}
 function update(t){if(uncannyRole&&uncannyBase){const age=performance.now()-uncannyAt,walkEnd=2100,snapEnd=walkEnd+uncannySnapMs,rushEnd=snapEnd+1700,stareEnd=uncannyPoseHold?1e9:rushEnd+2200+uncannyHold,leaveEnd=stareEnd+1500;const snap=age<walkEnd?0:age>=snapEnd?1:(age-walkEnd)/Math.max(1,uncannySnapMs);if(snap>0&&!uncannySnapped){uncannySnapped=true;try{sound.event('uncanny-snap');}catch{}}const rush=age<snapEnd?0:Math.min(1,(age-snapEnd)/1700),leave=age<stareEnd?0:Math.min(1,(age-stareEnd)/1500);let distance=age<snapEnd?.82-age/walkEnd*.22:.6-rush*.58,lane=snap?Math.sin(age*.011)*.2:0,drop=0,fade=0;if(leave){if(uncannyLeave==='side'){lane=(uncannyHold%2<1?1:-1)*leave*.9;fade=leave;}else if(uncannyLeave==='center'){distance=.08+leave*.7;fade=leave*.85;}else{drop=leave*.55;fade=leave;}}const closing=uncannyCloseAt?Math.min(1,(performance.now()-uncannyCloseAt)/420):0;const door=1-closing;const base=uncannyBase.runners[0];const runner={...base,distance,lane:lane+(snap>=1?Math.sin(age*.07)*.015:0),uncanny:snap>=1?0:snap,contort:snap>=1,contact:false,silhouette:'normal',vanish:fade,motion:{...(base.motion??{}),frame:snap>=1?0:Math.floor(age/90)%8,remainingMs:4000,heightOffset:drop+(snap>=1?Math.sin(age*.09)*.008:0),projectionLane:lane,lane}};state={...uncannyBase,now:uncannyBase.now+Math.floor(age),phase:door<.02?'sealed':'encounter',doorProgress:door,runners:leave>=1?[]:[runner],heldActors:[],doorThreats:[],uncannyGlass:door<.15&&snap>=1&&leave<1?{...runner,distance:.02,contort:true,uncanny:0}:null};compositor.render(state,{playable:true,modular:true,atmosphere:true});status.value='UNCANNY · '+(snap<.05?'walking':age<rushEnd?'rushing':leave?'leaving '+uncannyLeave:'staring')+' · '+uncannyRole;close.disabled=closing>0;return;}state=game.advanceTo(Math.max(state.now,Math.floor(candidate02?simClock(t):t-epoch)));if(cabinTestRole&&(state.phase==='encounter'||state.phase==='reopening'))game.input({type:'close'},state.now);else if(cabinTestRole&&state.phase==='sealed')game.input({type:'depart'},state.now);if(cabinTestRole)state=game.snapshot();const events=game.drainEvents();sound.update({...state,cabinAudition:!!cabinTestRole},events.filter(e=>e.type!=='door-knock'||compositor.hasDistress(e.appearance)));const aim=mirrorHold&&performance.now()-mirrorDownAt>=500?1:0;mirrorFocus+= (aim-mirrorFocus)*.22;if(Math.abs(mirrorFocus-aim)<.02)mirrorFocus=aim;compositor.render({...state,mirrorFocus},{showPassengers:inspectMode,modular:matrixMode,playable:demoMode||!!doorTestRole||!!uncannyRole,atmosphere:(demoMode||shadowMode)&&state.haze!==false});paintPortrait();persistRun();// Part4 sound follows actual rendered module visibility, not hidden identities.
 if((state.phase==='descent'&&state.cameraAngle>=160&&state.cabin.some(p=>(p.mutationMask??0)&(4194304|1048576))||state.phase==='encounter'&&state.doorProgress>.72&&state.runners.some(p=>(p.motion?.mutationMask??0)&(4194304|1048576))))sound.visibleMutation(state,compositor.inspect());status.value=state.phase.toUpperCase()+' · '+(state.displayFloor===0?'G':'B'+String(state.displayFloor).padStart(2,'0'))+(doorTestRole&&!compositor.inspect().roles.includes(doorTestRole)&&!compositor.hasDistress(doorTestRole)?' · NO PICTURES FOR '+doorTestRole.toUpperCase():'')+(globalThis.__eeCastErrors?.length?' · '+globalThis.__eeCastErrors[0]:'');readout.value=overlayText(state);close.disabled=systemsReview?!['opening','encounter','reopening','closing','sealed','door-fault'].includes(state.phase):!['encounter','reopening'].includes(state.phase);reopen.disabled=depart.disabled=state.phase!=='sealed';if(systemsReview){reopen.hidden=true;close.textContent=state.doorFault?'Repair door · '+state.doorFault.presses+'/'+state.doorFault.required:state.phase==='sealed'?'Open door':'Close door';if(optionalEquipment){operatorButtons['intercom'].disabled=!state.panelPower||state.now-(state.operator?.intercomAt??-1e9)<6000;operatorButtons['emergency-lamp'].setAttribute('aria-pressed',String(!!state.operator?.lamp));}operatorButtons['panel-diagnostic'].disabled=!state.panelPower||!state.doorFault;const message=!state.panelPower?'CONTROL POWER LOST — emergency lamp independent':state.doorFault?state.now-(state.operator?.diagnosticAt??-1e9)<1300?'DIAGNOSTIC · '+state.doorFault.kind.toUpperCase()+' obstruction · '+(state.doorFault.required-state.doorFault.presses)+' repair presses remaining':'DOOR JAM — '+(state.doorFault.required-state.doorFault.presses)+' repair presses remaining · J diagnostic':state.operator?.lamp?'EMERGENCY LAMP ACTIVE':state.operator?.responseCount?'INTERCOM '+state.operator.responseCount+' · SIGNAL LOST':state.operator?.intercomCalls?'INTERCOM CALL '+state.operator.intercomCalls+' · WAITING':state.tension?.bpm>95&&state.phase==='descent'?'PULSE '+state.tension.bpm:'DOOR / DOWN READY';if(systemStatus.textContent!==message)systemStatus.textContent=message;const g=pulseCanvas.getContext('2d'),phase=sound.heartbeatPhase();g.fillStyle='#141918';g.fillRect(0,0,170,36);g.strokeStyle='#394741';g.beginPath();g.moveTo(0,18);g.lineTo(170,18);g.stroke();if(phase!==null){const x=145-Math.min(1,phase)*125;g.strokeStyle='#a5b99c';g.lineWidth=1.3;g.beginPath();for(const [u,v] of [[0,18],[x-12,18],[x-9,14],[x-5,18],[x-2,22],[x+1,4],[x+4,30],[x+8,18],[x+16,14],[x+24,18],[170,18]])g.lineTo(u,v);g.stroke();}}
 syncInspectionControls();syncPortraitControls();
 if(demoMode&&!candidate02){
  const visible=state.phase==='descent'&&state.cameraAngle>=160&&state.inspectionRemainingMs>0;
  passengerControls.hidden=!visible;
  if(visible){
   const key=state.cabin.map(o=>o.id).join(',');
   if(key!==passengerKey){passengerKey=key;passengerControls.replaceChildren(...state.cabin.map(o=>{const b=document.createElement('button');b.textContent=o.appearance+' · seat '+(o.slot+1);b.dataset.passenger=o.id;b.onclick=()=>action('select',o.id);return b;}));}
   for(const b of passengerControls.children)b.setAttribute('aria-pressed',String(b.dataset.passenger===state.selected));
  }
 }
 const inspecting=state.phase==='descent'&&state.cameraAngle>=140&&state.inspectionRemainingMs>0;
 stage.classList.toggle('inspection-mode',inspecting);timer.hidden=!inspecting;if(inspecting){timer.textContent=(state.inspectionRemainingMs/1000).toFixed(2);if(state.tension?.bpm)timer.style.animationDuration=(60/state.tension.bpm).toFixed(2)+'s';}
 mirrorShortcut.hidden=true;
 if(candidate02||systemsReview){const bpm=state.tension?.bpm??72,g=pulseCanvas.getContext('2d'),w=pulseCanvas.width,h=pulseCanvas.height,period=60000/bpm,phase=((performance.now()%period)/period);g.clearRect(0,0,w,h);g.strokeStyle=bpm>96?'#d24a3a':'#8ea894';g.lineWidth=1.4;g.beginPath();for(let x=0;x<w;x++){const u=(x/w+phase)%1,spike=u>.62&&u<.78?Math.sin((u-.62)/.16*Math.PI):0,y=h*.55-spike*(bpm>96?16:11)*Math.sin((u-.62)/.16*Math.PI)-(u>.7&&u<.74?-7:0);x?g.lineTo(x,y):g.moveTo(x,y);}g.stroke();}
 if(armedPassenger&&(state.phase!=='descent'||state.cameraAngle<160||state.now-armedAt>4500)){armedPassenger=null;reticle.hidden=true;}
 if(state.result){result.textContent=resultText(state.result);result.hidden=false;}
 for(const e of events)if(e.type==='hostile-breach')deathRole=e.appearance;
 if(state.lunge&&(state.lunge.age??0)>=(state.lunge.runMs??1000)&&!deathStung){deathStung=true;try{sound.deathSting(state.lunge.appearance);}catch{}}
 if(state.lunge&&!deathCabin&&lastFrame){deathCabin=document.createElement('canvas');deathCabin.width=lastFrame.width;deathCabin.height=lastFrame.height;deathCabin.getContext('2d').drawImage(lastFrame,0,0);}
 if(state.lunge&&(state.lunge.age??0)>=(state.lunge.runMs??1600)&&!compositor.deathImage(deathRole||state.lunge.appearance)){deathShot??=document.createElement('canvas');deathShot.width=canvas.width;deathShot.height=canvas.height;deathShot.getContext('2d').drawImage(canvas,0,0);}
 if(!state.lunge&&state.phase!=='failed'){lastFrame??=document.createElement('canvas');if(lastFrame.width!==canvas.width){lastFrame.width=canvas.width;lastFrame.height=canvas.height;}lastFrame.getContext('2d').drawImage(canvas,0,0);}
 if(state.phase==='failed'&&state.reason==='hostile-breach')showDeath(deathRole);}
 let deathRole='',deathAt=0,deathPlayed=false,deathShot=null,deathCabin=null,lastFrame=null,deathStung=false;
 const death=document.createElement('div');death.id='you-died';death.hidden=true;death.style.cssText='position:fixed;inset:0;z-index:40;display:none;background:#140c09;color:#f4eadc;font-family:Georgia,serif';
 const deathCanvas=document.createElement('canvas');deathCanvas.width=1280;deathCanvas.height=720;deathCanvas.style.cssText='position:absolute;inset:0;width:100%;height:100%';
 const deathCopy=document.createElement('div');deathCopy.style.cssText='position:absolute;left:50%;bottom:5%;transform:translateX(-50%);width:min(86%,520px);text-align:center;text-shadow:0 2px 12px #000';
 const deathFloor=document.createElement('p');deathFloor.style.cssText='margin:0 0 10px;font:13px Georgia,serif;letter-spacing:.28em';
 const deathWord=document.createElement('p');deathWord.textContent='You let it in';deathWord.style.cssText='margin:0;font:42px Georgia,serif;letter-spacing:.02em';
 const deathLabel=document.createElement('p');deathLabel.textContent='People with you';deathLabel.style.cssText='margin:16px 0 0;font:15px Georgia,serif;opacity:.86';
 const deathCount=document.createElement('p');deathCount.style.cssText='margin:2px 0 0;font:64px Georgia,serif;line-height:1';
 const deathMarks=document.createElement('div');deathMarks.style.cssText='display:flex;justify-content:center;gap:5px;margin:14px 0 8px;min-height:18px';
 const deathMeta=document.createElement('p');deathMeta.style.cssText='margin:0 0 16px;font:13px Georgia,serif;letter-spacing:.08em;opacity:.8';
 const deathRestart=document.createElement('button');deathRestart.type='button';deathRestart.textContent='Ride again';deathRestart.style.cssText='min-width:220px;padding:12px 28px;border:0;background:#e7e1d6;color:#1a1410;font:16px Georgia,serif;cursor:pointer';
 deathRestart.onclick=()=>{death.hidden=true;death.style.display='none';deathAt=0;deathPlayed=false;deathShot=null;deathCabin=null;if(retailPlayRequested()&&new URLSearchParams(location.search).get('play')==='1'){clearRunSave();location.href='/';return;}document.querySelector('#reset').click();};
 deathCopy.append(deathFloor,deathWord,deathLabel,deathCount,deathMarks,deathMeta,deathRestart);death.append(deathCanvas,deathCopy);document.body.append(death);
 if(uncannyRole){const bar=document.createElement('div');bar.style.cssText='position:absolute;left:12px;bottom:72px;z-index:6;display:flex;gap:6px;background:#14120fee;color:#f0e6d6;padding:8px;border:1px solid #8a7b66';for(const [label,snap] of [['Replay short contort',220],['Replay one-frame snap',1]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{uncannySnapMs=snap;uncannyAt=performance.now();uncannyCloseAt=0;uncannySnapped=false;uncannyLeave=['side','center','down'][Math.floor(Math.random()*3)];uncannyHold=1800+Math.random()*2800;};bar.append(b);}stage.append(bar);}
 if(doorTestRole||lungeTestRole||cabinTestRole){
  const bar=document.createElement('div');bar.style.cssText='position:absolute;left:12px;bottom:72px;z-index:6;display:flex;gap:6px;align-items:center;background:#14120fee;color:#f0e6d6;padding:8px;border:1px solid #8a7b66';
  const sel=document.createElement('select');
  for(const role of compositor.inspect().roles.filter(r=>!/-(distress|hostile|impact|scratch|death)$/.test(r)).sort()){const o=document.createElement('option');o.value=role;o.textContent=role;if(role===(doorTestRole||cabinTestRole||lungeTestRole))o.selected=true;sel.append(o);}
  const add=(nature,label)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{if(!running||!game.spawn(sel.value,nature))status.value='The door has to be open, and the hall can only hold three extras.';};bar.append(b);};
  bar.append(sel);add('human','Spawn civilian');add('hostile','Spawn hostile');
  if(doorTestRole){const hits=document.createElement('select');const any=document.createElement('option');any.value='';any.textContent='Door hit';hits.append(any);for(const id of DOOR_HITS){const o=document.createElement('option');o.value=id;o.textContent=id;if(castImpact(doorTestRole)===id)o.selected=true;hits.append(o);}hits.onchange=()=>{setCastImpact(doorTestRole,hits.value||null);document.querySelector('#reset').click();};bar.append(hits);const replay=document.createElement('button');replay.type='button';replay.textContent='Replay walk';replay.onclick=()=>document.querySelector('#reset').click();bar.append(replay);}
  stage.append(bar);
 }
 let grainCanvas=null;
 function deathGrain(w,h){if(grainCanvas)return grainCanvas;grainCanvas=document.createElement('canvas');grainCanvas.width=w;grainCanvas.height=h;const p=grainCanvas.getContext('2d').createImageData(w,h);for(let i=0;i<p.data.length;i+=4){const n=(Math.random()*255)|0;p.data[i]=p.data[i+1]=p.data[i+2]=n;p.data[i+3]=255;}grainCanvas.getContext('2d').putImageData(p,0,0);return grainCanvas;}
 function showDeath(role){death.hidden=false;death.style.display='block';death.style.zIndex='40';death.style.transition='opacity .45s ease';
  const aboard=state.aboard??0,expected=Math.max(state.stageExpected??0,state.result?.opportunities??0,aboard),floor=state.displayFloor===0?'G':String(state.displayFloor);
  if(!deathPlayed){deathPlayed=true;if(!deathStung){deathStung=true;try{sound.deathSting(role);}catch{}}requestAnimationFrame(()=>{death.style.opacity='1';});
   deathFloor.textContent='FLOOR '+floor;deathCount.replaceChildren(document.createTextNode(String(aboard)),Object.assign(document.createElement('span'),{textContent:' / '+expected}));deathCount.lastChild.style.cssText='font-size:.42em;opacity:.8';
   deathMarks.replaceChildren(...Array.from({length:Math.min(27,Math.max(expected,aboard))},(_,i)=>{const m=document.createElement('span');m.textContent='●';m.style.cssText='font-size:11px;color:'+(i<aboard?'#e7b089':'#5c463c');return m;}));
   deathMeta.textContent='Floor '+floor+'  ·  '+aboard+' of '+expected+' aboard';}
  const g=deathCanvas.getContext('2d'),w=deathCanvas.width,h=deathCanvas.height,img=compositor.deathImage(role);
  g.fillStyle='#140c09';g.fillRect(0,0,w,h);
  const room=img?deathCabin:deathShot;if(room){g.save();g.filter='blur(1.2px) sepia(.85) saturate(1.25) brightness(.3) contrast(1.08) hue-rotate(-10deg)';g.drawImage(room,0,0,w,h);g.restore();}
  const figure=img??null;if(figure){const dw=Math.min(w*.96,h*1.12*(figure.width/figure.height)),dh=dw*(figure.height/figure.width);g.save();g.shadowColor='rgba(40,0,0,.85)';g.shadowBlur=48;g.filter='sepia(.7) saturate(1.35) brightness(.62) contrast(1.08) hue-rotate(-12deg)';g.drawImage(figure,(w-dw)/2,-h*.04,dw,dh);g.restore();}
  g.save();g.globalCompositeOperation='multiply';g.fillStyle='rgba(92,24,18,.34)';g.fillRect(0,0,w,h);g.restore();
  const grain=deathGrain(w,h);g.save();g.globalAlpha=.16;g.drawImage(grain,0,0,w,h);g.restore();
  const shade=g.createLinearGradient(0,h*.5,0,h);shade.addColorStop(0,'rgba(28,4,4,0)');shade.addColorStop(.22,'rgba(18,2,2,.55)');shade.addColorStop(1,'rgba(6,0,0,.96)');g.fillStyle=shade;g.fillRect(0,0,w,h);
  const vig=g.createRadialGradient(w/2,h*.38,h*.15,w/2,h*.45,h*.78);vig.addColorStop(0,'rgba(40,16,10,0)');vig.addColorStop(1,'rgba(8,4,3,.72)');g.fillStyle=vig;g.fillRect(0,0,w,h);}
 function frame(t){if(!running)return;try{update(t);raf=requestAnimationFrame(frame);}catch(e){running=false;error.textContent=e.message;console.error('Emergency Elevator render loop stopped',e);}}
 async function begin(){start.disabled=true;if(candidate02&&director27){try{await compositor.loadDirectorPlate();}catch(e){error.textContent='Director cabin backplate unavailable: '+e.message;start.disabled=false;return;}}try{await sound.unlock();}catch(e){error.textContent='Audio unavailable: '+e.message;}if(candidate02){try{await compositor.loadBusinessmanPilot();}catch(e){console.warn('Candidate authored blink unavailable; retaining original',e.message);}}reset();running=true;if(portraitMode)document.body.classList.add('portrait-running');if(retailPlayRequested()&&new URLSearchParams(location.search).get('play')==='1')document.body.classList.add('retail-play');if(candidate02)start.hidden=true;else start.textContent='Running';raf=requestAnimationFrame(frame);}
 let lastSaveKey='';
 function persistRun(){if(!campaignReview||!game?.exportRun||!state)return;if(state.phase==='failed'||state.phase==='extracted'){clearRunSave();lastSaveKey='';return;}const run=game.exportRun();const key=[run.stage,run.cabin.length,run.stats.boarded,run.stats.abandoned,run.stats.purgedHumans,run.stats.purgedMimics,state.phase,state.floor].join(':');if(key===lastSaveKey)return;lastSaveKey=key;writeRunSave({...run,mode:campaignMode,floor:state.floor});}
 function requestClose(){if(!running)return;if(uncannyRole){if(!uncannyCloseAt)uncannyCloseAt=performance.now();return;}if(systemsReview){action('door-toggle');return;}game.input({type:'close'},state.now);state=game.snapshot();}
 function action(type,id,inputAt=null){if(!running)return;const at=Math.max(state.now,inputAt??state.now),before=state.inspectionRemainingMs,accepted=game.input({type,id},at);state=game.snapshot();if(type==='turn'&&accepted)taughtTurn=true;lastInput={type,id,at,accepted,before,remaining:state.inspectionRemainingMs,angle:state.cameraAngle,selected:state.selected};syncInspectionControls();if(type==='confirm-purge'&&accepted){purge.disabled=true;selection.textContent='Purge queued for next landing';}}
 reopen.onclick=()=>action('reopen');depart.onclick=()=>action('depart');turn.onclick=()=>action('turn');// A primary press on the explicit legacy confirmation button is intentional input.
 // Native click can be suppressed when automatic camera return disables the button between down/up.
 // Commit at pointerdown (still checked against the unchanged simulation deadline); retain click for keyboard/AT.
 purge.addEventListener('pointerdown',e=>{if(trialMode||e.button!==0||purge.disabled)return;purgePointer={at:performance.now()-epoch,remaining:state.inspectionRemainingMs,angle:state.cameraAngle,selected:state.selected};action('confirm-purge');purgePointer.accepted=lastInput?.accepted??false;});
 purge.onclick=()=>{if(!state.purgeConfirmed)action('confirm-purge');};
 const wheel=installVoiceWheel(canvas,{enabled:()=>extendedMode&&running&&!candidate02,protectedHit:e=>state.cameraAngle>=160||!!compositor.panelHit(e.clientX,e.clientY),volume:()=>Number(vol.value),playVoice:index=>sound.playClip('player-'+index,'intercom')||(candidate02&&sound.event('intercom-static'),sound.playerDialogue(index))});
 if(extendedMode)canvas.style.touchAction='none';
 // Optional mobile tilt gives a few pixels of cabin weave. Translation is
 // applied to the actual canvas, so getBoundingClientRect() keeps pointer
 // conversion aligned. No rotation/zoom, slot change, or hitbox displacement.
 let tiltActive=false;
 const moveTilt=e=>{if(!tiltActive||!Number.isFinite(e.gamma)||!Number.isFinite(e.beta))return;
  if(portraitMode){portraitTilt=clampLook({x:e.gamma*8.4,y:(e.beta-45)*6.8});return;}
  const x=Math.max(-5,Math.min(5,e.gamma*.32)),y=Math.max(-3,Math.min(3,(e.beta-40)*.12));
  canvas.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)';
 };
 function enableTilt(){if(tiltActive||(!portraitMode&&!globalThis.matchMedia?.('(pointer:coarse)').matches)||globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches||!globalThis.DeviceOrientationEvent)return;
  const activate=()=>{tiltActive=true;window.addEventListener('deviceorientation',moveTilt,{passive:true});};
  if(typeof globalThis.DeviceOrientationEvent.requestPermission==='function'){
   globalThis.DeviceOrientationEvent.requestPermission().then(permission=>{if(permission==='granted')activate();}).catch(()=>{});
  }else activate();
 }
 start.onclick=()=>{enableTilt();begin();};
 // Candidate-only direct rear selection: commit at the actual pointerdown
 // timestamp, not the later release after a camera/deadline transition.
 // Pixel hit, eyelid and simulation deadline checks remain unchanged.
 canvas.addEventListener('pointerdown',e=>{if(!candidate02||e.button!==0)return;if(state.cameraAngle<8&&compositor.mirrorHit(e.clientX,e.clientY)){mirrorHold=true;mirrorDownAt=performance.now();}const at=Math.floor(simNow),eligible=state.cameraAngle>=160&&state.phase==='descent',id=eligible?compositor.hitPassenger(e.clientX,e.clientY):null;rearPointer={at,pointerId:e.pointerId,x:e.clientX,y:e.clientY,eligible,id};});
 if(portraitMode){
  portraitDoor.onclick=()=>requestClose();
  portraitDown.onclick=()=>action('depart');
  portraitCanvas.addEventListener('pointerdown',e=>{
   if(e.button!==0)return;
   const point=portraitClientPoint(portraitCanvas,e.clientX,e.clientY);
   portraitPointer={id:e.pointerId,x:e.clientX,y:e.clientY,look:{...portraitLook},view:portraitView(),moved:false,point,at:performance.now()};
   portraitCanvas.setPointerCapture?.(e.pointerId);
  });
  portraitCanvas.addEventListener('pointermove',e=>{
   if(!portraitPointer||portraitPointer.id!==e.pointerId)return;
   const dx=e.clientX-portraitPointer.x,dy=e.clientY-portraitPointer.y,box=portraitCanvas.getBoundingClientRect();
   if(Math.hypot(dx,dy)>8)portraitPointer.moved=true;
   if(portraitPointer.view!=='front'||!portraitPointer.moved)return;
   const scale=portraitFrame?.fitted?.scale||1;portraitLook=clampLook({x:portraitPointer.look.x-dx*(portraitCanvas.width/box.width)/scale,y:portraitPointer.look.y-dy*(portraitCanvas.height/box.height)/scale});
  });
  portraitCanvas.addEventListener('pointerup',e=>{
   if(e.button!==0||!portraitPointer||portraitPointer.id!==e.pointerId)return;
   const start=portraitPointer;portraitPointer=null;
   const dx=e.clientX-start.x,dy=e.clientY-start.y,swipe=Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*1.25,flick=swipe&&performance.now()-start.at<340;
   if(start.view==='rear'){
    if(flick&&state?.canTurn&&state.phase==='descent'){portraitLook=clampLook();action('turn');return;}
    if(start.moved||swipe||state?.phase!=='descent'||(state?.cameraAngle??0)<160)return;
    const point=portraitClientPoint(portraitCanvas,e.clientX,e.clientY),id=compositor.hitPortraitPassenger(point.x,point.y);
    if(!id)return;
    const now=Math.floor(simNow);
    if(armedPassenger===id&&now-armedAt<=4500){armedPassenger=null;reticle.hidden=true;action('select',id,now);}
    else{armedPassenger=id;armedAt=now;const box=stage.getBoundingClientRect();reticle.style.left=(e.clientX-box.left)+'px';reticle.style.top=(e.clientY-box.top)+'px';reticle.hidden=false;selection.textContent='Passenger highlighted · tap again to confirm';}
    return;
   }
   if(flick&&state?.canTurn&&state.phase==='descent'){portraitLook=clampLook();action('turn');return;}
   if(start.view==='front'&&flick&&state?.phase==='descent'){portraitLook=clampLook();action('turn');return;}
  });
  portraitCanvas.addEventListener('pointercancel',()=>{portraitPointer=null;});
 }
 canvas.addEventListener('pointerup',e=>{
  if(e.button!==0)return;
  if(mirrorHold){mirrorHold=false;return;}
  if(candidate02&&rearPointer?.pointerId===e.pointerId){
   const dx=e.clientX-rearPointer.x,dy=e.clientY-rearPointer.y,swipe=Math.abs(dx)>52&&Math.abs(dx)>Math.abs(dy)*1.25;
   if(swipe&&state.canTurn&&state.phase==='descent'){armedPassenger=null;reticle.hidden=true;rearPointer=null;action('turn');return;}
   if(rearPointer.eligible&&Math.hypot(dx,dy)<22&&rearPointer.id&&state.cameraAngle>=160){
    const id=rearPointer.id,now=Math.floor(simNow);
    if(armedPassenger===id&&now-armedAt<=4500){armedPassenger=null;reticle.hidden=true;action('select',id,now);}
    else{armedPassenger=id;armedAt=now;const box=stage.getBoundingClientRect(),tap=portraitMode&&portraitTap?portraitTap:e;reticle.style.left=(tap.clientX-box.left)+'px';reticle.style.top=(tap.clientY-box.top)+'px';reticle.hidden=false;selection.textContent='Passenger highlighted · tap again to confirm';}
    rearPointer=null;return;
   }
   rearPointer=null;
  }
  if(wheel.consume(e))return;
  if(inspectMode&&state.cameraAngle>=160){if(candidate02)return;const id=compositor.hitPassenger(e.clientX,e.clientY);if(id)action('select',id);}
  else if(state.cameraAngle<1){const hit=compositor.panelHit(e.clientX,e.clientY);if(hit==='intercom'&&candidate02){wheel.openRadio();return;}if(hit==='close'||hit==='door-toggle')requestClose();else if(hit==='depart'&&systemsReview)action('depart');else if(hit==='reopen'&&holdMode)action('reopen');}
 });close.onclick=requestClose;document.querySelector('#reset').onclick=()=>{cancelAnimationFrame(raf);if(running){reset();raf=requestAnimationFrame(frame);}else reset();};newRun.onclick=()=>{demoSeed=newSeed();cancelAnimationFrame(raf);reset();if(running)raf=requestAnimationFrame(frame);};vol.oninput=()=>{sound.setVolume(vol.value);if(Number(vol.value)===0)globalThis.speechSynthesis?.cancel();};window.addEventListener('keydown',e=>{if(e.repeat)return;if(e.key.toLowerCase()==='e')requestClose();if(holdMode&&e.key.toLowerCase()==='r'){if(systemsReview){if(state.phase==='sealed')requestClose();}else action('reopen');}if(holdMode&&e.key.toLowerCase()==='d')action('depart');if(inspectMode&&e.key.toLowerCase()==='q')action('turn');if(systemsReview&&optionalEquipment&&e.key.toLowerCase()==='i')action('intercom');if(systemsReview&&optionalEquipment&&e.key.toLowerCase()==='l')action('emergency-lamp');if(systemsReview&&e.key.toLowerCase()==='j')action('panel-diagnostic');});reset();
 if(boardingPreview){
  const base=state,q=Object.fromEntries(new URLSearchParams(location.search));
  const roleChoices=['patient','nurse','doctor','janitor','businessman','salaryman'];
  function boardingReview(opts={}){const t=Math.max(0,Math.min(1,Number(opts.progress??0)||0)),side=opts.side==='left'?-1:1,role=roleChoices.includes(opts.role)?opts.role:'doctor',actor={id:'boarding-review',appearance:role,lane:side*.42,distance:0,variant:0,motion:{frame:0,projectionLane:side*.42,entry:'corridor',remainingMs:0}};state={...base,now:Math.round(t*CABIN_BOARDING_MS),phase:'encounter',travel:null,extendedWorld:true,doorProgress:1,cameraAngle:0,modularPanel:true,panelPower:true,panelMaterial:opts.panel==='v3'?'v3':'v4',cabinPower:1,enhancedBoarding:true,boardingActors:t<1?[boardingPose(actor,t*CABIN_BOARDING_MS,true)]:[],cabin:[{id:actor.id,appearance:role,slot:0,variant:0,boarding:t<1}],runners:[],heldActors:[],doorThreats:[],exterior:{...base.exterior,hallId:'patient-ward',encounterLighting:'steady'}};compositor.render(state,{modular:true,playable:true,atmosphere:true,showPassengers:false});status.value='BOARDING REVIEW · '+Math.round(t*100)+'%';return compositor.inspect();}
  globalThis.__eeBoardingReview=boardingReview;const panel=document.createElement('section');panel.setAttribute('aria-label','Director boarding and panel review');const title=document.createElement('h2');title.textContent='Doorway lighting and cabin passage';panel.append(title);const opts={...q};const update=()=>boardingReview(opts);
  for(const [label,key,values] of [['Character','role',roleChoices],['Exit side','side',['right','left']],['Panel material','panel',['v4','v3']]]){const wrap=document.createElement('label'),select=document.createElement('select');wrap.textContent=label+' ';select.setAttribute('aria-label',label);for(const value of values){const o=document.createElement('option');o.value=o.textContent=value;select.append(o);}select.value=opts[key]??values[0];select.onchange=()=>{opts[key]=select.value;update();};wrap.append(select);panel.append(wrap);}
  const range=document.createElement('input');range.type='range';range.min=0;range.max=1;range.step=.01;range.value=opts.progress??0;range.setAttribute('aria-label','Boarding progress');range.oninput=()=>{opts.progress=range.value;update();};panel.append(range);const play=document.createElement('button');play.type='button';play.textContent='Play passage';let token=0;play.onclick=()=>{const n=++token,origin=performance.now();function step(t){if(token!==n||!play.isConnected)return;opts.progress=Math.min(1,(t-origin)/CABIN_BOARDING_MS);range.value=opts.progress;update();if(opts.progress<1)requestAnimationFrame(step);}requestAnimationFrame(step);};panel.append(play);document.querySelector('footer').before(panel);update();start.disabled=true;
 }
 if(crowdPreview){
  const q=new URLSearchParams(location.search),initialCount=Number(q.get('count')),size=Number.isInteger(initialCount)&&initialCount>=0&&initialCount<=(q.get('layout')==='director27'?27:26)?initialCount:15;
  const base=state;let localPairReady=false,photoRegistration=null,registrationAudit=null,authoredReady=false;
  function crowdReview(opts={}){
   const spatial=opts.layout==='spatial'||opts.layout==='spatial-b',planar=opts.layout==='planar'&&localPairReady;
   const requested=Number(opts.count),count=Number.isInteger(requested)&&requested>=0&&requested<=(opts.layout==='director27'?27:26)?requested:size,role=compositor.inspect().roles.includes(opts.role)?opts.role:null,angle=Math.max(planar||spatial?90:0,Math.min(180,Number(opts.angle??180)||0));
    // Opt-in director horror comparison only. Never assign mutations by role,
    // score, identity, or a live hidden-truth query.
    const auditionMask=({1:2,rib:1048576,clasp:4194304})[opts.anomaly]??0;
   state={...base,now:Number(opts.time)||0,crowdMode:true,groundedCabin:opts.layout==='grounded'||planar||spatial,torsoInspection:opts.layout==='torso'||opts.layout==='staggered'||opts.layout==='director27',staggeredCabin:opts.layout==='staggered'||opts.layout==='director27',director27:opts.layout==='director27',mutationReviewArtwork:opts.anomaly==='rib'?'director':'original',planarReview:planar||spatial,spatialReview:spatial,spatialMaterialB:opts.layout==='spatial-b',blinkReview:opts.blink==='authored'&&authoredReady?'authored':['neutral','registered'].includes(opts.blink)?opts.blink:'legacy',reactionReview:opts.reaction==='1',blinkAmount:opts.amount===undefined?undefined:Math.max(0,Math.min(1,Number(opts.amount)||0)),urgentInspection:true,cabinPower:opts.light==='dim'?.35:1,inspectionBeat:opts.light==='red'?'reveal':opts.light==='dim'?'dim':null,cameraAngle:angle,cabin:Array.from({length:count},(_,slot)=>({id:'preview-'+slot,slot,appearance:role??CIVILIAN_ROLES[(slot+Math.max(0,Math.floor(Number(opts.rosterOffset)||0)))%CIVILIAN_ROLES.length],variant:0,mutationMask:auditionMask&&slot===count-2?auditionMask:0,clue:auditionMask&&slot===count-2?'eyes':null}))};
   compositor.render(state,{showPassengers:true,modular:true});status.value='CROWD FRAMING REVIEW · '+count+' occupants';start.disabled=true;return compositor.inspect();
  }
  const initial=Object.fromEntries(q);if(!q.has('anomaly')&&!q.has('layout'))initial.anomaly='1';if(!q.has('light')&&!q.has('layout'))initial.light='red';
  globalThis.__eeCrowdReview=crowdReview;globalThis.__eeCrowdHit=(x,y)=>compositor.hitPassenger(x,y);globalThis.__eeCrowdTargets=()=>compositor.reviewTargets();globalThis.__eeBlinkMaster=()=>compositor.blinkMaster().toDataURL('image/png');globalThis.__eeNativeRoleMaster=role=>compositor.nativeRoleMaster(role);globalThis.__eePhotoAudit=()=>registrationAudit;crowdReview(initial);
  if(q.get('controls')==='1'){
   const panel=document.createElement('section');panel.setAttribute('aria-label','Director crowd and face review');panel.style.cssText='display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:8px';
   const opts={...initial};if(opts.layout==='planar')opts.layout='grounded';const render=()=>{try{const q=crowdReview(opts);error.textContent='';return q;}catch(e){error.textContent=e.message;}};let blinkTimer=null;const stopBlink=()=>{if(blinkTimer!==null)cancelAnimationFrame(blinkTimer);blinkTimer=null;};
   function select(name,key,values){const label=document.createElement('label'),s=document.createElement('select');label.textContent=name+' ';for(const [v,t] of values){const o=document.createElement('option');o.value=v;o.textContent=t;s.append(o);}s.value=opts[key]??values[0][0];s.onchange=()=>{opts[key]=s.value;render();};label.append(s);panel.append(label);return s;}
   const occupantSelect=select('Occupants','count',Array.from({length:28},(_,v)=>[String(v),String(v)]));const layoutSelect=select('Layout','layout',[['grounded','Grounded trial B'],['legacy','Original'],['planar','Planar photo pair C (local files)'],['spatial','Spatial C — original material study'],['spatial-b','Spatial C — material revision B'],['torso','CD001 — close legacy inspection'],['staggered','26-slot staggered close inspection (experimental)'],['director27','Director 27-person composition (opt-in)']]);layoutSelect.options[2].disabled=true;const roleSelect=select('Role','role',[['','Mixed roster'],...CROWD_ROLES.map(v=>[v,v])]);select('Roster rotation','rosterOffset',[0,1,3,7].map(v=>[String(v),'Rotation '+v]));select('Light','light',[['normal','Normal'],['dim','Dim'],['red','Red']]);const faceSelect=select('Face','blink',[['legacy','Original blink'],['registered','Registered businessman pilot (other roles original)'],['neutral','Unmodified face reference'],['authored','Local authored businessman frames']]);faceSelect.options[3].disabled=true;select('Anomaly','anomaly',[['0','None'],['1','One eye anomaly'],['rib','Part 4 rib breakout (review only)'],['clasp','Part 4 face clasp (review only)']]);
   for(const [name,key,max,step,def] of [['Yaw','angle',180,1,180],['Blink amount','amount',1,.05,0]]){const l=document.createElement('label'),s=document.createElement('input');l.textContent=name+' ';s.type='range';s.min=0;s.max=max;s.step=step;s.value=opts[key]??def;s.oninput=()=>{opts[key]=s.value;render();};l.append(s);panel.append(l);}
   // Director can audition matched local images without uploading or committing them.
   const pairStatus=document.createElement('output');pairStatus.id='photo-pair-status';pairStatus.textContent='Planar C needs a matched rear/right photo pair. Local files stay in this browser.';
   const inputPair={},fileInputs={},pairNames={};for(const key of ['rear','right']){const label=document.createElement('label'),input=document.createElement('input');label.textContent='Local '+key+' photo ';input.type='file';input.accept='image/png,image/jpeg,image/webp';input.setAttribute('aria-label','Local '+key+' photo');label.append(input);panel.append(label);fileInputs[key]=input;input.onchange=async()=>{const file=input.files?.[0];try{if(!file||file.size>15000000)throw Error('Choose an image under 15 MB');const bitmap=await createImageBitmap(file);if(bitmap.width<960||bitmap.height<540||Math.abs(bitmap.width/bitmap.height-16/9)>.04){bitmap.close();throw Error('Expected a 16:9 photograph, at least 960×540');}inputPair[key]?.close();inputPair[key]=bitmap;pairNames[key]=file.name;photoRegistration=null;registrationAudit=null;registrationStatus.textContent='No registration for the current pair';localPairReady=!!inputPair.rear&&!!inputPair.right;layoutSelect.options[2].disabled=!localPairReady;if(localPairReady){compositor.setReviewPair(inputPair);opts.layout=layoutSelect.value='planar';opts.angle=180;render();pairStatus.textContent='Local photo pair loaded — geometry C, 90–180° only, unapproved calibration.';}else pairStatus.textContent='Load the matching '+(key==='rear'?'right':'rear')+' photograph.';}catch(e){pairStatus.textContent=e.message;}};}
   const registrationStatus=document.createElement('output');registrationStatus.id='photo-registration-status';registrationStatus.textContent='No registration for the current pair';const regLabel=document.createElement('label'),regFile=document.createElement('input');regLabel.textContent='Local photo registration JSON ';regFile.type='file';regFile.accept='.json,application/json';regFile.setAttribute('aria-label','Local photo registration JSON');regLabel.append(regFile);panel.append(regLabel,registrationStatus);
   regFile.onchange=async()=>{try{const file=regFile.files?.[0];if(!localPairReady||!file||file.size>50000)throw Error('Load both photos first, then a registration JSON');const data=JSON.parse(await file.text());for(const k of ['rear','right'])if(data[k]?.file!==pairNames[k]||data[k]?.width!==inputPair[k].width||data[k]?.height!==inputPair[k].height)throw Error('Registration file names or image dimensions differ');const audit=auditPlanarRegistration(data);photoRegistration=data;registrationAudit=audit;registrationStatus.textContent=(audit.withinTolerance?'Approximate landmark check passed':'Registration mismatch — diagnostic only')+' · shared corner error '+audit.cornerError.toFixed(3)+' units · '+audit.rows.reduce((sum,r)=>sum+r.inside,0)+'/20 feet within estimated floor'+(audit.cameraFit?' · independent perspective '+(audit.cameraFit.consistent?'consistent':'mismatch'):' · no independent parallel-line evidence');}catch(e){photoRegistration=null;registrationAudit=null;registrationStatus.textContent=e.message;}};
   const download=(data,name,type)=>{const url=URL.createObjectURL(new Blob([data],{type})),link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
   const compare=document.createElement('button');compare.textContent='Export occupancy comparison';compare.onclick=()=>{stopBlink();const rows=[];try{for(const layout of ['legacy','torso','staggered','grounded',...(localPairReady?['planar']:[]),'spatial','spatial-b'])for(const count of (layout==='staggered'?[1,5,10,15,16,20,25,26]:[1,5,10,15,20])){crowdReview({...opts,count,layout,angle:180,role:'',light:'normal',anomaly:'0',blink:'neutral'});const targets=compositor.reviewTargets();rows.push({layout,count,drawn:targets.length,face:targets.filter(r=>r.face.visible>=5).length,faceOrTorso:targets.filter(r=>r.face.visible>=5||r.torso.visible>=5).length,robustFace:targets.filter(r=>r.face.visible>=5&&r.face.point?.score>=4).length,targets});}download(JSON.stringify({version:1,photoRegistration,registrationAudit,scope:'Sampled source-alpha visibility; not photographic approval',rows},null,2),'ee-crowd-comparison.json','application/json');}finally{render();}};panel.append(compare);
   const clearPair=document.createElement('button');clearPair.textContent='Clear local photo pair';clearPair.onclick=()=>{opts.layout=layoutSelect.value='grounded';localPairReady=false;photoRegistration=null;registrationAudit=null;registrationStatus.textContent='No registration for the current pair';regFile.value='';layoutSelect.options[2].disabled=true;compositor.setReviewPair(null);for(const key of ['rear','right']){inputPair[key]?.close();delete inputPair[key];fileInputs[key].value='';}render();pairStatus.textContent='Original photo pair restored; local files cleared.';};panel.append(clearPair,pairStatus);
   const masterButton=document.createElement('button');masterButton.textContent='Export businessman master PNG';masterButton.onclick=()=>{const link=document.createElement('a');link.href=compositor.blinkMaster().toDataURL('image/png');link.download='businessman-frame-3-master.png';link.click();};panel.append(masterButton);
   const authoredStatus=document.createElement('output');authoredStatus.id='authored-blink-status';authoredStatus.textContent='Authored frames: exact master PNG, eye pixels only; no alpha changes.';const frames={},frameInputs={};
   for(const key of ['half','closed']){const label=document.createElement('label'),input=document.createElement('input');label.textContent='Local businessman '+key+' PNG ';input.type='file';input.accept='image/png';input.setAttribute('aria-label','Local businessman '+key+' PNG');label.append(input);panel.append(label);frameInputs[key]=input;input.onchange=async()=>{authoredReady=false;faceSelect.options[3].disabled=true;compositor.setAuthoredReview(null,null);if(opts.blink==='authored'){opts.blink=faceSelect.value='legacy';render();}try{const file=input.files?.[0];if(!file||file.size>2000000)throw Error('Select a native PNG under 2 MB');frames[key]?.close();delete frames[key];frames[key]=await createImageBitmap(file);if(frames.half&&frames.closed){const changes=compositor.setAuthoredReview(frames.half,frames.closed);authoredReady=true;faceSelect.options[3].disabled=false;opts.blink=faceSelect.value='authored';opts.role='businessman';opts.count=1;opts.angle=180;render();authoredStatus.textContent='Authored frames registered — eye changes '+changes.half.join('/')+' and '+changes.closed.join('/')+' pixels; visual approval pending.';}else authoredStatus.textContent='Load the matching second authored state.';}catch(e){authoredStatus.textContent=e.message;}};}
   const pilot=document.createElement('button');pilot.textContent='Load authored businessman pilot';pilot.onclick=async()=>{stopBlink();try{const result=await compositor.loadBusinessmanPilot();globalThis.__eeBusinessmanPilotNative=()=>result.native;authoredReady=true;faceSelect.options[3].disabled=false;opts.blink=faceSelect.value='authored';opts.role=roleSelect.value='businessman';opts.count=1;occupantSelect.value='1';opts.angle=180;opts.amount=0;render();authoredStatus.textContent='Native authored pilot ready — '+result.changes.half.join('/')+' half and '+result.changes.closed.join('/')+' closed changed pixels; creative review pending.';}catch(e){authoredReady=false;faceSelect.options[3].disabled=true;compositor.setAuthoredReview(null,null);opts.blink=faceSelect.value='legacy';render();authoredStatus.textContent=e.message;}};panel.append(pilot);const reactionControl=document.createElement('label'),reactionCheck=document.createElement('input');reactionCheck.type='checkbox';reactionCheck.checked=opts.reaction==='1';reactionCheck.setAttribute('aria-label','Concern expression');reactionCheck.onchange=()=>{opts.reaction=reactionCheck.checked?'1':'0';render();};reactionControl.append(reactionCheck,' Concern expression (authored businessman)');panel.append(reactionControl);
   const clearAuthored=document.createElement('button');clearAuthored.textContent='Clear authored frames';clearAuthored.onclick=()=>{authoredReady=false;compositor.setAuthoredReview(null,null);faceSelect.options[3].disabled=true;for(const key of ['half','closed']){frames[key]?.close();delete frames[key];frameInputs[key].value='';}opts.blink=faceSelect.value='legacy';render();authoredStatus.textContent='Original blink restored.';};panel.append(clearAuthored,authoredStatus);
   const playBlink=document.createElement('button'),stopBlinkButton=document.createElement('button');playBlink.textContent='Play slow blink';stopBlinkButton.textContent='Stop blink';playBlink.onclick=()=>{stopBlink();const started=performance.now();const tick=now=>{opts.amount=reviewBlinkAmount(now-started);render();blinkTimer=requestAnimationFrame(tick);};blinkTimer=requestAnimationFrame(tick);};stopBlinkButton.onclick=stopBlink;window.addEventListener('pagehide',stopBlink,{once:true});panel.append(playBlink,stopBlinkButton);
   const audit=document.createElement('button'),coverage=document.createElement('output');audit.textContent='Audit visible face targets';audit.onclick=()=>{const rows=compositor.reviewTargets();coverage.textContent=rows.filter(r=>r.face.visible>=5).length+'/'+rows.length+' sampled face targets; '+rows.filter(r=>r.face.visible>=5||r.torso.visible>=5).length+'/'+rows.length+' face or torso targets';};panel.append(audit,coverage);
   const target=document.createElement('output');target.id='crowd-target';target.textContent='Click visible passenger to inspect selection';panel.append(target);canvas.addEventListener('pointerup',e=>{target.textContent='Selected: '+(compositor.hitPassenger(e.clientX,e.clientY)??'none');});document.querySelector('footer').before(panel);
  }
 }
 if(mirrorPreview){
  const anomaly=new URLSearchParams(location.search).get('anomaly')==='1';
  const count=Math.max(0,Math.min(20,Number(new URLSearchParams(location.search).get('count'))||0));
  state={...state,now:Number(new URLSearchParams(location.search).get('time'))||0,extendedWorld:true,crowdMode:true,cabinPower:1,cameraAngle:0,phase:'encounter',doorProgress:1,cabin:Array.from({length:count},(_,slot)=>({id:'mirror-'+slot,slot,appearance:CROWD_ROLES[slot%CROWD_ROLES.length],variant:0,mutationMask:slot===count-1?2048:0,clue:slot===count-1?'eyes':null,...(anomaly&&slot===count-1?{mirrorMutationMask:2048|128}:{})}))};
  compositor.render(state,{showPassengers:true,modular:true,playable:true,atmosphere:true});status.value='MIRROR REVIEW · '+count;start.disabled=true;
 }
 if(floorPreview){
  const elapsedMs=Math.max(0,Math.min(7000,Number(new URLSearchParams(location.search).get('time'))||0));
  const travel=transitView({seed:1,fromFloor:50,toFloor:42,elapsedMs,durationMs:7000,extended:true});
  state={...state,now:elapsedMs,extendedWorld:true,phase:'descent',doorProgress:0,travel,displayFloor:travel.displayFloor,departurePending:false};
  compositor.render(state,{modular:true,playable:true,atmosphere:true});status.value='FLOOR TICK REVIEW · '+travel.displayFloor;readout.value=overlayText(state);start.disabled=true;
 }
 if(hallPreview){
  const params=new URLSearchParams(location.search),hall=params.get('hall');
  if(!compositor.registration.exterior.halls[hall])throw Error('Unregistered hall '+hall);
  state={...state,now:0,floor:1,extendedWorld:true,phase:'encounter',doorProgress:1,cabinPower:1,cameraAngle:0,travel:null,exterior:{...state.exterior,floor:1,hallId:hall,encounterLighting:'steady',lightElapsedMs:0},runners:[],heldActors:[]};
  compositor.render(state,{modular:true,playable:true,atmosphere:true});status.value='HALL REVIEW · '+hall;start.disabled=true;
 }
 if(fixturePreview){
  const params=new URLSearchParams(location.search),style=['swinging-light','flicker','burnout'].includes(params.get('style'))?params.get('style'):'swinging-light',elapsed=Math.max(0,Math.min(5000,Number(params.get('time'))||0));
  state={...state,now:elapsed,extendedWorld:true,phase:'encounter',doorProgress:1,cabinPower:params.get('cabin')==='off'?0:1,cameraAngle:0,travel:null,exterior:{...state.exterior,floor:1,hallId:params.get('hall')==='school'?'school':'patient-ward',encounterLighting:style,lightElapsedMs:elapsed},runners:[{id:'fixture-review',appearance:'retiree',lane:.35,distance:1.5,motion:{mutationMask:0,cueProgress:1,frame:2,remainingMs:1600}}],heldActors:[]};
  compositor.render(state,{modular:true,playable:true,atmosphere:true});status.value='FIXTURE REVIEW · '+style+' · '+elapsed;start.disabled=true;
 }
 if(followerPreview){
  const params=new URLSearchParams(location.search),seed=params.get('route')==='5'?5:2,stage=[1,2,6].includes(Number(params.get('stage')))?Number(params.get('stage')):10;
  const encounter=supernaturalEncounter(seed,stage);
  const elapsed=Math.max(0,Math.min(10999,Number(params.get('time'))||8000));
  const review=createSession({seed,stages:1,startFloor:10,holdMode:true,extendedWorld:true,encounterFactory:()=>encounter});
  state=review.advanceTo(500+elapsed);
  compositor.render(state,{showPassengers:true,modular:true,playable:true,atmosphere:true});status.value='FOLLOWER REVIEW · '+elapsed;start.disabled=true;
 }
 if(lanePreview){
  const encounter=supernaturalEncounter(1,4),sealed=new URLSearchParams(location.search).get('sealed')==='1';
  const review=createSession({seed:1,stages:1,startFloor:7,holdMode:true,extendedWorld:true,encounterFactory:()=>encounter});
  if(sealed){review.input({type:'close'},650);state=review.advanceTo(500+10000);}
  else state=review.advanceTo(500+7000);
  compositor.render(state,{showPassengers:true,modular:true,playable:true,atmosphere:true});status.value='LANE REVIEW · '+(sealed?'SEALED':'OPEN');start.disabled=true;
 }
 if(dualPreview){
  const e=supernaturalEncounter(6,7,{schoolgirl:hasSchoolgirl}),review=createSession({seed:6,stages:1,startFloor:7,holdMode:true,extendedWorld:true,encounterFactory:()=>e});
  review.input({type:'close'},8300);state=review.advanceTo(11800);
  compositor.render(state,{showPassengers:true,modular:true,playable:true,atmosphere:true});status.value='DUAL THREAT REVIEW';start.disabled=true;
 }
 if(distressPreview){
  const params=new URLSearchParams(location.search),available=CIVILIAN_ROLES.filter(role=>compositor.inspect().roles.includes(role)),group=Math.max(0,Number(params.get('group')??0)),single=params.get('role'),roles=single?(available.includes(single)?[single]:[]):available.slice(group*3,group*3+3),age=Math.max(0,Math.min(6200,Number(params.get('age')??180)));
  if(!roles.length)throw Error('No installed identities in group');
  const review=createSession({seed:6,stages:1,startFloor:1,holdMode:true,extendedWorld:true,encounterFactory:()=>({lighting:'steady',runners:roles.map((appearance,i)=>({id:'distress-'+appearance,nature:'human',appearance,variant:0,lane:single?.96:[-.96,-.42,.96][i],speed:1.2,crossingMs:2400,visibleFromMs:0,profile:{...characterProfile(6,1,i,'human'),appearance,mutationMask:0}}))})});
  review.input({type:'close'},900);state=review.advanceTo(2900+age);state={...state,exterior:{...state.exterior,floor:1,hallId:'patient-ward'}};
  compositor.render(state,{modular:true,playable:true,atmosphere:true});status.value='DISTRESS REVIEW · '+group+' · '+age;start.disabled=true;
 }
 if(glassBloodPreview){
  const params=new URLSearchParams(location.search),mode=['scratch','punch','ram','headbang'].includes(params.get('mode'))?params.get('mode'):'headbang',appearance=mode==='scratch'?'entity-ward':mode==='headbang'?'entity-jaw':mode==='punch'?'entity-nurse':'entity-heavy';
  const e={lighting:'steady',runners:[{id:'glass-contact',nature:'hostile',appearance,lane:params.get('edge')==='1'?.99:.70,speed:1.2,crossingMs:4000,visibleFromMs:0,impactMode:mode,postReject:'camp',profile:{...characterProfile(6,1,0,'hostile'),appearance,alreadyHostile:true,mutationMask:0}}]};
  const review=createSession({seed:6,stages:1,startFloor:1,holdMode:true,extendedWorld:true,encounterFactory:()=>e});
  review.input({type:'close'},3800);
  const seekDust=params.get('dust')==='1',seekSeep=params.get('seep')==='1',end=params.get('expired')==='1'?21500:seekSeep?17000:seekDust?7000:params.get('first')==='1'?4750:6500;
  for(let t=4000;t<=end;t+=50){state=review.advanceTo(t);state={...state,heldActors:state.heldActors.map(a=>({...a,bloodEffects:true}))};compositor.sampleGlassBlood(state);const q=compositor.inspect();if(seekDust&&state.doorThreats.some(d=>d.hit&&t-d.hit.at>=100&&t-d.hit.at<230))break;if(seekSeep&&!q.glassBlood.length&&q.glassSeep.some(d=>d.alpha>.2))break;}
  state={...state,exterior:{...state.exterior,floor:1,hallId:'patient-ward'}};
  compositor.render(state,{modular:true,playable:true,atmosphere:true});status.value='GLASS BLOOD REVIEW';start.disabled=true;
 }
 if(bloodPreview){
  const params=new URLSearchParams(location.search),base=supernaturalEncounter(3,8),heavy=base.runners.find(r=>r.appearance==='entity-heavy'),e={...base,runners:[{...heavy,visibleFromMs:0,crossingMs:12000,lane:.60,...(params.get('close')==='1'?{speed:.48}:{})}]},review=createSession({seed:3,stages:1,startFloor:10,holdMode:true,extendedWorld:true,encounterFactory:()=>e});
  const bloodTime=Math.max(8000,Math.min(12350,Number(params.get('time')??12150))),seekDrop=params.get('drip')==='1';for(let t=500;t<=bloodTime;t+=50){state=review.advanceTo(t);state={...state,runners:state.runners.map(r=>({...r,bloodEffects:true,bloodTrail:true}))};compositor.sampleBlood(state);if(seekDrop&&t>=11500&&compositor.inspect().bloodDrops.some(d=>t-d.at>=120&&t-d.at<d.duration))break;}
  state={...state,exterior:{...state.exterior,floor:1,hallId:'patient-ward',encounterLighting:params.get('dim')==='1'?'low-light':'steady'}};compositor.render(state,{modular:true,playable:true,atmosphere:true});
  status.value='BLOOD TRAIL REVIEW';start.disabled=true;
 }
 if(entrancePreview){
  const params=new URLSearchParams(location.search),kind=params.get('kind')??'side',elapsed=Math.max(0,Math.min(4700,Number(params.get('time')??1800))),e=ENVIRONMENT_ENTRANCES[kind];
  if(!e||!compositor.registration.exterior.halls[e.hallId])throw Error('Install the registered physical entrance hallway first');
  const review=createSession({seed:6,stages:1,startFloor:1,holdMode:true,extendedWorld:true,encounterFactory:()=>entranceTrial(kind,{human:params.get('human')==='1'})});
  state=review.advanceTo(500+elapsed);state={...state,exterior:{...state.exterior,hallId:e.hallId}};
  compositor.render(state,{showPassengers:true,modular:true,playable:true,atmosphere:true});status.value='ENTRANCE REVIEW · '+kind+' · '+elapsed;start.disabled=true;
 }
 if(nativeReactionPreview){
  if(!hasSchoolgirl)throw Error('Install the native-alpha character expansion first');
  const walker=new URLSearchParams(location.search).get('role')==='walker';
  const e=walker?supernaturalEncounter(6,1,{schoolgirl:true}):supernaturalEncounter(6,5,{schoolgirl:true});
  const review=createSession({seed:6,stages:1,startFloor:10,holdMode:true,extendedWorld:true,encounterFactory:()=>e});
  review.input({type:'close'},900);
  state=review.advanceTo(Math.max(0,Math.min(10000,Number(new URLSearchParams(location.search).get('time')??(walker?5680:8350)))));
  compositor.render(state,{showPassengers:true,modular:true,playable:true,atmosphere:true});status.value='NATIVE REACTION REVIEW · '+(walker?'WALKER':'SCHOOLGIRL');start.disabled=true;
 }
 if(survivorPreview){
  if(!hasSchoolgirl)throw Error('Install the native-alpha character expansion first');
  const boarded=new URLSearchParams(location.search).get('boarded')==='1';
  const encounter=supernaturalEncounter(6,5,{schoolgirl:true});
  const review=createSession({seed:6,stages:1,startFloor:10,holdMode:true,extendedWorld:true,encounterFactory:()=>encounter});
  state=review.advanceTo(boarded?8300:6800);
  compositor.render(state,{showPassengers:true,modular:true,playable:true,atmosphere:true});status.value='SURVIVOR REVIEW · '+(boarded?'BOARDED':'APPROACH');start.disabled=true;
 }
 if(entityPreview){
  const n=Math.max(1,Math.min(Object.keys(ENTITIES).length,Number(new URLSearchParams(location.search).get('n'))||1)),r=entityReview(1,n);
  state={...state,extendedWorld:true,phase:'encounter',doorProgress:1,runners:[{id:r.id,appearance:r.appearance,lane:0,distance:.55,silhouette:'distorted',motion:{mutationMask:0,cueProgress:1,frame:3,remainingMs:900}}]};
  compositor.render(state,{modular:true,playable:true,atmosphere:true});status.value='SUPERNATURAL BODY REVIEW · '+n;start.disabled=true;
 }
 if(behaviorPreview){
  // Deterministic still-frame inspection of the real session and compositor,
  // not a mock scene. Use the same actor configuration as the authored route.
  const params=new URLSearchParams(location.search);
  const role=Object.keys(ENTITIES)[Math.max(0,Math.min(Object.keys(ENTITIES).length-1,(Number(params.get('n'))||1)-1))];
  const routeIndex=ENTITY_ROUTES.findIndex(r=>Object.values(r).includes(role));
  const stage=Number(Object.keys(ENTITY_ROUTES[routeIndex]).find(k=>ENTITY_ROUTES[routeIndex][k]===role));
  const encounter=supernaturalEncounter(routeIndex+1,stage);
  const actor=encounter.runners.find(r=>r.appearance===role);
  const r={...actor,crossingMs:5000,visibleFromMs:1600,postReject:'camp'};
  const review=createSession({seed:routeIndex+1,stages:1,startFloor:10,holdMode:true,extendedWorld:true,
   encounterFactory:()=>({...encounter,runners:[r],cabinFaultMs:undefined})});
  const contact=params.get('contact')==='1';
  if(contact){review.input({type:'close'},4800);state=review.advanceTo(5500+Math.max(0,Math.min(2000,Number(params.get('time'))||0)));}
  else{state=review.advanceTo(2100+Math.max(0,Math.min(3399,Number(params.get('time'))||0)));}
  compositor.render(state,{showPassengers:true,modular:true,playable:true,atmosphere:true});
  status.value='CREATURE BEHAVIOR REVIEW · '+role;start.disabled=true;
 }
 if(mutationTrial){
  const baseState=state;
  // Review-only controls, no simulation advancement or campaign mutation selection.
  const number=(v,fallback,min,max)=>Number.isFinite(Number(v))&&v!==null?Math.max(min,Math.min(max,Number(v))):fallback;
  function renderMutationTrial(q){
   const kind=['head','chest','mouth','combined','clasp'].includes(q.kind)?q.kind:'head',role=['doctor','janitor','nurse','businessman','salaryman'].includes(q.role)?q.role:'doctor';
   const mask={clasp:4194304,head:524288,chest:1048576,mouth:2097152,combined:1048576|2097152|4}[kind],progress=number(q.progress,1,0,1),frame=Math.floor(number(q.frame,0,0,7)),rear=q.rear==='1',mirror=q.mirror==='1'&&!rear;
   state={...baseState,now:q.age==null?frame*130:number(q.age,2600,0,10000),extendedWorld:true,phase:'encounter',doorProgress:1,cameraAngle:rear?180:0,crowdMode:rear,torsoInspection:rear&&q.layout==='torso',mutationReviewProgress:progress,mutationReviewArtwork:['director','ribs','authored'].includes(q.artwork)?q.artwork:'original',mutationReviewFrame:frame,mutationReviewAge:number(q.age,2600,0,10000),mutationReviewDim:q.dim==='1',urgentInspection:rear,cabinPower:1,inspectionBeat:rear?'reveal':null,travel:null,heldActors:[],exterior:{...baseState.exterior,hallId:'patient-ward',encounterLighting:q.dim==='1'?'low-light':'steady'},runners:rear||mirror?[]:[{id:'trial-'+role,appearance:role,lane:.25,distance:.35,motion:{mutationMask:mask,cueProgress:progress,cueAgeMs:number(q.age,2600,0,10000),frame,remainingMs:500}}],cabin:rear||mirror?[{id:'trial-'+role,slot:1,appearance:role,variant:0,mutationMask:rear?mask:0,mirrorMutationMask:mirror?mask:0,clue:rear?'eyes':null}]:[]};
   compositor.render(state,{modular:true,playable:true,atmosphere:true,showPassengers:rear});status.value='PART 4 MUTATION TRIAL · '+kind;start.disabled=true;return compositor.inspect();
  }
  globalThis.__eeMutationReview=renderMutationTrial;globalThis.__eeMutationHit=(x,y)=>compositor.hitPassenger(x,y);globalThis.__eeMutationTargets=()=>compositor.reviewTargets();
  const opts=Object.fromEntries(new URLSearchParams(location.search));if(opts.controls==='1'){opts.artwork??='director';opts.layout??='torso';}renderMutationTrial(opts);
  if(opts.controls==='1'){const panel=document.createElement('section');panel.setAttribute('aria-label','Part 4 mutation audition');const heading=document.createElement('h2');heading.textContent='Part 4 — isolated mutation audition';panel.append(heading);const refresh=()=>renderMutationTrial(opts);
   const select=(label,key,values,fallback)=>{const wrap=document.createElement('label'),s=document.createElement('select');wrap.textContent=label+' ';s.setAttribute('aria-label',label);for(const [value,title] of values){const o=document.createElement('option');o.value=value;o.textContent=title;s.append(o);}s.value=opts[key]??fallback;s.onchange=()=>{opts[key]=s.value;refresh();};wrap.append(s);panel.append(wrap);return s;};
   select('Mutation','kind',['head','chest','mouth','combined','clasp'].map(x=>[x,x]),'head');select('Chest artwork','artwork',[['director','Director supplied ribcage'],['ribs','Previous rib pilot — comparison'],['original','Original procedural material'],['authored','Previous cavity pilot — comparison']],'director');select('Character','role',['doctor','janitor','nurse','businessman','salaryman'].map(x=>[x,x]),'doctor');select('Lighting','dim',[['0','Normal'],['1','Dim']],'0');select('Rear composition','layout',[['legacy','Original'],['torso','Close legacy']],'torso');
   const animate=document.createElement('button');animate.type='button';animate.textContent='Play material motion';let animation=0;const stopMotion=()=>{if(animation)cancelAnimationFrame(animation);animation=0;animate.textContent='Play material motion';};animate.onclick=async()=>{if(animation){stopMotion();return;}await sound.unlock();animate.textContent='Stop material motion';const startAt=performance.now();const step=t=>{if(!animate.isConnected){stopMotion();return;}opts.age=Math.floor(t-startAt)%3500;const art=renderMutationTrial(opts);sound.visibleMutation(state,art);animation=requestAnimationFrame(step);};animation=requestAnimationFrame(step);};panel.append(animate);
   const view=select('View','view',[['front','Front'],['rear','Rear'],['mirror','Mirror']],'front');view.onchange=()=>{opts.rear=view.value==='rear'?'1':'0';opts.mirror=view.value==='mirror'?'1':'0';refresh();};
   for(const [label,key,min,max,step,value] of [['Transformation progress','progress',0,1,.05,1],['Animation frame','frame',0,7,1,0],['Material age (ms)','age',0,3500,100,2600]]){const wrap=document.createElement('label'),input=document.createElement('input');wrap.textContent=label+' ';input.type='range';input.min=min;input.max=max;input.step=step;input.value=opts[key]??value;input.setAttribute('aria-label',label);input.oninput=()=>{opts[key]=input.value;refresh();};wrap.append(input);panel.append(wrap);}
   const link=document.createElement('a');link.href='/?cast=director-console';link.textContent='Return to director encounter index';panel.append(link);document.querySelector('footer').before(panel);}

 }
 if(facePreview){
  const n=Math.max(1,Math.min(castMode==='new-face-preview'?NEW_RECIPES.length:20,Number(new URLSearchParams(location.search).get('n'))||2)),r=recipeEncounter(1,n).runners[0];if(castMode==='new-face-preview'){r.profile.mutationMask=NEW_RECIPES[n-1];if(r.profile.mutationMask&16384)r.appearance='businessman';}
  state={...state,crowdMode:true,urgentInspection:true,cabinPower:1,inspectionBeat:'reveal',cameraAngle:180,cabin:[{id:'face-'+n,slot:1,appearance:r.appearance,variant:0,mutationMask:r.profile.mutationMask,clue:'eyes'}]};
  compositor.render(state,{showPassengers:true,modular:true});status.value='FACE REGISTRATION REVIEW · '+n;start.disabled=true;
 }
 if(recipePreview){
  const n=Math.max(1,Math.min(castMode==='new-recipe-preview'?NEW_RECIPES.length:20,Number(new URLSearchParams(location.search).get('n'))||1)),r=recipeEncounter(1,n).runners[0];if(castMode==='new-recipe-preview'){r.profile.mutationMask=NEW_RECIPES[n-1];if(r.profile.mutationMask&16384)r.appearance='businessman';}
  state={...state,phase:'encounter',doorProgress:1,runners:[{id:r.id,appearance:r.appearance,lane:0,distance:1.1,silhouette:'distorted',motion:{mutationMask:r.profile.mutationMask,cueProgress:Math.max(0,Math.min(1,Number(new URLSearchParams(location.search).get('progress')??1))),frame:3,remainingMs:900}}]};
  compositor.render(state,{modular:true,playable:true,atmosphere:true});status.value='HOSTILE RECIPE REVIEW · '+n;start.disabled=true;
 }
 // Internal inspection only: allows browser smoke tests to inspect event delivery without modifying simulation.
 if(!boardingPreview&&!crowdPreview&&!recipePreview&&!facePreview&&!entityPreview&&!mirrorPreview&&!behaviorPreview&&!lanePreview&&!floorPreview&&!followerPreview&&!fixturePreview&&!hallPreview&&!survivorPreview&&!dualPreview&&!nativeReactionPreview&&!entrancePreview&&!bloodPreview&&!distressPreview&&!glassBloodPreview&&!mutationTrial)start.disabled=false;
 globalThis.__eeReview=()=>({state, sound:sound.inspect(),art:compositor.inspect(),lastInput,purgePointer,rearPointer,running,error:error.textContent});
 const candidateAudit=candidate02&&new URLSearchParams(location.search).get('audit')==='1';
 if(candidateSmoke||candidateAudit)globalThis.__eeCandidateAudit=()=>candidateCueAudit(demoSeed,{schoolgirl:hasSchoolgirl,additionalCivilians});
 if(inspectionReview||systemsInspection||pairedMode||candidateSmoke||candidateAudit)globalThis.__eeLiveTargets=(id=null)=>compositor.reviewTargets(id);globalThis.__eeLiveHit=(x,y)=>compositor.hitPassenger(x,y);
 window.addEventListener('pagehide',()=>{persistRun();running=false;cancelAnimationFrame(raf);sound.dispose();wheel.dispose();window.removeEventListener('deviceorientation',moveTilt);},{once:true});
 if(retailPlayRequested()&&new URLSearchParams(location.search).get('play')==='1'){document.body.classList.add('retail-play');enableTilt();begin();}
}
function mountDirectorIndex(main){main.replaceChildren();main.style.cssText='display:block;max-width:850px;margin:24px auto;padding:16px;line-height:1.5';const heading=document.createElement('h1');heading.textContent='Director encounter review — CD001';main.append(heading);const intro=document.createElement('p');intro.textContent='Isolated repeatable routes and comparison tools. These do not change normal route assignments.';main.append(intro);const entries=[['Candidate 02 — integrated ten-landing review (experimental)','?cast=supernatural&candidate=02'],['Milestone 02 — authored four-hall campaign','?cast=supernatural&candidate=02&campaign=02'],['Anti-turtle isolated landing','?cast=supernatural&candidate=02&scenario=anti-turtle'],['Candidate 02 — two-landing integration smoke','?cast=supernatural&candidate=02&scenario=candidate-smoke'],['Boarding light, perspective and panel materials','?cast=boarding-preview'],['26-slot staggered rear cabin — director occupancy lab','?cast=crowd-preview&layout=staggered&count=26&controls=1'],...Array.from({length:6},(_,i)=>['Candidate 02 — seeded route '+(i+1),'?cast=supernatural&candidate=02&route='+(i+1)]),['Retreat and waiting Patient','?cast=supernatural&revision=cd001&scenario=cd001-retreat'],['Original retreat comparison','?cast=supernatural&revision=cd001&scenario=cd001-retreat&motion=legacy'],['Persistent threat','?cast=supernatural&revision=cd001&scenario=cd001-camp'],['Return experiment (exit only; reentry not implemented)','?cast=supernatural&revision=cd001&scenario=cd001-return'],['Close legacy inspection (director priority)','?cast=crowd-preview&layout=torso&controls=1&count=20'],['Grounded crowd and face lab (archived comparison)','?cast=crowd-preview&layout=grounded&controls=1&count=20'],['Planar cabin photo-pair audition (load local matched images)','?cast=crowd-preview&layout=grounded&controls=1&count=20'],['Spatial C photographic material study (review only)','?cast=crowd-preview&layout=spatial-b&controls=1&count=20'],['Grounded live inspection (two landings, six passengers)','?cast=supernatural&revision=cd001&scenario=cd001-inspection'],['Businessman blink pilot','?cast=crowd-preview&layout=grounded&controls=1&count=1&role=businessman&blink=registered'],['Audio audition','?cast=audio-console'],['Character distress — human cast','?cast=supernatural&revision=cd001&scenario=distress-human'],['Character distress — matched mimic cast','?cast=supernatural&revision=cd001&scenario=distress-mimic'],['Part 4 — Face Clasp','?cast=supernatural&revision=cd001&scenario=mutation-clasp'],['New systems — random malfunction / panel / tension','?cast=supernatural&revision=cd001&systems=trial&fault=random'],['New systems — repeatable half-open jam','?cast=supernatural&revision=cd001&systems=trial&fault=half&scenario=mutation-head'],['New systems — repeatable fully open jam','?cast=supernatural&revision=cd001&systems=trial&fault=open&scenario=mutation-head'],['New systems — occupied inspection and disposal','?cast=supernatural&revision=cd001&systems=trial&scenario=systems-inspection'],['Inspection suspense — ordinary (same cast)','?cast=supernatural&revision=cd001&systems=trial&scenario=systems-ordinary'],['Inspection suspense — delayed reveal (same cast)','?cast=supernatural&revision=cd001&systems=trial&scenario=systems-delayed'],['Inspection suspense — immediate reveal after player blink','?cast=supernatural&revision=cd001&systems=trial&scenario=systems-immediate'],['Part 4 — mutation audition controls','?cast=mutation-trial&controls=1'],['Part 4 — delayed head mutation','?cast=supernatural&revision=cd001&scenario=mutation-head'],['Part 4 — delayed chest mutation','?cast=supernatural&revision=cd001&scenario=mutation-chest'],['Part 4 — director ribcage (live)','?cast=supernatural&revision=cd001&scenario=mutation-chest&artwork=director'],['Part 4 — old rib pilot comparison','?cast=supernatural&revision=cd001&scenario=mutation-chest&artwork=ribs'],['Part 4 — previous cavity comparison','?cast=supernatural&revision=cd001&scenario=mutation-chest&artwork=authored'],['Part 4 — delayed mouth mutation','?cast=supernatural&revision=cd001&scenario=mutation-mouth'],['Part 4 — combined mutation (isolated trial)','?cast=supernatural&revision=cd001&scenario=mutation-combined'],['Ordinary empty controls review','?cast=supernatural&revision=cd001&scenario=controls-review']];const list=document.createElement('ul');for(const [label,url] of entries){const li=document.createElement('li'),link=document.createElement('a');link.textContent=label;link.href=url;li.append(link);list.append(li);}main.append(list);}
const reviewMode=new URLSearchParams(location.search).get('cast');if(reviewMode==='audio-console')mountDirectorAudio(document.querySelector('main'));else if(reviewMode==='director-console')mountDirectorIndex(document.querySelector('main'));else if(shouldShowTitle())mountTitleScreen();else initialize().catch(e=>{error.textContent=e.message;console.error(e);});
