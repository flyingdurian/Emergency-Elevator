import {defineConfig} from 'vite';
import {resolve} from 'node:path';
export default defineConfig({base:'./',define:{'import.meta.env.VITE_EE_TUNER_PREVIEW':JSON.stringify('1')},build:{outDir:'dist-tuner',rollupOptions:{input:resolve(process.cwd(),'dev-cabin-tuner.html')}}});
