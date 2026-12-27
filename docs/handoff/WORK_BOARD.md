# Work board — sequential full-stack handoff

Current holder: ChatGPT. Development branch: feature/openai-lead-development. Verified base before slice: 3a392f06f751f2a08f1fbe5a7b021b06293393ba; retrieve latest HEAD after commit. Cursor/Grok, integration, frozen/Instant branches untouched.

## Campaign 3 Keyholder experimental implementation
- src/core/keyholder-route.mjs — 96-stage seeded puzzle/encounter simulator, key cut matching, live boarding, panic, approach/breach, sealed exits and aggregate rescues.
- src/art/keyholder-play.mjs — actual original atlas compositor and hallway photos, side camera/panel, tactile hold/drag and Q/touch controls, tension sounds, failure/clear transitions, independent save.
- keyholder.html — industrial cabinet UI and hallway render viewport.
- src/art/title-screen.mjs — Campaign 3 menu link.
- vite.config.mjs — second page bundled.
- tests/keyholder-route.test.mjs, tests/keyholder-contract.test.mjs and package.json — focused tests.
- src/core/mutation-catalog.mjs, tests/catalog-procedural.test.mjs — ONLY Cyclops approved among the eight recent mutations; other seven blocked from live selection.
- docs/CAMPAIGN_03_KEYHOLDER.md, docs/MILESTONE_03.md, ACTIVE_CHECKPOINT.md and both handoff docs updated.

Evidence: source-level 2,973 assertions across 96 stages/96 clears passed; 2,392 mutation loadouts contained no seven rejected effects. Whole checkout tests, build, real browser/sound and director acceptance pending. No deployment.
