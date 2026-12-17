# Approved elevator layer and transit direction

## User-approved requirements
- Use the closed-door concept's close first-person framing, not the previous open-hall photograph. Reference only: no baked HUD, pressed control, active floor digits, moving doors or corridor.
- Camera is close to entrance, with real depth behind the player for an initial 15 occupant slots; exact dimensions and possible 20-slot capacity remain subject to rear-view art and readability tests.
- Classic worn hospital/service elevator buttons, normal-size and physically believable; a dedicated recognizable manual close control. Intercom above the right-side panel. No automatic close. Blank floor display with live red/amber digits and direction; optional distorted spoken announcements, visually/audibly distinguishable from real gameplay instructions. Caged ceiling fluorescent with switchable normal/brownout/emergency light.
- Base cabin has a genuine empty doorway alpha aperture, not a static hallway. Both door leaves and their large transparent wired glass overlays are independent moving images, clipped by fixed foreground jamb. Windows preserve visibility during latch and transit. Keep glass clear enough for silhouettes.
- Separate interchangeable hospital corridors; initial five proposed types plus extraction. Repetition sometimes acceptable. Generate with consistent doorway perspective and no baked characters.
- Shaft passes each physical floor vertically, including non-stop floors. Corridor openings travel upward relative to car during descent; reverse on ascent. Shaft wall, portal aperture and hallway plate have separate registration; do not crossfade whole cabin or snap the view. Floor indicator follows physical floor, not encounter stage.
- Rare noninteractive uncanny watchers may appear at intermediate floors and stare toward cabin. Use high-fidelity sprites, never shape placeholders. They do not board, change threat clocks, or force doors open. No guaranteed sighting on every floor. Preserve stopped hostile behind glass briefly after latch and let departing origin portal carry it out of view.
- Use dark ambience and real foley. Passing corridor sound briefly leaks through the glass; shaft rumble remains; intercom may occasionally be uncanny. No loud cue for every sighting.

## Implemented deterministic foundation
`src/core/transit.mjs` computes distinct physical stops, stable floor art keys, smooth vertical position, live display floor, nearby portal offsets (screen-down positive), and seeded 14% intermediate-floor sighting chance. Sighting kinds are metadata until generated sprite assets exist. Existing simulation defaults remain one physical floor per stage for compatibility; `createSession({stages:10,startFloor:30})` demonstrates three physical floors per leg. Final commercial routes/timing and probability are provisional.
`session.mjs` exposes travel and blocked runners without revealing mimic identities. Transit uses the existing simulation clock; door stays closed at passing floors. No gameplay decisions depend on decorative sightings.
Tests cover route monotonicity, direction, display numbers, stable art, rarity, origin threat, no non-stop encounters and legacy rules. Not a rendered animation or audio integration.

## Visual asset acceptance
Front plate must be clean and aligned to approved concept. Reject baked corridor, buttons with exaggerated geometry, fixed pressed states, baked display numbers, opaque windows or door/window reflection drift. Each scene component must pass alpha/mask inspection and pixel registration. Keep generated originals and asset provenance. Validate at desktop and mobile. Do not deploy until actual approved artwork and functional image compositor are visually reviewed.
