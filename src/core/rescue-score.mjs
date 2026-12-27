// Final-only scoring: no live counter reveals an unseen human or a concealed mimic.
export function rescueResult({phase,opportunities,delivered,missed,lateMissed,purged}){
 if(!['extracted','failed'].includes(phase))return null;
 const success=phase==='extracted',safe=success?delivered:0;
 const ratio=opportunities?safe/opportunities:null;
 const stars=!success?0:ratio===null?null:ratio<0.7?0:ratio>=1?3:ratio>=.9?2:1;
 return {success,opportunities,delivered:safe,missed,lateMissed,purged,stranded:Math.max(0,opportunities-safe-missed-purged),points:safe*100,stars};
}
export function resultText(r){
 if(!r)return '';
 const rating=r.stars===null?'No civilian opportunities':r.stars+'/3 stars';
 const why=r.reason==='contaminated-extraction'||r.reason==='uncontained-mimic'?' · a mimic was still aboard':r.reason?' · '+r.reason:'';
 return (r.success?'GROUND REACHED':'RUN FAILED')+why+' · '+r.delivered+'/'+r.opportunities+' delivered · '+r.missed+' left behind · '+r.lateMissed+' not yet visible · '+r.purged+' wrongly ejected · '+r.stranded+' not delivered · '+r.points+' pts · '+rating;
}
