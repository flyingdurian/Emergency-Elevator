# CD002 — Deployment governance (Sol branches only)
Director-authorized permanent policy, 2026-12-17. Deployment is delivery, not routine verification. Use local builds and GitHub Actions for routine checks. Batch compatible changes; publish only materially distinct verified director deliverables or approved releases. Never deploy merely for source, test, CI, checkpoint or documentation commits. Avoid duplicate builds and quota retries. Record purpose, branch, commit, verification and URL for intentional deployments. Target at most ten intentional hosted deployments daily across the project, preferably fewer; this is a ceiling, not a quota. Preserve immutable approved builds, production aliases and protection. Do not alter billing or repository-wide hosting settings that affect other branches without director clearance. Evaluate GitHub Pages with manual publishing; continue gameplay independently of hosting availability. This policy applies exclusively to Sol branches and does not authorize changes to other branches.

# Sol branch isolation — mandatory
Current branch: `dev/sol-milestone-01-foundation`. All Sol writes must target only dev/sol-live-cabin-layout-tuner or dev/sol-milestone-01-foundation, with explicit branch selection. Never modify original dev branches, Instant evaluation, main, frozen builds or production deployments. No cross-branch merge or promotion without director authorization. This overrides inherited branch directions below.

# Emergency Elevator agent continuity
Work on dev/milestone-01-foundation; preserve pinned playtest branches.

## Checkpoint-first workflow (director instruction, 2026-12-16)
At activation verify branch HEAD and read ACTIVE_CHECKPOINT.md. It is the concise rolling handoff, not a substitute for creative requirements. Read only relevant source, active requirement rows or targeted decision records as needed. Do not routinely reload LEAD_DEVELOPER.md, IMPLEMENTATION_STATUS.md, full historical tracker, logs, captures or original CD_REVIEW_001.md. Consult CREATIVE_DIRECTOR_BRIEF.md when a decision depends on creative direction; original report remains authoritative and immutable. Read missing instructions if context is insufficient. Use exact run/artifact IDs and targeted slices; don't repeat verified investigations unless contradictory evidence or a relevant change requires it.

At the end replace ACTIVE_CHECKPOINT.md with the latest concise status, verified evidence, open gates and next priorities (aim under 100 lines). Preserve historical records and update requirement/approval/changelog entries only as applicable; avoid duplicating the same narrative across several files. Separate technical implementation, verification, artistic evidence and director approval. Do not deploy unreviewed experimental changes as approved baseline. Preserve assets and versioned builds; no repeated blocked binary imports.

For director playtest releases supply a login-free link (deployment-scoped sharing preferred; do not commit bearer links or weaken unrelated protection). Preserve immutable baseline and record deployment ID/commit; verify access separately.

## Director continuation rule
End each lead developer response with a short ready-to-copy activation prompt referencing the latest HEAD and ACTIVE_CHECKPOINT.md, plus only material new director instructions or unusual blockers. Do not imply background execution. State director actions separately when needed.

Recommend Medium thinking effort for routine activations and High only for difficult diagnosis/architecture; explicitly state the recommended setting with the next lean prompt. Do not claim to change model settings or predict allowance.
