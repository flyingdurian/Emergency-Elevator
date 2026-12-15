"""Register the second authored parts sheet without overwriting the original manifest."""
from PIL import Image
import numpy as np
from pathlib import Path
import json,hashlib,sys
im=Image.open(sys.argv[1]).convert('RGB');w,h=im.size
root=Path('public/art/mutations');path=root/'manifest.json';m=json.loads(path.read_text())
for i,name in enumerate(['long-neck','sunken-face','undead-hand','hanging-hair']):
 row,col=divmod(i,2);tile=im.crop((col*w//2,row*h//2,(col+1)*w//2,(row+1)*h//2))
 a=np.array(tile).astype(float);other=np.maximum(a[:,:,0],a[:,:,2]);excess=a[:,:,1]-other
 alpha=np.clip((48-excess)/30,0,1);a[:,:,1]=np.minimum(a[:,:,1],other+8)
 rgba=Image.fromarray(np.dstack([a,alpha*255]).clip(0,255).astype('uint8'),'RGBA')
 box=rgba.getbbox();assert box and box[0]>0 and box[1]>0 and box[2]<tile.width and box[3]<tile.height
 rgba=rgba.crop(box);rgba.thumbnail((260,260),Image.Resampling.LANCZOS)
 p=root/(name+'.webp');rgba.save(p,'WEBP',quality=83,method=6,alpha_quality=90)
 m['parts'][name]={'file':p.name,'width':rgba.width,'height':rgba.height,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'bytes':p.stat().st_size,'active':name in ['long-neck','sunken-face'],'sourceTask':sys.argv[2]}
 print(name,rgba.size,p.stat().st_size)
path.write_text(json.dumps(m,indent=2)+'\n')
