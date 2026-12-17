# Sol tuner checkpoint — 2026-12-17
Exclusive branch: dev/sol-live-cabin-layout-tuner. Follow branch-local AGENTS.md. Never write original branches, Instant, main or frozen builds.
## Implemented
- Director uploaded src/dev/presets/cabin_backplate_gemini.webp and ee-cabin-layout-director-27.json; both retrieved successfully. Preset preserves original 26 slots and adds rear-left slot 26.
- 0793575 imports director preset and photo as dev defaults; original photo button retained.
- Inherited daed960 supports 26/27 imports and row-aware keyboard movement; 60cfe43 implements rotation-aware photo coverage.
- 1078dbd updates browser test for 27 slots, transformed drag coordinates, guide inspector and original photo restoration.
- 5e8317d scopes tuner smoke workflow to Sol branch.
## Verification
- GitHub writes confirmed. No browser pass claimed: push workflow query for 5e8317d returned no runs at time of check.
- Next: obtain targeted workflow result; verify actual sprite count, photo crop corners, JSON roundtrip, guide drag and reset source consistency. Fix confirmed failures only.
- Hosted Sol-only dev preview remains pending; do not deploy production or trigger Candidate02 gates. No more asset transfer investigations.

## Hosted tuner activation
- Baseline run 50056923952 job 154317434088 passed all steps including Playwright and ordinary build exclusion.
- ab1d2f5 adds explicit preview opt-in, reset source consistency, rendered-slot diagnostics.
- 8ba7fd7 adds vite.tuner.config.mjs, output dist-tuner. 970b067 adds rendered-slot and reset regression.
- New changes not yet verified. Dedicated Vercel preview must use npx vite build --config vite.tuner.config.mjs and dist-tuner, no production settings changes. Crop pixel verification and login-free access pending.
- Director requests larger batches of substantive work per activation, including compatible milestone backlog work on separate Sol branch.
