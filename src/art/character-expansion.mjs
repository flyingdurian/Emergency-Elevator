// Optional native-alpha bank. Version 1 remains readable; version 2 adds
// two independently registered, source-pixel-derived reaction strips.
export function mergeCharacterExpansion(base,ext){
 if(!ext?.enabled)return base;
 if(![1,2].includes(ext.version)||Object.keys(ext.atlases??{}).sort().join(',')!=='entity-backturned,schoolgirl')throw Error('Invalid character expansion');
 const specialized=ext.version===2?ext.specialized??{}:{};
 if(ext.version===2&&Object.keys(specialized).sort().join(',')!=='entity-backturned-impact,schoolgirl-distress')throw Error('Invalid specialized character expansion');
 const additions={...ext.atlases,...specialized};
 for(const [role,m] of Object.entries(additions)){
  const file=role+(role in specialized?'-hq.webp':'-hq-walk.webp');
  if(m.role!==role||m.file!==file||m.frames!==8||m.columns!==4||m.cellWidth!==224||m.cellHeight!==448||m.width!==896||m.height!==896||m.nativeAlpha!==true||m.idleFrame!==0||m.footAnchor<=.9||m.footAnchor>=1||m.bodyHeightFraction<.8||m.bodyHeightFraction>1||!Number.isInteger(m.bytes)||m.bytes<=0||!(/^[0-9a-f]{64}$/).test(m.sha256))throw Error('Invalid native atlas '+role);
 }
 return {...base,atlases:{...base.atlases,...additions}};
}
