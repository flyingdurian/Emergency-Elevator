# Emergency Elevator — ACTIVE_CHECKPOINT (2026-12-27)

Branch: feature/openai-lead-development. Source HEAD before this slice: 3a392f06f751f2a08f1fbe5a7b021b06293393ba. Check live HEAD after integration. Current holder: ChatGPT sequential full-stack lead.

## Current milestone: Campaign 3 — KEYHOLDER
Director chose a key-operated campaign rather than Quarantine's roll-up blast doors. Implemented an isolated experimental playable route (8 procedural levels x 12 stops), with key/shift-card matching, hold-to-insert, drag-to-turn, Q/swipe camera turning, persistent progress when looking back, dynamic boarding and civilian panic, audible approaching threats, audible/visual jams, occasional stiff-turn and relay faults, seal/depart, breach loss and independent local save.

New modules and routes: src/core/keyholder-route.mjs; src/art/keyholder-play.mjs; keyholder.html; vite.config.mjs. Title-screen includes Campaign 3 button. Existing walking sprite compositor, hall plates, photographic side plate and panic voice are reused. Mechanical sound and heartbeat use WebAudio. No new character sheet or paid generator needed. Tests: tests/keyholder-route.test.mjs and tests/keyholder-contract.test.mjs, package script test:keyholder.
Director approved ONLY Cyclops among eight new mutations. src/core/mutation-catalog.mjs now excludes seven rejected procedural variants from random encounters without deleting the review material; mutation test updated.

Full spec and test instructions: docs/CAMPAIGN_03_KEYHOLDER.md. Quarantine blast-door concept shelved in docs/MILESTONE_03.md.

## Verification
- Direct source execution of the Keyholder route test: 2,973 assertions passed, including 96 stages and 96 simulated successful floor clears. This is not a full local Node run.
- 2,392-seed mutation audit: only Cyclops of the eight new variants spawned; no rejected IDs selected.
- Keyholder JavaScript source syntax checked. Not verified: complete repository suite, Vite build, real browser cast/compositor, mobile hold/turn, sound mix, aesthetic quality and director approval.
- No deployments. Public playtest remains unchanged.

## Preservation
Candidate 02 27-slot approved geometry, Campaign 1 Nightmare/Classic 15x12, Campaign 2 8x12, Casual 10x12, art, original CD001, hidden natures, pinned/frozen and Instant branches untouched. Previous separate Casual Continue patch unintegrated.

## Next
Pull current feature/openai-lead-development. Run npm ci, npm run test:keyholder, npm run test:mutations, existing Campaign 1/2 and Casual tests, npm run build, npm run dev. Open http://localhost:5173/keyholder.html?level=1&stage=1&seed=314159 and validate mechanics, time-to-clear, camera, panic, audio and art. Resolve visual/gameplay defects on director evidence. No deployment unless individually authorized.
