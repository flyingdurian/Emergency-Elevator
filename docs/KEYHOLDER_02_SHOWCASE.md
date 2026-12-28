# Keyholder 2.0 — director quality gate (2026-12-28)

**Status:** experimental playable 14-second encounter. This no longer occupies the Campaign 3 slot and is not a public deployment.

The director rejected Keyholder 1.0 for insufficient tension, monotonous audio and disconnected physical inputs. The shelved Campaign X prototype entry opens `/keyholder.html?showcase=1`; original 96-floor experiment remains at `/keyholder.html?continue=1`. No other campaigns change.

## Scripted experience

| Time | Event |
|---|---|
| 0–3.25s | Quiet keyring prep, first survivor approaches and enters. |
| 3.15s | Distant mechanical report. |
| 5.4–6.72s | Footsteps turn uneasy and nurse reaches cabin. |
| 6.95–7.54s | Third survivor freezes, using a held approved walking sprite. |
| 7.85s | Panic recording and acceleration; no redundant generic panic sound. |
| 10.2s | Hostile breaks into a sprint. |
| 10.55s | Third survivor is inside, the passenger load sensor releases the final lock detent. |
| 11.35s | Threat closes on the doors; harsher, spatially filtered footfalls. |
| 12.6–14.0s | Last chance for final key turn, Q turn, and 720ms door seal. Breach at 14.0s if the cabin remains open. |

The last key can be preselected, seated and turned to **82%** before everybody boards. A mechanical contact blocks the final 18%. Players hear the contact release and see the warning turn green when the third civilian crosses the threshold; this produces a late genuine action, rather than a random wait. The player may choose emergency departure without all rescues, but that is an incomplete extraction.

## Implemented presentation/audio changes
- New interpolation of boarded sprites removes a visibly discontinuous jump from center doorway to cabin edge; stopped people use stable idle poses (existing frames), while panicking characters have limited tremor.
- The original physical keyring drag/drop and detent model remains; key spread is larger on mobile. A mouse swipe of the cabin also turns the view, alongside Q and mobile swipes.
- Procedural WebAudio now uses distinct short damped metal resonances, friction/noise, two-impact footfalls, double-heartbeat pulses and localized muffled threat sounds; existing patient-plea and recorded impact WAVs are reused. This *is not the same as professional recorded Foley* and still requires a headphone quality check.
- During containment failure, the existing registered hostile approaches the camera across several frames while the screen impacts; result overlay appears after 1.1s. A clean early seal does not falsely describe a hostile impact; a near-miss actually triggers the recorded impact.
- The director-rejected optional Keyhole photo ZIP remains a separate unapproved asset and is not required for gameplay. The registered cabin and dynamic live floor-number overlay remain; no baked numbers, clipboard or intercom are added.

## Verification
Source V8 checks passed the previous 96-floor route, the new showcase and 500k+ per-audio-sample finite assertions; the staged playable adapter was executed with a controlled DOM for drag-seat/turn, Q/mouse camera, load sensor and door seal. New `tests/keyholder-sensory.test.mjs` is in `npm run test:keyholder`. The full checkout Node suite, Vite build, actual browser/phone render, audio balance and director acceptance **have not run on the latest corrective commit**.

## Local run
```sh
git switch feature/openai-lead-development
git pull --ff-only
npm run test:keyholder
npm run test:mutations
npm run test:campaigns
npm run build
npm run dev
```
Play `http://localhost:5173/keyholder.html?showcase=1&seed=314159`.

### Acceptance questions
Can a calm player understand the 82% contact without tutorial confusion? Does the third civilian physically enter without clipping/teleportation? Does looking away produce meaningful dread from actual spatial audio? Are pressure and timing fair on mouse and touch? Does the final door animation read as a near miss, and does the breach show an approaching hostile before the results appear?

Director approval pending; continue from observed playthrough, not another scripted floor expansion. No deployment.
