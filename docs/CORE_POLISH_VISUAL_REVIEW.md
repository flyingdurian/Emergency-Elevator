# Core Polish Activation 2 — visual source comparison

**Review date:** 2026-12-28 · `feature/openai-core-polish-candidate` · **NOT a gameplay browser screenshot or new asset proposal**.

The original registered assets were fetched directly from the GitHub branch and inspected at their native resolution. These images demonstrate what the game has, not how successfully its compositor cleans the bright green outlines, scales sprites, hides identities, or overlays lighting in live play.

## What we actually inspected

| Registered source sheet | Visual finding and acceptance interpretation |
| --- | --- |
| [Patient native distress](../public/art/characters/patient-distress-walk.webp) | Eight original full-body reach/knock/plead poses. Existing creative benchmark. Keep the hands connected, keyed cleanly and timed to sound; **no generic re-rig**. |
| [Nurse walk](../public/art/characters/nurse-walk.webp) | Eight walking poses with normal lower-body gait. Not an arm reaction source. |
| [Nurse impact](../public/art/characters/nurse-impact-walk.webp) | Distinct eight-frame aggressive leaning/reaching/punch sequence. Use only when runtime marks valid hostile impact; not as a civilian distress replacement. |
| [Nurse scratch](../public/art/characters/nurse-scratch-walk.webp) | Separate clawing/contact performance. Preserve its timing distinction from impact; do not splice random poses from both sources without director evaluation. |
| [Retiree walk](../public/art/characters/retiree-walk.webp) | Eight walk poses. **No approved native retiree distress sheet** in installed distress manifest; keep ordinary civilian idle instead of adding fabricated detached arms. |
| [Heavy entity walk](../public/art/characters/entity-heavy-walk.webp) | Existing heavy masked creature with independent stride. Its current contact squash/recoil is compositor-based; do not claim an additional native impact sheet. |
| [Patient-ward environment](../public/art/patient-ward.webp) | Real installed photographic hall with ceiling lamps, tile/door vanishing lines and floor reflections. Retain photo registration and 27-slot cabin; no geometric placeholder. |

## Actual fix vs original gameplay

**Before:** the session emitted role-specific `door-knock` events for all 27 roles. However the main game silently filtered knock audio for anyone lacking an authored `-distress` atlas; the compositor similarly withheld door vibration. A waiting Retiree, Schoolgirl or Doctor could have active knocking timers with no physical/sound response.

**After (source implementation, browser proof pending):** the existing `door-knock` cue is permitted for a **currently visible, waiting passenger** independently of authored body artwork. The same deterministic `distressVibration` clock moves the actual registered door/glass leaf, bounded to ±3.6 pixels total and weighted to the correct side. No fake animation, new sound file or player-facing identity clue. Human/mimic behavior is identical.

## Director visual verification

Run `npm run dev`, then open **`/dev/core-quality-board.html`**. Select Nurse → Impact and Scratch to compare full eight-frame registered sheets; Retiree → walking to see missing authored reaction; Patient → Distress; a catalog mutation → toggle Anatomy Anchors, dim/steady/neutral matte.

The anchor dots show the game's **computed** face, mouth, sternum and feet points, not manually approved anatomy. The dashed outline shows the **registered bitmap mutation placement** when available; procedural/pixel mutations do not have a separate bitmap rectangle. Green key/matte edges visible in source assets should disappear in the final compositor; test on neutral gray background and halt promotion if they remain obvious.

Open the three **real-game review scenario links** from the board to verify simultaneous art, sound, motion and door interaction. They reuse existing `front-lab` scenario adapters; no separate fake demo logic was invented.

## Findings retained rather than 'fixed' without evidence
- All 20 implemented entity root-motion profiles were source-sampled over approach time. Distances decreased monotonically to crossing, and contact→first retreat had matching lane and zero distance. No evidence supported changing authored approach curves in this slice.
- Both enhanced and original boarding projection modes begin exactly where the prior runner stands, with subpixel movement at 1 ms. Their projected smoothness was source-verified, **not** judged after all doors, character art or camera transforms in Chromium.
- Approved mutation selection, role costumes, normal civilian expressions and candidate rear-seat geometry were left unchanged; visual-fit quality remains subject to real-rendered inspection. Only Cyclops of the most recent eight trial designs remains in random selection.

**No generation credits, new artwork, deployment or hidden-nature changes.** Do not mark the polish pass creative-approved on unit tests alone.
