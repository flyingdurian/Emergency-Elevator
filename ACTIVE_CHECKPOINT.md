# Emergency Elevator — ACTIVE_CHECKPOINT / Core Polish B, visual pass 2

**As of 2026-12-28. Branch:** feature/openai-core-polish-candidate. Parent HEAD 1f671e1f5945565f349a83d7b137bd06f0f64121; fetch branch HEAD after commit. **No deployment.** Work only on original Campaign 1, Campaign 2, Casual, director-approved Candidate 02 27-seat layout. Campaign X Keyholder shelved and Campaign 3 unassigned. Frozen/Instant/integration/Cursor branches untouched.

## Actual player-facing changes
- **Nurse civilian:** existing authored nurse-scratch sheet now animates public sealed-door reaching/distress. Original patient-distress remains unchanged. Identity-neutral: same visible appearance gets same response whether human or disguised mimic.
- **Remaining civilians:** restrained per-appearance weight shifts, bracing, stance changes and approved walking frames during public waiting/knock/plea timing. No fabricated hand/face artwork. Tested real Retiree before/after in original game.
- **Creatures:** public strike beat drives stronger physically limited body rotation/depth with the previously committed actual glass/cabin effects. Retreat now steps backward into perspective before moving sideways, with side/peek/center reentry depth continuity and unchanged scheduling.
- **Mutation composition:** fixed Studio crop/split/socket overrides that were silently ignored. Source crop clamped; long-haired costumes no longer enlarge neck/collar overlays using broad hair bounds. Dislocated neck no longer sends heads above original sprite; approved stretched-neck connector is cropped to avoid floating jaw bib.
- Existing Cursor/Grok Mutation Studio now supports all 27 civilian roles; existing Character and Mutation Studios have same-origin clickable **Play Heavy glass encounter in game** link. User can access from whichever localhost port is running, including 5174. No new Studio, assets, art generation or mechanics.

## Actual visual evidence
- docs/CORE_POLISH_B2_VISUAL.md describes actual Chrome before-and-after composites and exact no-hardcoded-port access.
- docs/review/core-b2-civilian-before-after.webp — Nurse and Retiree same normal game contact.
- docs/review/core-b2-mutation-before-after.webp — Doctor long-neck and Schoolgirl collar overlays in original live compositor.
- docs/review/core-b2-hostile-before-after.webp — Heavy's same glass impact and retreat into depth at ~1 second.
- Real Chrome mutation sweep: 27 roles × 8 frames × 31 active image parts = 6,696 finite placements and no missing registered source images. **This checks geometry, not artistic quality.** Some legacy bit-mask stockpile assets are outside active tag catalog and need separate visual grading.

## Remaining gates and director creative status
**Candidate B not ready or director-approved.** Heavy still lacks a separately authored rotation/reverse-walk animation and is only a modest improvement; most civilians lack custom distress facial/gesture sheets, Mutation Studio still requires role-by-role artist signoff, and sound design/boarding/cabin presence need more visual-first iteration. No full 12-stop subjective playthrough or headphone QA. Normal campaigns and simulation schedules preserved. Do not deploy until explicit director authorization.

## Next
Prefer one obvious polished original-game encounter with **complete visible approach, panicked civilian, decisive glass contact, believable turn-away/retreat and boarding**, reusing approved existing assets. Capture real before-and-after frames *before* technical claims; validate placement using the existing Studios, not duplicate editors or backend infrastructure. Apply director's feedback and update checkpoint.
