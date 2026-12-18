# Emergency Elevator — ACTIVE_CHECKPOINT (2026-12-18 PST)
Branch `dev/cursor-grok-cd001`. Integration remains `224e050`. Simon is leading while ChatGPT is unavailable. No deployment.

## Locked
- Director 27 slots and backplate unchanged. Landscape mirror registration unchanged.
- Door and Down are still the same photographs, copied 1:1. The plate is no longer scaled, which was the repeated grain.
- Deadlines in `session.mjs` are unchanged. While you are turned toward the cabin, the play view advances real time at about half speed. That is wall-clock only.

## Playable now
- The control plate sits on the side wall under the corner mirror.
- Door, Down, floor, and turn are not floating buttons. Door and Down are the plate. The mirror warms when a turn is possible; the first turn is brighter. Swipe and Q still turn.
- The painted clipboard opens the guide. Volume, restart, and jam diagnostic sit in the debug strip under the picture.
- The pulse keeps beating at rest and climbs while you look. Inspection shows a red countdown. Time and the turn slow while you are looking. One slower blink happens as the cabin comes into view, and it is open again before a reveal. Breathing reuses the existing breath cue.
- Two extra public tells, unlabeled: `glimpse` flashes during the turn and then is gone; `pulse` flashes twice after you have settled. The light reveal is still there. A wrong ejection still has no success banner.
- Existing discovery and reveal sounds were not replaced.

## Not done
- The phone is still a horizontal picture. Vertical play is the next camera, after you accept this wall plate.
- The mirror still shows an afterimage only after you have already seen a tell twice. No new reflection rule yet.
- High occupancy does not yet add inspection time. Say if the red countdown should grow with the number of people.
- Most faces are still not authored. Only the businessman pilot is.

## Check
- `node tests/inspection-dread.test.mjs`, `cd001-barrier`, `gameplay-hud-contract`, `audio-input-safety`, `portrait-plate`, `character-profile`.
- Local page `http://localhost:5174/?cast=supernatural&candidate=02` loaded with no script error. Overlay buttons are off the picture.

Recommended next thinking effort: Medium.
