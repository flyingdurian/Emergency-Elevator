# Emergency Elevator — Core Polish B / first visible iteration

**Status: work in progress, not an approved Candidate B or public release.** Campaign X Keyholder remains shelved. This is the original Campaign 1/2/Casual renderer; no new studios or artworks.

## Real in-game before and after

![Heavy entity striking the glass; original versus new contact reaction](review/core-b-glass-before-after.webp)

These images are from actual Chrome game canvas buffers, captured at the same registered Heavy-entity punch beat (around 200–280 milliseconds after impact), using the same Patient and photographic cabin assets. They are not generated concepts.

## What visibly changed
- Violent door strikes now trigger **glass stress reflections, synchronized cabin camera recoil, ceiling-lamp shock and falling grit**, dissipating within ~1 second.
- Nearby civilians use a small, *foot-anchored full-body brace* of their installed sprite. A human and disguised mimic respond the same to the same publicly audible hit.
- The existing continuous crossing animation gains a grounded floor-contact shadow.
- Visual contact and existing sound cue share the same `doorThreats[].hit.at` event. **No newly recorded audio** and no authored new distress sheets.
- Reduced-motion setting suppresses camera shake and attenuates flash/particles.

## Play it in the actual game
Start Campaign 1, Campaign 2 or Casual and watch a hostile strike the closed doors. Calm encounters and title screen remain unchanged. Guaranteed scene:
`http://localhost:5173/?cast=supernatural&candidate=02&scenario=cd001-retreat&play=1`
Press Start, then close with **E** before the Heavy entity reaches the doors. Observe its strikes, then retreat, with the Patient behind the glass.

## Not finished
Missing native distress coverage across much of the civilian cast, distinctive hostile-specific performances, mutation attachment refinements, full boarding interaction review and better recorded/spatial audio remain. This comparison demonstrates **one changed encounter**, not a fully polished game or director-approved sound. No deployment.
