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
