# Emergency Elevator — active checkpoint (2026-12-17 PST)
Branch dev/milestone-01-foundation. Verify latest HEAD. Frozen Director01 1778187, Candidate01 713abb7; Instant isolated. Candidate02 not deployed.

## Director decision — rear crowd and capacity
- Reference 26-sprite staggered FIVE-row composition is a density/depth target only; use original photographic close legacy cabin and native 2D character art. NO spatial reconstruction. 26 is a physical maximum, NOT a passenger target per landing, and no predictable rescue quota. Director may author landing caps at any integer 10–26. Preserve existing encounter arrival counts and timing, which remain intentionally variable and lower than maximum.
- Hardcoded 5+5+6+5+5 geometry, centered-first filling, stable slot identity through ejection, row scale/brightness/saturation falloff and shoulder AO. Reversible behind staggeredCabin flag. Legacy torso remains selectable. Capacity plan seeded and independent of hidden identity, raises effective cap to safely accommodate already assigned boardable actors; authoring >26 is rejected, never silently strands an authored civilian.

## Previous verified baseline
- 5ae06ba all SIX workflows SUCCESS: focused 50001522901, Part2 50001522837, Part4 50001522972, inspection 50001522792, full photographic browser 50001522847, independent ten-landing route 50001522924. Prior full 9474c2b ten landings 15/15, zero wrong/late/left, 1500 points 3 stars, two mimics rejected, one half-jam recovered. Do not infer current staggered artwork is approved from previous baseline.
- Existing close legacy prior 51/51 face and pointer targets at 1/5/10/15/20, prior integrated boarding lighting min .43 then 1, seven inside footsteps, V4 mounted plate dark oxidized, Face Clasp motion/visible audio and chest runoff; new 26-row experience requires fresh evidence.

## Current batch — committed, verification pending
- New authored src/art/staggered-cabin.mjs 26 slots 5/5/6/5/5, centered filling without reshuffling survivors, scale ~1→.79, brightness 1→.777, row shadows. Candidate02 uses staggeredCabin=true and max capacity26; original legacy and frozen builds remain unchanged.
- New src/core/variable-cabin-capacity.mjs seeded per-landing occupancy caps 10–26 and safe effective cap. This config is a physical bound, not generated spawn count or target. Snapshot has internal stageCapacity; not presented as rescue quota. Existing authored stage arrivals untouched, no deadline extensions.
- Director crowd lab supports 0–26 arbitrary occupancies, layout selector, same photographic art, comparison export. New browser screenshots and actual source-alpha + real pointer selection at 1/5/10/15/16/20/25/26. Unit tests verify geometry, stable placement, max bound and fairness. CI results must be checked. Fix demonstrated 26-face occlusion and targetability before considering release or claiming artistic acceptance.

## Open gates
- Actual 26-person rendered samples and desktop/mobile targets, no unintended exposure through concealment, visual headroom, lighting and clothing legibility. Candidate02 ten-landing end-to-end new-head pass, full browser regression, full soundtrack and expression quality; then immutable Vercel login-free deployment verified independently. Do not prematurely deploy.

## Resume
Read AGENTS.md and checkpoint, verify current workflows and actual review artifacts. Correct proven occlusion while maintaining readability; advance character/atmosphere requirements in tandem, no spatial looping. Update checkpoint and requirement rows, concise next prompt with Medium unless difficult occlusion fix justifies High.
