# Emergency Elevator — Work board (2026-12-28, A3)

**Single writer:** ChatGPT on `feature/openai-core-polish-candidate`, from `ecf5894e722b42b54f4373754194cf5e6043f2c8`. Original lead, integration, Cursor/Grok, frozen, Instant and deployed playtest untouched. No deploy. Keyholder remains **Campaign X, shelved**, Campaign 3 vacant.

**A3 correction scope:** Fix stale scheduled mimic test expected to die at stage2 (correctly waits to final chance), eager DOM canvas import in uncanny rig, stale head-tracking watcher size assertion. Bundle real Core Quality Board in Vite production build. Expose visible Start gate for explicitly requested Patient/Nurse/retreat scenarios in mobile/desktop; unchanged real Campaign 1/2/Casual. Commit deterministic `package-lock.json` to restore `npm ci`. Add `test:core-browser` real Chrome 8-scene smoke.

**Verified actual checkout:** Node24, Chrome159, `npm ci`, asset audit, polish, campaign, mutation, full npm test, Vite build and new 8-scene Chrome smoke all green. Model visually inspected real Patient, portrait, Nurse and Doctor/Cyclops screenshots. No missing registered assets, no JS errors or asset-request errors in sampled scenes. Legacy Playwright CLI hangs on Ubuntu26, **not passing**. Startup smoke cannot replace full 12-stop game/audio judgment.

**Next:** Director local playtest Candidate A per `docs/CORE_POLISH_CANDIDATE_A_PLAYTEST.md`; revise real issues with contact sound/retreat and mobile input only if observed. No automatic deployment.


**Additional real browser gate:** original CD001 scenario was being shadowed by Candidate02 default; fixed debug-specific routing and actually observed CD001 Heavy entity contact then retreat with its Patient; punch/knock/plea audio counters and no page errors. Programmatic Chrome QA now asserts named fixture, real sealed contact and retreat. No gameplay encounter scheduling changed.
