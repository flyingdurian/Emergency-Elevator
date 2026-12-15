"""Extract 4x2 green-screen anime frames, preserving pose offsets on a registered atlas."""
import argparse, json, hashlib
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.ndimage import label, binary_fill_holes, binary_dilation
p=argparse.ArgumentParser();p.add_argument('source');p.add_argument('role');p.add_argument('task');p.add_argument('--cell-width',type=int,default=112);args=p.parse_args()
im=Image.open(args.source).convert('RGB');w,h=im.size
cw,ch=args.cell_width,280
atlas=Image.new('RGBA',(cw*4,ch*2));boxes=[]
for i in range(8):
 row,col=divmod(i,4);tile=im.crop((col*w//4,row*h//2,(col+1)*w//4,(row+1)*h//2))
 a=np.array(tile).astype(np.int16); excess=a[:,:,1]-np.maximum(a[:,:,0],a[:,:,2])
 alpha=np.clip((65-excess)*255/42,0,255).astype(np.uint8)
 foreground=(excess<45)|(a[:,:,1]<100);labels,n=label(foreground);sizes=np.bincount(labels.ravel());sizes[0]=0;component=labels==sizes.argmax()
 assert component.sum()>20000 and component.sum()/foreground.sum()>.95, 'unexpected foreground'
 alpha[~binary_dilation(component,iterations=3)]=0
 yy,xx=np.where(component);bounds=(int(xx.min()),int(yy.min()),int(xx.max()+1),int(yy.max()+1));boxes.append(bounds)
 assert bounds[0]>2 and bounds[1]>2 and bounds[2]<tile.width-2 and bounds[3]<tile.height-2,'clipped frame'
 # Limit chroma spill at semi-transparent edges, preserve muted teal costume.
 edge=(alpha>0)&(alpha<255);a[:,:,1][edge]=np.minimum(a[:,:,1][edge],np.maximum(a[:,:,0],a[:,:,2])[edge]+8)
 rgba=Image.fromarray(np.dstack([np.clip(a,0,255).astype(np.uint8),alpha]),'RGBA')
 # Use common source tile scale and baseline, not per-frame height normalization.
 factor=ch/tile.height;scaled=rgba.resize((round(tile.width*factor),ch),Image.Resampling.LANCZOS)
 # Original tile is wider than needed; center crop to a stable registered cell.
 left=(scaled.width-cw)//2;frame=scaled.crop((left,0,left+cw,ch))
 assert frame.getbbox()[0]>0 and frame.getbbox()[2]<cw
 atlas.paste(frame,(col*cw,row*ch))
out=Path('public/art/characters')/(args.role+'-walk.webp');atlas.save(out,'WEBP',quality=76,method=6,alpha_quality=75)
print(json.dumps({'role':args.role,'sourceTask':args.task,'file':out.name,'width':atlas.width,'height':atlas.height,'cellWidth':cw,'cellHeight':ch,'columns':4,'frames':8,'footAnchor':.955,'bodyHeightFraction':.885,'sha256':hashlib.sha256(out.read_bytes()).hexdigest(),'bytes':out.stat().st_size,'sourceBounds':boxes}))
