# Emergency Elevator — ACTIVE_CHECKPOINT / Core Polish B4

**Date:** 2026-12-28. **Branch:** `feature/openai-core-polish-candidate`; parent `ed79317`. Read new branch HEAD after this commit. **No deployment, Candidate B NOT approved.** Preserve frozen Campaign 1, Campaign 2, Casual, the Director's 27-slot Candidate 02 cabin, and shelved Campaign X. Never reopen geometry or create another Studio.

## Creative Director requirements
- The Doctor's dislocated neck MUST stay floppy, uncanny, obviously disjointed. Keep B3 approved neck artwork and its independently lolling head; do not straighten anatomy or revert offscreen.
- Director has completed everyone's authored distress and partial-impact sheets but **has not yet uploaded them**. Do not invent/claim integrated. On arrival, inspect in existing Cursor/Grok Character Studio, register using `public/art/characters/distress-expansion.json` pipeline, and replace generic staging with real source frames.
- Every activation needs obvious real-player visual improvement, actual Chrome before/after frames and meaningful preservation tests. No new studios, dashboards or premature Candidate B release.

## B4 implemented in the original game
1. Public Heavy glass impacts now visibly startle nearby civilians: **approved Patient distress** or **approved Nurse impact** atlas when available, otherwise a bounded foot-step/knee bend from existing walk art. Body steps **away** from struck glass, not toward attacker. Same appearance reacts identically whether human or disguised hostile; no secret information leaked.
2. Synchronized low-passed, spatially positioned **breath** Foley from the existing sound engine for a publicly visible nearby civilian after a strong impact; fixed audio tracker to check BOTH `runners` and `heldActors`. Real Chrome: `glass-civilian-brace:1`, `foley-breath:1`, `impact-punch:1` on same hit. Not new recorded voice or headphone approval.
3. Heavy retreat now plants/leans/compresses briefly before reversing gait, using existing registered atlas. Identical departure time, depth/lane progress, collision and rescue rules; no turn-away artwork created.
4. Real Chrome visually inspected 6 mutation combinations × 6 approved character silhouettes = **36** layered composites with no missing image errors. Does NOT establish every stockpile entry or layering combination as artistically approved.

## Grounded evidence
- `docs/CORE_POLISH_B4_VISUAL.md`
- `docs/review/core-b4-civilian-glass-before-after.webp` — actual game matched **4080ms**, Patient beside Heavy punch.
- `docs/review/core-b4-heavy-retreat-before-after.webp` — actual game matched **9600ms**, same Heavy lane and distance, body lurch changed.
- `docs/review/core-b4-multi-mutation-audit.webp`
- Local play path on running Vite origin: `/?cast=supernatural&candidate=02&scenario=cd001-retreat&play=1&seed=314159`; press Start then E.

## Status / next
Full `npm test`, `npm run build`, and `npm run test:core-browser` across original Campaign 1, Campaign 2, Casual, portrait, Patient, hostile contact and retreat; matched-time gameplay screenshots and audio counters. **No 12-stop full campaign director review, headphone mix acceptance, exhaustive 27×31 multi-mutation art grading, or director Candidate B signoff.** No deployment.

**Next activation:** Start at latest B4 HEAD. Prioritize director's incoming authentic role-specific distress/partial impact sheets via existing Studios; visible panic, glass contact, boarding and creature turn/retreat in *ordinary* Campaign 1/2/Casual scenes; correct spatial/recorded sound and mutation fit, capture actual before/after gameplay, run regressions, commit progress. Keep Campaign X shelved and Candidate B unfinished.
