# Emergency Elevator — ACTIVE_CHECKPOINT (2026-12-17 PST)
Branch `dev/milestone-01-foundation`. Verify latest HEAD. This file is the concise checkpoint; do not reread the full CD001 source report unless a relevant requirement is unclear.

## Deployment-budget rule (mandatory)
- Vercel auto Git deployments blocked via repository `vercel.json` (`git.deploymentEnabled:false`), Vercel project ignored build `exit 0` and previews disabled. NO explicit deploy, Vercel override, GitHub Pages publish or GitHub Pages workflow dispatch absent director approval for a specific immutable release.
- Default-branch `.github/workflows/director-pages.yml` is manual only, tuner-only. No publicly verified Pages link yet; no production game deployment.
- Use substantial compatible development batches and focused tests. Avoid redundant screenshots, repeated broad CI retries and independent build deploys.

## Director source of truth
- Director submitted `src/dev/presets/ee-cabin-layout-director-27.json` and `src/dev/presets/cabin_backplate_gemini.webp` on isolated `dev/live-cabin-layout-tuner`: 27 unique positions; 5/5/6/5/6 rows, new rear-left slot 26; specific normalized XY, scale, z index, brightness, row spread/offset, shared overhead/edge/contact lighting, 1344×756 photographic wide plate. Visual reference accepted; production readiness is still gated.
- Legacy original `STAGGERED_SLOTS` and 26-capacity are intact, preserving all pinned builds and default Candidate02 layout. Director27 mode is explicitly opt-in through `?cast=supernatural&candidate=02&layout=director27`; same for `?cast=crowd-preview&layout=director27&count=27&controls=1`.
- Do not reconstruct spatial cabin or revisit photographic framing by blind CI screenshot iteration. Further composition is via saved director preset and dev tuner, not hand changes.

## This activation — implementation prepared, fresh CI verification pending
- `src/art/director27-layout.mjs`: original 27-slot director export embedded and mapped without random jitter, respecting row Y/spread/scale and per-slot z-order and brightness. 26-slot legacy geometry unchanged.
- `src/core/variable-cabin-capacity.mjs`: opt-in 27 upper bound for director review caps, baseline remains seeded 10–26. `src/core/candidate02-review.mjs`: 27 mode only when explicitly requested; `src/core/session.mjs`: opt-in 27-capacity validation and snapshot flag; no deadline, hit, mutation truth or route time changes.
- `public/art/interior/director-cabin-27.webp`: director-supplied binary copied by existing Git blob SHA (no re-encoding). `src/art/front-compositor.mjs`: lazy photo load when 27 mode is used, separate rear/yaw image, falling back to original while image loads, new directorPlateReady review flag. Regular 26 view unaffected.
- `src/art/cabin-passengers.mjs`: director position/z ordering and director-specific group light/contact AO, same sprite/source-alpha hit detection. `src/art/staggered-cabin.mjs`: optional lighting values; baseline unchanged. `src/art/front-lab.mjs`: director27 query/preview only.
- `src/audio/structural-cues.mjs` and `src/audio/exterior-sound.mjs`: subtle stage/time-derived metal texture pulses with side variation, independent of nature, role, visible cue, hidden truth, and gameplay outcome; existing contact/inspection/power/voice systems untouched.
- New `tests/director27-integration.test.mjs`, `tests/structural-cues.test.mjs`; package unit pipeline includes them. New browser test in `browser-tests/exterior.spec.mjs` audits 1/5/10/15/20/26/27 real selected face targets and final rear-left hit, screenshots the 27 plate. Fresh CI needs verification before any claim of 27/27 technical pass.

## Baseline verified before this activation
- 023da5a: 10-landing candidate release CI 50027518044 SUCCESS, 15/15 civilian deliveries, 0 wrongful ejections, mimics stages 3 and 9 selected correctly with >2s remaining. Part2, Part4 and inspection CI passed.
- 023da5a focused 50027518134 FAILED only mobile timed selection after heavy offscreen renderer; 24 other desktop/Part4/target tests passed, including 26/26 real alpha hit targets. d76e2aa adaptive sparse/mobile renderer corrective commit still requires successful mobile revalidation. Do not call it fixed without evidence.
- Frozen Director01 1778187, Candidate01 713abb7, Instant separate. Candidate02 not deployed/creatively approved.

## Next developer activation
1. Read one fresh CI batch for latest commit: unit/build and browser director27 27/27 true source-alpha target audit, particularly new top-left occupant; inspect its actual saved screenshot and performance vs the director preset. Verify baseline 26 default still passes and stage-capped director27 reaches max without overflow. Diagnose only demonstrated failures.
2. Verify mobile 27 target and real timed ejection carefully without extending deadlines; current mobile latency blocker predates this activation. Prefer no full multi-run CI loops.
3. Continue substantive CD001 native identity-matched expression artwork, character distress, Part4 dread and atmospheric Foley in compatible batches; do not treat this structural audio supplement as completed character expressions.
4. Only explicitly approved review releases may use manual GitHub Pages or Vercel. Check policy and user approval before publishing. Recommend Medium thinking effort for routine development; High if hard mobile performance diagnosis returns.
