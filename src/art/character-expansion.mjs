// Owner-approved experimental native-alpha characters, independently replaceable.
// The original cast and Walker derivative remain available when not installed.
export function mergeCharacterExpansion(base,ext){
 if(!ext?.enabled)return base;
 if(ext.version!==1||Object.keys(ext.atlases??{}).sort().join(',')!=='entity-backturned,schoolgirl')throw Error('Invalid character expansion');
 for(const [role,m] of Object.entries(ext.atlases)){
  if(m.role!==role||m.file!==role+'-hq-walk.webp'||m.frames!==8||m.columns!==4||m.cellWidth!==224||m.cellHeight!==448||m.width!==896||m.height!==896||m.nativeAlpha!==true||m.idleFrame!==0||m.footAnchor<=.9||m.footAnchor>=1||m.bodyHeightFraction<.8||m.bodyHeightFraction>1||!Number.isInteger(m.bytes)||m.bytes<=0||!(/^[0-9a-f]{64}$/).test(m.sha256))throw Error('Invalid native atlas '+role);
 }
 return {...base,atlases:{...base.atlases,...ext.atlases}};
}
