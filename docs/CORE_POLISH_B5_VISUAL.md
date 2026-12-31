# Emergency Elevator — Core Polish B5 visual review

**Work in progress, not an approved Candidate B.** Parent `438e025`. Original Campaign 1, Campaign 2, Casual, approved 27-seat Candidate 02 and shelved Campaign X preserved. No new Studio, paid art, gameplay route change or deployment.

## Heavy's actual face at the glass

![Actual 3840ms original gameplay: Heavy head hidden above the window before, face visible after](review/core-b5-face-visible-contact-before-after.webp)

The B4 Heavy approached so close that its **entire face disappeared ABOVE the registered glass aperture**. The player saw a tall grey torso instead of a threatening creature. At the same simulated time, same actor, same blood pattern and same glass/cabin, B5 keeps the real approved monster **face visibly inside the window**.

Only the rendered *art scale* of the two oversized standalone entities (`entity-heavy`, `entity-asymmetric`) eases as they approach from 1.55 distance units to the glass. Heavy remains substantially taller than the adjacent Patient. Their movement speed, collision, arrival deadlines, threat strength, door geometry and retreat timing do not change. Cinematic face lunges and enhanced boarding are exempt from this fit.

## Actual moving punch and aftershock

![Three exact same-time original-game frames at 3520ms, 3840ms and 4240ms, before/after](review/core-b5-contact-approach-strike-recovery.webp)

This is one continuous original game encounter captured in real Chrome at **three exactly matched simulation times**:
- **3,520ms — approach:** Heavy moves toward the door, not teleported into a new contact location.
- **3,840ms — punch:** head and upper torso now animate differently from the planted hips using the original painted sprite and mutation pixels.
- **4,240ms — recovery:** independent shoulder/neck rebound follows the already recorded impact.

The existing approved RAM/headbang pose contracts are preserved; punch and scratch get extra upper-body pixel-shear performance. This is *not* a new hand-animated attack atlas, and its improvement still needs director review. Existing authored reaction atlases (`nurse-impact`, `nurse-scratch` etc.) bypass the procedural shear instead of being distorted twice.

The previous B4 Patient reaction and the same timed impact/patient-breath sounds remain synchronized. No new recorded sound or headphones approval is claimed.

## Test it in the actual elevator

Run `git switch feature/openai-core-polish-candidate`, `git pull --ff-only`, `npm run dev`. On your displayed Vite port open:

`/?cast=supernatural&candidate=02&scenario=cd001-retreat&play=1&seed=314159`

Press **Start**, then **E** to close the doors. Watch the Heavy approach, hit, recoil and withdraw; the Patient is still visible next to him. The same source compositor is used in normal original campaigns. This review seed only guarantees that specific encounter so you can inspect the difference without relying on a random appearance.

## Still missing

The Director's promised new civilian distress/partial-impact sheets are **not available yet** in this branch or current uploaded Project files. They were not invented or silently substituted. Proper hand/face animation, fully authored creature turn-away and retreat sheets, broader mutation fit approval, recorded spatial sound, mobile/desktop director play and full campaign acceptance remain open. **No deployment; Candidate B unfinished.**
