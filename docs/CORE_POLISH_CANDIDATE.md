# Core Polish Candidate A — director-approved direction (2026-12-28)

**Branch:** `feature/openai-core-polish-candidate` based on `e1d86f10c87a25212612757334ea7d50faacf99e`. **Status:** first correction slice, not a released or visually approved candidate. Campaign X · Keyholder is shelved. Campaign 3 remains unassigned.

## Simple before / after — what the eventual player should experience

| Moment in the original elevator | Today / observed risks | Candidate target (NOT implemented yet) |
| --- | --- | --- |
| Door opens into a dark hall | Fixed arrival schedule can feel like characters walk in isolation. | Existing hall and 8-frame walking sprites; distinct footfalls, overlap and believable hesitation. |
| A waiting civilian hears danger | Almost all 27 roles lack accepted authored panic/distress sheets (Patient is the reference). | Existing role-specific native reactions where approved; carefully chosen additional authored sheets, no detached generic procedural arms. |
| A hostile reaches the glass | Contact, retreat and crowd reactions risk feeling disconnected. | Physical impact and glass movement synchronized to exact sprite contact; ground positions preserved, no rubber banding. |
| Doors seal; player turns into cabin | Identity-neutral inspection cues, 27 seats and mirror exist but require playback quality. | Same 27-seat geometry and five-second inspection, visually legible reveal without secret truth leakage. |
| A mutation emerges from the dark | Catalog diversity and automated fit are not the same as excellent visual attachment. | Natural blend on the original walk frames, calibrated by role, approved examples only. |
| Next landing / continue | Shared Campaign 1/2 best scores and ambiguous saves could cross-contaminate. | Separate campaign records, correct continuation, no redesign or extra buttons. **Implemented in slice 1.** |

## Actual visual reference, not a generated concept
Open `/dev/core-quality-board.html` using `npm run dev`. It renders **real installed character sprites with the same character compositor used by gameplay** (unapproved local browser auditions disabled), has an eight-frame filmstrip, can toggle a catalog mutation and dim-hall treatment, and marks absent accepted reaction sheets. The hallway is the installed patient-ward plate; the board is a composition review, **not an actual live encounter screenshot**.

Suggested director review pairings: Patient with authored distress; Nurse with hostile/scratch/impact banks; Retiree and Salaryman for missing distress; Doctor + Cyclops under both lighting modes. Look for feet, alpha fringe, face placement, neck seam and preserved garment. Rejected procedural distress and seven rejected experimental mutations must remain disabled.

## Scope and non-negotiables
- Preserve the existing original core loop: **open, observe, rescue, close/hold/reopen, descend, inspect, eject only on visible evidence**.
- Preserve 27-slot director geometry, existing registered photographic plates / door and glass layers, player floor-number overlay, panic and anti-turtle fairness, lighting/reveal timing, extraction rules, hidden natures, Candidate 02 and frozen releases.
- Campaign 1 (15×12), Campaign 2 (8×12), Casual (10×12) retain their own purposes. Classic has no mimics, Nightmare includes cabin inspection, Casual has longer/safer boarding and automatic departure.
- Do not replace approved art or regenerate all characters. Distress additions require independent role-matched authored source sheets, director visual approval and manifest promotion. Patient reaction remains benchmark.
- No paid Runway/Higgsfield generations in this candidate without new per-batch approval. No auto-deploy or public production branch edits.

## Implementation slice 1
- Version 2 campaign-aware saves and progression preserve legacy v1 Campaign 1 data; ensure Campaign 2 and Casual never overwrite or resume Campaign 1. Source controls and main game paths wired.
- Landing and Keyholder experiment labels changed to Campaign X, freeing Campaign 3 without deleting code.
- Read-only Director Core Quality Board for actual sprites and mutations.
- SHA/bytes/manifest asset preflight plus campaign-state isolation regression added to core/campaign test scripts. **Full Node/Playwright/build and visual-listening QA still pending.**

## Acceptance before candidate playthrough
1. No missing required registered assets; all 27 civilians and 20 entity definitions resolve (painted doll uses an acknowledged derived asset).
2. `npm test`, `npm run test:campaigns`, `npm run test:mutations`, `npm run build` green; focused desktop and portrait smoke evidence, no console errors.
3. Representative authored animation/presentation comparison **before and after**: waiting civilian, patient distress, glass contact hostile, retreat, boarding, inspection mimic. No secret identity leak or unfair early cue.
4. Director playtests one contiguous 12-stop route on Campaign 1 plus shorter Campaign 2 / Casual samples with sound on.
5. Director approves visual/audio feel separately; a passing unit test is not artistic signoff.

**Planning:** target two additional substantive development activations after the initial slice to assemble a local playable Core Polish Candidate; a third if real browser, native art or sound defects require rework. This is a planning scope, not a promise of QA success.

## Activation 2 (2026-12-28) — continuity rather than more mechanics
- Preserved all existing creatures and boarding deadlines after testing 20 root-motion profiles and both board-to-cabin projection paths; no evidence justified changing the schedules.
- Fixed an observed wiring problem: for most civilians without authored distress sheets, the game suppressed both door-knock sound and registered leaf vibration. The same event now drives bounded identity-neutral barrier motion and sound while the actor is visibly waiting, without manufacturing a new body animation.
- Added actual native walking/impact/scratch/distress selection, 8-frame comparison, anatomical anchor overlays, registered mutation bitmap bounding overlay and neutral matte view to `/dev/core-quality-board.html`. Rejected source art remains excluded. See `docs/CORE_POLISH_VISUAL_REVIEW.md`.
- A2 test module `tests/core-polish-contact.test.mjs` (6,167 source assertions passed), npm `test:polish`. Browser, Node suite and art approval pending; the Candidate A gate is the *next activation*, not this one.

## Activation 3 — Local Candidate A validation (2026-12-28)

**Candidate A is locally runnable and technically verified, but not publicly deployed or creative-approved.** Reproducible `npm ci`, source asset SHA audit, polish/campaign/mutation regression, complete `npm test`, Vite build and 8-scene **real Chrome** smoke pass. QA includes Campaign1, Campaign2, Casual and mobile portrait with active director-approved 27-slot setting, and an actual CD001 Heavy-entity sealed-door punch/contact/retreat sequence with a Patient waiting. Browser has no missing-asset/page JavaScript errors in these captures. Vite's developer art board is bundled into production preview rather than falling back to the title. Normal campaigns/geometry/camera movement and art files were not changed.

**Limits:** This is not a manual complete 12-stop run, an audio mastering assessment, or sign-off for every art/mutation animation. The legacy Playwright CLI stalled in Ubuntu 26.04 even with Chrome available; the new `npm run test:core-browser` directly launches Chrome and is green. Director's next action is local playtest using `docs/CORE_POLISH_CANDIDATE_A_PLAYTEST.md` followed by precise feedback. No public deployment authorized.
