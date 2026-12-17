# Emergency Elevator agent continuity
Work on dev/milestone-01-foundation; preserve pinned playtest branches.

## Checkpoint-first workflow (director instruction, 2026-12-16)
At activation verify branch HEAD and read ACTIVE_CHECKPOINT.md. It is the concise rolling handoff, not a substitute for creative requirements. Read only relevant source, active requirement rows or targeted decision records as needed. Do not routinely reload LEAD_DEVELOPER.md, IMPLEMENTATION_STATUS.md, full historical tracker, logs, captures or original CD_REVIEW_001.md. Consult CREATIVE_DIRECTOR_BRIEF.md when a decision depends on creative direction; original report remains authoritative and immutable. Read missing instructions if context is insufficient. Use exact run/artifact IDs and targeted slices; don't repeat verified investigations unless contradictory evidence or a relevant change requires it.

At the end replace ACTIVE_CHECKPOINT.md with the latest concise status, verified evidence, open gates and next priorities (aim under 100 lines). Preserve historical records and update requirement/approval/changelog entries only as applicable; avoid duplicating the same narrative across several files. Separate technical implementation, verification, artistic evidence and director approval. Do not deploy unreviewed experimental changes as approved baseline. Preserve assets and versioned builds; no repeated blocked binary imports.

For director playtest releases supply a login-free link (deployment-scoped sharing preferred; do not commit bearer links or weaken unrelated protection). Preserve immutable baseline and record deployment ID/commit; verify access separately.

## Director continuation rule
End each lead developer response with a short ready-to-copy activation prompt referencing the latest HEAD and ACTIVE_CHECKPOINT.md, plus only material new director instructions or unusual blockers. Do not imply background execution. State director actions separately when needed.

Recommend Medium thinking effort for routine activations and High only for difficult diagnosis/architecture; explicitly state the recommended setting with the next lean prompt. Do not claim to change model settings or predict allowance.

## Director deployment and budget policy (2026-12-17; mandatory)
- NEVER trigger, create, or request a Vercel deployment on commit/push, test, checkpoint, documentation update, asset tweak, screenshot correction, or CI success. The Vercel project has ignored Git builds (`exit 0`) and preview deployments disabled. Do not reverse these without explicit director approval for a particular release.
- Only deploy when the creative director explicitly requests a review build, after material gameplay QA passes and the exact release commit is approved. Before any deployment, identify release target, hosting provider, commit and whether it is private or public; one immutable deployment per approved milestone, never per change. Do not consume daily build quotas for duplicate previews.
- GitHub Pages is the interim static director-preview host. Its workflow must be `workflow_dispatch` ONLY, never `push` or cron. It requires manual launch and Pages repository setup. Do not assert a publicly accessible URL until deployment has completed and been checked. Publishing pages is public exposure: never include secrets or unapproved proprietary material.
- Normal gameplay development retains targeted unit/browser verification. The dedicated cabin tuner has its own lightweight tests; editing its JSON and lighting in the browser must NOT touch production gameplay, hitboxes, deadlines, CI release gates, or Vercel.
- Keep the 27-person director JSON and backplate as an approved-for-review *composition preset*, not automatic permission to alter the frozen production 26-capacity model. Change actual runtime capacity only in a separately confirmed, tested development milestone.
