# Emergency Elevator — ACTIVE_CHECKPOINT / Core Polish B5

**Date:** 2026-12-31. **Branch:** `feature/openai-core-polish-candidate`, parent `438e025`. Fetch new HEAD after B5 commit. **Candidate B is NOT approved; no deployment.** Preserve frozen Campaign 1, Campaign 2, Casual, 27-seat Candidate 02 and shelved Campaign X. No Studios, new art, geometry or gameplay rule changes.

## Director requirements
- Doctor `dislocated-long-neck` must remain distinctly floppy, dislocated and uncanny; do NOT tidy or straighten.
- Director has authored character-specific distress/partial impact sheets, **not yet uploaded** to repo or available Project files this activation. Never fabricate/claim they are integrated. When received, inspect and import via existing Cursor/Grok Character/Mutation Studios and `distress-expansion.json`.
- Every activation must show real original-game visual improvements and honest browser before/after evidence. No Candidate B release claims.

## B5 completed
1. The Heavy's head previously disappeared ABOVE the glass during close contact. The original painted Heavy now remains **face-visible behind the glass** through continuous artwork fitting over its final 1.55 approach distance units. Rendering-only: scale eases 100% to 84% for Heavy, 91% for asymmetric. No changes to actual distance/arrival/departure, fight outcomes, 27 seats, doors or collision. No scaling for civilians (including Doctor), lunge shots or enhanced boarding.
2. Approved pixel sprites now deform separately at **upper torso/head** on punch and scratch, with grounded lower limbs, winding strike and follow-through. Existing ram/headbang `contactRow()` return interface retained. Compound mutation pixels move together. Authored `-impact` and `-scratch` atlases bypass the extra shear rather than being ruined by double animation.
3. Actual Chrome comparison: `docs/review/core-b5-face-visible-contact-before-after.webp` = exact 3,840ms; `docs/review/core-b5-contact-approach-strike-recovery.webp` = 3,520ms approach / 3,840ms punch / 4,240ms recoil in both B4 and B5. B4 Patient recoil and synchronized sound events unaffected.
4. `tests/core-polish-contact.test.mjs` expanded to ensure smooth near-glass fit for all civilian roles, reversible attack, non-folding pixel warp, ram/headbang compatibility, and no invented new art.

## Evidence / QA
`docs/CORE_POLISH_B5_VISUAL.md` has live screenshots and instructions. Original game review path on Vite port: `/?cast=supernatural&candidate=02&scenario=cd001-retreat&play=1&seed=314159`; Start, then E. These changes run in the same compositor as normal campaigns. Full Node tests, Vite build and Chrome smoke (Campaign 1/2/Casual, portrait, Patient contact and hostile retreat) must pass on final changes. Not full multi-floor director play.

## Remaining / next
**Candidate B unfinished:** no incoming distress/partial-impact atlases, no genuine turn-away/retreat/contact sheets for many hostiles, incomplete 27-role facial/body panic, broad mutation composition signoff and recorded/spatial cinematic sound/headphone approval. Don't deploy.

**Next activation:** Resume from B5 HEAD; integrate newly uploaded approved civilian/hostile reaction atlases in existing Studios; prioritize conspicuous normal-campaign panic, glass attack/retreat, boarding and mutation-fit refinements and recorded audio. Verify actual same-time gameplay before/after, regress and commit. Preserve geometry, all campaigns and shelved Campaign X. Do not declare Candidate B ready.
