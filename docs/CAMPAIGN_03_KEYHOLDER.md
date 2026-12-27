# Campaign 3 — KEYHOLDER (experimental)

## Purpose and status
This is an isolated, playable 8-level x 12-stop procedural campaign on feature/openai-lead-development. It is NOT director-approved as a finished art, audio or gameplay release. It does not alter Campaign 1/2 or Casual. The previously proposed roll-up blast-door Quarantine is deferred; the Keyholder mechanic became Campaign 3 by director direction.

## Player loop
Civilians walk from a photographic corridor into the cabin, while a hostile steadily approaches. To seal and descend, the player must turn toward an interlock cabinet and match ordered physical blade shapes on a per-floor shift card. Each key must be selected, held to seat, and rotated by dragging a rotary tumbler. Camera turns hide the corridor but footsteps, heartbeat, warning thumps and passenger panic continue. The player can always look back without losing successfully engaged keys. After the interlock is armed, turn forward and press Seal & Descend before the hostile reaches the cabin. Closing early abandons civilians and reduces rescue performance; waiting too long causes a breach. Mechanical faults sometimes increase rotation effort or delay a relay.

## Procedural content and fairness
- Eight levels, twelve generated landings each. These are procedural baseline encounters, not 96 individually scripted and approved narrative stages.
- Seven genuinely distinct blade cut geometries; five keys in the rack each floor and a fresh ordered selection of 2 to 4 keys. The card remains readable throughout. Key order changes by seed/level/stop, not a memorized global procedure.
- Two to four seeded civilian walking sprites board on individually staggered timelines. Late walkers accelerate (including animated cadence) during audible panic. Hostile can be an existing standalone creature or a human-shaped hostile with only the director-approved Cyclops overlay.
- A hostile approaches after a brief safe interval. Arrival accounts for the last planned civilian boarding plus 4.7 seconds. Earlier levels grant more margin; later levels increase keys and introduce visual pressure or a second distant hostile.
- Wrong key causes a short mechanical jam, longer after repeat errors. A stiff-turn fault requires extra rightward travel. A relay-delay fault visibly announces a 650 ms delay before sealing is authorized. Partial turns and completed keys persist when looking back. Tab/background pauses simulation.
- A separate local Keyholder save stores only Keyholder seed, level, stop and aggregate rescue/error statistics, not hidden passenger identities or existing campaign saves.

## Actual artwork and audio
- Reuses existing photographic hall plates (maintenance, patient ward, isolation wing, utility, surgical ward) and original walking atlases via composeCharacter, with perspective and distance scaling.
- Key view uses the existing photographic side cabin plate behind a new visually separate industrial keyed cabinet, rack and rotary lock. No unregistered overlay sprites, expensive new civilian pose sheets, or paid AI image generations.
- WebAudio synthesizes motor hum, metal clicking, insertion, turning, footfalls, threat acceleration, seal impacts and dynamic heart rhythm. Existing patient-plea-0.mp3 gives a limited panic vocal. Audio unlocks with START and includes a mute control. Atmosphere requires human review.
- Responsive desktop and mobile: Q or Look Hall/Look Keys, swipe outside physical controls, click/tap rack key, hold INSERT about 220 ms, drag tumbler right, or accessible keyboard Arrow Right. C seals while facing forward. Interruption does not discard key progress.

## Local play and verification
- Run: npm ci && npm run test:keyholder && npm run test:mutations && npm run build && npm run dev
- Play: http://localhost:5173/keyholder.html?level=1&stage=1&seed=314159
- Resume via title Campaign 3 button -> /keyholder.html?continue=1
- Production build includes keyholder.html through vite.config.mjs. No public deployment has been performed.

## Verification evidence and approval gates
- Direct execution of the retrieved pure route module and test file passed 2,973 test assertions: 96 generation cases, 96 sequential simulated clears, unique cut profiles, order variation, wrong-key resistance, partial-turn persistence, relay safety, hostile deadline, rescues and final completion.
- Separate 2,392-seed audit of mutation selection found only Cyclops of the eight recent effects eligible, with no rejected effects in generated encounters.
- Source syntax checked. Full repository npm tests, Vite build, real browser compositor/photographic rendering, pointer/touch, audio mix, performance and director approval NOT verified in this session. Do not call this finished until tested.

## Next quality pass
Play three or more floors repeatedly, record calm/panicked key times, ensure no unavoidable deaths, inspect portrait/desktop panel layout, confirm audio localization and civilian walking correctness, and make visual improvements. Add authored special floors/unique endings after the basic game loop passes. Do not use paid Higgsfield/Runway credits before specific asset need and spend authorization.

## Protected invariants
Candidate 02 director-approved 27 slots, Campaign 1 15x12 Nightmare/Classic, Campaign 2 8x12, Casual 10x12, original CD001, frozen/Instant branches and the current public playtest remain untouched. No deployment without separate authorization.
