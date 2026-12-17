"""Provisional offline synthetic voice; replace with recorded emotional performances."""
from pathlib import Path
import subprocess,hashlib,json
root=Path(__file__).resolve().parents[1]/'public/audio'
files=[]
for i,line in enumerate(['Help me. Please.','Please open the door.']):
 p=root/f'patient-plea-{i}.mp3'
 subprocess.run(['ffmpeg','-v','error','-y','-f','lavfi','-i',f"flite=text='{line}':voice=slt",'-af','highpass=f=140,lowpass=f=3400,atempo=1.12,volume=0.85','-ar','16000','-ac','1','-c:a','libmp3lame','-b:a','24k',str(p)],check=True)
 files.append({'file':p.name,'line':line,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()})
(root/'patient-plea.json').write_text(json.dumps({'source':'offline Flite slt, provisional synthetic female voice','clips':files},indent=2)+'\n')
