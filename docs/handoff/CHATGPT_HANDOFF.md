# ChatGPT handoff — Keyholder correction after first director log

Repo `flyingdurian/Emergency-Elevator`; development branch `feature/openai-lead-development`. Parent of this corrective slice: `cee47d9e2173f5e354ca88baa18d9c42ad1c0ba3`; verify live HEAD after commit.

Read `AGENTS.md`, `ACTIVE_CHECKPOINT.md`, `docs/handoff/JOINT_WORKFLOW.md`, `docs/handoff/WORK_BOARD.md`, `docs/CAMPAIGN_03_KEYHOLDER.md`.

The director's first local checkout test log verified that `npm run test:keyholder` and `npm run build` passed. `npm ci` failed due to absent package-lock; use `npm install`. Mutation matrix test failed `chestFlow(0,1)` because blood flow started with a +420ms offset, contrary to its zero-time requirement. That helper has been corrected and a standalone regression test added. Do not claim the full mutation suite passes until it is rerun on a full checkout.

Keyholder source audit fixed: panic/visual acceleration timing (61 of 96 seeded landings now affect late walkers), step/hostile auditory direction and metallic timbre, paused key-operation exploit, and rescue abandonment being consequence-free. A bounded rescue-pressure counter is saved and reduces future threat arrival margins when quotas are missed; normal rescue reduces it. Model tests executed directly with fetched source passed 3,726 assertions. Full browser interactions and build after this pass not run.

Test on director's checkout: `git pull --ff-only`; `npm install`; `npm run test:keyholder`; `npm run test:mutations`; `npm run test:campaigns`; `npm run build`; `npm run dev`. Play `http://localhost:5173/keyholder.html?level=1&stage=1&seed=314159`, including Q, mouse/phone swipe, held insertion, rotary turn, panic boarding, emergency sealing and pause.

No deployment. Preserve 27-slot Candidate 02 geometry, campaigns 1/2/Casual, approved Cyclops-only amongst 8 new effects, all original art/asset systems, frozen/Instant builds, CD001, and public playtest. Previous uncommitted Casual Continue patch not part of this work.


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


## Keyhole environment and blank keys fix, 2026-12-27
The director rejected generic Keyholder environment concepts and demanded a distinctive new photo plate, no clipboard/intercom, and the old live floor-number system retained. New custom environment pack has genuine alpha through the doorway, independent door leaves, matching right-side wall and blank top digital recess. **The PNG/WEBP files are distributed in a separate local ZIP, NOT present in the GitHub source commit.** The code selects them via `/art/keyholder/manifest.json` only when installed, otherwise correctly uses the original art fallback without a startup crash. It does not change Candidate 02 or other campaigns.
The director's screenshot with empty key rack was a genuine programming failure: the code used `dom.shiftId` rather than the registered `dom['shift-id']`, causing `drawShift` to throw before displaying keys. Corrected and tested the actual drawShift with fake DOM; five keys, two shift cuts and correct header now appear. Tests forbid any future undefined dom.property lookups.
`npm run test:keyholder` now includes DOM rendering and optional photo-manifest tests. Source-level tests passed; full browser on actual art and user machine remains pending. Do not claim complete integration until the art ZIP is copied and a rendered screenshot inspected. No deploy.
