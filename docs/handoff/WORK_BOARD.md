# Work board — sequential full-stack handoff

Current holder: ChatGPT. Development branch: `feature/openai-lead-development`. Before correction: `cee47d9e2173f5e354ca88baa18d9c42ad1c0ba3`. Verify current GitHub HEAD after this commit. No parallel writer on this branch. Source Cursor/Grok `dev/cursor-grok-cd001`, integration, frozen and Instant unchanged.

## Corrective pass: director's first Keyholder test log
Observed on director Windows Node 24 at cee47d9:
- Keyholder route/contract tests PASS.
- Vite build PASS (index and Keyholder; warning only about large main chunk).
- `npm ci` FAIL because no project lockfile exists; corrected next command to `npm install`.
- `test:mutations` FAIL `chestFlow(0,1)` in mutation matrix test. Fixed source time offset rather than loosening assertion.

Actual code changed:
- `src/art/mutation-material-motion.mjs`: chest-flow zero-time fix.
- `tests/chest-flow-initial.test.mjs`: new regression for initial zero, later flow, hidden reveal.
- `src/core/keyholder-route.mjs`: meaningful timed panic, continuous accelerated walks, limited escalating consequences for missed rescue quota.
- `src/art/keyholder-play.mjs`: paused input gate, accurate motion, rescue pressure save/display, directionally filtered threat audio and metallic transients.
- `keyholder.html`: pressure dashboard and pause instructions.
- `tests/keyholder-route.test.mjs` and `tests/keyholder-contract.test.mjs`: expanded correctness checks.
- `package.json`: grouped existing Campaign 1/2/Casual tests and targeted chest regression.
- `ACTIVE_CHECKPOINT.md`, `docs/CAMPAIGN_03_KEYHOLDER.md`, `docs/handoff/CHATGPT_HANDOFF.md`, this board: evidence and next workflow.

Direct staged source execution: Keyholder test PASS (3,726 assertions); chest helper PASS at zero/late ages; 61/96 seeded landings have walking civilian panic. Post-correction complete checkout tests, build, UI, and sound still pending. No deploy; director gameplay approval pending.


## 2026-12-27: Keyholder missing-art startup and catalog-count correction

Director screenshot: Keyholder failed with Missing environment /art/halls/maintenance.webp. Actual installed images are registered as /art/maintenance.webp etc. The /art/halls/ paths were obsolete CONTRACT-ONLY references in public/art/manifest.json and were incorrectly hardcoded in the new Keyholder prototype.

New src/art/keyholder-assets.mjs reuses the existing hall-expansion.mjs mergeHallExpansion/selectHall APIs and authoritative public/art/front-registration.json plus public/art/hall-expansion.json. All five logical hall identities and 12 stop choices resolve to installed original or expanded /art/ images. The aliases isolation-wing and utility now resolve correctly.

Keyholder startup validates the actual registered photographic cabin, original two separate door leaf images, and the right interior image, and loads the corresponding registered hallway files. Optional damaged hall art falls back to another loaded registered hall instead of trapping the player on Retry Load.

keyholder.html now overlays the original registered alpha photographic front-cabin.png and left/right door PNGs using dynamically supplied aperture proportions. This restores an important part of original visual continuity, but the prototype's separate key-panel HTML and current Candidate 02 compositor are not yet fully unified and require director visual review.

New tests/keyholder-assets.test.mjs checks all 60 floor/hall assignments, on-disk files, original photos, 18 civilian/hostile atlas roles, and panic audio. It is part of npm run test:keyholder and is meant to catch future missing-art paths before another manual playtest.

Mutation test failure Expected 70 !== 62 arose from a stale hardcoded count in tests/mutation-pace.test.mjs. Corrected to assert 62 original catalog entries preserved plus eight experimental; Cyclops only is live-approved among the new eight. No game mutation selection changed in this pass.

Verified all six distinct selected registered hall files and four required original cabin/door/photo files in the live Git tree; all 18 roles and panic voice are present. Source-level mutation generation assertions passed. Full checkout tests, build and in-browser gameplay after this corrective slice remain pending. Earlier director logs showed Campaign 1/2/Casual tests and Vite build PASS before this fix.

Preserve Candidate 02 director geometry and original compositor, all older campaigns, approval gates, frozen/Instant branches and public playtest. No deployment.

Next local verification: git pull --ff-only; npm run test:keyholder; npm run test:mutations; npm run test:campaigns; npm run build; npm run dev; open http://localhost:5173/keyholder.html?level=1&stage=1&seed=314159.


## 2026-12-27 — Keyhole game screen unblock and registered new art
Director rejected generic art direction, required distinct Keyhole-only plate with live floor display and no clipboard or intercom. A matching burgundy/brass layered photo pack (transparent front shell, two independently moving leaves, right key wall, manifest) is available as an **uncommitted binary ZIP**. No original game or Candidate 02 art was overwritten.
Runtime source committed on ChatGPT branch conditionally selects pack if installed, otherwise preserves original fallback. Root-cause of no gameplay: `dom.shiftId` undefined in `drawShift`; fixed to `dom['shift-id']`. New DOM regression executed the actual drawShift function and verified SHIFT 01 / 01, 2 key-order images and 5 enabled physical keys. New static DOM registry assertion prevents similar errors. Separate photo contract test covers 96→1 overlay, valid layers and missing-art fallback.
Changed: `src/art/keyhole-plate.mjs`, `src/art/keyholder-play.mjs`, `keyholder.html`, `tests/keyholder-dom-render.test.mjs`, `tests/keyhole-plate.test.mjs`, `tests/keyholder-contract.test.mjs`, `package.json`, and docs/checkpoints.
**Pending:** actual ZIP installation into GitHub branch / checkout; browser screenshot of installed photo, full Node suite/build. No deployment; director visual signoff open.
