# Build 0.0.5 — front photographic registration candidate

Internal only. No release or deployment. Continuation of 73569f2.

## Art produced and reviewed
Generated a cabin-only chroma-key source, keyed its doorway to real alpha, extracted two metal door leaves from a separate generated photographic reference, removed window interior pixels, derived separate translucent wired-glass overlays from high-pass photographic texture. Extracted a hallway-only crop from generated art, and a provisional vertically repeating shaft crop. The cabin itself contains no corridor or moving doors. The numbered panel buttons and intercom grille are fixed decorative details; live close state and floor digits are separate runtime layers. The button typography needs cleanup and the shaft crop is not a production shaft. One corridor only.

Pixel registration: 1672 x 941 master; doorway [497,210,678,665]; two 339 x 665 leaves, independently translated by the session doorProgress. Alpha checks passed for doorway and both window centers. All processed image hashes and byte counts are recorded in public/art/front-registration.json.

## Integration
src/art/front-compositor.mjs renders photographic layers using existing session snapshots, floor display, portal offsets, manual close and glass transparency. front-review.html is a separate, explicitly internal front-only lab with a safe fixture; it does not replace the prior entry point. No runner sprites, watchers, rear view, sound or full game content. No automatic close.

## Verification and outstanding work
A portable local HTML bundle containing the processed images and locally reconstructed existing session/transit functions passed Chromium checks at 1440x900 (physical close hit, latch, floor countdown, next stop opening) and 390x844 (fallback touch close). Actual open, latched, passing and mobile renders were visually inspected. Local HTTP was blocked; offline HTML test succeeded. The repository source integration is not yet browser-tested from a fresh checkout. No release-quality visual approval. Mobile portrait layout is too small. The art must be refined, additional hallway/shaft plates added, rear cabin and character/sighting sprites produced and then full browser/audio QA performed.

## Asset import
The tool used for GitHub accepts text blobs but cannot transfer these generated binary files from the local art workspace. Eight image files have been produced and are provided in the accompanying local asset pack, not committed to GitHub. Copy the pack's public/art/ images into this branch and verify them with node scripts/verify-front-art.mjs. Until then, front-review.html will report missing assets. Do not deploy this incomplete checkpoint.
