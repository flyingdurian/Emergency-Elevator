// Browser-gate for Core Polish Candidate A. Runs real registered art in Chrome,
// never modifies production geometry, campaign saves or public deployments.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';
const root=fileURLToPath(new URL('../',import.meta.url));
const port=4183,base=process.env.EE_REVIEW_BASE_URL??('http://127.0.0.1:'+port);
const captures=process.env.EE_CAPTURE==='1';
const folder=join(root,'review-captures','core-polish-a');
let server=null,browser=null;
const pause=t=>new Promise(resolve=>setTimeout(resolve,t));
async function ready(){
 for(let i=0;i<90;i++){try{if((await fetch(base+'/')).ok)return;}catch{}await pause(200);}
 throw Error('Local preview never became ready at '+base);
}
async function scene(label,url,{portrait=false,mode=null,board=false}={}){
 const context=await browser.newContext({viewport:portrait?{width:390,height:844}:{width:1440,height:900},deviceScaleFactor:1,isMobile:portrait,hasTouch:portrait});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push('JS: '+e.message));
 page.on('response',r=>{if(r.status()>=400)errors.push('HTTP '+r.status()+' '+r.url());});
 try{
  await page.goto(base+url,{waitUntil:'domcontentloaded',timeout:30000});
  let result;
  if(board){
   await page.waitForFunction(()=>document.querySelector('#status')?.textContent.startsWith('Registered:'),null,{timeout:30000});
   assert.match(await page.title(),/Core Art Review/,'Board must not silently become the title screen');
   assert.equal(await page.locator('#frames canvas').count(),8);
   await page.locator('#roles').getByRole('button',{name:'doctor'}).click();
   await page.selectOption('#mutation','cyclops-eye');
   await page.selectOption('#light','flat');
   await page.locator('#anchors').check();
   result={role:await page.locator('#roleTitle').textContent(),frames:8,mutation:await page.inputValue('#mutation')};
  }else{
   await page.locator('#retail-start-button').click({timeout:45000});
   await page.waitForFunction(()=>window.__eeReview?.().running===true,null,{timeout:15000});
   await page.waitForTimeout(1700);
   if(label==='hostile-retreat'){
    // The dedicated CD001 route must NOT silently fall through to a random
    // Candidate02 encounter. Inspect actual named hostile and its public
    // sealed-contact / retreat event stream under the same game input.
    await page.waitForFunction(()=>window.__eeReview().state.phase==='encounter',null,{timeout:10000});
    const ids=await page.evaluate(()=>window.__eeReview().state.runners.map(x=>x.id));
    assert(ids.includes('cd001-review-hostile'),'CD001 retreat fixture not selected');
    await page.keyboard.press('e');
    await page.waitForFunction(()=>window.__eeReview().state.phase==='sealed',null,{timeout:10000});
    await page.waitForFunction(()=>window.__eeReview().state.heldActors.some(x=>x.id==='cd001-review-hostile'&&x.contact),null,{timeout:17000});
    await page.waitForFunction(()=>window.__eeReview().state.heldActors.some(x=>x.id==='cd001-review-hostile'&&x.retreating),null,{timeout:19000});
    const cue=await page.evaluate(()=>window.__eeReview().sound.counts);
    assert((cue['impact-punch']??0)>0,'Missing audible CD001 hostile door hits');
   }
   result=await page.evaluate(()=>{
    const r=window.__eeReview(),s=r.state;
    return {phase:s?.phase,mode:s?.campaignMode,director27:s?.director27,
     drawn:r.art?.drawn?.length??0,opening:r.sound?.counts?.opening??0,
     visibleCanvas:[...document.querySelectorAll('canvas')].some(c=>c.getBoundingClientRect().width>70&&c.getBoundingClientRect().height>70),
     portrait:document.body.classList.contains('portrait-running'),error:r.error};
   });
   assert.equal(result.error,'','UI error on '+label);
   assert.equal(result.director27,true,'Director approved 27-seat default');
   assert.equal(result.visibleCanvas,true,'No visible game canvas');
   assert(result.opening>0,'Door opening audio missing');
   assert(!['failed','extracted'].includes(result.phase),'Unexpected stage failure');
   if(mode)assert.equal(result.mode,mode,'Campaign route mismatch');
   if(portrait)assert.equal(result.portrait,true,'Missing phone portrait renderer');
  }
  assert.deepEqual(errors,[],label+' browser console/network errors');
  if(captures){await mkdir(folder,{recursive:true});await page.screenshot({path:join(folder,label+'.png')});}
  console.log('PASS '+label+' '+JSON.stringify(result));
 }finally{await context.close();}
}
try{
 if(!process.env.EE_REVIEW_BASE_URL)server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port',String(port),'--strictPort'],{cwd:root,stdio:'ignore'});
 await ready();
 browser=await chromium.launch({...(process.env.EE_CHROME?{executablePath:process.env.EE_CHROME}:{}),args:['--no-sandbox','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']});
 await scene('quality-board','/dev/core-quality-board.html',{board:true});
 for(const [label,campaign,mode,portrait] of [
  ['campaign1','02','nightmare',false],
  ['campaign2','2','nightmare',false],
  ['casual','casual','casual',false],
  ['portrait','02','nightmare',true]
 ])await scene(label,'/?cast=supernatural&candidate=02&play=1&campaign='+campaign+'&mode='+mode+(portrait?'&portrait=1':''),{portrait,mode});
 await scene('patient-contact','/?cast=supernatural&candidate=02&play=1&scenario=door-test&role=patient');
 await scene('hostile-contact','/?cast=supernatural&candidate=02&play=1&scenario=door-test&role=nurse&hostile=1');
 await scene('hostile-retreat','/?cast=supernatural&candidate=02&play=1&scenario=cd001-retreat');
 console.log('Core Polish Candidate A browser smoke passed (8 real Chrome pages).');
}finally{await browser?.close();if(server)server.kill();}
