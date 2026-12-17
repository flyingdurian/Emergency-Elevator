# Live Cabin Layout Tuner — isolated director tool
Branch: `dev/live-cabin-layout-tuner` (forked from main development `d76e2aa`).
This is a **Vite dev-server-only** tool. It never imports into normal gameplay, changes the 26-capacity model, touches gameplay hitboxes, or runs release gates.

## Start
```sh
git switch dev/live-cabin-layout-tuner
npm install
npm run dev
```
Open `http://localhost:5173/dev-cabin-tuner.html`. Select faces and drag to adjust; arrow keys nudge 1 canvas pixel, Shift+arrows nudge 10 px. Change occupancy using the six buttons. Sidebar inspector supports slot, row, shared lighting, photographic plate, safe camera bounds and boundary guides. Alt-drag a guide endpoint, or choose a guide from the inspector then drag near its line. All changes happen locally in memory; refreshing discards them unless exported.

**Copy JSON** and **Download JSON** export `ee.dev.cabin-layout.v1`: `width`, `height`, exactly 26 ordered `slots` (including stable slot/physical/row identity, normalized X/Y, scale, zIndex, brightness), five `rows` (yOffset/scale/spread), `lighting`, `plate`, `camera`, and draggable `guides`. **Load JSON** validates identities and finite value ranges before replacing state. This is the native schema consumed by the dev tuner renderer. A separate explicit director approval/integration step is required to translate an exported preset into production; it will not silently modify `STAGGERED_SLOTS` or runtime selection geometry.

**Swap backplate** accepts local JPEG/PNG/WEBP under 15MB. The imported image is not stored, uploaded, committed or embedded in exported JSON. `plate.source` records its filename; load the same photo separately after a JSON import. **Default backplate** restores the approved registered `rear.webp`. Plate transforms/pan are clamped to conservative crop bounds; if scale is too low for a pan, motion is held back to prevent empty edges.

Guides are editorial visualization only. They do not modify actual physical collision, pathfinding, input hitboxes or camera controller limits. Renderer uses native cleaned sprite atlas frames but does not claim fidelity for character-specific mutation, blink, and timed gameplay effects; use full candidate screenshots only for final approval.

## Lightweight verification
A dedicated workflow runs only on this isolated tool branch. It checks JS syntax, ordinary production build exclusion, initial sprite render, occupancy switches, drag, keyboard nudge, row/guide sliders, JSON roundtrip and malformed import rejection. Main full-route workflows are not triggered on this branch. Director feedback should be collected via one exported JSON plus any replacement photo rather than repeated screenshot-gate commits.
