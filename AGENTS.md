# Emergency Elevator agent continuity
Work on dev/milestone-01-foundation; preserve pinned playtest branches.

## Checkpoint-first workflow (director instruction, 2026-12-16)
At activation verify branch HEAD and read ACTIVE_CHECKPOINT.md. It is the concise rolling handoff, not a substitute for creative requirements. Read only relevant source, active requirement rows or targeted decision records as needed. Do not routinely reload LEAD_DEVELOPER.md, IMPLEMENTATION_STATUS.md, full historical tracker, logs, captures or original CD_REVIEW_001.md. Consult CREATIVE_DIRECTOR_BRIEF.md when a decision depends on creative direction; original report remains authoritative and immutable. Read missing instructions if context is insufficient. Use exact run/artifact IDs and targeted slices; don't repeat verified investigations unless contradictory evidence or a relevant change requires it.

At the end replace ACTIVE_CHECKPOINT.md with the latest concise status, verified evidence, open gates and next priorities (aim under 100 lines). Preserve historical records and update requirement/approval/changelog entries only as applicable; avoid duplicating the same narrative across several files. Separate technical implementation, verification, artistic evidence and director approval. Do not deploy unreviewed experimental changes as approved baseline. Preserve assets and versioned builds; no repeated blocked binary imports.

For director playtest releases supply a login-free link (deployment-scoped sharing preferred; do not commit bearer links or weaken unrelated protection). Preserve immutable baseline and record deployment ID/commit; verify access separately.

## Director continuation rule
End each lead developer response with a short ready-to-copy activation prompt referencing the latest HEAD and ACTIVE_CHECKPOINT.md, plus only material new director instructions or unusual blockers. Do not imply background execution. State director actions separately when needed.

Recommend Medium thinking effort for routine activations and High only for difficult diagnosis/architecture; explicitly state the recommended setting with the next lean prompt. Do not claim to change model settings or predict allowance.

## Director's strict deployment budget gate (2026-12-17)
- No automated Vercel deployments. The connected Vercel project is currently configured to ignore Git builds using `exit 0`, with preview deployments disabled. Do not remove or override these controls without explicit director approval for one specific release. A commit, CI pass, doc change, screenshot, layout preset or milestone checkpoint is NEVER a deployment request.
- GitHub Pages director preview is manual-only through `.github/workflows/director-pages.yml` on default branch `main`. A human must enable GitHub Pages in Settings → Pages and manually run workflow. No push/PR-triggered Pages publication. Never claim a preview is live before verifying the deployment URL. GitHub Pages is publicly visible and currently reserved for the isolated layout tuner, not full gameplay.
- One approved immutable release per milestone, not 100 near-identical builds per day. Accumulate compatible work; use focused CI on meaningful gameplay source changes; skip full browser/release workflows for docs, editor tuning and checkpoints unless a relevant game-code change requires them.
- Director explicitly approved production integration on 2026-12-17: the 27-slot JSON and replacement backplate are now the active Candidate 02 gameplay default. Do NOT revert to 26 or require `layout=director27`. The `layout=legacy26` path exists only for compatibility; pinned frozen builds and Instant remain untouched. Do not reinterpret this as permission to deploy or modify director-set geometry. Avoid cabin screenshot iteration.

## Joint Cursor/Grok + ChatGPT contribution protocol (director, 2026-12-17)
- The integration branch `dev/milestone-01-foundation` is single-writer: only the nominated integration owner merges approved PRs. Cursor/Grok should branch from its latest HEAD as `dev/cursor-grok-cd001`; ChatGPT side uses `feature/openai-<topic>` when parallel work is in progress. No peer direct pushes to integration, cross-branch rebases of unowned work, or forced updates.
- Every shared-file edit (`src/core/session.mjs`, `src/art/front-lab.mjs`, `src/art/front-compositor.mjs`, `src/art/modular-control-panel.mjs`, `index.html`) requires PR ownership and source SHA so collaborators don't overwrite each other. Delegate independent modules/assets without conflict, then integrate via reviewed PR.
- Read `docs/handoff/CURSOR_GROK_HANDOFF.md` for exact current baseline, known limitations, director-approved art, and next tasks; the **original CD001 report** is immutable source of creative requirements. Check `ACTIVE_CHECKPOINT.md` for current state, not historical full logs.
- User's Vercel/GitHub Pages budget restrictions apply to both agents; no automatic deploy or CI flood. Frozen releases and Instant branches immutable. Every PR distinguishes implementation from observed browser validation and director approval.
