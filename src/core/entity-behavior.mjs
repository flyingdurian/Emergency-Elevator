// Deterministic root motion and contact profiles for existing standalone atlases.
// No change to encounter crossing deadlines, civilian behavior or latch rules.
const clamp=x=>Math.max(0,Math.min(1,x));
const style=(motion,contact,lean)=>Object.freeze({motion,contact,lean});
export const ENTITY_BEHAVIOR=Object.freeze({
 'entity-crawler':style('crawl','scratch',.06),
 'entity-tall':style('stalk','headbang',.13),
 'entity-apparition':style('glide','stare',.025),
 'entity-chorus':style('rush','punch',.11),
 'entity-heavy':style('heavy','ram',.15),
 'entity-mannequin':style('stutter','tap',.05),
 'entity-plague':style('glide','scratch',.04),
 'entity-shadow':style('stalk','stare',.075),
 'entity-needle':style('stalk','tap',.10),
 'entity-ward':style('rush','scratch',.12),
 'entity-jaw':style('rush','headbang',.14),
 'entity-asymmetric':style('heavy','ram',.18),
 'entity-shadow-bare':style('glide','stare',.04),
 'entity-display-doll':style('stutter','punch',.06),
 'entity-nurse':style('rush','punch',.095),
 'entity-tongue':style('stalk','headbang',.14),
 'entity-red-knife':style('rush','scratch',.10),
 'entity-dragger':style('drag','ram',.12),
 'entity-painted-doll':style('stutter','tap',.07),
 'entity-backturned':style('drag','headbang',.08)
});
// Linear velocity envelopes, integrated exactly; a zero plateau is a real stop.
// The integral is normalized to the original distance and crossing deadline.
const curves={
 'ground-charge':[[0,1.05],[.15,1.35],[.55,1.5],[1,1.8]],
 crawl:[[0,.75],[.30,1],[.40,.15],[.52,.15],[.65,1],[1,2.2]],
 stalk:[[0,.9],[.6,.7],[.85,1.2],[1,1.9]],
 glide:[[0,1],[1,1]],
 rush:[[0,.68],[.58,.68],[.8,1.35],[1,2.8]],
 heavy:[[0,.75],[.23,1.3],[.42,.55],[.60,1.3],[.78,.75],[1,1.8]],
 stutter:[[0,.8],[.12,1.8],[.22,0],[.34,0],[.45,1.8],[.56,0],[.68,0],[.79,1.8],[1,2]],
 drag:[[0,.45],[.16,1.25],[.33,.45],[.48,1.25],[.66,.45],[.82,1.25],[1,1.8]]
};
function integral(points,t){
 let area=0;
 for(let i=1;i<points.length;i++){
  const [a,v]=points[i-1],[b,w]=points[i],dt=Math.min(b,t)-a;
  if(dt<=0)break;
  area+=v*dt+(w-v)*dt*dt/(2*(b-a));
  if(t<=b)break;
 }
 return area;
}
export function entityApproach(r,remainingMs){
 const behavior=ENTITY_BEHAVIOR[r.appearance];if(!behavior)return null;
 const duration=Math.max(1,r.crossingMs-(r.visibleFromMs??0));
 if(!Number.isFinite(duration))return null;
 const t=clamp(1-Math.max(0,remainingMs)/duration),points=curves[r.profile?.pace]??curves[behavior.motion];
 const progress=clamp(integral(points,t)/integral(points,1));
 const total=['peek-left','peek-right'].includes(r.entry)?.45:r.profile?.pace==='ground-charge'?Math.min(5.0,r.speed*duration/1000):r.speed*(duration/1000+(r.profile?.morph==='sudden-rush'?.81:0));
 const cycle=progress*duration/1000*(r.profile?.cadence??1.5)+(r.profile?.phase??0);
 const frame=Math.floor(((cycle%1+1)%1)*8);
 const direction=(r.lane??0)<0?-1:1;
 return {distance:Math.max(0,total*(1-progress)),frame,contactIndex:Math.floor(cycle*2),style:behavior.motion,
  lean:direction*behavior.lean*(behavior.motion==='glide'?Math.sin(progress*Math.PI*2)*.35:Math.sin(progress*Math.PI*4)*.35+.65*progress)};
}
// An event-driven root pose: recoil/lean, not invented hand/head animation.
export function entityContactMotion(now,contact,nextHit,lastHit){
 const next=nextHit?nextHit.at-now:Infinity,age=lastHit?now-lastHit.at:Infinity;
 const wind=next>0&&next<320?Math.sin(Math.PI*(1-next/320)):0;
 const ramp=x=>{const t=clamp(x);return t*t*(3-2*t);};
 const strike=next>0&&next<85?ramp(1-next/85):age>=0&&age<280?1-ramp(age/280):0;
 const onset=clamp((now-contact)/120);
 const recoil=age>210&&age<860?Math.sin(Math.PI*(age-210)/650)*onset:0;
 return {wind:wind*(1-strike)*onset,strike:strike*onset,...(recoil>0?{recoil}:{})};
}
export function entityContactPose(role,mode,beat,side=1){
 if(!ENTITY_BEHAVIOR[role]||!beat)return null;
 const {wind,strike,recoil=0}=beat,sign=side<0?-1:1;
 const strengths={stare:[0,0],tap:[.025,.018],scratch:[.045,.035],punch:[.08,.05],ram:[.13,.11],headbang:[.16,.07]};
 const [lean,advance]=strengths[mode]??strengths.stare;
 // Attack energy is transmitted through the actual approved full-body atlas:
 // heavier entities briefly advance into laminated glass and recoil before retreat.
 const mass=role==='entity-heavy'||role==='entity-asymmetric'?2.15:role==='entity-jaw'||role==='entity-tall'?1.55:1.26;
 const recoilAngle=recoil*(mode==='headbang'?.18:mode==='ram'?.145:mode==='punch'?.08:.045);
 const recoilScale=recoil*(mode==='ram'?.12:mode==='headbang'?.09:mode==='punch'?.065:.038);
 return {rotation:Math.max(-.21,Math.min(.21,sign*(lean*mass*(strike-wind*.55)-recoilAngle))),scale:Math.max(.87,Math.min(1.18,1+advance*mass*(strike-wind*.45)-recoilScale))};
}
