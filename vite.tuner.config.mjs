import {defineConfig} from 'vite';
import {resolve} from 'node:path';
// Deliberately separate static director Pages build. Normal npm run build
// never includes the tuner; no gameplay renderer is modified or published here.
export default defineConfig({
 base:'/Emergency-Elevator/',
 build:{outDir:'dist-pages',emptyOutDir:true,
  rollupOptions:{input:resolve(process.cwd(),'dev-cabin-tuner.html')}}
});
