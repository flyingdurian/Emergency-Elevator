# Part 2 source-art handoff — contour quality and independent poses

The current source sheets already contain opaque green fringes and fine staircase edges. Many cells are only 112–180 × 280 pixels. Runtime alpha reconstruction can reduce the defects but cannot reliably restore missing linework or make those originals equivalent to higher-resolution artwork.

## Priority replacement source
First produce a single clean reference of the backward-facing walker and young man to confirm style and edge quality before regenerating entire cast. Supply original high-resolution PNG (true transparent alpha preferred). Do not resize, sharpen, remove the background in a lossy editor or convert to JPEG.

Common character prompt:
"Detailed hand-drawn grounded Japanese horror game character sprite, full adult body, straight-on camera at chest height, realistic proportions and coherent dark hand-inked contours, smooth continuous anti-aliased outline and fine internal linework, muted dark colors and understated texture matching the provided existing character reference. Preserve exact identity, costume, face and proportions of reference unless the role description requests otherwise. No background scenery, shadows, text, outlines drawn in neon, green reflected light, or additional characters. Transparent background with unpremultiplied alpha if supported. If not supported use a perfectly uniform solid pure magenta #FF00FF background with no gradient, shadows, edge spill or hue reflected onto clothing. Leave a generous margin around the full body and all extremities. Prefer 1536 or 2048 px; if only 1024 × 1024 is available, generate one character pose per image. Do not shrink the character into a tiny portion of the canvas."

Role suffixes:
- Backturned walker: tall lean adult in damaged charcoal coat, entire head rotated 180 degrees, back of skull/hair faces the viewer, natural connected neck/shoulders, body faces viewer; dragging stride. Use existing screenshot as identity reference, improve linework, do not add green hues.
- Young man: preserve existing young adult male, dark hair, muted varsity jacket and jeans; same proportions and costume, subtle natural walking posture.
- Retiree: preserve existing elderly male, brown sweater, charcoal trousers, original face. Provide a clean normal head before additional mutation versions.
- Red knife carrier: preserve existing adult woman, worn red dress and knife in original hand, coherent hands and feet. No green fringe.
- Mannequin, heavy, ward, apparition and plague: preserve the individual designs, use separate clean poses, especially ensure actual transparent gaps between arms and waist.

## Dedicated motion sequence
Generate eight individual numbered frames, or two separate 2×2 contact sheets at 1024 square (512×512 cells); do not use a crowded 4×2 square sheet. Keep identical perspective, scale, feet position, palette and identity across each sequence. All anatomy fully in each cell, transparent clear margins, no captions. Supply reference pose along with each subsequent frame. Developer will register frames and crop/resample without removing originals.

- Crawler ceiling: (1) clinging horizontally with all four limbs contacting ceiling plane, (2) opposite hand/foot reaching, (3) release with torso falling, (4) mid-air curled drop, (5) crouched four-point landing, (6) weight recovery, (7–8) two forward crawling stride extremes. Maintain recognizable silhouette.
- Tall entity head strike: (1) neutral standing, (2) head/shoulders draw back, (3) neck bends forward into strike, (4) compression against an imaginary vertical glass plane, (5) recoil, (6) return to neutral. Do not draw glass, sparks or scenery.
- Heavy ram: neutral, shoulder wind-up, forward shoulder impact, compression, recoil, return.
- Chorus: separate three matching face variations for each head (neutral, eye closure, subtle expression change), original hood/body reference retained. No extra disconnected anatomy. Provide close-up head regions separately only if they align with original.
 
## Environmental entrance art
Use the owner's construction-interior image as the fixed camera master. Supply a matching version with the floor grate opened and a dark recessed opening visible, plus a separate transparent cutout of the actual grate. Preserve the exact floor geometry, lens and exposure outside the grate. For isolation wing, same approach for a ceiling hatch and one recessed side door: closed master, open clean plate, independent leaf/cutout. These are registered game layers, not replacement backgrounds with random perspective. No characters, smoke or generated interface.
