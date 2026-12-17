# Emergency Elevator — Active checkpoint (2026-12-17 PST)
Branch: dev/milestone-01-foundation. Follow AGENTS.md. Frozen Director01 (1778187), Candidate01 (713abb7), Instant isolated. No authorized deployments. Do NOT re-open cabin spatial work.

## Director explicit reset of priorities
- Director supplied and personally tuned 27-seat `src/dev/presets/ee-cabin-layout-director-27.json` and `cabin_backplate_gemini.webp` (isolated tuner branch); its lossless backplate and 27th top-left slot are integrated through opt-in `layout=director27`. No changes to director positions, scale, row placement or plate unless an actual gameplay blocker emerges. Do not spend activation on repeated screenshot/CI polling.
- Primary goal is substantive CD001 gameplay and Part4: modular elevator controls, door jams, mimic/reflection intelligence, authored civilian character reactions, passing-floor horror, mutations, suspense and audio. Advance multiple compatible systems per activation; unit test only touched systems, defer full release browser suites to meaningful gates.
- No automatic Vercel deploy (`vercel.json` Git disabled, account ignored step), no Pages publishing without explicit director approval; do not invoke release tools.

## Baseline and pending evidence
- At starting HEAD 731bfa8, 27-slot photo/capacity opt-in committed; existing default 26 intact. F019434 unit/build passed; independent ten-landing `50079700222` PASS. 27-face full browser `50079700376` had not completed when last checked. Existing mobile time-bound selection performance has outstanding evidence gap; do not claim pass without a real run.
- Previous Part4 visual-only spatial rib/clasp audio at 8b4b444; generic role distress timing. Actual native identity-specific expressions still outstanding.
- No baseline gameplay deadline or mimic identity rules may change casually. Campaign scoring and rescue remain frozen.

## Current substantive development batch (freshly authored, CI not yet verified)
- Operator equipment integrated into `src/core/session.mjs`: `intercom` (6s cooldown), `emergency-lamp` independently toggleable through power failure, `panel-diagnostic` available only during real jam, with actual event logs and display state; never reduces jam presses or extends timing.
- `src/art/front-lab.mjs`: three visible operator buttons and I/L/J keyboard shortcuts in modular controls mode. Live state/disabled/cooldown feedback and jam remaining press readout.
- `src/art/front-compositor.mjs` and `src/art/modular-control-panel.mjs`: separate warm emergency-lamp illumination and live indicator; retains photographic panel/door geometry and original hitboxes.
- `src/audio/exterior-sound.mjs`: distinct physical intercom-call, lamp relay and jam diagnostic feedback through existing audio system.
- `src/art/cabin-passengers.mjs`: small reflected movement discrepancy only when the already public mirror mutation mask is drawn. Normal civilians and concealed mimic reflections remain matched; no hidden-truth changes or seat displacement in the actual cabin.
- New `tests/operator-console.test.mjs` checks stateful action/cooldown, lamp toggle, jam diagnostic refusal outside jam, existing timeline invariance, panel state, publicly exposed mirror mask, and non-modular isolation.
- IMPORTANT next developer: do not claim this batch passed before targeted unit/build result; if failure correct only substantive defect, not repeated broad CI.

## Remaining roadmap
Continue with fuller door-jam physical response and state cues, reflection inconsistency intelligence that remains fair, native facial expression art, individual civilian fear/voice and meaningful horror mutation encounters. Avoid more editor/cabin revisits. Send concise meaningful player-observable changes, not repeated CI status reports.

## Development batch completion and lean verification policy
- Operator console now has an actual delayed intercom reply/no-signal feedback event: deterministic 1100ms after successful press, six-second cooldown; event scheduler enqueues it without delaying world or inspection events. Diagnostics only during jam, lamp remains independently toggleable through outage. Buttons and I/L/J keys, panel readouts, indicator lighting, sound effects.
- Public reflection discrepancy is restricted to already exposed `mirrorMutationMask` (source alpha/seat coordinates unchanged). No hidden profile checking.
- Heavy workflows `candidate02-release.yml`, `internal-environment.yml`, `part-two-review.yml` changed to manual `workflow_dispatch` only. They must not run automatically on each gameplay commit. Existing focused Part4/audio/control checks remain path-scoped. Manual deploy gate remains unchanged.
- One new operator integration test covers six-second cooldown, 1100ms delayed reply, panel state, emergency lamp and unchanged gameplay outcome; no broad repeated testing requested. Next development should advance real CD001 mechanics in larger batches; no cabin QA loops unless a director-reported blocker.

## Player-visible physical crowd behavior (additional batch)
- `src/core/crowd-reactivity.mjs` adds short deterministic, role/actor-specific flinch, freeze and recovery when the camera turns to already visible passengers; all identities share the same rules, with no hidden nature input. Only an already public exposed anomaly may add a slight delayed counter-motion. Hard max approx 3 px per axis, no change to director 27-slot composition, timing or alpha test anchor; reduced-motion explicitly disables it.
- Snapshot now exposes `inspectionStartedAt` (public player action time, not truth); `src/art/cabin-passengers.mjs` applies the bounded effect only to the visible drawn sprite rectangle. Existing source-alpha selection remains on that rectangle. New `tests/crowd-reactivity.test.mjs` verifies boundedness, stable determinism, identity-neutral signatures and accessibility.
- Heavy three CI workflows are manual-only as requested. No new deployment; no repeat full route CI unless manually approved. Next priority is authored face-specific reaction frames and consequential Part4 horror interactions, not cabin reconstruction.
