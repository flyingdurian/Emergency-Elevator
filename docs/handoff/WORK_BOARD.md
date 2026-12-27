# Work board — sequential full-stack handoff

Current holder: ChatGPT. Development branch: `feature/openai-lead-development`. Before correction: `cee47d9e2173f5e354ca88baa18d9c42ad1c0ba3`. Verify current GitHub HEAD after this commit. No parallel writer on this branch. Source Cursor/Grok `dev/cursor-grok-cd001`, integration, frozen and Instant unchanged.

## Corrective pass: director's first Keyholder test log
Observed on director Windows Node 24 at cee47d9:
- Keyholder route/contract tests PASS.
- Vite build PASS (index and Keyholder; warning only about large main chunk).
- `npm ci` FAIL because no project lockfile exists; corrected next command to `npm install`.
- `test:mutations` FAIL `chestFlow(0,1)` in mutation matrix test. Fixed source time offset rather than loosening assertion.

Actual code changed:
- `src/art/mutation-material-motion.mjs`: chest-flow zero-time fix.
- `tests/chest-flow-initial.test.mjs`: new regression for initial zero, later flow, hidden reveal.
- `src/core/keyholder-route.mjs`: meaningful timed panic, continuous accelerated walks, limited escalating consequences for missed rescue quota.
- `src/art/keyholder-play.mjs`: paused input gate, accurate motion, rescue pressure save/display, directionally filtered threat audio and metallic transients.
- `keyholder.html`: pressure dashboard and pause instructions.
- `tests/keyholder-route.test.mjs` and `tests/keyholder-contract.test.mjs`: expanded correctness checks.
- `package.json`: grouped existing Campaign 1/2/Casual tests and targeted chest regression.
- `ACTIVE_CHECKPOINT.md`, `docs/CAMPAIGN_03_KEYHOLDER.md`, `docs/handoff/CHATGPT_HANDOFF.md`, this board: evidence and next workflow.

Direct staged source execution: Keyholder test PASS (3,726 assertions); chest helper PASS at zero/late ages; 61/96 seeded landings have walking civilian panic. Post-correction complete checkout tests, build, UI, and sound still pending. No deploy; director gameplay approval pending.
