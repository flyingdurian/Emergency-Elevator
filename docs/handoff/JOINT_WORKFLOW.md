# Sequential Cursor/Grok + ChatGPT handoff

Director instruction, 2026-12-27. Cursor/Grok and ChatGPT are equal full-stack lead developers. Each side may change any part of the game. Work is sequential: one developer continues until the director switches, then the other continues from the handoff.

ChatGPT continues in **normal ChatGPT chat**, the same way the game was originally built. ChatGPT Work and a cloud computer are not required.

## Source of truth
GitHub repo: `https://github.com/flyingdurian/Emergency-Elevator.git`
**Current core-polish branch (director authorized 2026-12-28):** `feature/openai-core-polish-candidate`, from `feature/openai-lead-development` at `${parent}`. Cursor historical branch: `dev/cursor-grok-cd001`. Campaign X Keyholder preserved but development paused.

Read at every activation:
1. `AGENTS.md`
2. `ACTIVE_CHECKPOINT.md`
3. `docs/handoff/JOINT_WORKFLOW.md`
4. `docs/handoff/CHATGPT_HANDOFF.md`
5. `docs/handoff/WORK_BOARD.md`
6. Original `docs/creative-direction/CD_REVIEW_001.md` only for the creative requirement being implemented

A handoff is complete only when the latest work is on GitHub and the checkpoint names the exact HEAD.

## How a turn works
1. Director gives the project to one developer.
2. That developer reads the latest GitHub branch and the handoff files, then continues as full-stack lead.
3. That developer implements and records what changed.
4. When the director asks, the work is committed and pushed.
5. Director switches developers. The next developer reads the new GitHub HEAD and continues. Nothing from the previous turn is skipped.

## ChatGPT normal chat
ChatGPT uses the GitHub connector to read `dev/cursor-grok-cd001`. That is the normal-chat checkout.

Do not require `git clone`, `git ls-remote`, ChatGPT Work, or a cloud computer. If a code sandbox cannot resolve `github.com`, ignore that sandbox and keep working from the GitHub file reads.

When ChatGPT changes files, it must return every changed file in full, or commit through the GitHub connector if the director authorizes that write. A summary without the files is not a handoff.

## Cursor/Grok
Cursor/Grok uses the local Git checkout, runs tests, and can commit and push when the director asks.

## Playable builds
The current public playtest is https://ee-iphone-playtest.vercel.app/
A new public deploy happens only when the director names that release. After ChatGPT changes code, the director can play a new deploy, or run the returned files locally.

## Locks that both developers keep
- Integration branch `dev/milestone-01-foundation` stays single-writer
- Frozen Director01, Candidate01, Instant, and pinned playtest branches stay untouched
- Candidate 02 stays 27 seats; do not change director slot geometry
- Original CD001 report stays immutable
- Hidden passenger natures stay hidden
- No automated Vercel or GitHub Pages publish
