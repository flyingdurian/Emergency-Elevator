// Original deterministic PCM sound design. Not recorded Foley, no external assets.
// All variants use transient + material resonances + decaying contact texture.
export const SAMPLE_RATE=24000;
const TAU=2*Math.PI;
export const FOLEY=Object.freeze({
 shoe:{duration:.32,body:[68,104],noise:.30,decay:11,level:.7},
 cement:{duration:.14,body:[240,460,820],noise:.48,decay:26,level:.58},
 boot:{duration:.42,body:[42,74,110],noise:.22,decay:9,level:.78},
 heel:{duration:.30,body:[78,124],noise:.26,decay:12,level:.66},
 soft:{duration:.23,body:[88,140],noise:.21,decay:22,level:.55},
 crawl:{duration:.38,body:[75,142],noise:.65,decay:12,level:.68},
 drag:{duration:.53,body:[67,122],noise:.70,decay:7,level:.68},
 doll:{duration:.30,body:[420,690,1120],noise:.30,decay:18,level:.64},
 wet:{duration:.26,body:[180,270],noise:.72,decay:19,level:.65},
 grate:{duration:.58,body:[145,369,621,1130],noise:.45,decay:9,level:.83},
 hatch:{duration:.64,body:[69,169,375,840],noise:.45,decay:8,level:.87},
 hinge:{duration:.67,body:[188,401,727],noise:.62,decay:6,level:.70},
 ram:{duration:.53,body:[43,83,151,405],noise:.33,decay:8,level:.90},
 punch:{duration:.32,body:[78,149,340],noise:.37,decay:13,level:.80},
 headbang:{duration:.38,body:[61,120,256],noise:.38,decay:12,level:.85},
 scratch:{duration:.48,body:[370,937,1644],noise:.76,decay:7,level:.68},
 tap:{duration:.20,body:[380,890,1480],noise:.28,decay:24,level:.64},
 latch:{duration:.35,body:[95,246,780,1580],noise:.55,decay:14,level:.77},
 rail:{duration:.64,body:[73,179,522],noise:.50,decay:7,level:.70},
 drip:{duration:.19,body:[590,1120,1860],noise:.14,decay:29,level:.52},
 breath:{duration:.88,body:[106,188],noise:.76,decay:2.5,level:.42}
});
function hash(str){let h=2166136261;for(const ch of str){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
export function makeFoley(name,variant=0,rate=SAMPLE_RATE){
 const p=FOLEY[name];if(!p||!Number.isInteger(rate)||rate<8000||rate>96000)throw Error('Invalid Foley sample');
 const length=Math.round(p.duration*rate),pcm=new Float32Array(length);let rng=hash(name+':'+variant),slow=0,mid=0,peak=0;
 const tune=1+(variant%3-1)*.065;
 const long=['drag','scratch','hinge','rail','breath'].includes(name);
 for(let i=0;i<length;i++){
  const t=i/rate,u=i/(length-1);rng=(Math.imul(rng,1664525)+1013904223)>>>0;
  const white=rng/4294967296*2-1;slow+=.035*(white-slow);mid+=.27*(white-mid);
  const grit=(mid-slow)*2.6+(white-mid)*.20,attack=Math.min(1,t/(name==='breath'?.09:long?.025:.003));
  const end=Math.min(1,(1-u)*12),dec=Math.exp(-t*p.decay);
  let modes=0;
  for(let j=0;j<p.body.length;j++){const hz=p.body[j]*tune;const phase=TAU*(hz*t+hz*.06*(1-Math.exp(-t*19))/19);
   modes+=Math.sin(phase)*Math.exp(-t*j*3)/(1+j*.7);}
  modes/=p.body.length;
  const second=(name==='shoe'||name==='boot'||name==='heel')?Math.exp(-Math.max(0,t-.055)*36)*(t>.055?1:0):0;
  const texture=long?(.56+.44*Math.sin(TAU*(7+variant)*t)**2):1;
  const envelope=name==='breath'?Math.sin(Math.PI*u)**1.5:dec;
  let value=attack*end*(envelope*(modes*(1-p.noise)+grit*p.noise*texture)+second*grit*.16);
  pcm[i]=value;peak=Math.max(peak,Math.abs(value));
 }
 if(peak>0)for(let i=0;i<length;i++)pcm[i]*=p.level/peak;
 pcm[0]=0;pcm[pcm.length-1]=0;
 return pcm;
}
export function waveBytes(pcm,rate=SAMPLE_RATE){
 const out=new Uint8Array(44+pcm.length*2),v=new DataView(out.buffer);
 const str=(at,s)=>{for(let i=0;i<s.length;i++)out[at+i]=s.charCodeAt(i);};
 str(0,'RIFF');v.setUint32(4,out.length-8,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);
 v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);
 str(36,'data');v.setUint32(40,pcm.length*2,true);
 for(let i=0;i<pcm.length;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,pcm[i]))*32767),true);
 return out;
}
export function createFoleyBank(ctx){
 const bank=new Map(),recorded=new Set();
 return {install(name,variant,buffer){const key=name+':'+variant;if(!FOLEY[name]||!Number.isInteger(variant)||variant<0||variant>2||!buffer)throw Error('Invalid Foley replacement');bank.set(key,buffer);recorded.add(key);},source(name,variant=0){return recorded.has(name+':'+variant%3)?'recording':'synthetic';},get(name,variant=0){const key=name+':'+variant%3;if(!bank.has(key)){const pcm=makeFoley(name,variant%3),b=ctx.createBuffer(1,pcm.length,SAMPLE_RATE);b.getChannelData(0).set(pcm);bank.set(key,b);}return bank.get(key);},get size(){return bank.size;}};
}
