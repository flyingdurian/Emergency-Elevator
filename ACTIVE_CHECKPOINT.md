# Emergency Elevator — ACTIVE_CHECKPOINT (2026-12-17 PST)
Branch `dev/cursor-grok-cd001` from integration `224e050` (`dev/milestone-01-foundation`). Do not push this work onto the integration branch. Follow `AGENTS.md` and `docs/handoff/CURSOR_GROK_HANDOFF.md`.

## Locked
- Director 27-person cabin, `ee-cabin-layout-director-27.json`, and `cabin_backplate_gemini.webp` are unchanged.
- Landscape mirror registration stays `[1215, 49, 213, 198]`. Panel source constants `PHOTO_TOP=-108`, `PHOTO_BOTTOM=927`, `BUTTON_DROP=140` are unchanged.
- Deadlines, frozen Director01 / Candidate01 / Instant, and the published Candidate02 URL (`42c3e2b`) are unchanged.
- No deployment. Vercel and GitHub Pages stay manual-only.

## This branch
- `src/art/portrait-plate.mjs` and `src/dev/presets/ee-portrait-plate.json`: dev-only portrait map. The 1672×941 cabin is `contain-top` (uniform scale, no crop). Mirror and panel are separate aspect-locked widgets below the plate. Door and Down hits use the already-dropped photographic button rectangles. `productionDefault` must stay false.
- `dev/portrait-expression-lab.html`: director preview and JSON download for that draft. It is not wired into Candidate 02.
- `src/art/expression-coverage.mjs`: businessman blink (half/closed) and concern are the only native facial edits. Distress and every other civilian identity remain missing. Interpolation and alpha edits are rejected. Nothing here is campaign-assigned.
- Shared files were not edited: `session.mjs`, `front-lab.mjs`, `front-compositor.mjs`, `modular-control-panel.mjs`, `index.html`.

## Verified on this branch
- `node tests/portrait-plate.test.mjs`
- `node tests/expression-coverage.test.mjs`
- Reference 390×844 and 360×640 pass the finger, overlap, and 27-face checks. A 300×533 viewport correctly fails the finger minimum.

## Not done
- Native portrait is not the live camera. Gameplay still uses the stacked portrait HUD.
- No authored faces beyond the existing businessman pilot. No new Part 4 encounter content on this branch.
- Lab page was checked by the mapping tests. A director still needs to look at `dev/portrait-expression-lab.html` before any production wiring.
- Real browser playthrough of Candidate 02 was not repeated.

## Next
1. Director reviews the portrait draft visually. Only then should a follow-up PR own `front-compositor.mjs` / `front-lab.mjs` and wire an opt-in portrait camera.
2. Authored expression sheets for the next identity, starting from a real master frame, using the window/alpha test.
3. Part 4 fair tells stay on an isolated branch and must not leak hidden mimic truth.

Recommended next thinking effort: Medium.
