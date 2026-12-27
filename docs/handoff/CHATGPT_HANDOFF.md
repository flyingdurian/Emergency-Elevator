# ChatGPT continuation handoff — native mutation expansion
Current holder: ChatGPT (sequential full-stack lead). Repo: `flyingdurian/Emergency-Elevator`.
Base: Cursor/Grok `dev/cursor-grok-cd001` at `f12b54c6f35b4d948ebaf07e03339e4286306631`. ChatGPT branch: `feature/openai-lead-development`. Verify live branch HEAD; do not assume this base SHA remains HEAD after the mutation commit.

Read `AGENTS.md`, `ACTIVE_CHECKPOINT.md`, `docs/handoff/JOINT_WORKFLOW.md`, this file and `docs/handoff/WORK_BOARD.md` on handoff.

## Gameplay and invariants preserved
Candidate 02 approved 27-seat geometry; Campaign 1 (15x12 Nightmare/Classic), Campaign 2 (8x12), Casual (10x12 civilians-first, slow door close and environment breakouts); hidden passenger natures; original CD001, frozen and Instant builds; existing 62 catalog entries, mutation matrix, approved art, cabin/EKG/audio, weather/fog, title/continue, lighting, PA, portrait and exit walk.

## Current change
Eight experimental new character-native mutations: cyclops-eye, harlequin-smile, greasepaint-tears, slasher-mask, chest-eye, porcelain-doll-face, mannequin-joints and button-eyes. No opaque art sheets. `src/art/catalog-procedural.mjs` derives them from original sprite pixels, uses each frame's anatomical anchors, follows the current head transform and preserves native alpha. `mutation-art.mjs` wires into the existing compositor; `mutation-catalog.mjs` adds conflict-safe meta/selection and themed presets; `dev/mutation-studio.html` supports `?mutation=<id>` for direct review. This is experimental, not artist-approved.

## Evidence and next verification
Local synthetic pixel integrity test passed; photographic real-cast render QA and whole repository tests not yet run. In your full checkout run `npm run test:mutations`, `node tests/campaign-two.test.mjs`, `node tests/casual-route.test.mjs`, then review each mutation with doctor, nurse, patient, grandmother and all eight frames in `/dev/mutation-studio.html`. Reject or refine unnatural seams before director signs off.
Higgsfield connected but showed zero credits; paid generations skipped. No deployment.
Earlier separate Casual Continue fixes are not included. Campaign 2 Continue routing remains a separate known issue; opened-crown, fog, side-door shadow and breakouts still require director review.

Director visual acceptance shortcut: after running Vite locally, open `http://localhost:5173/dev/mutation-review.html` to compare the unmodified character with all eight new mutations simultaneously. Select doctor, nurse, patient and grandmother, cycle frames and lighting. This is actual renderer output, not a static mock.
