import {defineConfig} from 'vite';
import {resolve} from 'node:path';

// Multi-page build: the approved campaigns keep their original index.html;
// Keyholder is an isolated, fully bundled Campaign 3 entry point.
export default defineConfig({
 build:{
  rollupOptions:{
   input:{
    main:resolve(process.cwd(),'index.html'),
    keyholder:resolve(process.cwd(),'keyholder.html')
   }
  }
 }
});
