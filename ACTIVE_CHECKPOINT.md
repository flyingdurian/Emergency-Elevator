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
