# Future owner playtest — internal build, not deployment
Owner provisionally accepts the existing Part 2/3 visual/audio baseline; do not keep changing it without actual playtest evidence. This checklist prepares Part 5; not a claim that Part 4/5 are complete. Existing civilian reaction backlog stays deferred.

## Launch
From a local checkout of dev/milestone-01-foundation, run npm install then npm run dev. Use the URL printed by Vite, followed by /?cast=supernatural&route=1 for the integrated ten-landing route. For production-build verification, npm run build then npm run preview. Do not use the legacy geometric environment lab. No public deployment requested.

Controls: start/enable sound; E close; R reopen when sealed; D depart when sealed; Q look behind during descent; tap a passenger to eject. Use a moderate listening volume. These are existing controls.

## Prioritized observation
1. Play a normal route without inspecting debug state. Note whether the first recognition window is fair, closing is responsive, rescuing and rejecting feel understandable, and looking behind is feasible.
2. Blood: observe actual moving Heavy and intermittent transfers, weapon drips, window impacts, growing splatter and lingering seal blood. Six-second pane and thirteen-second seep quiet timers are expected. Record any issue with screenshot or video, rather than judging another still alone.
3. Sound: note which exact physical sound is too synthetic, repetitive, loud, quiet, incorrectly positioned or out of sync. Compare normal and rear view, open/sealed door, mute and reset. Do not change mix based on untested assumptions.
4. Mutations: confirm original identities remain readable and actual visual tells precede the deadline. New cavity and mouth bits remain review-only until accepted. Existing neutral waiting civilians are intentional.
5. Performance and usability: report browser/device, screen size, reduced-motion preference if relevant, pauses, frame drops, touch controls, unreadable indicators, accidental ejection, or blocking error.

## Isolated review routes
Use the same local base URL. These are not campaign changes.
- /?cast=blood-preview&close=1
- /?cast=glass-blood-preview&first=1 and /?cast=glass-blood-preview
- /?cast=glass-blood-preview&edge=1&seep=1
- /?cast=supernatural&scenario=entrance-grate (trial-only)
- /?cast=mutation-trial&kind=head&role=doctor&frame=0
- /?cast=mutation-trial&kind=chest&role=janitor&frame=2
- /?cast=mutation-trial&kind=mouth&role=nurse&frame=2
- /?cast=mutation-trial&kind=combined&role=businessman&frame=4

Optional parameters for the mutation trial: frame=0..7, progress=0..1, rear=1, dim=1. Check Part four CI before treating previews as ready.

## Feedback format
Commit/branch; route number or URL; device/browser; floor and approximate time; expected behavior; observed behavior; reproducibility; screenshot/video/audio if helpful. Classify as blocking bug, visual/audio quality, or balancing preference. Avoid including hidden debug state while evaluating player fairness. Owner can review at convenience; no immediate action required.

## Optional Part 4 playable review
`/?cast=supernatural&scenario=mutation-head` (also `mutation-chest`, `mutation-mouth`, `mutation-combined`). Two actors with identical role; rescue the earlier civilian, observe the later reveal, close with E and depart with D. These are isolated one-landing trials; no permanent campaign mutation changes. Check current CI before use.
