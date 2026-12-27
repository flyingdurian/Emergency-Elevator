# Joint Cursor/Grok + ChatGPT workflow

Director instruction, 2026-12-24. Both developers can do every kind of task. Parallel work is allowed only when each side can see what the other is doing and the new work lands without breaking the other side.

## Source of truth
Read these in order at every activation:
1. `AGENTS.md`
2. `ACTIVE_CHECKPOINT.md`
3. `docs/handoff/WORK_BOARD.md`
4. `docs/handoff/JOINT_WORKFLOW.md`
5. `docs/handoff/CHATGPT_HANDOFF.md` or `docs/handoff/CURSOR_GROK_HANDOFF.md` for the receiving side
6. The original `docs/creative-direction/CD_REVIEW_001.md` only for the creative requirement being implemented

`ACTIVE_CHECKPOINT.md` is the rolling status. `WORK_BOARD.md` is the live claim list. If those two disagree, stop and reconcile before editing code.

GitHub is the shared repo: `https://github.com/flyingdurian/Emergency-Elevator.git`. Uncommitted local files are invisible to the other developer. A handoff is incomplete until the director authorizes a commit and push of the agreed snapshot.

## Branches
- Integration: `dev/milestone-01-foundation`. Single writer. Only the nominated integration owner merges approved PRs.
- Cursor/Grok experimental: `dev/cursor-grok-cd001`
- ChatGPT: `feature/openai-<topic>` from the latest agreed snapshot named on the work board
- Frozen Director01, Candidate01, Instant, and pinned playtest branches stay untouched
- No peer direct pushes to integration, no cross-branch rebase of unowned work, no force push

## How to take work
1. Read the work board. If the other developer already claimed the system or a shared file, pick a different task or wait.
2. Write a claim on the work board: owner, topic, branch, base SHA, files to touch, shared files if any, and the player-visible goal.
3. Prefer a new independent module plus a narrow adapter. Keep campaign rules, mutations, audio catalogs, and art placement in their own files when possible.
4. Shared files need an owner and base SHA before edit: `src/core/session.mjs`, `src/art/front-lab.mjs`, `src/art/front-compositor.mjs`, `src/art/modular-control-panel.mjs`, `index.html`.
5. If a new mechanic must touch a shared file, add the smallest adapter and record the contract on the work board so the other developer can call it without rewriting it.
6. Run focused tests for the touched modules. Separate implementation, browser observation, and director approval.
7. Update `ACTIVE_CHECKPOINT.md` and the work board before ending the pass. Clear or hand off the claim.

## Contracts that keep parallel work safe
- Hidden natures stay hidden. Public presentation may use appearance, motion, lighting, and authored tells only.
- Candidate 02 stays 27 seats. Do not change director slot geometry.
- New Casual, Campaign 1, Campaign 2, mutation, audio, or portrait work must keep existing routes bootable.
- A new hostile, door, or spawn rule goes into the route module that owns that campaign, then `session.mjs` only if the session contract itself must change.
- Do not revert the other developer's claimed files to make a local test pass.
- Do not deploy unless the director names one specific release.

## Integration
Each finished slice becomes a focused PR against `dev/milestone-01-foundation` with requirement ID, starting SHA, changed paths, player-visible effect, public vs hidden information, invariants, tests actually run, and remaining blockers. The other developer reviews for collisions before merge.

## Deployment budget
No automated Vercel or GitHub Pages publish. One director-approved release at a time. Record deployment ID and verify a login-free URL separately.
