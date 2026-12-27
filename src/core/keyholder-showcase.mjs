// Keyholder 2.0: one authored 16.8-second tension study.
// Existing 8 × 12 procedural campaign remains available and unchanged.
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export const KEYHOLDER_SHOWCASE_BEATS=Object.freeze([
 Object.freeze({at:3150,kind:'distant',message:'A distant metallic impact echoes through the hall.'}),
 Object.freeze({at:5400,kind:'steps',message:'Uneven footsteps stop, then begin again.'}),
 Object.freeze({at:6950,kind:'hesitate',message:'The last passenger freezes and looks behind them.'}),
 Object.freeze({at:7850,kind:'panic',message:'A passenger cries out. Footsteps begin accelerating.'}),
 Object.freeze({at:10200,kind:'sprint',message:'Something starts sprinting. It is getting closer.'}),
 Object.freeze({at:11350,kind:'near',message:'Heavy, rapid impacts at the elevator threshold.'}),
 Object.freeze({at:12600,kind:'last-chance',message:'The closing window is almost gone.'})
]);
export function createKeyholderShowcaseEncounter(basic){
 if(!basic?.keys?.length || !basic.sequence?.length)throw Error('Keyholder base encounter required');
 const sequence=basic.sequence.slice(0,2);
 const civilians=[
  {id:'civilian-0',role:'patient',lane:-.45,startMs:130,boardAtMs:3250},
  {id:'civilian-1',role:'nurse',lane:.25,startMs:1080,boardAtMs:6720},
  {id:'civilian-2',role:'security',lane:-.1,startMs:2040,boardAtMs:11600}
 ];
 return {
  ...basic,name:'Keyholder 2.0 · Test Wing',showcase:true,
  level:1,stop:1,sequence,civilians,
  hostile:{role:'entity-nurse',mutant:false,tags:[],lane:.26},
  anomaly:null,landing:'isolation-wing',requiredRescues:3,bonusThreats:0,
  threatStartMs:3650,threatArrivalMs:14000,panicStartMs:7850,
  beats:KEYHOLDER_SHOWCASE_BEATS
 };
}
export function keyholderShowcaseBeatsBetween(encounter,previous,now){
 if(!encounter?.showcase||now<=previous)return [];
 return KEYHOLDER_SHOWCASE_BEATS.filter(beat=>beat.at>previous&&beat.at<=now);
}
// Hesitation and a sudden rush are *position* changes, not sprite-sheet
// inventions. Character locomotion still uses the approved walk frames.
export function keyholderShowcaseCivilianProgress(encounter,civilian,now,baseline){
 if(!encounter?.showcase||civilian.id!=='civilian-2')return baseline;
 const stopAt=6900,resumeAt=7540;
 if(now<=stopAt)return baseline;
 const start=civilian.startMs;
 const end=encounter.panicStartMs+Math.round((civilian.boardAtMs-encounter.panicStartMs)*.72);
 const standing=clamp((stopAt-start)/(civilian.boardAtMs-start));
 if(now<resumeAt)return Math.min(baseline,standing);
 return clamp(standing+(1-standing)*((now-resumeAt)/(end-resumeAt)));
}
// A readable lurch/hesitation followed by an accelerating pursuit. Arrival
// stays deterministic, so the last-seconds seal rule is always fair.
export function keyholderShowcaseHostileProgress(encounter,now){
 if(now<=encounter.threatStartMs)return 0;
 const t=clamp((now-encounter.threatStartMs)/(encounter.threatArrivalMs-encounter.threatStartMs));
 if(!encounter.showcase)return t;
 if(t<.25)return .16*(t/.25);
 if(t<.38)return .16+.025*((t-.25)/.13); // listens, almost motionless
 if(t<.70)return .185+.385*((t-.38)/.32);
 return .57+.43*Math.pow((t-.70)/.30,.63); // sudden closing sprint
}
export function keyholderShowcaseStage(encounter,now){
 if(!encounter?.showcase)return 'procedural';
 if(now<5400)return 'quiet';
 if(now<7850)return 'uncertain';
 if(now<10200)return 'panic';
 if(now<11350)return 'sprint';
 return 'last-chance';
}
