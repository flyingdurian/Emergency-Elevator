# Emergency Elevator — Cursor / Grok collaborator handoff
**Prepared:** 2026-12-17 PST · **Integration branch:** `dev/milestone-01-foundation`
**Creative director:** ultimate visual/gameplay approval. **Models:** peer developers, neither may rewrite another developer's active branch.

Current rolling status is `ACTIVE_CHECKPOINT.md`. Current ChatGPT resume brief is `docs/handoff/CHATGPT_HANDOFF.md`. Sequential handoff log is `docs/handoff/WORK_BOARD.md`. Sequential workflow is `docs/handoff/JOINT_WORKFLOW.md`. ChatGPT continues in normal ChatGPT chat through the GitHub connector. This 2026-12-17 file remains the original Cursor/Grok intake brief.

## Starting instructions (read in this order)
1. `AGENTS.md` (rules and deployment gate), `ACTIVE_CHECKPOINT.md` (short current status).
2. This handoff.
3. When implementing a specific CD001 task, read *only its relevant sections* from the immutable original CD001 review/creative brief. Avoid loading 2000-line reviews every turn.
4. Check current baseline SHA and test only touched modules. If branch advanced since this handoff, reconcile using PR compare, do not force-push.

## Joint-development protocol (mandatory)
- Cursor/Grok creates `dev/cursor-grok-cd001` **from current `dev/milestone-01-foundation` HEAD**, never directly edits the integration branch. For independent systems, branch further as `feature/cursor-<topic>`. ChatGPT developer uses `feature/openai-<topic>` when both are active. Frozen Director01/ Candidate01 and Instant worktrees must never be edited or rebased.
- One system/file has one active owner. Before editing shared files (`src/core/session.mjs`, `src/art/front-lab.mjs`, `src/art/front-compositor.mjs`, `src/art/modular-control-panel.mjs`, `index.html`), record ownership and base SHA in the PR description. Prefer new independent modules + narrow adapters to minimize conflicts.
- Submit focused pull requests against `dev/milestone-01-foundation`; ONLY a designated integration owner merges after review and targeted test. No silent cherry-picks, no automatic merges, no forced updates. If the base moved, rebase/cherry-pick only owned commits and review the diff; never overwrite the director's files.
- Include in every PR: director requirement ID, starting SHA, changed paths, player-visible effect, source of public vs hidden game information, invariants, testing actually run, visual screenshots if art changed, and outstanding blockers.
- Release is a separate, explicitly authorized manual operation; no Vercel Git auto deployment, no GitHub Pages automatic publication. Do not trigger the 10-landing/full-browser CI for every commit. One focused test/build before integration; full QA only for an approved playable candidate.
- Director's screenshot is evidence, not permission to redesign multiple layers. Don't re-generate their approved art unless directly requested.

## LOCKED — director-approved art and capacity
- The exact director-authored `src/dev/presets/ee-cabin-layout-director-27.json` (27 positions including top-left), and replacement `src/dev/presets/cabin_backplate_gemini.webp`, integrated into `src/art/director27-layout.mjs` and `public/art/interior/director-cabin-27.webp`.
- `candidate02Options()` defaults to 27 with variable occupancy. Explicit `layout=legacy26` retained only for frozen compatibility.
- Do NOT alter slot XY, scale, ordering, row, backplate, hitbox, mimic selection truth, stage deadlines, or frozen builds without documented approval.
- Rear cabin vertical sparse-occupancy presentation already implemented. If visually faulty, fix only with actual playtest proof.

## Immediate CD feedback and work carried out in latest activation
- Previous panel revisions repeatedly enlarged/cropped the metal plate. **Director's latest instruction**: restore the prior *whole photographic panel* and shift the **two original button assemblies DOWN into its existing lower blank area**, not merely stretching more steel; do not change labels/button size. Red/green intercom indicators must remain registered. Source `public/art/control-plate-cd001.webp` is original.
- Existing `src/art/modular-control-panel.mjs` uses projective `panelPoint()` and `modularPanelHit()` so the photographic button assembly and hit mapping MUST move together. Expected source DOOR and DOWN rectangles move by the same constant `BUTTON_DROP=140`, while original intercom region stays fixed.
- Previous `AudioParam` NaN crash fixed using `src/audio/cue-parameters.mjs`, source notes in checkpoint. Must be confirmed in real browser playtest before release; do not reintroduce nested oscillator-frequency pairs into noise filter frequency.
- The current activation also moves controls from footer into the game viewport, adds first-tap highlight / second-tap passenger confirmation for Candidate02, Q + drag/swipe to turn, visible seconds.milliseconds countdown, low-distraction mirror shortcut, bottom-right heartbeat HUD, and a clickable clipboard-style game help dialog. **Inspect the final committed source/checkpoint and verify functionality, not just this plan.**
- In scheduled Candidate02, missing an early flicker should NOT immediately fail the player: the final descent's `scheduledFlicker()` is guaranteed, with final-stage extraction still rejecting any retained mimic. Legacy urgent-inspection rules remain unchanged. Standard mimic clues include persistent mutations/observed mirror memory; develop at least two additional **fair, visibly observable** cues without truth leaks.

## Remaining director gameplay requirements (not assumed implemented)
- **Mobile portrait:** a true vertically composed scene (not a stretched or cropped 16:9 cabin) with relocated mirror/panel, safe finger hit areas and director-adjustable mobile plate/controls. Current portrait HUD may be vertically stacked, but this is NOT an approved native portrait camera. Propose a dev-only portrait tuner / mapping preset, with source-alpha face target verification, before changing any art composition.
- **Phone tilt:** gently weave the *presentation camera* using motion permissions, with clamped transform and corresponding pointer ray mapping; fallback/no motion if denied. Do not fake it by CSS-shifting image while leaving hit tests wrong.
- **In-cabin inspection:** cinematic slowdown may be visual/audio only unless CD authorizes actual timing change; heartbeat, breath, countdown with fractional seconds; persistent and timed fair tells; two-stage passenger confirmation. Deadline may not be silently extended.
- **Controls:** door, down, jam repair/diagnostic, turn (Q/swipe/mouse drag), restart, inspection controls all integrated into in-game UI. Clipboard opens illustrated guide, mirror affordance non-invasive. Debug-only inspector panels hidden in regular play.
- **Artwork:** identity-authored facial state coverage beyond businessman pilot (master + verifiable blink/concern/distress alpha, reactions behind doors); no interpolation-only claim of native art. Part4 bespoke entities, near-glass creature behavior, intelligent mimic deception, physical malfunctions with fair failure mechanics, coherent audio and environmental cues.
- The original CD001 report still governs all other requests; do not mark above exhaustive. A director will playtest and report.

## Relevant code entry points
`src/art/front-lab.mjs` runtime/player event wiring; `index.html` in-game HUD/mobile CSS; `src/art/front-compositor.mjs` photographic compositor and hit mapping; `src/art/modular-control-panel.mjs` source-panel warp, registered lights/buttons; `src/core/session.mjs` deadlines, stages, selection/purge, mimic carry; `src/core/urgent-inspection.mjs` final floor guaranteed lighting; `src/art/cabin-passengers.mjs` role sprites/source alpha; `src/art/corner-mirror.mjs` public reflection; `src/audio/exterior-sound.mjs` physical audio; `src/core/inspection-performance.mjs` public-cue-only reactions; `src/art/passing-sighting.mjs` Part4 watchers; `src/dev/live-cabin-layout-tuner.*` developer-only art tools.

## Verification / release contract
No new playable build was requested in this activation. The previously published Vercel URL is an immutable old commit, NOT this new work. Deliver a candidate only following explicit director permission; then record release SHA, provider status, login-free tested link and actual browser outcome. Never claim complete native mobile portrait or full expression coverage from mere UI/procedural implementation.

## First Cursor/Grok task suggestion
Start with independent native sprite expression coverage and mobile portrait mapping proposals in `dev/cursor-grok-cd001`. Submit an isolated PR with exact asset provenance, a visual sheet, runtime alpha-target test and acceptance criteria. Coordinate before touching shared `session.mjs` / `front-lab.mjs`.
