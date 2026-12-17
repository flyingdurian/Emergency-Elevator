// Offline stereo listening examples, not game recordings. Reuse runtime sample synthesis and corridor attenuation.
import {makeFoley,waveBytes,SAMPLE_RATE} from './foley-bank.mjs';
import {corridorAcoustics,hallSurface} from './physical-cues.mjs';
const rate=SAMPLE_RATE;
export const AUDITIONS=Object.freeze({
 'approach-open':{description:'Alternating footsteps approach on hospital tile; door stays open.',steps:Array.from({length:8},(_,i)=>({at:.45+i*.48,name:'shoe',distance:7-i*.88,lane:i%2?.48:.35,door:1,hall:'patient-ward'}))},
 'heavy-sealed':{description:'Boot approach, metal latch, then three increasingly close muffled body impacts.',steps:[...Array.from({length:5},(_,i)=>({at:.4+i*.55,name:'boot',distance:4-i*.8,lane:.65,door:1,hall:'patient-ward'})),{at:3.1,name:'latch',inside:true},{at:3.7,name:'ram',distance:.18,lane:.65,door:0},{at:4.65,name:'ram',distance:.18,lane:.65,door:0},{at:5.55,name:'ram',distance:.18,lane:.65,door:0}]},
 'rear-inspection':{description:'Identical scratch source with camera facing front, then turned away.',steps:[{at:.4,name:'scratch',distance:.18,lane:.9,door:0},{at:2.2,name:'scratch',distance:.18,lane:.9,door:0,yaw:180}]}
});
export function stereoAudition(name){
 const scene=AUDITIONS[name];if(!scene)throw Error('Unknown audition');
 const length=Math.ceil((Math.max(...scene.steps.map(s=>s.at))+1.2)*rate),out=new Float32Array(length*2);
 for(const [i,s] of scene.steps.entries()){
  const a=s.inside?{gain:1,pan:0,cutoff:3800}:corridorAcoustics({doorProgress:s.door,cameraAngle:s.yaw??0},{distance:s.distance,lane:s.lane});
  const surface=hallSurface(s.hall),pcm=makeFoley(s.name,name==='rear-inspection'?0:i%3),level=a.gain*(s.name==='ram'||s.name==='scratch'?.65:.30)*surface.gain;
  const lp=1-Math.exp(-2*Math.PI*a.cutoff*surface.cutoff/rate),left=Math.sqrt((1-a.pan)/2),right=Math.sqrt((1+a.pan)/2);let y=0;
  for(let j=0;j<pcm.length;j++){y+=lp*(pcm[j]-y);const k=2*(Math.round(s.at*rate)+j);out[k]+=y*level*left;out[k+1]+=y*level*right;}
 }
 const peak=out.reduce((p,x)=>Math.max(p,Math.abs(x)),0);if(peak>.85)for(let i=0;i<out.length;i++)out[i]*=.85/peak;
 return out;
}
export function stereoWave(pcm){
 const out=waveBytes(pcm,rate),v=new DataView(out.buffer);v.setUint16(22,2,true);v.setUint32(28,rate*4,true);v.setUint16(32,4,true);return out;
}
