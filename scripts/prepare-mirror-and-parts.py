from PIL import Image
from scipy.ndimage import label,binary_fill_holes,binary_erosion
import numpy as np, json, hashlib, subprocess
from pathlib import Path
src=Path('/home/user/ee-mirror-source')
root=Path('public/art');mp=root/'mutations/manifest.json';m=json.loads(mp.read_text())
def keyed(im):
 a=np.array(im.convert('RGB')).astype(float);other=np.maximum(a[:,:,0],a[:,:,2]);excess=a[:,:,1]-other
 alpha=np.clip((48-excess)/30,0,1);a[:,:,1]=np.minimum(a[:,:,1],other+8)
 return Image.fromarray(np.dstack([a,alpha*255]).clip(0,255).astype('uint8'),'RGBA')
def savepart(name,im,task):
 im.thumbnail((280,280),Image.Resampling.LANCZOS);p=root/'mutations'/(name+'.webp');im.save(p,'WEBP',quality=84,method=6,alpha_quality=92)
 m['parts'][name]={'file':p.name,'width':im.width,'height':im.height,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'bytes':p.stat().st_size,'active':True,'sourceTask':task}
 print(name,p.stat().st_size)
for srcname,name,task in [('hair','waist-hair-front','af30819e-1b30-4ddc-b1d3-ba4e863f3584'),('mouth','open-mouth-depth','3197d2b5-56b9-47cd-8254-9986b50ced35'),('back-head','back-head','08042a2a-d595-418c-8bcf-41685644fc6a')]:
 im=keyed(Image.open(src/(srcname+'.png')));savepart(name,im.crop(im.getbbox()),task)
im=Image.open(src/'blood-kit.png');w,h=im.size
for i,n in enumerate(['opened-crown','blood-streaks','blood-eyes','blood-handprint']):
 row,col=divmod(i,2);q=keyed(im.crop((col*w//2,row*h//2,(col+1)*w//2,(row+1)*h//2)));q=q.crop(q.getbbox())
 if i==0:q=q.crop((0,0,q.width,round(q.height*.39))) # crown only, retain original character face
 savepart(n,q,'914934c1-af00-47a6-8101-be62df8d0b66')
for n in ['slit-head','waist-hair','open-mouth']:m['parts'][n]['active']=False
mp.write_text(json.dumps(m,indent=2)+'\n')
# Keep the rim and the glass independently registered. The glass mask is the enclosed green region.
rim=keyed(Image.open(src/'mirror.png'));rim=rim.crop(rim.getbbox());rim.thumbnail((300,240),Image.Resampling.LANCZOS)
a=np.array(rim)[:,:,3];solid=a>95
# close tiny gaps without filling the exterior; choose largest enclosed connected region.
filled=binary_fill_holes(solid);holes=filled&~solid;labs,n=label(holes);sizes=np.bincount(labs.ravel());sizes[0]=0
assert sizes.max()>a.size*.35, 'mirror glass is not enclosed'
glass=labs==sizes.argmax()
mask=Image.new('RGBA',rim.size,(255,255,255,0));mask.putalpha(Image.fromarray((glass*255).astype('uint8')))
regp=root/'front-registration.json';reg=json.loads(regp.read_text())
for n,im in [('mirror-rim.webp',rim),('mirror-glass.webp',mask)]:
 p=root/n;im.save(p,'WEBP',lossless=True,method=6)
 reg['assets'][n]={'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'bytes':p.stat().st_size};print(n,p.stat().st_size)
reg['mirror']={'rim':'mirror-rim.webp','glass':'mirror-glass.webp','rect':[112,65,285,208],'sourceTask':'ef9be847-9c7f-4e7b-b1aa-2153be678fc1'}
regp.write_text(json.dumps(reg,indent=2)+'\n')
