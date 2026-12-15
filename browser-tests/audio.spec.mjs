import {test,expect} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
test('part three audio: real footsteps, entrance, close, reset and mute',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
 await page.goto('http://127.0.0.1:4173/?cast=supernatural&scenario=entrance-side-human',{waitUntil:'networkidle'});
 await page.getByRole('button',{name:'Start / enable sound'}).click();
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().sound.counts['physical-entrance']??0),{timeout:8000}).toBeGreaterThan(0);
 await expect.poll(()=>page.evaluate(()=>window.__eeReview().sound.counts['physical-step']??0),{timeout:8000}).toBeGreaterThan(0);
 const open=await page.evaluate(()=>window.__eeReview().sound);expect(open.foleyReady).toBe(true);expect(open.foleyCached).toBeGreaterThan(0);expect(open.mix.hallway).toBeGreaterThan(0);
 await page.getByRole('button',{name:'Close doors / E'}).click();
 await expect(page.locator('#status')).toContainText('SEALED');
 const closed=await page.evaluate(()=>window.__eeReview().sound);expect(closed.mix.hallway).toBe(0);expect(closed.counts['foley-latch']).toBeGreaterThan(0);
 await page.locator('#volume').fill('0');await page.waitForTimeout(750);
 const muted=await page.evaluate(()=>window.__eeReview().sound);expect(muted.peak).toBeLessThan(.001);
 await page.locator('#reset').click();await expect(page.locator('#error')).toHaveText('');
 expect(errors).toEqual([]);
 await mkdir('review-captures',{recursive:true});await writeFile('review-captures/part3-audio-browser.json',JSON.stringify({open,closed,muted,errors},null,2));
});
