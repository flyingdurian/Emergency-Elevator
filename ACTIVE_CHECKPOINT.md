# Emergency Elevator — active checkpoint (2026-12-17 PST)
Branch dev/milestone-01-foundation, verify HEAD. Frozen Director01 1778187, Candidate01 713abb7; Instant isolated. Candidate02 not deployed.

## Director direction: 26-person close 2D cabin, variable capacity
- User reference is a target for the 5+5+6+5+5 staggered depth arrangement. 26 is MAX internal capacity, not a mandated per-stage boarding count. Landings may cap at any integer 10–26, with an independent smaller actual scripted arrival count; no fixed hidden rescue quota. Keep original close photographic cabin and sprite assets, do not reopen spatial reconstruction, preserve player fairness and frozen builds.
- New hardcoded 26 slots, center-out fill for sparse scenes, stable survivor positions, depth-dependent scale/brightness/saturation, slight seeded jitter, shoulder shadows. Candidate02 opt-in staggeredCabin; original torso inspection intact. New seeded caps 10–26 plus director override ?stageCaps=10,15,16,20,25,26,... and safe effective cap to protect already-authored arrivals. Never force 26 to board or change encounter deadlines.

## Verified
- Base 5ae06ba: all six workflows SUCCESS (focused 50001522901, Part2 50001522837, Part4 50001522972, inspection 50001522792, full 50001522847, independent Candidate02 ten-landing 50001522924). Previous baseline ten landings 15/15, zero wrong/late/left, 1500 points, 2 mimic ejections, door jam recovery.
- New staggered build 8cc7c6a: npm test and Vite build PASSED. Browser focused 50015947897 produced full actual 1/5/10/15/16/20/25/26 screenshots and JSON in artifact 17097799574: faces + robust real pointer selections ALL 1/1,5/5,10/10,15/15,16/16,20/20,25/25,26/26. Actual photos inspected: substantially more depth/shoulder overlap; far-row heads near ceiling seam. 26-person creative approval not granted yet. Director screenshots and coverage exported under review-captures/cd001-staggered-*.
- Focused workflow otherwise failed because TWO-LANDING smoke test took a blocking canvas screenshot before time-critical mimic selection; target absent by the time the test queried it. Independent FULL route for 8cc7c6a also failed: landing 3 mimic left uncontained (artifact 17096424796 had first 3 stage records), likely screenshot delay in inspection window. No deadline extensions or gameplay rule changes. Tests now capture fast JPEG data before decisions and save after; also require rendered passenger synchronization before picking. These corrections at 6650ee0 and 5158e47. Pending rerun evidence before Candidate02 release.
- Added director-authored stage-cap list and cumulative 26-passenger simulated boarding test; npm test on first staggered commit passed, new stress test requires latest verification. New mobile 10/26 count touch test and director index link added latest.

## Open gates
- Verify amended time-safe release and two-landing smoke tests; responsive mobile touch; complete full browser suite; inspect 26 scene artistic headroom and character depth; no false detection/cue leak; authored character expressions and atmosphere. Only then immutable login-free Vercel Candidate02 review, preserve frozen builds and Instant. Do not approve based on static geometry alone.

## Resume
AGENTS.md, checkpoint, latest HEAD and targeted CI artifacts only. Correct actual new regression, no repetitive polling; continue substantive CD001 work. Recommend High if cross-system regression persists, Medium otherwise. Report actual verification distinctly from creative approval.
