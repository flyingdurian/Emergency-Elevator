# Emergency Elevator — ACTIVE_CHECKPOINT (2026-12-27)

Branch: `feature/openai-lead-development`. Prior verified HEAD: `cee47d9e2173f5e354ca88baa18d9c42ad1c0ba3`. Fetch the live HEAD after this corrective commit. Current holder: ChatGPT sequential full-stack lead. Cursor/Grok and integration branches untouched.

## Campaign 3: Keyholder corrective pass
The first director-provided Windows terminal log shows: `npm run test:keyholder` PASSED, `npm run build` PASSED (nonfatal bundle-size warning), `npm ci` FAILED (repository has no package-lock), and `npm run test:mutations` FAILED at `chestFlow(0,1)`.

Changed in this pass:
- `src/art/mutation-material-motion.mjs`: remove premature chest-blood offset; flow starts at zero. New `tests/chest-flow-initial.test.mjs` added ahead of mutation suite.
- `src/core/keyholder-route.mjs`: panic audible while civilians still walk on 61/96 seeded landings rather than 4/96; continuous before/after panic walk interpolation. Missed rescue quotas accumulate bounded rescue pressure on future threat timing; meeting quota reduces pressure, emergency departure remains possible.
- `src/art/keyholder-play.mjs`: uses corrected walking interpolation, exposes rescue pressure and warning, persists penalty in own save, gates all key/camera/door actions while paused, changes hostile footstep volume/filter/stereo with proximity/look direction and adds synthesized metallic rattles to lock/jam/seal.
- `keyholder.html`: fifth status meter, updated input/fairness instructions.
- `tests/keyholder-route.test.mjs`, `tests/keyholder-contract.test.mjs`: add panic continuity, fair pressure, and pause/input/save checks.
- `package.json`: targeted chest regression, `npm run test:campaigns`.
- `docs/CAMPAIGN_03_KEYHOLDER.md` and two handoff docs: correct installation instructions (`npm install`, not `npm ci`) and evidence.

## Verification and outstanding gates
Direct V8 execution of the staged Keyholder source/test passed 3,726 assertions, including 96 generated and 96 cleared landings, panic interpolation, pressure limits and wrong-key/relay behaviour. Chest-flow source check passed age=0 (all lengths zero), fully revealed flow and hidden progress. JS source syntax checked on affected modules. The director's prior real checkout build and Keyholder tests passed BEFORE this corrective change. `npm run test:mutations`, `npm run test:campaigns`, Vite production build, browser gameplay/art and actual sound/touch remain unverified AFTER this corrective commit. Don't claim director approval or release readiness.

Preserve Candidate 02 director-approved 27 seats, Campaign 1 15x12 Nightmare/Classic, Campaign 2 8x12, Casual 10x12, CD001, pinned/frozen/Instant branches, hidden identities, existing art and public deployment. Only Cyclops of eight new mutation variants approved; seven excluded from game selection. Earlier separate Casual Continue patch remains unintegrated. No deployment.

## Next
Director local run: `git pull --ff-only`, `npm install` (NOT `npm ci`, no lockfile committed), `npm run test:keyholder`, `npm run test:mutations`, `npm run test:campaigns`, `npm run build`, `npm run dev`. Play `http://localhost:5173/keyholder.html?level=1&stage=1&seed=314159`. Inspect key legibility, real atlas mapping, 5–7 second physical operation, camera turn, threat timing, panic voices, sound direction, rescue pressure and mobile interactions. Update bugs from concrete screenshots/reports; do not deploy without separate director authorization.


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


## KEYHOLE visual/gameplay recovery, 2026-12-27
Director rejected prior generic environment images and asked for a distinct Keyhole/Keyholder elevator environment: NO clipboard, NO intercom, and a permanently dynamic floor-number overlay rather than text baked into the image.

A campaign-only asset pack has been generated and layer-registered locally, distributed separately from the GitHub commit at `Emergency-Elevator-Keyhole-Environment-Pack.zip`. It is **not yet committed as binary assets on GitHub**, so pulling this branch alone will preserve the existing photographic fallback until the pack is copied into `public/art/keyholder/`. The pack contains a 1672×941 burgundy enamel/brass photo master with an actual transparent doorway, independent left/right door leaves, a matching right-hand keyed control wall, blank top floor-display recess and JSON aperture/display registration. No clipboard/intercom/numbers in the master. Director approval of the new plate is still pending.
- New `src/art/keyhole-plate.mjs`: strict manifest validation, four-image preflight, safe missing-art fallback, floorNumber 96→1 and normalized registration coordinates.
- `src/art/keyholder-play.mjs` uses the custom plate only when all binary assets are present; existing art/other campaigns remain untouched. It overlays a **live** cabin floor number that updates on every landing and Resume.
- `keyholder.html`: Keyhole photo, door, side wall and dynamic indicator registered by CSS variables; replaces paper-looking shift clipboard with an engraved metal-style instruction surface.
- **CRITICAL GAMEPLAY ROOT CAUSE:** `drawShift()` referenced nonexistent `dom.shiftId`; DOM had registered `dom['shift-id']`. This threw during first `updateUi(true)`, leaving the five key buttons and required reference cuts blank (exactly the director's screenshot). Corrected the binding and added `tests/keyholder-dom-render.test.mjs`, which executes the real function against a controlled DOM and proves two sequence cuts and five enabled rack keys display. `tests/keyholder-contract.test.mjs` now rejects *all* unregistered dot-style DOM bindings.
- `tests/keyhole-plate.test.mjs` covers photo manifest, missing-art fallback, four valid paths and dynamic floor progression. Both new regressions are included in `npm run test:keyholder`.
Source-only direct execution: 5 real keys, 2 target keys and correct SHIFT 01 / 01 header rendered; 9 photo registry assertions passed. Synthetic photo compositing validated alpha hole, door layers and live (non-baked) display. Full checkout Vite/browser/play/touch/audio verification **still pending**; director quality approval not claimed.
No deployment, no changes to frozen/Instant, Candidate 02, Campaign 1/2 or Casual. Next: apply separately delivered Keyhole art ZIP, pull latest branch, run `npm run test:keyholder`, `npm run test:mutations`, `npm run test:campaigns`, `npm run build`, `npm run dev`. Play `/keyholder.html?level=1&stage=1&seed=314159`; inspect whether the key rack appears and new plate masks/doors align. Then tune visually from screenshots.
