import {test, expect} from '@playwright/test';
import {mkdir} from 'node:fs/promises';

for(const [name,viewport] of Object.entries({desktop:{width:1440,height:900},phone:{width:390,height:844}})){
 test(name+' environment review capture',async({browser})=>{
  const page=await browser.newPage({viewport,deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'networkidle'});
  await expect(page.locator('#status')).toHaveText('CORRIDOR / NORMAL');
  await expect(page.locator('#error')).toBeHidden();
  const frames=await page.locator('#world').evaluate(async c=>{
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   return {width:c.width,height:c.height,webgl:!!c.getContext('webgl2')};
  });
  expect(frames.webgl).toBe(true);expect(frames.width).toBeGreaterThan(100);expect(frames.height).toBeGreaterThan(100);
  await mkdir('review-captures',{recursive:true});
  const capture=async label=>{await page.waitForTimeout(750);await page.screenshot({path:'review-captures/'+name+'-'+label+'.png'});};
  await capture('01-closed');
  await page.getByRole('button',{name:'Open doors'}).click();await expect(page.getByRole('button',{name:'Close doors'})).toBeVisible();await capture('02-open');
  await page.getByRole('button',{name:'Close doors'}).click();await capture('03-latched');
  await page.getByRole('button',{name:'Shaft view'}).click();await expect(page.locator('#status')).toHaveText('SHAFT / NORMAL');await capture('04-shaft');
  await page.getByRole('button',{name:'Turn around'}).click();await expect(page.getByRole('button',{name:'Face doors'})).toBeVisible();await capture('05-rear');
  await page.getByRole('button',{name:'Emergency light'}).click();await expect(page.locator('#status')).toHaveText('SHAFT / EMERGENCY');await capture('06-emergency-reduced');
  await page.getByRole('checkbox',{name:'Reduced flashing'}).uncheck();await capture('07-emergency-full');
  await page.getByRole('button',{name:'Face doors'}).click();await page.getByRole('button',{name:'Normal light'}).click();await capture('08-return');
  await expect(page.locator('#error')).toBeHidden();expect(errors).toEqual([]);
  await page.close();
 });
}
