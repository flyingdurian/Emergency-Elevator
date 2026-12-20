# Anti-turtle rule — locked 2026-12-19

Director lock. Isolated return-grammar trial implemented on `dev/cursor-grok-cd001`. Not approved as live Candidate 02 gameplay until director playtest.

The closed door stays a barrier. Waiting behind it is no longer free.

## Intent
Closing because you are scared remains valid. Closing, waiting for the pounding to stop, then collecting every civilian is no longer the dominant safe line. The reward is reading the landing and opening at the right moment.

## Locked rules
1. A latched door still stops a breach. No sealed-door death timer. No score clock as the fix.
2. The landing does not freeze when the door shuts. Actors keep their place, intent, and timeline.
3. Silence after pounding is not an all-clear. A hostile may leave and stay gone, linger off the glass and return, or camp. The player is never shown which one happened.
4. Civilians do not wait at a sealed door forever. They knock and plead, then panic, then some step off the glass. A civilian who leaves the landing is missed unless they are still reachable when the door opens.
5. The hall stays shared. A hostile at the threshold can drive waiting civilians back. Closing early can save the cabin and still lose the rescue.
6. Reopening is a commitment. The door takes time to open. A hostile that left the glass may still be on the floor. Opening is a decision, not a reward for waiting out the audio.
7. No HUD text says the floor is safe. Tells stay in the world: knocks fading, footsteps leaving, a shape still in the smoke, a still-there cue, a civilian looking back down the hall.
8. The second appearance is supernatural and selective. It is not applied to every hostile. A hostile uses the glass-peek linger only when, at sealed reject, a civilian is already waiting or will arrive within 4.0 s, and a seeded 65% roll succeeds. If the hostile reaches the door first and no civilian shares that sealed window, the hostile keeps legacy retreat, return, or camp. Shared-window hostiles that fail the roll also keep legacy behavior. The linger return starts only after that hostile was marked for linger.
9. When linger is chosen, the hostile peeks from a glass edge or corner, including the left side, the hall goes black, then the hostile is standing at the door. The peek edge does not have to match the leave side. The body stays hidden behind the door frame. The head comes out first as a pitch-black silhouette, far enough into the glass that the face can be caught, and stops at the neckline with only a taste of the collarbone. Near 80% the silhouette lightens a tad. Then the face appears, still shadowy, with a peek-only jump-scare: pale eyes, authored blood drips, and a wide-open mouth. The revealed face holds about 0.30 s longer, with a placeholder scream. Legs never lead, the figure is never dropped into the glass as a sliced half-body, and no more of the body is shown after the collarbone. After the lights return, the hostile is back to a normal face. After the impact cycle they leave by side, center, or halfway peek, and that leave still respects the side they are on.

## Timing, return-grammar trial
These numbers are the current experiment, not final balance. The player is never shown a countdown.

- About 4.0 s sealed wait: panic begins after the current knock and plea.
- After 9.0–15.0 s, seeded per civilian: that person hesitates at the glass, then steps off and leaves over about 5.2 s.
- If a hostile is in contact or lingering on the landing, the leave can start 1.8 s earlier.
- A leaving civilian remains savable while they are still on the landing. There is no separate 2.5 s save clock.
- Hostile linger return gap: 2.8–5.5 s of quiet after leaving the glass, then a possible second appearance. Campers never give that quiet.
- Second appearance, only when linger is selected: the body stays behind the door frame. Head first from the chosen side or corner, including left, as a pitch-black silhouette, then only the neckline and a taste of the collarbone, for about 2.55 s total. Side heads sit farther into the glass so they are easier to notice. Near 80% the silhouette lightens a tad. Around 84% the face appears, still shadowy, with peek-only pale eyes, authored blood drips, and a wide-open mouth. The revealed face holds about 0.30 s longer. Then hallway blackout for 0.45 s with all sound cut, flicker reveal as lights and sound return, and a stand at the left or right door lane for 0.60 s before a seeded door-hit cycle. After the peek, the hostile face is normal again.
- Placeholder cues: `anti-turtle-peek` when the head appears, including a short crack, `anti-turtle-scream` when the scare face appears, and `anti-turtle-reveal` when the lights and sound return and the hostile is shown at the door. During blackout the mix is hushed. Catalog slots are empty; generated synth plays until wavs are added. The linger return rolls one studio door hit other than stare, including heavier.
- During the impact cycle the hall lights flicker. After the cycle the lights go steady and the hostile leaves.
- First landing of a run: civilian leave starts 3.0 s later. Later landings use the normal clock.
- Opening while the hostile is hidden or peeking is not a guaranteed safe collect. Civilians can still board. If the door stays open when the hostile arrives, the hostile breaches.

## Fun and reward
- The good play is a short open window: civilians rush in, then the latch.
- Hearing panic and opening before they leave should feel like a save.
- A hostile that faked a departure should make the next open tense, with a fair close window if they come back from the edge.
- Departing with people still outside remains a choice. It is not the farm.
- Not every floor punishes waiting the same way. A quiet landing can still be quiet. The exploit is waiting with no consequence.

## Forbidden
- Lethal sealed door
- Visible countdown or “safe” lamp
- Every hostile camps forever
- Instant civilian vanish with no tell
- Identity truth from the heartbeat, lamp, or door state
- Hostile hallway re-walk on the second appearance
- Changing 27-slot geometry, global deadlines, or frozen releases

## Current experiment
Isolated URLs: `?cast=supernatural&candidate=02&scenario=anti-turtle&seed=1` (shared-window linger, top peek), `...?seed=1&peek=left` (left-jamb peek), `...?seed=6` (corner-left peek), `...?fixture=hostile-first&seed=1` (legacy hostile, no glass-peek linger). Optional `peek=` forces an edge. Opt-in `antiTurtle` only. Normal Candidate 02 still lets sealed civilians wait. Playtest close, wait, panic, hesitant leave, save, miss, selective linger versus legacy hostile, pitch-black collarbone peek from either side, late shadowy scare face, blackout silence, flicker reveal, random second-appearance door hit, leave, and depart before any campaign use.
