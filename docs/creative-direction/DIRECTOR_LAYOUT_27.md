# Director layout 27 — authoritative visual preset

Director's submission dated 2026-12-17, files:
- `src/dev/presets/ee-cabin-layout-director-27.json`
- `src/dev/presets/cabin_backplate_gemini.webp` (1344×756)

Review: 27 independently named physical slots (0–26), no duplicate IDs, five depth rows 5/5/6/5/6. The new 27th position is rear-left at x=.12/y=.22, scale .84. All five row controls, global overhead/edge/contact lighting parameters, backplate identity and safety guides are present. The new plate has a central caged fluorescent, visibly converging steel rails and cropped interior steel walls. This is a director submitted visual layout, NOT yet verified in live gameplay with 27 independently targetable faces.

The Live Cabin Layout Tuner loads this director preset and backplate by default, and the Reset button returns to this baseline. Future work should use exported JSON as the authoritative approved composition, not reconstruct screenshot coordinates. A separate director-approved production integration must update actual capacity math and run the 27-target, occupancy, camera, and mobile time gates. Existing production simulation remains unchanged.

GitHub Pages: only the static director tuner is eligible for manual publishing from the isolated branch through `.github/workflows/director-pages.yml` on the default branch. It is a publicly accessible presentation tool if GitHub Pages is enabled; no game-playable candidate is automatically released. Use **Settings → Pages → Source: GitHub Actions**, then **Actions → Director Cabin Tuner — manual GitHub Pages → Run workflow**. No push trigger or Vercel deploy.

Vercel: automatic project builds have been disabled by setting the Ignored Build Step to `exit 0` and disabling preview deployments. Only a director-approved explicit deployment may override this suppression. See `AGENTS.md`.
