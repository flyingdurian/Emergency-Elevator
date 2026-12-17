import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./browser-tests',testMatch:'cabin-tuner.spec.mjs',
 workers:1,timeout:90000,
 use:{browserName:'chromium',headless:true,launchOptions:process.env.EE_CHROME?
  {executablePath:process.env.EE_CHROME,args:['--no-sandbox','--disable-dev-shm-usage']}:
  {args:['--disable-dev-shm-usage']}},
 webServer:{command:'npm run dev -- --host 127.0.0.1 --port 4174 --strictPort',
  url:'http://127.0.0.1:4174/dev-cabin-tuner.html',reuseExistingServer:false,timeout:45000}
});
