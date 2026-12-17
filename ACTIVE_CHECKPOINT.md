# Emergency Elevator — Live Cabin Tuner checkpoint (2026-12-17 PST)
Isolated branch `dev/live-cabin-layout-tuner`, created from production development HEAD `d76e2aa`. This branch does NOT merge into `dev/milestone-01-foundation` unless the creative director explicitly requests reviewed preset integration.

## Director priority
Replace repeated expensive composition CI loops with a browser-based WYSIWYG 26-passenger layout tuner. Keep approved photographic backplate, 5+5+6+5+5 / 26 max and runtime game mechanics isolated. Tuner dev-only, no gameplay changes, no deadline/hitbox edits, no frozen build changes. Export schema must be stable and director-readable.

## Implemented in current tuner branch
- `dev-cabin-tuner.html` + `src/dev/cabin-tuner.mjs`: Vite-dev-only standalone route, native cleaned civilian atlas frames, approved uncropped `rear.webp`, transparent staged crowd, single shared fixture/edge/lower-body vignette and row feathered contact shadow.
- Click/drag passenger placement; arrow/Shift-arrow nudges. Compact collapsible sidebar: selected slot x/y/scale/zIndex/brightness; each of five row yOffset/scale/spread; shared overhead/edge/contact/lower lighting; occupancy previews at 1/5/10/15/20/26.
- Validated `ee.dev.cabin-layout.v1` Copy/Download/Load JSON (26 stable slot/physical/row identities, rows, lighting, plate framing, camera/pan bounds, 6 editable boundary guide lines). Upload local replacement plate, reset approved photo; image bytes remain local, JSON records filename, no production asset changes.
- Visual floor/left/right wall/rail/ceiling clearance guides with Alt drag or guide selection. Plate scale/translation/rotation and conservative safe-crop pan, no blank-edge deliberate camera.
- `playwright.tuner.config.mjs`, `browser-tests/cabin-tuner.spec.mjs`, isolated `.github/workflows/dev-cabin-tuner.yml` running only tuner tests and checking production build excludes tool. Documentation `docs/creative-direction/LIVE_CABIN_TUNER.md`.

## Verification evidence\n- Isolated tuner workflow 50034510844 verified JS syntax, ordinary production build excludes tuner, and successful sprite initialization plus malformed JSON rejection; only browser test failure was strict text locator selecting both 5 and 15 occupant buttons. Corrected to exact selector. Default plate scale corrected to 1.0 for strictly uncropped reference; viewport pan clamps to 0 until director increases scale. Focused rerun pending.\n\n## Verification and next actions
- Initial commit and one targeted tuner CI pending. Verify UI actually loads all sprites and responsive sidebar, pointer drag, keyboard, JSON roundtrip, photo swapping, guide drag, default plate, production-build exclusion. Fix only confirmed failures here without touching main runtime.
- Do NOT claim production renderer consumes tuner JSON: currently the native dev tool itself consumes v1 schema; director-approved export must later be explicitly reviewed and integrated into runtime with new hitbox checks. Do not merge preview-only interaction into gameplay.
- The main branch's previous Candidate02 mobile performance issue from `d76e2aa` is independent and still requires release-gate validation. Preserve Director01 frozen 1778187, Candidate01 frozen 713abb7, Instant separate. No Candidate02 release.
- Keep future director iteration local: edit preset in browser and send JSON. No CI for each adjustment. Recommended Medium effort for tool polish; High only if severe runtime defect.

## Director integration update
- Director supplied cabin_backplate_gemini.webp (1344x756, 16:9) and ee-cabin-layout-v1 2nd.json (26 slots). Preserve all original transforms and settings. Proposed extra slot 26 / physical 26 / row 4: x .12, y .22, scale .84, zIndex 1, brightness .917; visual approval pending.
- Commit daed960 adds backward-compatible 26/27-slot import, selector and occupancy controls, and row-spread-aware keyboard nudge. Original 26-slot default remains. Browser verification pending; do not claim pass.
- Revised 27-slot JSON generated locally and round-trip checked; binary backplate and preset not yet committed. Direct git access unavailable in execution container. Use existing local photo/JSON import until persistent assets can be transferred. Correct rotation safe-crop math and test actual corner coverage, guide mapping and interactions. Provide verified dev-only preview; no production release gates or gameplay changes.

## Crop correction
- 60cfe43 replaces axis-aligned crop estimate with inverse-rotation viewport extents and translation constrained in image axes. Neutral 16:9 framing preserved; rotation automatically enlarges to cover corners. Browser verification pending.
- Persistent binary/preset transfer and hosted dev preview remain unresolved. Do not repeat blocked direct git attempts; use a supported binary transfer or director repository upload. No gameplay changes.

## Director submission and deployment budget decision (2026-12-17)
- Files now uploaded and verified in repo `src/dev/presets/ee-cabin-layout-director-27.json` and `src/dev/presets/cabin_backplate_gemini.webp`. JSON has 27 distinct physical slots 0–26 in rows 5/5/6/5/6, new back-left slot at (.12,.22), photo 1344×756. Use as tuner default. Game capacity stays 26 until separate reviewed migration.
- Vercel project `emergency-elevator` ignored Git build step set to `exit 0`, preview deployments disabled in account. Do not deploy absent specific director approval. Agents policy amended.
- GitHub Pages is the alternative, initially tuner-only, static. Manual workflow on default GitHub branch is needed. Pages enabled in GitHub Settings before first deployment; no login-free link verified yet. The standalone build uses project-prefixed Vite base, built Pages page imports director JPEG/WebP and the 27 JSON from source, has no gameplay integration. No push-trigger.
- Prior isolated tuner CI 50034746195: 1/2 browser smoke passed, main UI test timed out selecting closed guide inspector. New test should open guide section and calculate face coordinates including row transforms. This is an editor test issue, not proof of the director visual being wrong. Verify only lightweight smoke, not full Candidate02 suite.
