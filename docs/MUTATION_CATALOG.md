# Mutation overlay catalog

New mutations follow the original approved system. A mutation belongs in the game only when it changes the walking character, sits on a detected face or neck landmark, or uses the head/neck rig. Fixed replacement hands, feet, shins, coats, and torso plates are rejected.

## Checklist for any new mutation
- Does it use the character's own pixels, a face-box feature, or the neck/head rig?
- Can one image or no image be enough?
- Does it travel with the detected face, eyes, mouth, or neck on every walk frame?
- Does it avoid a second body, costume plate, or frozen limb?
- If it needs a sheet, is the sheet an isolated feature with no leftover face or clothing rectangle?
- Does it animate when the original set would animate: mouth droop, tendril sway, drip, blink, neck stretch?
- Does it stay readable in hall lighting, including low-light and blackout?
- Can studio v2 map it from anchors without editing every civilian?

## Approved catalog
Face and neck overlays: `split-jaw`, `extra-eyes-brow`, `stitch-mask`, `collar-spines`, `inverted-clavicle`, `slit-mouth-ear`, `wet-hair-mask`, `ofuda-flesh-seal`, `noppera-faceless`, `dislocated-long-neck`, `extended-preta-tongue`, `jiangshi-fangs`, `shaman-blindfold`, `cheek-parasite-mouth`, `weeping-ink-tears`, `crooked-spine-nape`, `porcelain-crack-mask`, `pin-cluster-eyes`.

## New set
`mouth-tendrils`, `blood-drip-eyes`, `hollow-cheeks`, `hanging-jaw`, `black-sclera`, `cracked-lips`, `forehead-eye`, `one-white-eye`, `drool-strand`, `neck-snap`, `face-tendrils`, `wide-stare`, `hollow-stare`, `unhinged-grin`, `blood-run-mouth`, `gaping-mouth`, `sunken-sockets`, `bloodshot-eyes`, `split-crown`, `mouth-stretch`, `temple-veins`, `cataract-eyes`, `torn-smile`, `asymmetric-stare`, `throat-pulse`, `blood-chin`, `nose-bleed`, `scalp-crack`, `cheek-scar`, `hollow-nose`, `blood-brow`, `cracked-teeth`, `lid-bruise`, `jaw-drip`, `ear-bleed`, `brow-split`, `chin-scar`, `nostril-flare`, `under-eye-vein`, `lip-split`, `forehead-bruise`, `neck-vein`, `saliva-thread`, `eye-twitch`.

`mouth-tendrils`, `blood-drip-eyes`, `hanging-jaw`, and `gaping-mouth` reuse original isolated feature sheets. `hollow-cheeks`, `sunken-sockets`, and `bloodshot-eyes` edit walking-face pixels. `black-sclera`, `cracked-lips`, `forehead-eye`, and `one-white-eye` are isolated feature sheets. `drool-strand` and `neck-snap` use the mouth and neck rigs. `face-tendrils` covers the face and adds writhing strands from the brow, eyes, cheeks, mouth, and chin.

## Locks
- Face covers cannot stack with eye features.
- Only one full-mouth override.
- Only one neck rig.
- `extra-eyes-brow` cannot stack with `forehead-eye`.

## Studio
`/dev/mutation-studio.html` maps from per-frame face, eye, mouth, neck, and sternum anchors. Crop, split, scale, rotation, and opacity belong to the mutation, not to each civilian.
