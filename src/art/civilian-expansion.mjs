import {ADDITIONAL_CIVILIANS} from '../core/civilian-roster.mjs';
export function mergeCivilianExpansion(base,ext){
 if(!ext?.enabled)return base;
 if(ext.version!==1||Object.keys(ext.atlases??{}).sort().join(',')!==[...ADDITIONAL_CIVILIANS].sort().join(','))throw Error('Invalid civilian expansion');
 for(const [role,m] of Object.entries(ext.atlases)){
  if(base.atlases[role]||m.role!==role||m.file!==role+'-hq-walk.webp'||m.frames!==8||m.columns!==4||m.cellWidth!==224||m.cellHeight!==448||m.width!==896||m.height!==896||m.nativeAlpha!==true||m.idleFrame!==0||m.footAnchor<=.9||m.footAnchor>=1||m.bodyHeightFraction<.8||m.bodyHeightFraction>1||!Number.isInteger(m.bytes)||m.bytes<=0||!(/^[0-9a-f]{64}$/).test(m.sha256))throw Error('Invalid civilian atlas '+role);
 }
 return {...base,atlases:{...base.atlases,...ext.atlases}};
}
