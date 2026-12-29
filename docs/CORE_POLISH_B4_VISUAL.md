# Core Polish B — Visual Pass 4

**Original Emergency Elevator, unfinished Candidate B.** Parent `ed79317`. Campaign 1, Campaign 2, Casual, 27-seat Candidate 02 and shelved Campaign X preserved. No new Studio, paid asset or deployment.

## The Patient finally reacts to glass contact

![Exactly 4080ms in the original game, Heavy punches glass while Patient reacts](review/core-b4-civilian-glass-before-after.webp)

Both sides are **actual Chrome game frames at 4,080ms** on identical seed/scenario, not artwork concepts. Previously the Patient stood almost motionless as the Heavy punched beside her. Now the **existing approved Patient distress sheet** raises her hands, and her weight shifts *away from the attacker*. The registered Nurse impact sheet is selected for visible Nurse characters under the same public event. Other civilians use their approved existing walk atlases for a bounded knee bend/step until the Director uploads their dedicated distress sheets. No invisible mimic/human classification determines these reactions.

A small, low-passed spatial breath cue now fires at the same public hit for a nearby visible civilian. Actual Chrome event counts confirmed `impact-punch=1`, `foley-breath=1`, `glass-civilian-brace=1`. This is **not** new recorded acting, headphone QA or an approved final mix.

## Heavy: planted recoil into retreat

![Exactly 9600ms in the same game, Heavy retreat before and after](review/core-b4-heavy-retreat-before-after.webp)

The Heavy now plants its stance, leans away from the glass, and briefly compresses its body before resuming the reverse walk. Both images are at **exactly 9,600ms**, with **identical lane, distance and doorway geometry**. The departure/re-entry rules, damage, existing approved sprite sheets and encounter schedules are unchanged. A real turned-back locomotion sheet is still needed for cinematic fidelity.

## Mutation stockpile cross-fit

![Six mutation combinations on six civilian costumes](review/core-b4-multi-mutation-audit.webp)

A Chrome compositor audit rendered **36 multi-mutation combinations** on Doctor, Schoolgirl, Russian Schoolgirl, Nurse, Retiree and Salaryman using the existing Mutation Studio assets. Includes dislocated neck/collar spines, split jaw/Preta tongue and neck snap/throat pulse. No missing asset or rendering errors. Some compositions remain artistically questionable; these checks are not whole-stockpile approval. The Director's intentionally grotesque dislocated Doctor neck is preserved.

## Local play and verification

Run `git switch feature/openai-core-polish-candidate && git pull --ff-only && npm run dev`. On the Vite port printed, play the **original game** at `/?cast=supernatural&candidate=02&scenario=cd001-retreat&play=1&seed=314159`. Press **Start**, then **E** to close the doors; watch the first glass punch and later retreat. The updated render paths apply to normal Campaign 1/2/Casual whenever these public events occur. For individual mutation review use the already existing `/dev/mutation-studio.html`, including its selected-mutation play link.

Full Node regression suite, production Vite build and real-Chrome Campaign 1/2/Casual, portrait, Patient contact, hostile contact and retreat smoke checks were run. Additional controlled Chrome captures verified identical game-time comparisons and one civilian breath cue. **Remaining:** new director-owned distress/partial-impact sprites not yet uploaded, dedicated hostile turn-away/retreat sheets, full mutation artistic signoff, recorded cinematic sound/headphone acceptance and complete 12-stop director play. **Candidate B is not ready. Nothing deployed.**
