# Emergency Elevator — ACTIVE_CHECKPOINT (2026-12-17 PST)
Branch `dev/milestone-01-foundation`; verify HEAD. Read `AGENTS.md` first. Frozen Director01 1778187, Candidate01 713abb7 and Instant branch are immutable. Do not auto deploy.

## Director's explicit production requirement — now implemented in source
Director corrected earlier interpretation: use the **uploaded 27-seat JSON and new photographic backplate as the DEFAULT active Candidate 02 gameplay**, not just an opt-in preview. The 27th passenger is already in the saved source at physical slot 26, top-left rear. DO NOT alter any director XY/scale/z-order/lighting/plate parameters. Do not reopen spatial design, crop, or screenshot loops.

Active development root `/` defaults to Candidate 02; `/?cast=supernatural&candidate=02` also uses the director 27 cabin automatically. `layout=legacy26` is only an explicit compatibility mode. `src/core/candidate02-review.mjs` uses hard capacity 27 by default; `MAX_CABIN_CAPACITY=27`, legacy 26 is independently preserved. The variable arrival model (not a 27-person quota), mimic logic, inspection time and hit rules stay intact. New plate loads before active gameplay starts, including mirrored front-cabin reflections. Frozen release commits not rewritten. No public production build deployed: publishing is separate and requires director authorization under budget policy.

## Substantial gameplay work included from immediately previous batch
- Player-operable intercom (6-second cooldown and delayed 1.1-second lost-signal feedback), independent emergency lamp, door-jam diagnostic, front control buttons and keyboard I/L/J. Extra panel status/lighting/audio and Part4 spatial visible-only mutation sounds. No hidden-truth leakage or deadline extension.
- Civilian public reaction system, bounded actor-specific inspection flinch/recovery and visible-only reflection discrepancy, disabled under reduced motion; existing source-alpha face selection retained.
- This batch adds photographed door leaf jam resistance/wobble and repair-press recoil with per-kind variation and reduced-motion suppression. Visual animation only; actual fault/repair timing unchanged.
- Unit tests for promoted default 27, legacy26 compatibility, bounded door shake, operator interactions and role-specific crowd reaction.
- Prior independent ten-landing at f019434 passed (`50079700222`); new default-27 browser/mobile performance is not yet verified and must not be falsely described as passed.

## Workflow/budget
- Vercel Git auto deploy disabled in repo/account; three heavy workflows (`candidate02-release.yml`, `internal-environment.yml`, `part-two-review.yml`) manual-only. GitHub Pages tuner deploy also manual-only. No deploying this activation.
- Preserve director's original `src/dev/presets/ee-cabin-layout-director-27.json` and `src/dev/presets/cabin_backplate_gemini.webp`, integrated verbatim into `src/art/director27-layout.mjs` and `public/art/interior/director-cabin-27.webp`.
- One focused CI observation at 7cf7f2c found the old 26-capacity assertion in `tests/cd001-barrier.test.mjs`; adjusted it to assert active 27 and explicit legacy 26 at commit 549cd4f. No repeat full-browser loops or deployment. Targeted latest build/test outcome not yet confirmed. Next turn prioritize substantial CD001 character expression assets, mimic/inspection behavior, door malfunctions, floor creatures and Part4 gameplay in batches, not the cabin.

## Manual director playtest deployment — 2026-12-17 PST
- Director explicitly authorized ONE playable Candidate02 deployment with limited remaining usage. Vercel deployment `dpl_FfMcJeQivSMQ9QoPfEox4JFPdBF6` READY, immutable commit `42c3e2b94148a9f9df9fc46eb9efff047bdf57dc` (default director 27 layout, new backplate, operator controls, Part4, photo door jam). Immutable build URL `https://emergency-elevator-fp1kudgni-michaelquach604-8018.vercel.app/`.
- Login-free Vercel shareable-link access created with 30-day TTL; secret is NOT committed. User received private sharing URL in chat. Independent external browser authentication check was unavailable; READY state is provider-verified, not end-user playthrough proof.
- To make this authorized release, project ignored-build temporarily set to `exit 1`; immediately restored to `exit 0` after deployment. `vercel.json` automatic Git deployment remains disabled. First manual attempt canceled by ignore rule (`dpl_8zp23gLHYvAYF4y87Pz1kxx14szL`), second succeeded. Do NOT deploy automatically or make duplicate playtest builds.
- The deployment is commit 42c3e2b, not the later checkpoint-only HEAD. Await CD's player feedback to prioritize consequential CD001/Part4 implementation. No repetitive cabin tuning or broad CI loops. If the share link fails, address access without rebuilding gameplay.
