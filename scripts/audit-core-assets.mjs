// Read-only asset integrity preflight for the core-game candidate.
// Registration and hashes are technical checks, NEVER artistic approval.
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {CIVILIAN_ROLES} from '../src/core/civilian-roster.mjs';
import {ENTITIES} from '../src/core/supernatural-route.mjs';
const ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..');
export async function auditCoreAssets(root=ROOT){
 const issues=[],readJson=async path=>JSON.parse(await readFile(join(root,path),'utf8'));
 const [base,extra,civilians,reactions,parts]=await Promise.all([
  readJson('public/art/characters/manifest.json'),
  readJson('public/art/characters/character-expansion.json'),
  readJson('public/art/characters/civilian-expansion.json'),
  readJson('public/art/characters/distress-expansion.json'),
  readJson('public/art/mutations/manifest.json')
 ]);
 const combined={...base.atlases,...extra.atlases,...(extra.specialized??{}),...civilians.atlases,...reactions.atlases};
 const fileSeen=new Set();
 const verify=async(folder,id,record)=>{
  const path=join(folder,record.file??'');
  if(!record.file||!Number.isInteger(record.bytes)||record.bytes<=0)issues.push({id,reason:'Invalid file or byte metadata',path});
  if(fileSeen.has(path))issues.push({id,reason:'Duplicate file registration',path});
  fileSeen.add(path);
  try{
   const bytes=await readFile(join(root,path));
   if(record.bytes!==bytes.length)issues.push({id,reason:'Byte size mismatch',path,expected:record.bytes,actual:bytes.length});
   if(record.sha256){
    const hash=createHash('sha256').update(bytes).digest('hex');
    if(hash!==record.sha256)issues.push({id,reason:'SHA-256 mismatch',path});
   }
  }catch(error){issues.push({id,reason:'Missing/unreadable registered asset',path,detail:String(error.code??error)});}
 };
 await Promise.all(Object.entries(combined).map(async ([role,m])=>{
  if(m.frames!==8||m.columns!==4||m.width!==m.cellWidth*4||m.height!==m.cellHeight*2)
   issues.push({id:role,reason:'Invalid 4×2 eight-frame atlas contract'});
  await verify('public/art/characters',role,m);
 }));
 await Promise.all(Object.entries(parts.parts).map(([id,m])=>verify('public/art/mutations',id,m)));
 const aliases=new Set(['entity-painted-doll']); // This is explicitly derived from the display-doll image.
 const civilianMissing=CIVILIAN_ROLES.filter(role=>!combined[role]);
 const creatureMissing=Object.keys(ENTITIES).filter(role=>!combined[role]&&!aliases.has(role));
 if(civilianMissing.length)issues.push({reason:'Civilians not registered',roles:civilianMissing});
 if(creatureMissing.length)issues.push({reason:'Creature definitions without an installed asset or approved derived alias',roles:creatureMissing});
 const onlyNativeDistress=CIVILIAN_ROLES.filter(role=>role==='patient'||reactions.atlases?.[role+'-distress']?.poseSource==='authored');
 const registeredNames=new Set(Object.values(combined).map(m=>m.file));
 const unused=(await readdir(join(root,'public/art/characters')))
  .filter(name=>/\.(png|webp)$/i.test(name)&&!registeredNames.has(name));
 return {
  ok:issues.length===0,
  civilians:CIVILIAN_ROLES.length,
  creatureDefinitions:Object.keys(ENTITIES).length,
  characterAtlasRecords:Object.keys(combined).length,
  mutationPartRecords:Object.keys(parts.parts).length,
  authoredDistressIdentities:onlyNativeDistress.length,
  remainingDistressIdentities:CIVILIAN_ROLES.filter(role=>!onlyNativeDistress.includes(role)),
  unregisteredSourceImages:unused,
  issues
 };
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const result=await auditCoreAssets();
 console.log(JSON.stringify(result,null,2));
 if(!result.ok)process.exitCode=1;
}
