"""Key magenta catalog overlays to alpha webp and register them in the mutation manifest."""
from PIL import Image, ImageFilter
import numpy as np, json, hashlib, sys, cv2
from pathlib import Path

ROOT = Path('public/art/mutations')
MANIFEST = ROOT / 'manifest.json'
ASSETS = Path(sys.argv[1])
NAMES = sys.argv[2:]
manifest = json.loads(MANIFEST.read_text(encoding='utf-8'))
parts = manifest.setdefault('parts', {})

def key_magenta(path):
    im = Image.open(path).convert('RGB')
    rgb = np.array(im).astype(np.uint8)
    corners = np.concatenate([
        rgb[:16, :16].reshape(-1, 3),
        rgb[:16, -16:].reshape(-1, 3),
        rgb[-16:, :16].reshape(-1, 3),
        rgb[-16:, -16:].reshape(-1, 3),
    ], axis=0)
    bg = np.median(corners, axis=0).astype(np.float32)
    dist = np.linalg.norm(rgb.astype(np.float32) - bg, axis=2)
    mag = np.minimum(rgb[:,:,0], rgb[:,:,2]).astype(np.int16) - rgb[:,:,1].astype(np.int16)
    hard = (dist < 70) | ((mag > 38) & (dist < 150))
    hard = cv2.dilate(hard.astype(np.uint8), np.ones((3, 3), np.uint8), iterations=1).astype(bool)
    alpha = np.clip((dist - 46) / 28, 0, 1)
    alpha[hard] = 0
    spill = np.clip(np.minimum(rgb[:,:,0], rgb[:,:,2]).astype(np.int16) - rgb[:,:,1].astype(np.int16), 0, None)
    fringe = (alpha > 0) & ((alpha < 0.98) | (spill > 14))
    if fringe.any():
        bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
        repaired = cv2.inpaint(bgr, fringe.astype(np.uint8) * 255, 3, cv2.INPAINT_TELEA)
        rgb = cv2.cvtColor(repaired, cv2.COLOR_BGR2RGB)
    spill = np.clip(np.minimum(rgb[:,:,0], rgb[:,:,2]).astype(np.int16) - rgb[:,:,1].astype(np.int16), 0, None)
    edge = alpha > 0
    rgb = rgb.astype(np.int16)
    rgb[:,:,0] = np.where(edge, rgb[:,:,0] - spill, rgb[:,:,0])
    rgb[:,:,2] = np.where(edge, rgb[:,:,2] - spill, rgb[:,:,2])
    rgb = np.clip(rgb, 0, 255).astype(np.uint8)
    mag2 = np.minimum(rgb[:,:,0], rgb[:,:,2]).astype(np.int16) - rgb[:,:,1].astype(np.int16)
    alpha[(mag2 > 20) & (alpha < 0.98)] = 0
    alpha_u8 = (np.clip(alpha, 0, 1) * 255).astype(np.uint8)
    alpha_u8 = cv2.erode(alpha_u8, np.ones((2, 2), np.uint8), iterations=1)
    alpha_img = Image.fromarray(alpha_u8, 'L').filter(ImageFilter.GaussianBlur(0.4))
    alpha = np.array(alpha_img).astype(np.float32) / 255
    alpha[hard] = 0
    alpha[alpha < 0.05] = 0
    rgba = np.dstack([rgb, (alpha * 255).astype(np.uint8)])
    out = Image.fromarray(rgba, 'RGBA')
    box = out.getbbox()
    if not box:
        raise SystemExit(f'empty key for {path}')
    pad = 6
    box = (max(0, box[0] - pad), max(0, box[1] - pad), min(out.width, box[2] + pad), min(out.height, box[3] + pad))
    out = out.crop(box)
    out.thumbnail((420, 420), Image.Resampling.LANCZOS)
    return out

for name in NAMES:
    src = None
    aliases = [name]
    if name == 'extra-eyes-brow':
        aliases = ['extra-eyes-brow-v2', 'extra-eyes-brow']
    if name == 'ofuda-flesh-seal':
        aliases = ['ofuda-flesh-seal-v3', 'ofuda-flesh-seal-v2', 'ofuda-flesh-seal']
    if name == 'shaman-blindfold':
        aliases = ['shaman-blindfold-v2', 'shaman-blindfold']
    if name == 'gumiho-fur-snout':
        aliases = ['gumiho-fur-snout-v2', 'gumiho-fur-snout']
    if name == 'pin-cluster-eyes':
        aliases = ['pin-cluster-eyes-v2', 'pin-cluster-eyes']
    if name == 'inverted-shoulder-shrug':
        aliases = ['inverted-shoulder-shrug-v4', 'inverted-shoulder-shrug-v3', 'inverted-shoulder-shrug']
    for alias in aliases:
        for ext in ('.png', '.jpg', '.jpeg', '.webp'):
            candidate = ASSETS / f'{alias}{ext}'
            if candidate.exists():
                src = candidate
                break
        if src is not None:
            break
    if src is None:
        raise SystemExit(f'missing source for {name}')
    keyed = key_magenta(src)
    dest = ROOT / f'{name}.webp'
    keyed.save(dest, 'WEBP', quality=92, method=6, alpha_quality=95)
    parts[name] = {
        'file': dest.name,
        'width': keyed.width,
        'height': keyed.height,
        'sha256': hashlib.sha256(dest.read_bytes()).hexdigest(),
        'bytes': dest.stat().st_size,
        'active': True,
        'nativeAlpha': True,
        'sourceTask': 'director mutation catalog 2026-12-22'
    }
    print(name, keyed.size, dest.stat().st_size)

MANIFEST.write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')
