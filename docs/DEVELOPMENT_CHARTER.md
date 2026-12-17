# Emergency Elevator — Development charter

Working title: **Emergency Elevator**. Original psychological horror / threshold-management game in an isolated institutional containment hospital. The supplied elevator-game-demo.mp4 is a private reference, not a source of production assets. Do not redistribute it.

## Experience pillars
- Safety becomes suspect: every rescued person makes the cabin more crowded and potentially less safe.
- Skill transfers between runs; memorized floor scripts do not. Linear stage progress; seeded encounter variation on replay; increase difficulty in blocks of ten stages. Floor numbers and stage numbers are separate concepts.
- Front: wait for legitimate survivors, manually close the physical door before a hostile reaches the threshold. Never auto-close a safe encounter; player input is required to descend. Rear: finite descent time to inspect faces, badges, hands, limbs, movement, and sound. Never pause the descent to inspect.
- Genuine humans can be distressed or injured. Not every irregularity is evidence of an anomaly. Mimics have persistent, learnable but recombinable evidence. Avoid guessing based solely on archetypes.
- One claustrophobic elevator is the first product milestone. Do not scale content until atmosphere, lighting, doors, turn, passengers and timing feel right.
- A missed rescue is not the same as death. Hostile breach is immediately dangerous; mimic infiltration is a delayed internal problem.

## Art target (image-first direction approved)
SCP-adjacent original institution, not direct SCP branding or borrowed lore. Worn brushed metal, old rubber seams, imperfect glass, off-white and desaturated hospital green tiles, oxidized fittings, caged fluorescent fixture, amber floor display, dim red emergency lamp. Grime and restrained fictional blood traces imply incident history. Preserve black depth without hiding clues. No neon arcade HUD, no clean sci-fi control deck, no cartoon silhouettes. Door windows preserve sight of the threat after latching. Locked camera pivot, physically coherent rear view, no teleport cuts. Original high-fidelity generated/pre-rendered photographic character sprites with readable face, badge and hand details at cabin range. No visible vector art, primitive-shape characters, low-detail geometric environment substitutes or isometric artwork. Use invisible geometry only for projection, masks, depth and mechanics. Image-based door leaves, background plates and atmospheric overlays. Keep UI and clues readable at native resolution even with low-fi treatment.
Audio is a primary pillar: slow dread, spatial foley, silence and mechanical tension. Audio target: distant ventilation, relay clicks, motor whine, cable strain, shoe impacts, muffled breath. Sparse score; contrast and silence. All original/licensed audio. Provide reduced-flash mode and volume controls.

## Delivery policy
- User requires high fidelity, no rushed or knowingly weak releases. A partial milestone is not a finished deliverable.
- Source and design decisions committed to GitHub; preserve checkpoints and validation evidence for continuation across sessions.
- Browser-accessible Vercel playtests; preview first, no release without interaction and visual review. No premature 50–100 floor expansion.
- Clearly distinguish implemented, automated-test-verified, browser-tested, visually approved and deployed.
- Do not publish the supplied reference video or unlicensed assets.

## Milestone 01 acceptance gates
1. First-person front/rear views in one coherent detailed industrial hospital elevator, with windowed two-panel doors, convincing depth and lighting.
2. Responsive close button, 350 ms latch starting value, verified tie handling, no frame-rate-dependent simulation. Calibrate against playtests.
3. Human / hostile / mimic behavior, persistent occupant identities, finite inspection window, clear clue readability, selection and emergency ejection.
4. Real-time audio and spatial atmosphere; visual accessibility and mobile/desktop controls.
5. Browser playthroughs for rescue, abandonment, breach, mimic discovery and extraction. Visually review at desktop and phone aspect ratios.
6. Only then create a Vercel preview and provide playable URL.

See [image-first production pipeline](IMAGE_FIRST_PIPELINE.md) for the superseding asset and audio requirements.

The user approved the [separate cabin, door, glass, corridor and passing-floor architecture](TRANSIT_ART_DIRECTION.md). This is the current art reference specification.
