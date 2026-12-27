from PIL import Image
import json, re
from pathlib import Path

man = json.loads(Path('public/art/mutations/manifest.json').read_text())
ids = re.findall(r"id:'([^']+)'", Path('src/core/mutation-catalog.mjs').read_text())
print('id canvas bbox cover aspect')
for mid in ids:
    meta = man['parts'][mid]
    im = Image.open(Path('public/art/mutations') / meta['file']).convert('RGBA')
    bbox = im.split()[-1].getbbox()
    if not bbox:
        print(mid, 'EMPTY')
        continue
    x0, y0, x1, y1 = bbox
    bw, bh = x1 - x0, y1 - y0
    cover = (bw * bh) / (im.size[0] * im.size[1])
    print(f'{mid} {im.size[0]}x{im.size[1]} {bw}x{bh}@{x0},{y0} cover={cover:.2f} aspect={bw / bh:.2f}')
