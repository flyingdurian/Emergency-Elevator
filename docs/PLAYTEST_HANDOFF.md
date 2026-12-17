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

## Director Playtest 01 — deployed
Baseline: `playtest/director-01` at `1778187f372260c8c96057bf740c69b2b9253688` (leave branch unchanged). Launch: https://emergency-elevator-971f4gziw-michaelquach604-8018.vercel.app/?cast=supernatural&route=1. Sign into Vercel if requested. This supersedes earlier local-only launch guidance. The Vercel deployment is READY; interactive remote playthrough not independently verified. Start with normal route, not isolated art screens. Controls E close, R reopen, D depart, Q turn on descent, click/tap passenger to eject immediately (no confirmation). Restart repeats route; record route number, floor and device. Known legacy technical demo confirmation regression; not the main direct-ejection route. New head/chest/mouth modules playable only via scenario links described above. Future special variants and hostile articulated rigs not implemented. First-pass feedback: atmosphere, timing/recognition fairness, controls, sound, physical interactions, visibility, performance. Preserve positives as well as issues; identify exact build and scene before any changes. New revisions get distinct pinned playtest branches/URLs, no replacement of baseline.
