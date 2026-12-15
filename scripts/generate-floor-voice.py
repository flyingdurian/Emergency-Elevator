"""Generate original offline synthetic intercom words; requires ffmpeg with libflite."""
import json, subprocess, tempfile, wave
from pathlib import Path
words={'ground':'Ground floor','basement':'Basement','0':'zero','1':'one','2':'two','3':'three','4':'four','5':'five','6':'six','7':'seven','8':'eight','9':'nine'}
root=Path(__file__).resolve().parents[1]/'public/audio'
root.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as d:
    d=Path(d)
    pcm=bytearray(); segments={}; rate=16000
    for key,word in words.items():
        dest=d/'word.wav'
        subprocess.run(['ffmpeg','-v','error','-y','-f','lavfi','-i',f"flite=text='{word}':voice=slt",'-af','highpass=f=260,lowpass=f=3100,acompressor=threshold=0.08:ratio=3','-ar',str(rate),'-ac','1',str(dest)],check=True)
        with wave.open(str(dest),'rb') as f:
            data=f.readframes(f.getnframes())
        # Trim trailing silence while preserving 55ms natural release.
        import struct
        samples=struct.unpack('<'+'h'*(len(data)//2),data)
        audible=[i for i,x in enumerate(samples) if abs(x)>100]
        if audible:
            start=max(0,audible[0]-int(.035*rate));end=min(len(samples),audible[-1]+int(.055*rate)+1)
            data=data[start*2:end*2]
        segments[key]={'start':len(pcm)/2/rate,'duration':len(data)/2/rate}
        pcm.extend(data);pcm.extend(b'\0'*int(rate*.12)*2)
    with wave.open(str(d/'pack.wav'),'wb') as f:
        f.setnchannels(1);f.setsampwidth(2);f.setframerate(rate);f.writeframes(pcm)
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(d/'pack.wav'),'-c:a','libmp3lame','-b:a','24k',str(root/'floor-voice.mp3')],check=True)
    (root/'floor-voice.json').write_text(json.dumps({'source':'offline Flite slt; filtered intercom','asset':'floor-voice.mp3','segments':segments},indent=2)+'\n')
