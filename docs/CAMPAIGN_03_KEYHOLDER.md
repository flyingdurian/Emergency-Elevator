> **2026-12-28 naming update:** This document records the former Campaign 3 experiment, now **Campaign X · Keyholder (on hold)**. The executable source, asset paths and URL remain unchanged. The numbered Campaign 3 slot is vacant. No new Keyholder development is authorized by this naming change.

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
- Run: npm install && npm run test:keyholder && npm run test:mutations && npm run build && npm run dev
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

## First director terminal log and corrective pass (2026-12-27)

The director pulled commit cee47d9 and reported the following measured results on Windows / Node v24.18:
- `npm run test:keyholder` **passed** both route and browser-contract tests.
- `npm run build` **passed**, outputting both index.html and keyholder.html; the large main JS chunk was a nonfatal bundler warning.
- `npm ci` failed because no `package-lock.json` exists in this repository. Use `npm install` (or skip installation if existing node_modules is current); do NOT advise `npm ci` until a committed lockfile exists.
- `npm run test:mutations` failed at `chestFlow(0,1)` with unexpectedly nonzero length. The presentation helper had a +420ms lead. This corrective slice changes the flow start to zero and adds a focused zero-time regression.

Keyholder source audit found two additional gameplay defects:
1. Panic mostly occurred after the last civilian had boarded (4 of 96 seed 314159 encounters). It now affects late walking civilians on 61 of 96 seeded landings, with a piecewise motion curve continuous at onset. Walking speed only increases after the panic event.
2. Emergency sealing with zero rescues had no strategic consequence. Each floor now tracks the rescue quota and rescue-debt pressure. Quota shortfalls shorten subsequent enemy approach windows up to a capped amount, while preserving at least 3.4 seconds beyond normal final boarding. A successful quota reduces debt. Emergency departure still remains possible.

Other fixes: keys, camera and seal commands cannot be manipulated while paused (including background-tab pause), the UI displays rescue pressure, committed saves carry debt across landings, and hostile audio now changes in level and filtering with proximity/camera direction; metallic actions have brief synthesized noisy transients as well as the prior tonal feedback.

All art from the original approved assets and all other campaigns remain unchanged. This remains experimental: photographic visual quality, touch interactions, audio balance and gameplay pacing require a real browser playthrough after these corrections. No deployment was authorized.


## 2026-12-27: Keyholder missing-art startup and catalog-count correction

Director screenshot: Keyholder failed with Missing environment /art/halls/maintenance.webp. Actual installed images are registered as /art/maintenance.webp etc. The /art/halls/ paths were obsolete CONTRACT-ONLY references in public/art/manifest.json and were incorrectly hardcoded in the new Keyholder prototype.

New src/art/keyholder-assets.mjs reuses the existing hall-expansion.mjs mergeHallExpansion/selectHall APIs and authoritative public/art/front-registration.json plus public/art/hall-expansion.json. All five logical hall identities and 12 stop choices resolve to installed original or expanded /art/ images. The aliases isolation-wing and utility now resolve correctly.

Keyholder startup validates the actual registered photographic cabin, original two separate door leaf images, and the right interior image, and loads the corresponding registered hallway files. Optional damaged hall art falls back to another loaded registered hall instead of trapping the player on Retry Load.

keyholder.html now overlays the original registered alpha photographic front-cabin.png and left/right door PNGs using dynamically supplied aperture proportions. This restores an important part of original visual continuity, but the prototype's separate key-panel HTML and current Candidate 02 compositor are not yet fully unified and require director visual review.

New tests/keyholder-assets.test.mjs checks all 60 floor/hall assignments, on-disk files, original photos, 18 civilian/hostile atlas roles, and panic audio. It is part of npm run test:keyholder and is meant to catch future missing-art paths before another manual playtest.

Mutation test failure Expected 70 !== 62 arose from a stale hardcoded count in tests/mutation-pace.test.mjs. Corrected to assert 62 original catalog entries preserved plus eight experimental; Cyclops only is live-approved among the new eight. No game mutation selection changed in this pass.

Verified all six distinct selected registered hall files and four required original cabin/door/photo files in the live Git tree; all 18 roles and panic voice are present. Source-level mutation generation assertions passed. Full checkout tests, build and in-browser gameplay after this corrective slice remain pending. Earlier director logs showed Campaign 1/2/Casual tests and Vite build PASS before this fix.

Preserve Candidate 02 director geometry and original compositor, all older campaigns, approval gates, frozen/Instant branches and public playtest. No deployment.

Next local verification: git pull --ff-only; npm run test:keyholder; npm run test:mutations; npm run test:campaigns; npm run build; npm run dev; open http://localhost:5173/keyholder.html?level=1&stage=1&seed=314159.


## Keyhole-specific art pass and blank-puzzle fix, 2026-12-27
Director rejected generic front/side Keyholder shots. New original 1672×941 photo environment uses burgundy enamel, warm brass keyhole motifs, separate sliding leaf photography, real alpha-punched hall opening and a **blank** header where `#cab-floor-display` dynamically writes the current floor from 96 down to 1. No number is baked into the photo; no clipboard or intercom. The right-hand photo is only a control-wall backing; the game still owns the random key geometries, insertion/rotation and numbered order.
Binary photos are packaged separately as `Emergency-Elevator-Keyhole-Environment-Pack.zip`, not uploaded to GitHub. Extract at repo root to populate `public/art/keyholder/`, then run Vite. Until installed, the branch *intentionally* uses the earlier approved photographic fallback. The new JSON registration records opening [470,239,708,613] and floor indicator [619,133,414,73], normalized at runtime. The four primary image resources are validated before they become active, so a partial installation does not stop play.
Critically, first actual Keyholder screenshots showed no keys because `drawShift()` tried to update unregistered `dom.shiftId`; corrected to `dom['shift-id']`. Direct execution of the real function now produces five key buttons and the ordered shift silhouettes. New regression tests have been added to `npm run test:keyholder` to guard this exact gameplay-blocking failure.
Director art approval, actual browser/camera/phone verification and audio mix remain open. No deployment.

## Keyholder 2.0 showcase (director pivot, 2026-12-27)
The director rejected the 1.0 tension/physicality/sound execution. Campaign 3's title link now opens one authored `?showcase=1` encounter with physical keyring drag/rotary torque, CSS perspective head-pivot Q transition, reactive crowd, varied footsteps/recorded panic & impacts, close-range threat and staged late-seal/breach outcomes. The earlier 96-level generated branch remains at `?continue=1` for regression, **not accepted as the finished campaign**. See `docs/KEYHOLDER_02_SHOWCASE.md` for timing, rules, current verification and acceptance gates. No deployment or new credit spend.

## 2026-12-28 — Keyholder 2.0 sensory corrective slice
The 14s authored showcase now holds its final tumbler at 82% until all 3 passengers board, then releases a clear cabin load contact. Boarding animations are continuous into the cabin rather than teleporting, original atlases stand idle rather than walk in place, and a failure close-up lunges dynamically. Q/swipe/mouse-drag camera controls coexist. Native per-material WebAudio transients and voice/impact assets replace the prior largely tonal cues; mute and pause stop recorded sounds. Scripted duplicate panic/rush cues removed. Actual headphone/visual approval still pending. See `docs/KEYHOLDER_02_SHOWCASE.md`, `ACTIVE_CHECKPOINT.md`; don't deploy.
