# Core Polish B — Visual Pass 3 / original game

**Not a director-approved Candidate B.** Based on 60213a1. Campaign 1, Campaign 2, Casual and approved 27-seat Candidate 02 cabin unchanged. Campaign X Keyholder shelved. No new Studios, assets, release or deployment.

## Doctor's dislocated neck: unnaturally floppy, not tidy

The director explicitly wants a disjointed, unstable head. The **approved** `dislocated-long-neck` art now twists and buckles while the head independently lolls; height is bounded to keep the face in frame. Continuous motion is rendered and cached in actual gameplay; the original sprite was not replaced. The legacy binary long-neck now bends onscreen too.

![Neck revisions](review/core-b3-neck-before-after.webp)

![Doctor's existing art animated](review/core-b3-neck-motion.gif)

![Doctor neck actually rendered through the original elevator glass](review/core-b3-doctor-in-game.webp)

## Mutation stockpile — visible composition corrections

![Doctor, Russian Schoolgirl and Schoolgirl](review/core-b3-stockpile-before-after.webp)

The original Preta tongue was an almost invisible stub; now it clearly hangs below the mouth. The extra arm formerly reached from the hip; now it attaches behind the shoulder and articulates. The `crooked-spine-nape` image depicts a **rear** neck; its previous frontal placement painted a bony rectangle over the chest/face. The source remains installed, but the front-facing role instead gets a crooked-head/neck performance. A believable visible front-facing exposed spine remains an **art gap**. Chrome rendered 21 binary mutations across four body types without errors and surveyed 31 active catalog overlays; this is not wholesale artistic approval.

## Boarding continuity — same gameplay timing

![Actual Nurse crossing at 46.7, 60.0 and 73.3 percent](review/core-b3-boarding-before-after.webp)

Real Chrome capture compares exact 46.7%, 60.0%, 73.3% progress in the existing 1,200ms boarding window. The old Nurse jumped sideways and vanished prematurely. Now she advances toward the camera for longer and turns into the cabin near the end, getting naturally occluded by the registered doorway instead of painting over the wall-mounted controls. No changes to gameplay deadlines, cabin geometry, seat count or outcome rules.

## Hostile recovery and existing audio

![Heavy entity at exactly 4,320ms gameplay time](review/core-b3-hostile-recoil-before-after.webp)

After a heavy contact beat, the existing full-body sprite recoils separately from its strike. The existing event-driven glass foley remains synchronized to the original impact time. A real `ram` also has an extra existing hinge/steel transient and mechanical resonant tail, keeping positional filtering and existing source recordings. No new recorded sounds. The result is still short of a dedicated turning/retreat atlas and cinematic headphone-approved sound.

## See it in the ORIGINAL game

Start the normal Vite server with `npm run dev`. Open your existing `/dev/mutation-studio.html` on the same host/port, choose a civilian and mutation, then click **Play selected mutation in game**. Press **Start**. It opens the actual registered cabin using `/?cast=supernatural&candidate=02&scenario=door-test&role=...&hostile=1&mutation=...&play=1`, not a new Studio. The existing **Play Heavy glass encounter in game** link also remains.

The director's character-specific distress and partial-impact sprite sheets have **not yet been uploaded**; none were invented or silently substituted. These should become the main input for the next civilian/contact animation pass.

## Verification and limits

Full Node suite and Vite production build passed. Real Chrome smoke covered Campaign 1, Campaign 2, Casual, portrait and the original Patient, hostile contact and retreat scenarios. Controlled live-game before/after captures verified boarding progress, Heavy recoil and the selected Doctor dislocated-neck mutation. This is **not** a full campaign playthrough, headphones QA or director approval of every mutation. Candidate B is not ready for release.
