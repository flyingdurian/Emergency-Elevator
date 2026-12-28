# Core Polish B — Visual Pass 2 (original Emergency Elevator)

**Status: implemented visual progress, NOT a director-approved Candidate B.** No new Studios or assets. Campaign 1, Campaign 2, Casual, Candidate02 27-seat geometry and frozen builds preserved. Campaign X remains shelved. No deployment.

## Compare actual rendered game

![Nurse and Retiree at the same door: original vs revised](review/core-b2-civilian-before-after.webp)

The original Nurse stands still. The revised Nurse uses her **existing approved Nurse scratch/reaching sheet** during public waiting beats. The Retiree, with no authored distress sheet, now shifts and recoils using his approved walking atlas instead of frame zero. Identity-neutral public distress timing; original Patient distress remains intact.

![Original mutations vs improved long neck and collar](review/core-b2-mutation-before-after.webp)

The dislocated-neck mutation previously lifted the Doctor's face offscreen. It now keeps the original approved face visible with a thinner cropped connector. Oversized collar mutations on long-haired roles now follow facial/neck anatomy instead of hair width.

![Actual hostile punch and retreat before/after](review/core-b2-hostile-before-after.webp)

Hostiles transmit more mass into glass during their public strike and visibly **back away in depth** before sidestepping, rather than moving laterally at the glass. Existing audio timing remains. No change to attack schedules, sound files, rescue odds or latch logic.

## Mutation stockpile: evidence and limits

This pass inspected and extended the existing Cursor/Grok Mutation Studio. Production placement.json had empty mutation corrections. Existing Studio crop/split/socket controls were not fully honored in the game; now they are, with source-safe crop bounds. The Studio now exposes all 27 civilian roles instead of 8.

A real Chrome geometry pass traversed **27 civilian roles × 8 frames × 31 active image mutations = 6,696** finite sprite placements, without missing registered image parts or off-canvas placement geometry. Several costumes and mutations were inspected visually. Geometry checks **do not prove** every piece fits artistically. Some legacy mask assets are not in this active tag-catalog pass.

## Access: use whatever localhost port is already running

On your normal Vite server (e.g., http://localhost:5174), open either pre-existing page:
- /dev/mutation-studio.html
- /dev/character-studio.html

Click **Play Heavy glass encounter in game**. It opens the original game on the SAME origin and port. Press Start, then E to close as the Heavy approaches. The controlled scene punches the glass and retreats. No new Studio, no new campaign. Or append the relative path /?cast=supernatural&candidate=02&scenario=cd001-retreat&play=1 to your current localhost origin.

## Honest remaining gaps

Only the Nurse was newly promoted to an authored reaching sheet; most civilians still lack their own approved distress hand/face atlases. Many mutations need per-role artistic corrections beyond geometric safety. The Heavy now retreats into space but does not have a separately authored turn-around/reverse-walk sheet. No new field-recorded sound, full 12-stop director playthrough, headphone signoff or public release. **Candidate B remains a work in progress.**
