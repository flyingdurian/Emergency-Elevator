# Emergency Elevator — ACTIVE_CHECKPOINT (2026-12-27)

Owner: ChatGPT, sequential full-stack lead. Branch: `feature/openai-lead-development`. Verified parent of this work: `b91cd1ec210bab4cb258b6263ed3ba23283184d4`. Verify the live branch HEAD after commit. Cursor/Grok `dev/cursor-grok-cd001`, integration, frozen and Instant branches untouched.

## Current director verdict
The director rejected the Keyholder 1.0 encounter as boring: unconvincing key sounds, predictable threat, disconnected Q transition, unreactive civilians and mechanical key matching. Do not resume expansion of the unproven 8×12 procedural floor system or claim that it is an approved finished campaign.

## Keyholder 2.0: one authored playable encounter
- Title Campaign 3 now opens `/keyholder.html?showcase=1`. Old procedural testing is still available separately at `/keyholder.html?continue=1`.
- `src/core/keyholder-showcase.mjs` authors a 14.0s test wing with two fresh cut-profile keys, three original civilian atlases and one registered entity-nurse. Events at 3.15s distant impact, 5.4s uneasy footsteps, 6.95s survivor hesitation, 7.85s panic, 10.2s sprint, 11.35s near threshold and 12.6s last chance. Deterministic stop/accelerate movement uses the original walking sprites; no new crouch/crawl assets. all 3 rescues satisfy the showcase objective.
- `src/core/keyholder-route.mjs` accepts optional `showcase:true`, exposes stage/beat events, retains original 96-floor route when false and permits a one-encounter finish. A late but successful seal can take a recorded external impact; failure has a 1.1s view of the rushing entity before the result card.
- `src/art/keyholder-physical.mjs` exposes physical fanned-key, drag/drop tolerance and deterministic torque/detent calculations.
- `src/art/keyholder-play.mjs` and `keyholder.html`: loose overlapping keyring; drag a chosen key to the actual slot, then turn with continuous rightward motion and tactile resistance. Keyboard/tap-and-seat alternative preserved. Q now pivots the visual surfaces like a head turn, not a horizontal app slide. Boarded civilians remain visible inside the elevator; the third hesitates then accelerates as panic grows. During showcase the threat HUD deliberately avoids giving away precise distance. Procedural footsteps and lock resistance are dynamically layered with existing recorded civilian plea and impact WAV. Headphone balance not yet approved.
- Corrected physically important bugs from earlier iterations: no blank key rack (registered shift-id), no obsolete /art/halls paths; optional director-unapproved Keyhole photo ZIP remains separate, with graceful fallback. Dynamic floor-number overlay not baked into art; no clipboard/intercom.
- `src/art/title-screen.mjs` launches the showcase by default. New tests include source-based input/drag-seating, pure scripted stage/failure/rescue, and updated actual drawShift mock DOM. `npm run test:keyholder` includes these.

## Verification distinction
- Direct V8 execution of the fetched **updated** route plus preexisting Keyholder route test: 3,781 source assertions including 96 generated and 96 cleared non-showcase floors; new showcase tests and core interaction cases passed.
- Executed the **real** updated playable adapter in a controlled DOM and verified keyring has 5 visible keys, drag first key to lock, clockwise rotation, Q turn without reset, and manual seal. Code syntax on modified JS passed.
- Not run in this chat: full checkout `npm run test:keyholder`, mutations/campaign tests, Vite production build, actual photographic Chromium UI, touch on phone, headphone audio and director feel/acceptance. No public deploy. Do not report this as director-approved tension/sound.

## Preserve
Campaign 1 15×12 Nightmare/Classic; Campaign 2 8×12; Casual 10×12; Candidate 02 approved 27-slot spatial cabin; hidden passenger identities; CD001 immutable; frozen/Instant/pinned releases; original mutation catalog with only Cyclops of 8 recent experimental overlays director-approved. No new paid generator credits or new sprite atlas work.

## Next local verification
From the repo root: `git pull --ff-only`; `npm run test:keyholder`; `npm run test:mutations`; `npm run test:campaigns`; `npm run build`; `npm run dev`. Play `http://localhost:5173/keyholder.html?showcase=1&seed=314159`. Inspect left-to-right keyring, finger drag, clockwise lock, continuous Q pivot, late civilian movement and end outcomes with headphones. Original 96-floor procedural test remains `?continue=1`. Use screenshot/video findings to author the next visual/audio correction; do not deploy without separate director authorization.

Regression correction before commit: existing procedural model tests permit programmatic closure while keys are in view, so the new front-facing close gate is showcase-only. A showcase breach can force the hallway view even after phase=failed, ensuring its cinematic death shot is visible. Both corrected cases passed direct source assertions.
