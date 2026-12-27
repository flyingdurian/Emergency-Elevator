"""Refresh mutation manifest dimensions and hashes from the files on disk."""
from PIL import Image
import json, hashlib
from pathlib import Path

ROOT = Path('public/art/mutations')
MANIFEST = ROOT / 'manifest.json'
LEGACY_INACTIVE = {
    'reptilian-foot', 'veiled-eyes', 'withered-hand', 'sunken-face', 'undead-hand',
    'hanging-hair', 'slit-head', 'opened-crown', 'open-mouth-depth', 'chest-rib-director',
    'chest-rib-breakout', 'chest-cavity-authored', 'blood-handprint'
}
manifest = json.loads(MANIFEST.read_text(encoding='utf-8'))
parts = manifest.setdefault('parts', {})
for path in sorted(ROOT.glob('*.webp')):
    name = path.stem
    image = Image.open(path)
    data = path.read_bytes()
    prev = parts.get(name, {})
    catalog = prev.get('sourceTask') == 'director mutation catalog 2026-12-22' or name not in {
        'extra-arm', 'reptilian-foot', 'veiled-eyes', 'withered-hand', 'long-neck', 'sunken-face',
        'undead-hand', 'hanging-hair', 'face-hair', 'wide-eyes', 'uncanny-grin', 'hollow-eyes',
        'face-tendrils', 'open-mouth', 'open-mouth-depth', 'waist-hair', 'waist-hair-front',
        'back-head', 'opened-crown', 'blood-eyes', 'blood-streaks', 'blood-handprint',
        'slit-head', 'chest-rib-director', 'chest-rib-breakout', 'chest-cavity-authored'
    }
    active = prev.get('active')
    if active is None:
        active = name not in LEGACY_INACTIVE
    if catalog:
        active = True
    parts[name] = {
        **prev,
        'file': path.name,
        'width': image.size[0],
        'height': image.size[1],
        'sha256': hashlib.sha256(data).hexdigest(),
        'bytes': len(data),
        'active': bool(active),
        'nativeAlpha': prev.get('nativeAlpha', True),
        **({'sourceTask': 'director mutation catalog 2026-12-22'} if catalog else {})
    }
    print(name, image.size, parts[name]['active'])
MANIFEST.write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf-8')
print('parts', len(parts), 'active', sum(1 for p in parts.values() if p.get('active')))
