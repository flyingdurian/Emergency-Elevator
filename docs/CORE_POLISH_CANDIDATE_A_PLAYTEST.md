# Emergency Elevator — Core Polish Candidate A (local-only)

**Status:** Source-verified and browser-startup verified; **NOT** director visually or acoustically approved. **No deployment.** Campaign X Keyholder remains archived and Campaign 3 is unassigned.

## What is different from the director's original game?
This is a small corrective candidate, **not a new gameplay formula**. All Campaign 1/2/Casual schedules, native art, core mutation selection, 27-seat cabin framing and floor-number overlay are preserved. An existing, public-identity-neutral scheduled knock now makes the **actual glass/door** respond even if that civilian has no approved arm-expression sheet; opening and closing control interactions unchanged. Assets remain the originals; no generic animation substituted.

## Run on the director's computer
```sh
git switch feature/openai-core-polish-candidate
git pull --ff-only
npm ci
npm run audit:core-assets
npm run test:polish
npm run test:campaigns
npm run test:mutations
npm test
npm run build
npm run dev
```
Open **http://localhost:5173/** and choose Campaign 1, Campaign 2 or Casual. These are the **actual campaign pages**, not a standalone Keyholder prototype.

**Art review:** http://localhost:5173/dev/core-quality-board.html — actual installed Nurse impact/scratch, Patient distress, Retiree walk, Doctor + approved Cyclops, 8-frame strips, dim/steady/flat matte inspection. Board **does not** replace gameplay.

**Focused review routes (same original game):**
- Patient — http://localhost:5173/?cast=supernatural&candidate=02&scenario=door-test&role=patient&play=1
- Nurse hostile — http://localhost:5173/?cast=supernatural&candidate=02&scenario=door-test&role=nurse&hostile=1&play=1
- Entity-heavy retreat and civilian together — http://localhost:5173/?cast=supernatural&candidate=02&scenario=cd001-retreat&play=1

Wait for the **Start** button on any device; click to unlock sound. Use the existing in-game Close / door controls, wait for contact, then observe the sound and glass/door response, retreat and boarding. Debug scenarios are for focused inspection; your primary playthrough should be a normal Campaign 1 Nightmare route.

## Director-specific visual/audio checks
1. Patient: hand/plea frames sync with knocks, green-key edges disappear, original skin/garment and floor grounding remain intact.
2. Retiree/other civilians without authored distress: door and glass react to audible knock but arms should **not** counterfeit the Patient animation.
3. Nurse / entity-heavy: genuine registered hostile contact, glass/leaf collision, no positional rubber-band on retreat, no unfair early cue.
4. Walk into cabin: coherent threshold projection, feet, illumination and 27-slot inspection; no hidden-nature reveal before public signal.
5. Doctor + Cyclops in Quality Board: face anchors across all 8 frames and under normal/low lighting; green fringe and false face positions are grounds for revision.
6. Mobile portrait: real touch controls, hardware buttons, heartbeat indicator, dynamic floor number and playable canvas.
7. With headphones: footsteps, danger approach, knock impact and door latch feel distinct, appropriately spatialized, and neither too quiet nor excessively repetitive.

## Technical QA evidence and exact limits
- Real isolated checkout of `feature/openai-core-polish-candidate`, Linux Node24 and Chrome159. `npm ci` PASS; source asset SHA/size audit PASS; `npm run test:polish`, `npm run test:campaigns`, `npm run test:mutations`, complete `npm test`, `npm run build` PASS; `npm run test:core-browser` PASS in **8 initial-scene real Chrome smoke checks** (Chrome path supplied through `EE_CHROME`).
- Production build now actually includes the Core Character Quality Board; no reported 404/page errors in those Chrome scenes; no reported browser console errors. Vite's main chunk size warning is nonfatal.
- **Not yet validated:** a complete manually played 12-stop campaign with sound, every reaction variant (one real Heavy entity punch/contact/retreat sequence was checked), native mobile hardware sensors or subjective cinematic quality. Existing `npm run test:browser` Playwright CLI stalled on the isolated Linux desktop and is not counted as passing. The separate `test:core-browser` programmatic Chrome gate is reproducible.
- Chrome screenshot captures are generated locally with `EE_CAPTURE=1 EE_CHROME=/path/to/chrome npm run test:core-browser` and stored in `review-captures/core-polish-a/`; they are not uploaded to public storage. If you use Windows Playwright normally, `npx playwright install chromium` once can supply the managed browser.


**Additional focused real-play verification:** A dedicated `cd001-retreat` capture did reach the correct **`cd001-review-hostile` Heavy entity**, sealed-door contact (~3.8s), and its first retreat (~9s), while the Patient remained waiting. The WebAudio instrumentation reported 4 punch cues, 3 civilian knocks and 2 pleas with no JS/network errors. The pre-existing link initially selected a random candidate encounter; Activation 3 fixed the debug-only route, not campaign generation. The eight-scene repeatable Chrome gate includes an assertion for this explicit identity and actual contact → retreat sound sequence.

**No Vercel deploy, no Pages publish, no new paid asset generation, no promoted artist sign-off.**
