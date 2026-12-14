
# Milestone 01 — Phase 1 environment lab (internal)

## Implemented
- Browser-first Three.js r170 scene, Vite 5.4.21 pinned for reproducibility; WebGL 2 requirement. Original deterministic canvas-generated steel, tile, rubber and concrete surface maps. No external art assets or supplied video used.
- Continuous cabin/corridor/shaft geometry, authentic two-part sliding panels with real apertures, wire glazing, pocket clearances, jambs, threshold and sill. Separate shaft geometry behind latched windows, no shaft teleport within the cabin.
- Railings, service hatch, vent, signage, panel and floor display, caged fluorescent fixture, separate emergency illumination, hospital bays and parked gurney.
- Fixed pivot, aspect-aware perspective, 550 ms smooth camera turn, 500/350 ms lab door open/close, reduced flash setting. Internal manual lab controls only; no game-loop connection, passengers, sound or outcomes.
- 10 geometry/timing assertion groups executed against the same functions serialized into layout.mjs. Prior session module remains unchanged.

## Verification limitations
Local container DNS/network could not resolve npm registry or github.com. Three.js and Vite are not installed locally; Chromium is present but the scene cannot be loaded there without dependencies. No npm install, Vite production build, WebGL rendering, screenshot, mobile interaction or performance measurement has been verified. Do not claim high-fidelity approval based on mesh descriptions. The exact dependency versions are pinned in package.json but lockfile has not been generated; generate and commit one after actual installation. Do not deploy this internal lab or merge it as a release.

## Run when dependency access is available
```sh
npm install
npm test
npm run dev
npm run build
```
Review front/doors open/rear/emergency/shaft in 1440x900 and 390x844 browser viewports. Verify door pocket occlusion, window aperture visibility, tone mapping, perceived scale, surface repetition, label readability and rail geometry. Check WebGL errors and performance. Adjust lighting intensities and camera framing with real screenshots. Replace the flat material approximation with more nuanced maps or authored assets if the result feels too clean. No art signoff until visually reviewed.

## Next checkpoint
Render, capture and critique the scene in a real browser, then iterate. Integrate simulation snapshot (doorProgress, cameraAngle, phase, floor, brownout) without double-easing or a second game clock; lab currently uses standalone animations. Add pre-latch and post-latch runner presentation, passenger identity/art, clue readability and spatial audio. Preserve quality gate and no deployment until full playable slice is reviewed.

## Automated browser review gate
Added CI build and Chromium interaction smoke tests at desktop and phone dimensions. Captures are retained as short-lived CI artifacts for visual review, not published as a playable build. Passing the smoke test alone is not art signoff; inspect captures and iterate. The CI run has not been observed yet.
