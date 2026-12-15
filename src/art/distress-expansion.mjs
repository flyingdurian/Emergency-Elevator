import {CIVILIAN_ROLES} from '../core/civilian-roster.mjs';
// Only separately authored and reviewed reaction atlases may enter this bank.
// Keep patient and walk banks intact; each accepted addition is independent.
export function mergeDistressExpansion(base,ext){
 if(ext?.version!==1||!ext.atlases||Array.isArray(ext.atlases))throw Error('Invalid distress expansion manifest');
 const entries=Object.entries(ext.atlases);
 for(const [role,m] of entries){
  const identity=role.replace(/-distress$/,'');
  if(role!==identity+'-distress'||identity==='patient'||!CIVILIAN_ROLES.includes(identity)||!base.atlases[identity]||m.role!==role||m.file!==role+'-authored.webp'||m.poseSource!=='authored'||m.frames!==8||m.columns!==4||m.cellWidth!==224||m.cellHeight!==448||m.width!==896||m.height!==896||m.nativeAlpha!==true||m.footAnchor<=.9||m.footAnchor>=1||m.bodyHeightFraction<.75||m.bodyHeightFraction>1||!Number.isInteger(m.bytes)||m.bytes<=0||!(/^[0-9a-f]{64}$/).test(m.sha256))throw Error('Invalid authored distress atlas '+role);
 }
 return {...base,atlases:{...base.atlases,...ext.atlases}};
}
