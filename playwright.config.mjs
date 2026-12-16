import {defineConfig} from '@playwright/test';
export default defineConfig({
 testDir:'./browser-tests',testMatch:['exterior.spec.mjs','audio.spec.mjs'],workers:1,timeout:45000,
 use:{browserName:'chromium',headless:true,launchOptions:process.env.EE_CHROME?{executablePath:process.env.EE_CHROME,args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required']}:{args:['--disable-dev-shm-usage']}},
 webServer:{command:'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',url:'http://127.0.0.1:4173/',reuseExistingServer:false,timeout:30000}
});
