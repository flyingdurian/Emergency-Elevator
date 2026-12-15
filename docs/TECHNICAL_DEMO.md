# Emergency Elevator — first technical demo
Creative direction amendment 2026-12-14. This is a vertical slice, not a release or full content milestone.

## Character art
Use mature Japanese psychological horror anime: hand-drawn cel shading, fine dark outlines, restrained proportions, neutral expressions, muted gray-green hospital lighting. Avoid chibi, glossy heroic art or obvious evil expressions. Keep the existing photographic elevator, doors, corridors and shaft for initial hybrid style evaluation; if the integration looks visually incoherent, revisit environment treatment with the owner rather than overwrite approved assets. First cast: nurse and physician; reuse their identities for human, overt hostile and concealed mimic. Normal walk and idle first, then one progressive face/neck/hands tell and one subtle/brief rear cue. Maintain exact character identity, matching anchors, transparent edges, no geometric stand-ins. Test animation at actual game scale before making a large population. Hand-drawn art may simplify frame consistency but is not automatically easy to animate.

## New asset submissions
- Nurse: c5cf6d9c-b9da-43f4-b55f-0139b032badb.
- Doctor: 97a9ce3f-72e8-439a-9c8c-7e3673c19c37.
- Both 2K, intended 4x2 eight-frame forward walk sheets on chroma green; submitted for six credits each, balance 434. Pending visual review/import. No finished asset claim. Earlier photographic sheets are not approved for the new direction. Video generation unavailable on the connected Runway workspace.
- Next: inspect finished originals, reject inconsistent poses, extract alpha, normalize foot anchors and register frame dimensions/digests. Then animate and review the first character in the real corridor. Do not charge for larger batches before validating the workflow.

## Proof-of-concept acceptance criteria
1. Two or three existing/dedicated distinct hallway layouts (patient ward, surgical ward and maintenance currently available; aliases not new art). Front cabin stays registered.
2. Visible neutral civilian walking and boarding, manual-only door closure, persistent passenger positions, continuous 180-degree turn with matching rear/side environment, visible rear idle motion.
3. One approaching hostile with readable time-limited transformation; one concealed mimic with a subtle or transient clue; intentional purge with consequence. No automated closing or door breach once latched.
4. Live floor number, direction arrow, destination, stopped readout; physical display synchronized. Arrival ding on actual stop, not passing floors; motor, door sounds, muted ambience. Ground delivery/exit must be visible and testable, not just a simulation flag.
5. Actual playtest from start to ground, desktop and mobile; asset and audio quality review; no deployment or mass expansion until owner evaluates demo.

## Implementation checkpoint
Shared floor formatter, external readout, one deterministic arrival event per stop (including ground), synthesized arrival chime wired to sound engine. Both ascent and descent formatting unit tested, current route descends only. Desktop/mobile browser tests verify stopped/destination readout and one arrival cue dispatch; both pass (29s). Node suite, asset hashes, build pass. Chime is provisional synthesis, not listening approved. Existing review remains a safe fixture without rendered passengers or rear camera. No complete demo yet; no deployment.
