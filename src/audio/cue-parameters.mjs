// Validate synthesized audio parameters at the input boundary. The original
// mechanical click mistakenly sent [[startHz,endHz]] to AudioParam.frequency,
// which throws TypeError because a nested array coerces to NaN.
export function noiseBand(spec){
 const paired=Array.isArray(spec?.[0]);
 const hz=paired?spec[0][0]:spec?.[0];
 const q=paired?.8:spec?.[1];
 return {hz:Number.isFinite(hz)?Math.max(10,hz):950,q:Number.isFinite(q)?Math.max(.01,Math.min(18,q)):1};
}
export const finiteAudio=(value,fallback=0)=>Number.isFinite(value)?value:fallback;
