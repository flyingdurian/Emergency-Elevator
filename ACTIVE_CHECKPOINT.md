# Emergency Elevator — ACTIVE_CHECKPOINT (2026-12-17 PST)
Branch: `dev/milestone-01-foundation`; verify latest HEAD. Read AGENTS.md first. Frozen Director01 1778187, Candidate01 713abb7 and separate Instant branch must remain untouched. No Candidate02 release authorized.

## Deploy budget gate
- Vercel Git deploy suppressed in repo `vercel.json`, account ignored-build `exit 0`, previews disabled. GitHub Pages is manual workflow dispatch only and tuner-only. No authorized deployments on this activation; never publish just because a commit or CI passed.
- Batch substantial compatible work and avoid repeated full release runs. No screenshot-driven reconstruction of cabin geometry.

## Director 27 baseline — committed and unit verified
- Director layout source on isolated tuner branch: `src/dev/presets/ee-cabin-layout-director-27.json`, photo `cabin_backplate_gemini.webp`. Exact 27 positions, rear-left 27th, 5/5/6/5/6, row offsets, spread/scale and shared lighting; default 26-position Candidate02 is untouched.
- Previous integration `7dd53c8`, followed by fixture correction `f019434`: opt-in `?cast=supernatural&candidate=02&layout=director27` or `?cast=crowd-preview&layout=director27&count=27&controls=1`. Director plate copied losslessly to `public/art/interior/director-cabin-27.webp`, separate lazy rear/yaw, 27 face projection and Z ordering; session opt-in 27 capacity, default remains 26, no timing/hit-rule changes.
- `7dd53c8` seven CI jobs initially failed at npm test because new unit fixture forgot rear `torsoInspection` flag (null face), not a demonstrated production selection failure. `f019434` corrected fixture and **npm unit/build stages passed** on photographic and ten-landing CI. Full browser runs `50079700376` and `50079700222` were still IN PROGRESS at last inspection. Do not claim 27/27 or fresh ten-landing/mobile pass without actual result. Targeted browser test audits 1/5/10/15/20/26/27 and 27th face click, captures 27 preview.

## Additional Part 4/audio batch in next commit
- `src/audio/visible-part4-sound.mjs`: pure tracker triggers sounds ONLY when a `face-clasp`, `chest-rib-director` or `chest-rib-breakout` module is visibly rendered. Respects rear/front viewing, blink occlusion, visible alpha; per-actor per-kind cooldown; pan from visible on-screen X, no hidden identity/mask inspection.
- `src/audio/exterior-sound.mjs`: retains original face-clasp texture and adds restrained organic rib cavity/cloth/metal texture using existing Foley; tracker resets at session reset. New `tests/visible-part4-sound.test.mjs` asserts visible-only gating, angle, occlusion, cooldown, stage transitions and pan. Prior neutral structural tick layer remains stage/time based, no truth leakage. These additions are not newly painted native facial assets.
- Next commit must verify unit/build and Part4 sound runtime in focused CI; do not trigger any deploy.

## Latest known independent baseline
- `023da5a` independent ten-landing gate run `50027518044` passed: 15/15 civilians delivered, 2 legitimate mimic ejections, zero wrongful ejections. 26/26 desktop alpha targets passed in prior focused run `50027518134`, but its timed mobile touch failed; `d76e2aa` adaptive render optimization still needs a fresh live mobile success.
- The approved-for-review 27 visual baseline has NOT yet received final director 27/27 art/hit or mobile approval. Candidate02 still held, no login-free deploy.

## Next actionable priorities
1. Inspect completed `50079700376` photographic browser and `50079700222` independent release results once. If failure, diagnose exact test/artifact, do not weaken target/clock.
2. Run the new Part4 sound tests and verify no regressions; evaluate 27/27 source alpha and mobile touch with actual rendered evidence. Protect original 26 and frozen builds.
3. Continue true identity-matched native facial expression artwork, distinctive contextual dread and character audio in substantial compatible batches. No more speculative cabin reconstruction or auto builds. Recommend Medium thinking effort, High only for evidence-backed difficult mobile diagnosis.

## Latest handoff — 8b4b444
- Code batch committed: spatial, visible-module-only face-clasp/rib-breakout audio; new pure tracker and test; production game deadlines/hidden truth untouched. Fresh CI still pending at final read.
- Explicit deploy gate maintained: NO Vercel build and NO GitHub Pages workflow dispatched. Default director 26 baseline and frozen branches remain unchanged. Focus next effort on exact 27/27 target evidence and mobile timed input, then native face-specific reaction art rather than reworking cabin positions.
