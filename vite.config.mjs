import {defineConfig} from 'vite';
import {resolve} from 'node:path';

// Multi-page build: the approved campaigns keep their original index.html;
// Campaign X Keyholder stays isolated. Include the read-only core art review
// page in local candidate builds, so preview never silently falls back to title.
export default defineConfig({
 build:{
  rollupOptions:{
   input:{
    main:resolve(process.cwd(),'index.html'),
    keyholder:resolve(process.cwd(),'keyholder.html'),
    coreQualityBoard:resolve(process.cwd(),'dev/core-quality-board.html')
   }
  }
 }
});
