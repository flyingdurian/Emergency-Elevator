# Emergency Elevator — ACTIVE_CHECKPOINT (2026-12-17 PST)
Branch `dev/milestone-01-foundation`. Follow AGENTS.md. Frozen Director01 1778187 and Candidate01 713abb7 unchanged; Instant separate. No authorized deployment this activation.

## Director's exact 27-person cabin remains locked
The director-submitted 27-slot JSON/backplate `cabin_backplate_gemini.webp` remain default Candidate02; no rear cabin placements, lights, sprites, hit regions, deadline or gate were altered. Source photo and saved JSON immutable.

## Director correction: replace the WRONG control panel strips
After screenshot of previous `b259bd5` commit, director rejected the upper/lower warped steel bands. The *actual photographic overlay panel* must be taller, cover the original painted upper intercom and bottom door hardware, with the compact buttons unchanged.
- `src/art/modular-control-panel.mjs` removes `housingExtension` and its independent rectangular strips. Instead builds ONE taller photograph from the registered original `control-plate-cd001.webp` using five vertical slices within ONE offscreen photograph: actual photographed top grille/header, stretched middle photographed steel, original central button assembly unchanged at original local y400..736, extended photographed blank lower steel, original lower fastening edge at bottom. The assembled photo is projectively warped as ONE plate and ONE shadow contour. Original central button images, size, source coordinates and `modularPanelHit` inverse mapping remain unchanged.
- Its outer quad reaches approx Y14–92 (top) and Y740–793 (bottom) in 1672×941 space, covering the old painted hardware without separate add-on boxes. This needs visual approval in next human playtest; do not start another speculative iterative screenshot cycle.

## Material CD001 and Part 4 progress
- `src/art/front-compositor.mjs` now auto-loads the already-authored pixel-registered businessman open/half/closed blink and concern facial states using existing `buildBusinessmanPilot` for the playable character renderer. Previously confined to developer review. Uses a safe original-art fallback if strict source pixel validation fails. This is ONE genuinely authored native identity's expressions, not a claim of all-role coverage. Review `inspect().authoredBlinkReady` and `authoredReactionError` when needed; do not retry/rebuild each frame.
- `src/core/public-mirror-evidence.mjs` and `src/core/session.mjs` make corner-mirror discrepancy a functional witness-memory: an actor's *already visibly seen* rear-view clue persists in the front-facing mirror after turning back, rather than disappearing as soon as the player faces front. Only store a nonzero mask after actual rear view, visible clue and no obscuring blink; no hidden nature, false auto-reveals or gameplay deadline changes. Evidence resets each stage and on ejection. Existing mirror renderer consumes the recorded public `mirrorMutationMask`.
- All previous jam recovery, audible mimic/witness responses, Part4 watcher and mutation behavior are preserved. No new assets or capacity changes; no new release deployment.

## Focused verification only
- New unit `tests/public-mirror-evidence.test.mjs` checks visible/no-blink condition, persistent reflected evidence, suppressed unseen masks and reset. Existing `tests/cd001-director-panel-part4.test.mjs` updated to check outer photo bounds and center target conservation. Both are in existing `package.json` unit script.
- Focused JavaScript source checks PASSED on 2026-12-17 PST: all four changed runtime modules compiled; seven targeted assertions passed, including one-piece photo (no strips), outer coverage, unchanged two button hits, no premature reflection evidence, persistent public memory and businessman pilot wired. This is NOT browser pixel inspection or a release gate. Broad ten-landing or screenshot iterations are NOT approved. Any CI result must be reported accurately. Previously published Vercel Candidate02 remains immutable build at commit 42c3e2b and does not contain this batch.

## Forward roadmap
Expand genuinely authored face art across roles, make public mimic behavior causally believable, flesh out consequential mechanical faults and Part4 creature interactions. Work in substantial compatible batches; do not loop on approved cabin composition or deployment policy. Recommended Medium effort for normal development.
