// Keyholder material Foley. Procedural damped metal, granular scrape and
// weighted footsteps, not musical UI beeps. This module uses native WebAudio
// and requires no paid generators or binary assets.
const FOLEY=Object.freeze({
 pulse:{seconds:.34,frequency:58,ring:115,grit:.16,low:.9,band:195},
 distant:{seconds:.56,frequency:80,ring:310,grit:.44,low:.65,band:480},
 near:{seconds:.50,frequency:65,ring:300,grit:.72,low:.95,band:410},
 rush:{seconds:.42,frequency:120,ring:455,grit:.71,low:.57,band:700},
 board:{seconds:.18,frequency:110,ring:260,grit:.32,low:.48,band:410},
 select:{seconds:.19,frequency:980,ring:1850,grit:.57,low:.12,band:2200},
 insert:{seconds:.32,frequency:520,ring:1240,grit:.68,low:.24,band:1450},
 turn:{seconds:.39,frequency:360,ring:890,grit:.52,low:.24,band:1050},
 strain:{seconds:.18,frequency:145,ring:620,grit:.84,low:.18,band:730},
 wrong:{seconds:.40,frequency:175,ring:680,grit:.74,low:.32,band:820},
 jam:{seconds:.55,frequency:155,ring:520,grit:.79,low:.34,band:600},
 step:{seconds:.20,frequency:70,ring:210,grit:.50,low:.92,band:270},
 head:{seconds:.10,frequency:90,ring:310,grit:.20,low:.12,band:370},
 seal:{seconds:.72,frequency:88,ring:340,grit:.75,low:.96,band:450},
 impact:{seconds:.78,frequency:68,ring:240,grit:.68,low:1,band:330},
 breach:{seconds:.92,frequency:61,ring:200,grit:.82,low:1,band:290},
 relay:{seconds:.42,frequency:210,ring:800,grit:.52,low:.4,band:1040}
});
export const KEYHOLDER_FOLEY_KINDS=Object.freeze(Object.keys(FOLEY));
export function keyholderFoleyPreset(kind){return FOLEY[kind]??null;}
export function keyholderFoleySamples(kind,sampleRate=24000,variant=0){
 const preset=FOLEY[kind];
 if(!preset)throw RangeError('Unknown keyholder foley '+kind);
 const rate=Math.max(8000,Math.min(96000,Number(sampleRate)||24000));
 const count=Math.ceil(rate*preset.seconds);
 const samples=new Float32Array(count);
 let seed=(0x7f4a7c15^((variant+1)*2654435761)^kind.length*9301)>>>0;
 for(let i=0;i<count;i++){
  const t=i/rate,u=i/count;
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=(seed/2147483648-1);
  const attack=Math.min(1,t/.004);
  const decay=Math.pow(1-u,kind==='seal'||kind==='breach'?1.25:2.8);
  // Footsteps have a double mechanical contact, heel then toe; keys ring
  // with nonharmonic partials and scratch of tooth against barrel.
  const heel=['step','pulse'].includes(kind)?Math.exp(-t*(kind==='pulse'?31:34)):1;
  const toe=['step','pulse'].includes(kind)&&t>(kind==='pulse'?.12:.055)?
   Math.exp(-(t-(kind==='pulse'?.12:.055))*35)*(kind==='pulse'?.68:.44):0;
  const mechanical=['step','pulse'].includes(kind)?(heel+toe):1;
  const ring=Math.sin(2*Math.PI*preset.ring*t)*
   Math.exp(-t*(kind==='seal'||kind==='breach'?6:13));
  const body=Math.sin(2*Math.PI*preset.frequency*t)*
   Math.exp(-t*(kind==='step'?19:7));
  const scrape=kind==='strain'?
   (.32+.68*Math.abs(Math.sin(2*Math.PI*63*t))):1;
  samples[i]=Math.max(-1,Math.min(1,
   attack*decay*mechanical*scrape*
   (noise*preset.grit*.34+ring*.26+body*preset.low*.38)));
 }
 return samples;
}
export function playKeyholderFoley(ctx,kind,{volume=.45,pan=0,variant=0,muffle=false}={}){
 const preset=FOLEY[kind];
 if(!preset||!ctx?.createBufferSource||!ctx?.createBuffer)return false;
 const t=ctx.currentTime;
 const samples=keyholderFoleySamples(kind,ctx.sampleRate,variant);
 const buffer=ctx.createBuffer(1,samples.length,ctx.sampleRate);
 buffer.getChannelData(0).set(samples);
 const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
 source.buffer=buffer;
 filter.type='lowpass';filter.frequency.value=muffle?preset.band*.4:preset.band;
 gain.gain.setValueAtTime(.00001,t);
 gain.gain.linearRampToValueAtTime(Math.max(.00001,Math.min(1,volume)),t+.005);
 gain.gain.exponentialRampToValueAtTime(.00001,t+preset.seconds);
 if(typeof ctx.createStereoPanner==='function'){
  const pos=ctx.createStereoPanner();pos.pan.value=Math.max(-1,Math.min(1,pan));
  source.connect(filter).connect(pos).connect(gain).connect(ctx.destination);
 }else source.connect(filter).connect(gain).connect(ctx.destination);
 source.start(t);source.stop(t+preset.seconds+.02);
 return source;
}
