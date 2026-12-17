"""Prepare a reviewed native-alpha 4x2 reaction sheet; never enable it automatically.
Requires Pillow. Source must be real transparent RGBA, not a baked checkerboard.
Outputs a lossless WebP and candidate metadata in an explicit staging directory.
"""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image

p = argparse.ArgumentParser()
p.add_argument("source", type=Path)
p.add_argument("identity")
p.add_argument("task")
p.add_argument("--out", type=Path, required=True)
args = p.parse_args()
if args.identity == "patient":
    p.error("Patient's accepted authored atlas must not be replaced")
if not args.identity or not all(c.islower() or c == "-" for c in args.identity):
    p.error("Use the exact lowercase role identifier")

src = Image.open(args.source)
if "A" not in src.getbands():
    raise ValueError("Expected genuine transparency; extract matte and inspect first")
src = src.convert("RGBA")
w, h = src.size
if w % 4 or h % 2:
    raise ValueError("Source must have exactly divisible 4x2 cells")
cw, ch = 224, 448
frames, bounds = [], []
for i in range(8):
    row, col = divmod(i, 4)
    tile = src.crop((col*w//4, row*h//2, (col+1)*w//4, (row+1)*h//2))
    alpha = tile.getchannel("A")
    box = alpha.point(lambda v: 255 if v >= 24 else 0).getbbox()
    if not box:
        raise ValueError(f"Frame {i} is empty")
    x0, y0, x1, y1 = box
    if x0 < 2 or y0 < 2 or x1 > tile.width-2 or y1 > tile.height-2:
        raise ValueError(f"Frame {i} may be clipped or has a baked background")
    bounds.append(box)
    frames.append(tile.crop(box))
# Preserve relative pose height and width: ONE scale for all eight poses.
factor = min((cw-16)/max(t.width for t in frames), (ch-29)/max(t.height for t in frames))
atlas = Image.new("RGBA", (cw*4, ch*2))
heights = []
for i, tile in enumerate(frames):
    row, col = divmod(i, 4)
    scaled = tile.resize((round(tile.width*factor), round(tile.height*factor)), Image.Resampling.LANCZOS)
    x, y = (cw-scaled.width)//2, 429-scaled.height
    if min(x,y) < 3 or x+scaled.width >= cw-2:
        raise ValueError(f"Frame {i} does not fit normalized cell")
    atlas.paste(scaled,(col*cw+x,row*ch+y))
    heights.append(scaled.height)
if min(heights) < ch*.72:
    raise ValueError("Inconsistent or undersized figure after common-scale registration")
# This normalizes visible bounds, not true skeletal anchors. Review the pose
# roots and feet in a contact sheet and reject horizontal center drift.
args.out.mkdir(parents=True, exist_ok=True)
role = args.identity + "-distress"
file = role + "-authored.webp"
out = args.out/file
atlas.save(out, "WEBP", lossless=True, method=6)
metadata = dict(role=role, file=file, sourceTask=args.task, poseSource="authored",
    width=896,height=896,cellWidth=cw,cellHeight=ch,columns=4,frames=8,
    footAnchor=429/ch,bodyHeightFraction=heights[0]/ch,nativeAlpha=True,idleFrame=0,
    sha256=hashlib.sha256(out.read_bytes()).hexdigest(),bytes=out.stat().st_size,
    sourceBounds=bounds)
if not .75 <= metadata["bodyHeightFraction"] <= 1:
    out.unlink()
    raise ValueError("Neutral body fraction outside runtime contract")
(args.out/(role+".candidate.json")).write_text(json.dumps(metadata, indent=2)+"\n")
# Review on two backgrounds, preserve original and candidate until accepted.
for name,color in [("dark",(28,33,35,255)),("light",(210,210,205,255))]:
    plate=Image.new("RGBA",atlas.size,color);plate.alpha_composite(atlas)
    plate.convert("RGB").save(args.out/(role+"-"+name+"-review.jpg"),quality=94)
print(json.dumps(metadata,indent=2))
print("CANDIDATE ONLY: inspect all poses before merging metadata and importing binaries.")
