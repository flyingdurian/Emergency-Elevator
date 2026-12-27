# Active checkpoint

Branch `dev/cursor-grok-cd001` at `cbbe753`, uncommitted Milestone 02 work. Integration HEAD stays `224e050`. This experimental branch is not the approved Candidate 02 baseline.

## This pass
Director asked to start the ChatGPT handoff and a true joint workflow. ChatGPT was on standby while Cursor/Grok carried the experimental tree.

Handoff files:
- `docs/handoff/CHATGPT_HANDOFF.md`
- `docs/handoff/JOINT_WORKFLOW.md`
- `docs/handoff/WORK_BOARD.md`

Casual close, breakout, and spawn rewrite from the previous pass remain in the dirty tree. Public playtest remains `dpl_KTYADga8zZ673hDXZ9pzbv4fXhgv` at https://ee-iphone-playtest.vercel.app/.

## Resume blocker
GitHub `origin/dev/cursor-grok-cd001` is still `cbbe753`. The playable Casual, Campaign 2, catalog, and breakout work is uncommitted: 54 modified files and 73 untracked files. ChatGPT cannot resume that progress from GitHub until the director authorizes a commit and push, or ChatGPT is given this same working tree.

## Verified
Handoff docs written. No new gameplay change this pass. Previous Casual tests and Playwright checks remain the last gameplay evidence.

Local Casual: http://localhost:5174/?cast=supernatural&candidate=02&play=1&mode=casual&campaign=casual&campaignLevel=1
Public Casual: https://ee-iphone-playtest.vercel.app/?cast=supernatural&candidate=02&play=1&mode=casual&campaign=casual&campaignLevel=1

## Still open
Director decision: commit and push the Milestone 02 snapshot so ChatGPT can resume. Catalog overlays remain review art. Opened crown still needs director look. `hold-route.test.mjs` still fails at line 9. No commit.
