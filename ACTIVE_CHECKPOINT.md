# Active checkpoint

Branch `dev/cursor-grok-cd001`. Integration HEAD stays `224e050`. Frozen playtest branches untouched. Experimental Milestone 02, anti-turtle, character, and landing work is committed on this branch after the previous `8d80c4c` handoff.

## Landing and save
`/` is the retail title. Looping elevator artwork, Nightmare, Classic, and Continue. Continue restores the last unfinished campaign from `ee.campaign.run.v1`. Retail play uses `play=1`, hides lab chrome and Restart, and returns to `/` after death. Portrait phones add `portrait=1`.

## Milestone 02
Proposal A remains the experimental campaign. Authored route is 8 halls × 4 stages, 32 landings, start floor 50. Nightmare keeps mimics. Classic converts mimics to civilians. Descent holds the departing hallway and lighting. Former full-blackout campaign floors use readable low-light until floodlight exists. EKG stress follows landing, lights, cabin power, hostiles, and door hits. Floodlight and boss floors stay later. Anti-turtle stays off the full route.

## Portrait camera
Tall 780×1688 phone view. Elevator fills the screen. Landscape mirror and photographic panel omitted. Close/Down use the main panel button artwork. Hold-drag and phone tilt look left, right, up, and down. Rear cabin uses the staggered director composition. Landscape Candidate 02 stays 16:9.

## Anti-turtle
Opt-in `antiTurtle` only. Isolated URLs remain seed 1, seed 6, `peek=left`, and `fixture=hostile-first`. Not live on full Candidate 02.

## Verified
`node tests/run-save.test.mjs` passed: save roundtrip, restore, and no duplicate boarding of a rescued passenger.
`node tests/campaign-route.test.mjs` passed.
`node tests/session.test.mjs` passed, including late hostile lunge.
`node tests/portrait-camera.test.mjs`, `portrait-cabin`, `anti-turtle`, `transit`, `inspection-dread`, `cd001-barrier`, and `door-threat` passed.
Browser, `/` at 390×844: title, looping elevator art, Nightmare, Classic, Continue.
Browser, Continue: floor 50, one restored janitor aboard, empty hallway, no restart chrome.
Browser, Classic and Nightmare from the landing: floor 50 patient ward, portrait Close/Down, retail chrome hidden.

## Still open
Director playtest of landing, Continue, 32-stage route, Classic, portrait, and anti-turtle. Full 27-person portrait cabin was not boarded in this pass. Floodlight remains later. Catalog wavs for peek and reveal cues are still empty. Do not enable anti-turtle on full Candidate 02. Do not treat this experimental branch as the approved Candidate 02 baseline.
