# Milestone 01 — checkpoint

## Completed
- Repository access verified; development branch created.
- Engine-agnostic, browser-compatible JavaScript session module for deterministic threshold, encounters, camera timing, passenger persistence and initial quarantine logic.
- Pure-function encounter generator and fairness validation; seeded stage configuration.
- Automated assertions executed on the same function bodies serialized into the committed source: 12 test groups, 10,000 generated encounters.

## Current implementation decisions (provisional)
- Ten-stage initial slice, 15 slots. Human / hostile / mimic identity separated from appearance. Stage number increments while displayed floor counts down.
- Integer milliseconds, event-based simulation independent of visual rendering. Door opening 500 ms; closing 350 ms; ties favor completed latch. Descent 6 s; turn 550 ms; forced return begins 650 ms before arrival.
- Mimic persistent clue becomes available 1.8 s after latch; 30% brownout is atmospheric rather than required for discovery. Select one passenger in rear view, toggle to cancel; eject on arrival before opening. Unresolved mimic fails after one further descent or at contaminated extraction. These are tuning scaffolds, not final difficulty.
- Web-first pure simulation module can be connected to a Three.js rendering adapter or ported into Godot; final renderer has not been chosen. No browser build or art approved yet.
- The core generator produces broadly fair closure gaps, but does not yet validate visual legibility, multiple simultaneous mimic purge feasibility, or nuanced rescue tradeoffs. Fixed 15-person capacity needs longer-run checkpoint design. Immediate mimic-overflow failure is a provisional anti-exploit rule, not a final design.
- Current world-coordinate data is illustrative; art/render adapter will synchronize crossing positions and physical doors. Debug snapshots expose identity intentionally for tests; never use debug mode in player view.

## Next development checkpoint
Implement a dedicated visual-first browser slice: coherent 3D cabin and corridor, physical door windows, textured surfaces, fixtures, ambient/emergency illumination, native-resolution minimal controls and smooth camera swivel. Then integrate original readable passenger art, spatial audio, simulation adapter, mobile controls and accessibility. Test in real browser at phone and desktop dimensions; tune with screenshots and complete playthroughs. Do not deploy a placeholder art scene as the quality milestone.

## Verification
Run `npm test` with Node.js 20+. No dependencies. The initial test suite is not a browser or visual test; Vercel account access confirmed but no deployment created because there is no player-facing build yet.
