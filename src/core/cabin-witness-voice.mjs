// Voice response follows only a revealed on-screen clue. The selected actor
// is an ordinary neighboring witness; no hidden nature is inspected.
export function createCabinWitnessVoiceTracker(){let stage=-1,noticedAt=null,spoken=false;
 return {reset(){stage=-1;noticedAt=null;spoken=false;},update(s){
  if(!s||s.phase!=='descent'||s.cameraAngle<160||s.tension?.blink>.15||!Array.isArray(s.cabin))return null;
  if(stage!==s.stage){stage=s.stage;noticedAt=null;spoken=false;}
  if(spoken)return null;
  const exposed=s.cabin.filter(p=>!!p.clue);if(!exposed.length){noticedAt=null;return null;}
  if(noticedAt===null)noticedAt=s.now;
  if(s.now-noticedAt<390)return null;
  const witness=s.cabin.filter(p=>!p.clue).map(p=>({p,gap:Math.min(...exposed.map(c=>Math.abs(c.slot-p.slot)))})).filter(q=>q.gap<=3).sort((a,b)=>a.gap-b.gap||a.p.slot-b.p.slot)[0];
  if(!witness)return null;spoken=true;
  return {id:witness.p.id,role:witness.p.appearance,position:Math.max(-.8,Math.min(.8,(witness.p.slot%6-2.5)*.27))};
 }};
}
