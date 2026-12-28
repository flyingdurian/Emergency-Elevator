# Emergency Elevator — ACTIVE_CHECKPOINT (2026-12-28)

**Owner:** ChatGPT, sequential full-stack lead. **Active branch:** `feature/openai-core-polish-candidate` created from `e1d86f10c87a25212612757334ea7d50faacf99e` (`feature/openai-lead-development`). Fetch current HEAD after the new commit; don't assume starting SHA remains HEAD. Frozen releases, Cursor/Grok and integration untouched.

## Director decision — takes precedence over preceding Keyholder checkpoint
- **Campaign X · Keyholder is on hold.** Existing `/keyholder.html?showcase=1` and `?continue=1` are preserved as experimental archives; no future numbered Campaign 3 has been selected. Keyholder is not a candidate approval gate.
- Director authorizes a new isolated **Core Polish Candidate** branch and incremental improvements to original elevator-door + rescue + mimic-inspection gameplay, Campaign 1, Campaign 2, Casual, Candidate 02. Preserve the established formula, approved 27 slots, photographic plates, dynamic display, patient native distress, mutation matrix, and Cyclops-only among latest eight trial additions.
- Director prefers actual visual references from installed assets rather than conceptual art and concise, gameplay-oriented reports. No broad redesign or asset credit spending.

## First candidate slice — correctness and visible art review
1. Separate Campaign 1, Campaign 2 and Casual persisted runs/progression; versioned `ee.campaign.run.v2.{02,2,casual}` and `ee.campaign.progress.v2.{02,2,casual}`. Continue uses the saved campaign identity, never assumes Campaign 1. Invalid/mismatched save modes/levels rejected; legacy v1 carries into Campaign 1 only. Clearing or dying in one campaign does not destroy the others; Casual progress records separately; Campaign 1 unlock gate unchanged.
2. Rename Keyholder label on landing, archived experiment page and docs to **Campaign X**. Leave numbered Campaign 3 vacant; Keyholder game logic, assets and URLs unchanged.
3. Add `dev/core-quality-board.html`, displaying real registered civilian/creature frames and mutation variants through the **same** `composeCharacter` compositor as gameplay against an installed hallway plate, with locally auditioned replacements disabled; eight-frame strip, actual content coverage, lighting toggles. This is a visual review tool, not an invented environment or approved gameplay screenshot.
4. Add `scripts/audit-core-assets.mjs` that verifies registered character and mutation image file byte sizes / SHA-256, eight-frame metadata, 27 civilian definitions, 20 creature definitions and authored reaction coverage. Records unregistered sources separately; never auto-installs rejected distress art.
5. Add `tests/campaign-state-isolation.test.mjs`, `tests/core-assets.test.mjs`; update `tests/run-save.test.mjs` and `npm test`/`npm run test:campaigns` to include coverage. Preserve all existing tests and campaigns.

## Verification — do not overclaim
- New state isolation test executed via exact staged JavaScript in controlled V8: **34 assertions PASS**. New source `src/art/title-screen.mjs` and `src/art/front-lab.mjs` syntax parsed. GitHub manifest tree confirms 50 base/expanded atlases plus two specialized, 48 image mutation parts, and no missing manifest-referenced files or byte-count mismatches. This does **not** verify SHA-256 content, image appearance, camera/animation or browser input.
- **Not yet executed on a full local Node checkout:** `npm test`, `npm run test:campaigns`, `npm run test:mutations`, `npm run build`, Playwright, and the new byte/hash preflight. Browser visual board has not been captured/approved. The new scripts and tests are committed for local execution; any failures must be reported and corrected.
- No gameplay sprites, character motions, mutation rendering/selection, 27-slot layout or live sound engine have been changed in this first slice.

## Next candidate gates
**Activation 2:** director-representative before/after gameplay scenarios: patient pleading, civilian waiting/panic, hostile glass approach/retreat, mimic inspection; identify exact native sprite and synchronized audio gaps, improve only evidence-supported existing mechanics without generic deformation. Use recorded original audio where available; no paid credits without separate approval.
**Activation 3:** coherent encounter/pacing/physical-audio refinements, stress/performance test on Campaign 1/2/Casual, desktop/portrait quality evidence; do not modify pinned geometry or create slop.
**Activation 4 only if needed:** fix real-playtest blockers, package a **Core Polish Candidate A** for a local gameplay pass. No deployment until director explicitly authorizes it.

## Local instructions
```sh
git switch feature/openai-core-polish-candidate
git pull --ff-only
npm run audit:core-assets
npm run test:campaigns
npm run test:mutations
npm test
npm run build
npm run dev
```
Open `http://localhost:5173/dev/core-quality-board.html` to inspect actual registered sprites and mutation placement. Main game remains at `http://localhost:5173/`. Developer board is **not** a substitute for live browser capture or director acceptance. Follow `docs/CORE_POLISH_CANDIDATE.md`. Commit to this new branch only. No deploy.
