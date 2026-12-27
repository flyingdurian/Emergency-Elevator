# ChatGPT resume handoff

Prepared 2026-12-24 by Cursor/Grok for the creative director. ChatGPT was on standby while Cursor/Grok carried Milestone 02 experimental work. This file is the resume brief. `docs/handoff/JOINT_WORKFLOW.md` is the future team contract.

## Read first
1. `AGENTS.md`
2. `ACTIVE_CHECKPOINT.md`
3. `docs/handoff/WORK_BOARD.md`
4. `docs/handoff/JOINT_WORKFLOW.md`
5. This file
6. `docs/MILESTONE_02.md`, `docs/MILESTONE_03.md`, `docs/MUTATION_CATALOG.md` as needed
7. Original `docs/creative-direction/CD_REVIEW_001.md` only for the requirement being implemented

Do not reload the full historical tracker, old captures, or `LEAD_DEVELOPER.md` unless the checkpoint is insufficient.

## Repo state ChatGPT must not guess
- GitHub: `https://github.com/flyingdurian/Emergency-Elevator.git`
- Current local branch: `dev/cursor-grok-cd001`
- Current local HEAD: `cbbe753` (`Ship the experimental Milestone 02 campaign, anti-turtle trial, and retail landing.`)
- `origin/dev/cursor-grok-cd001` is at `cbbe753`
- Integration branch `dev/milestone-01-foundation` is at `224e050`
- The playable Milestone 02 work after `cbbe753` is **uncommitted**
- Dirty tree: 54 modified files, 73 untracked files
- ChatGPT cloning GitHub today will **not** see Casual mode, Campaign 2, the 62-mutation catalog, Casual breakouts, or the latest public playtest source
- Resume is blocked until the director authorizes a commit and push of this snapshot, or ChatGPT is given this same working tree

## What GitHub already has at `cbbe753`
Experimental Milestone 02 campaign, anti-turtle trial, and retail landing. That commit is the last shared snapshot. Everything below is later local work unless a later commit exists.

## Uncommitted experimental work to preserve
This list is the resume inventory. Do not rewrite it from memory.

### Campaigns and modes
- Campaign 1: 15 levels × 12 stops, Nightmare and Classic, continue/save, anti-turtle, authored halls
- Campaign 2: 8 levels × 12 stops, mutation-led hostiles, brighter hall mix. `src/core/campaign-two.mjs`
- Casual: 10 levels × 12 stops. `src/core/casual-route.mjs`
  - Civilians first, hostiles last, no mimics, no cabin turn, no sandwich
  - Civilian close gap 20%. Once Casual doors start closing, hostiles cannot board
  - Hostiles still fry if doors stay fully open
  - Every landing spawns. Former empty library stops now have civilians
  - Side-door, ceiling-hatch, and grate breakouts. Photographic leaf flies off, then the hostile runs
  - Readable Casual lighting, rare blackout/cascade, fog with silhouettes
- Title, continue, options, retail Start, portrait/landscape split

### Play URLs
- Title: `/`
- Candidate 02 baseline: `/?cast=supernatural&candidate=02`
- Campaign 1: `/?cast=supernatural&candidate=02&campaign=02&play=1`
- Campaign 2: `/?cast=supernatural&candidate=02&campaign=2&play=1&landscape=1`
- Casual: `/?cast=supernatural&candidate=02&play=1&mode=casual&campaign=casual&campaignLevel=1`
- Casual side breakout: `...&campaignLevel=1&campaignStage=4`
- Casual hatch: `...&campaignLevel=1&campaignStage=7`
- Casual grate: `...&campaignLevel=1&campaignStage=8`
- Local Vite used in this workspace: `http://localhost:5174/`

### Public playtest
- Project: `ee-iphone-playtest`
- Deployment: `dpl_KTYADga8zZ673hDXZ9pzbv4fXhgv`
- Login-free URL: https://ee-iphone-playtest.vercel.app/
- Casual: https://ee-iphone-playtest.vercel.app/?cast=supernatural&candidate=02&play=1&mode=casual&campaign=casual&campaignLevel=1
- Verified HTTP 200, no login, `Cache-Control: no-store`
- This deploy is experimental playtest, not approved Candidate 02 baseline
- Do not deploy again unless the director names one release

### Mutations
- Catalog size: 62 IDs in `src/core/mutation-catalog.mjs`
- Tags travel as `mutationTags` so the catalog can grow past 32-bit masks
- Placement: `public/art/mutations/placement.json`
- Studio: `/dev/mutation-studio.html`
- Opened crown starts closed, scalp splits, brain shows, blood runs
- Catalog overlays are implemented for review, not director-approved as a finished art pass

### Other implemented systems
- Ground-floor exit walk, building exit plate
- Floodlight for complete blackouts
- UV/industrial flashlight experiments; handheld industrial flashlight was later shelved from Campaign 1 play
- Cascade blackout, cabin tension/EKG, PA announcements, descent timing
- Stage weather, rain/smoke/fire halls
- Portrait camera and portrait layer tuner
- Sound catalog and studios under `dev/`

### New modules ChatGPT should treat as existing
`src/core/casual-route.mjs`, `campaign-two.mjs`, `campaign-progress.mjs`, `mutation-catalog.mjs`, `cascade-blackout.mjs`, `floodlight.mjs`, `cabin-tension.mjs`, `descent-timing.mjs`, `uv-flashlight.mjs`, `player-settings.mjs`, `passenger-gender.mjs`, `src/art/building-exit.mjs`, `ekg-monitor.mjs`, `hostile-readout.mjs`, `stage-weather.mjs`, `uv-flashlight.mjs`, `src/audio/pa-announcements.mjs`

### Shared files already dirty
`src/core/session.mjs`, `src/art/front-lab.mjs`, `src/art/front-compositor.mjs`, `src/art/modular-control-panel.mjs`, `index.html`

Casual close blocking lives in `session.mjs`. Breakout fly redraw lives in `front-compositor.mjs` and `src/art/environment-entrance.mjs`. Do not overwrite these without reading the current files.

## Locks
- 27-slot director geometry stays
- Original CD001 report stays immutable
- Frozen and pinned playtest branches stay untouched
- No automated Vercel or Pages deploy
- Hidden passenger natures stay hidden
- Integration branch stays single-writer

## Last verified evidence
- `node tests/casual-route.test.mjs` passed
- `node tests/session.test.mjs` passed
- `node tests/cd001-barrier.test.mjs` passed
- Playwright Casual Level 1: side door flies, close after civilians leaves hostile at glass, hatch panel flies, grate flies, library has civilians, corridor hostile rushes after civilian boards
- `hold-route.test.mjs` still fails at line 9. Pre-existing. Do not treat a full `npm test` as green.

## Still open
- Director play of Casual close, breakout, and spawn rewrite
- Catalog art approval and opened-crown look
- Side-door shadow approach, exit walk, mimic fail shot, fog mutation hold in campaign play, generator off/on
- Milestone 03 blast door and special variants are notes only
- No commit of the dirty tree

## ChatGPT first activation
Wait until the work board snapshot is on GitHub or this working tree is the workspace. Then:
1. Verify HEAD and dirty/clean state against this file
2. Read the work board and claim one starter task that does not touch Cursor/Grok shared files
3. Implement only that claim
4. Update checkpoint and work board

## ChatGPT activation prompt
```
Resume Emergency Elevator as the ChatGPT developer. Repo https://github.com/flyingdurian/Emergency-Elevator.git. Read AGENTS.md, ACTIVE_CHECKPOINT.md, docs/handoff/WORK_BOARD.md, docs/handoff/JOINT_WORKFLOW.md, and docs/handoff/CHATGPT_HANDOFF.md. Confirm the Milestone 02 snapshot is actually present before editing. Do not touch Cursor/Grok owned shared files unless the work board reassigns them. Claim one independent task, keep existing routes bootable, run focused tests, and update the checkpoint and work board. No commit, push, or deploy unless the director asks. Recommend High thinking for this first resume.
```
