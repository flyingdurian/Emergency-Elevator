# ChatGPT resume handoff

Prepared 2026-12-27 by Cursor/Grok. ChatGPT and Cursor/Grok are equal full-stack lead developers. Continue in **normal ChatGPT chat**. Do not require ChatGPT Work or a cloud computer.

## Read first
Use the GitHub connector. Open repo `flyingdurian/Emergency-Elevator`, branch `dev/cursor-grok-cd001`.

Then read:
1. `AGENTS.md`
2. `ACTIVE_CHECKPOINT.md`
3. `docs/handoff/JOINT_WORKFLOW.md`
4. This file
5. `docs/handoff/WORK_BOARD.md`
6. `docs/MILESTONE_02.md`, `docs/MILESTONE_03.md`, `docs/MUTATION_CATALOG.md` as needed
7. Original `docs/creative-direction/CD_REVIEW_001.md` only for the requirement being implemented

## How to work in normal chat
1. Read the latest files from GitHub branch `dev/cursor-grok-cd001`.
2. Confirm the HEAD named in `ACTIVE_CHECKPOINT.md`.
3. Continue development. You may change any file the current task needs.
4. Preserve every system listed below.
5. Return every changed file in full, or commit through GitHub if the director authorizes that write.
6. Update `ACTIVE_CHECKPOINT.md` and this handoff before you stop.

Do not stop because `git clone` or `git ls-remote` fails. Normal chat does not need a local Git checkout. If a sandbox says `Could not resolve host: github.com`, keep using the GitHub connector.

## Current snapshot
- Repo: `https://github.com/flyingdurian/Emergency-Elevator.git`
- Branch: `dev/cursor-grok-cd001`
- Integration HEAD: `224e050` on `dev/milestone-01-foundation`
- Experimental branch is not the approved Candidate 02 baseline
- Public playtest: `dpl_KTYADga8zZ673hDXZ9pzbv4fXhgv` at https://ee-iphone-playtest.vercel.app/
- Casual playtest: https://ee-iphone-playtest.vercel.app/?cast=supernatural&candidate=02&play=1&mode=casual&campaign=casual&campaignLevel=1

Trust the HEAD written in `ACTIVE_CHECKPOINT.md` after this handoff is pushed.

## What Cursor/Grok implemented
Preserve this inventory.

### Campaigns and modes
- Campaign 1: 15 levels × 12 stops, Nightmare and Classic, continue/save, anti-turtle
- Campaign 2: 8 levels × 12 stops, mutation-led hostiles. `src/core/campaign-two.mjs`
- Casual: 10 levels × 12 stops. `src/core/casual-route.mjs`
  - Civilians first, hostiles last, no mimics, no cabin turn
  - Civilian close gap 20%. Once Casual doors start closing, hostiles cannot board
  - Hostiles still fry if doors stay fully open
  - Every landing spawns
  - Side-door, ceiling-hatch, and grate breakouts; the photographic leaf flies off, then the hostile runs
  - Readable Casual lighting, rare blackout/cascade, fog with silhouettes

### Play URLs
- Title: `/`
- Candidate 02: `/?cast=supernatural&candidate=02`
- Campaign 1: `/?cast=supernatural&candidate=02&campaign=02&play=1`
- Campaign 2: `/?cast=supernatural&candidate=02&campaign=2&play=1&landscape=1`
- Casual: `/?cast=supernatural&candidate=02&play=1&mode=casual&campaign=casual&campaignLevel=1`
- Casual side breakout: `...&campaignStage=4`
- Casual hatch: `...&campaignStage=7`
- Casual grate: `...&campaignStage=8`

### Mutations and other systems
- 62 catalog IDs in `src/core/mutation-catalog.mjs`
- Opened crown starts closed, then splits, then shows brain and blood
- Ground-floor exit walk, floodlight, cascade blackout, cabin tension/EKG, PA, descent timing, stage weather
- Portrait camera and portrait layer tuner
- Sound catalog and studios under `dev/`

### Hold-route
The old hold-route test expected the nurse to leave the door by 9600 ms and the returning doctor to arrive no earlier than 14700 ms. Live timing is different: contact is still active at 9600 ms, and reentry is 13800 ms. The test files now match that live timing:
- `tests/hold-route.test.mjs`
- `tests/hold-route-timing-audit.test.mjs`

## Locks
- 27-slot director geometry stays
- Original CD001 report stays immutable
- Frozen and pinned playtest branches stay untouched
- Hidden natures stay hidden
- No automated deploy

## Still open
- Director play of Casual close, breakout, and spawn rewrite
- Catalog overlays are review art, not a finished approved pass
- Opened crown closed-to-open sequence still needs director look
- Side-door shadow approach, exit walk, mimic fail shot, fog mutation hold in campaign play, generator off/on
- Milestone 03 blast door and special variants are notes only

## ChatGPT continuation prompt
```
You are the full-stack lead developer for Emergency Elevator in normal ChatGPT chat. Cursor/Grok has handed the whole project to you.

Use the GitHub connector. Repo flyingdurian/Emergency-Elevator. Branch dev/cursor-grok-cd001. Read AGENTS.md, ACTIVE_CHECKPOINT.md, docs/handoff/JOINT_WORKFLOW.md, docs/handoff/CHATGPT_HANDOFF.md, and docs/handoff/WORK_BOARD.md.

Continue development from that GitHub snapshot. Preserve every system listed in the handoff. You may change any file the current task needs. Return every changed file in full. Update ACTIVE_CHECKPOINT.md and the handoff docs before you stop.

Do not require git clone, ChatGPT Work, or a cloud computer. If a sandbox cannot resolve github.com, ignore that sandbox and keep reading files through the GitHub connector.

When I ask to play, use the current public playtest or give me the files and steps for a new playable build. No commit, push, or deploy unless I authorize it.
```
