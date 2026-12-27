# Emergency Elevator — active checkpoint
Working branch: `feature/openai-lead-development`. Base: Cursor/Grok `dev/cursor-grok-cd001` at `f12b54c6f35b4d948ebaf07e03339e4286306631`. Read live GitHub branch HEAD before subsequent edits. This is experimental work, NOT an approved Candidate 02 release.

## Mutation expansion — 2026-12-27
Implemented eight native-pixel variants: `cyclops-eye`, `harlequin-smile`, `greasepaint-tears`, `slasher-mask`, `chest-eye`, `porcelain-doll-face`, `mannequin-joints`, `button-eyes`. These are NOT image stickers. `src/art/catalog-procedural.mjs` repaints original animated character pixels inside frame-specific face/neck/sternum landmarks, preserves original alpha and inverse-maps head rotation. `src/art/mutation-art.mjs` runs the effects in the head and body passes; `src/core/mutation-catalog.mjs` adds metadata, conflict gates, themed sets and moderate live selection. No replacement atlas assets needed; no new moving body geometry.
A direct studio selector was added: `/dev/mutation-studio.html?mutation=cyclops-eye` (replace ID). `tests/catalog-procedural.test.mjs` tests 8 variants x 8 frames, identity/alpha preservation, incompatible combinations, and deterministic loadouts. `npm run test:mutations` is the focused regression command; original `npm test` chain remains unchanged.
Higgsfield connector was checked: accessible account has 0 credits and no alternate workspace. No credits used. Runway generation wasn't invoked.

## Verification status
Local standalone synthetic pixel-registration test passed prior to staging. Full repository Node suite, real browser composites on photographic character atlases, visual director review and build boot are NOT verified in this chat. Treat these eight as LIVE EXPERIMENTAL REVIEW CANDIDATES, not director-approved quality passes. Inspect multiple roles, eight frames, animated pose and low-light in the actual mutation studio before approving or freezing. If any effect looks pasted, disable/rework that ID rather than claiming quality.
Existing Cursor/Grok hold-route, session, Casual and Campaign 1/2 tests were reported passing at the handoff HEAD; that report precedes this change.

## Preserve
27-seat director geometry and Candidate 02 frozen baseline, Campaign 1 (15 levels x12, Nightmare/Classic), Campaign 2 (8x12), Casual (10x12, civilian-first, slow-close, breakouts), 62 prior mutation catalog entries, hidden natures, CD001 immutable report, Instant branch, title/options, EKG, PA, weather, floodlight, fog, descent, audio, portrait camera, ground-floor exit. No deployment.
Public playtest `dpl_KTYADga8zZ673hDXZ9pzbv4fXhgv` at https://ee-iphone-playtest.vercel.app/ remains unchanged; it does not include this branch.
The earlier ChatGPT Casual Continue full-file package remains uncommitted and separate; do not claim merged.

## Next
Pull `feature/openai-lead-development`, run `npm run test:mutations` and focused `node tests/campaign-two.test.mjs` and `node tests/casual-route.test.mjs`; run `npm run dev -- --host 127.0.0.1` and review `/dev/mutation-studio.html?mutation=cyclops-eye` on doctor, nurse, patient and grandmother, across all 8 frames and several lighting modes. Resolve real visual defects and seek director review. Do not deploy or touch frozen builds.

## Review-gallery addition
Added `/dev/mutation-review.html`: side-by-side ORIGINAL plus eight new mutation outputs from actual `composeCharacter`, selectable role, eight walk frames, steady/low/blackout, reveal, and animated play. This page is the preferred director acceptance gate; source-unit test still does not constitute visual approval.
