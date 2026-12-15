// Modest forward crop of the registered master; never crop the control panel.
export function frontFraming(extended,angle=0){return extended?1+.025*Math.max(0,1-angle/45):1;}
export function unframePoint(m,x,y){const det=m.a*m.d-m.b*m.c;return [(m.d*(x-m.e)-m.c*(y-m.f))/det,(-m.b*(x-m.e)+m.a*(y-m.f))/det];}
