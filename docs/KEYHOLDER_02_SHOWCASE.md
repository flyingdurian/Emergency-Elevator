# Keyholder 2.0 — one authored horror encounter

**Status:** experimental source implementation on `feature/openai-lead-development`. NOT a released campaign or director-approved art/sound. The director rejected 1.0's matching-puzzle UX, Q page slide, monotonous tones and predictable threat. This is a focused mechanical test, not a repaint of the 96 generated landings.

## Enter
`http://localhost:5173/keyholder.html?showcase=1&seed=314159`. The Campaign 3 title button opens this route by default. The former 8×12 generated experiment is intact at `/keyholder.html?continue=1`. No special deploy and no new server required.

## The authored beat sheet
| Relative time | Event and player experience |
| --- | --- |
| 0–3s | Inhabited corridor. First civilian begins boarding. Momentary quiet, low mechanical rumble. |
| 3.15s | Distant metallic impact. A patient reaches the cabin (~3.25s). |
| 5.4s | Footsteps stop then resume. A nurse enters around 6.72s. |
| 6.95s | Third survivor hesitates and visually freezes using a held original walking frame. |
| 7.85s | Panic begins. Existing voice clips and fast walking cadence; third survivor accelerates from existing sheets. |
| 10.2s | Hostile starts sprinting, with non-linear depth and faster footsteps. |
| 10.55s | Third survivor can enter if the door remains open. |
| 11.35s | Close-range pounding. Audio and heartbeat rise; more physical threat in the doorway. |
| 12.6s | Last chance to seal. At ~14.0s hostile crosses threshold, causing breach if seal incomplete. |

This sequence is deliberately authored for the first quality gate. Once it is tense *in play*, vary beats procedurally; do not expand weak repetition. Clean-extraction target: all 3 civilians. Emergency departure still exists but deliberately fails the rescue objective.

## Physical key operation
The original deterministic key-cut generator supplies five metal blade profiles in a loose ring, with two ordered targets on a metal shift plaque. Player pointer-drags one blade into the actual rotary lock, which rejects incorrect teeth, then turns clockwise against modeled detents. Wrong keys retain the prior short jam. Holding SEAT SELECTED and Arrow Right remains an accessible keyboard/touch alternative. Completed turns persist when turning back. Q/swipe pivots the visible right-hand cabinet from the corridor without switching pages. No key sequence is baked into the art.

## Atmosphere and consequences
The original hallway/character composer is reused, including actual civilian/hostile atlases and the approved Cyclops-only mutation gate. Two civilian arrivals remain in the cabin foreground; a late civilian freezes, then accelerates. Hostile motion has a hesitation, sprint and final lunge using existing walk sprites. Audio retains spatial footfalls plus near-silence early, higher-frequency footsteps under pressure, layered metal friction and the already-present civilian plea and recorded side-door impact WAV. A sealed last-second escape receives an impact and frame jolt; failure shows a short close-up of the existing creature with the viewport shaking before its debrief.

**Limitations:** the impact sample was reused from the game's existing audio bank and the key sounds are partly synthesized. They still need a real headphone listening test before being called convincing. Camera rotation is a CSS perspective pivot between registered photographic surfaces, not a new fully modeled 3D cabin. No new images or sounds were commissioned and no credits consumed. The separately distributed Keyhole environment ZIP remains an optional local asset; it is not magically present in GitHub.

## How to verify
```
git switch feature/openai-lead-development
git pull --ff-only
npm run test:keyholder
npm run test:mutations
npm run test:campaigns
npm run build
npm run dev
```
Open `/keyholder.html?showcase=1&seed=314159`. The updated Keyholder suite adds pure stage and physical tests, real DOM renderer and a controlled-DOM execution of the complete playable adapter. Full browser/media quality and mobile interactivity remain director playtest gates.

## Fairness gates
- Dragging a key to the lock must accept only if its path actually reaches the slot (no tap-to-solve), and wrong teeth must bind predictably.
- The player can interrupt operations and look back at any time; no loss of solved progress.
- The last survivor should accelerate without teleporting and arrive before the lethal threshold.
- Facing the keys should feel dangerous due to audible/spatial events, not an exact hostility countdown HUD.
- Early sealing remains possible but does not count as a successful rescue; a correct, calm sequence followed by reasonable rescue timing must be survivable.
- Other campaigns, Candidate 02 approved 27 slots, title/cabin assets, frozen branches, original CD001 and playable builds remain untouched. NO deployment.
