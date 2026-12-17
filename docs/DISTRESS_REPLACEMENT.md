# Civilian reaction replacement — owner acceptance gate
26 civilians require separately authored reaction sheets; patient-distress is the reference and remains unchanged. No additional walking-only characters until the bank is complete. All procedural civilian variants (including native schoolgirl and five-role mesh) are disabled in gameplay; use neutral waiting until authored art is installed. Owner deferred the backlog, no new paid generation. The five-role final mesh trial improved elbow continuity but failed actual contact/plea readability: raised hand reads as waving and expression remains neutral. Stop procedural experimentation.

## First generation batch
| Role | Runway task | Status |
| --- | --- | --- |
| athletic-man | 9aeab23b-28b7-476c-8ca3-1b3a4bba5d4d | submitted |
| athletic-woman | 102fda0d-c3f9-4c9b-91f4-57b36640755e | submitted |
| salaryman | f63526ae-8a73-46ec-8930-433cc1969f0b | submitted |

18 credits spent, 100 reported remaining. Reference: exact installed walking atlas at 5a2ab5e. Validate first three before more spending; no assumption that remaining credits cover 23 more at 6 each.

## Registration contract
One identity per square 4x2 sprite atlas, eight complete poses matching the existing distress clock: neutral, raise open palm, pressed palm, knock windup, knock contact, recoil, plea with face expression, exhausted. Preserve identity, costume, props, two connected arms, wrists/fingers, natural shoulder/elbow anatomy, consistent scale and foot anchor. Source transparency, no clipping, no duplicate frames. Normalize to 224x448 cells, 896x896 lossless WebP, record byte count, sha256, frame registration and source task. Use public/art/characters/distress-expansion.json only after real visual inspection; merge independent role entries with poseSource authored. Keep old walk manifests intact. No procedural fallback; use neutral frame 0 until corresponding authored entry is installed.

## Remaining backlog
nurse, doctor, janitor, visitor, orderly, security, administrator, relative, technician, grandmother, courier, commuter, retiree, student, teacher, businessman, mechanic, young-woman, young-man, schoolgirl, russian-schoolgirl, delivery-man, japanese-schoolboy. 23 not yet generated. Each identity needs neutral/contact/plea and temporal review behind glass; no new character count. Art backlog explicitly deferred by owner; Part 2 effects/entrances can progress independently.

Preparation helper: `python scripts/prepare-authored-distress.py SOURCE.png ROLE TASK_ID --out STAGING_DIRECTORY` requires genuine alpha, checks eight cells and clipped bounds, uses one common scale with a fixed foot baseline, writes candidate WebP/hash metadata and light/dark review sheets. Bounds centering is not skeletal registration; verify pose drift and identity manually. No automatic manifest enable. If the source lacks real alpha, extract and inspect the matte separately before processing. This helper is not yet exercised on the new generation outputs.

## Gemini prompt template (male or female)
Attach the exact character master image, optionally the matching walking sheet. Replace ROLE and use the character's actual sex/age from the reference, not a generic body. Generate one square high-resolution full-body anime sprite sheet, exactly 4 equal columns x 2 equal rows, no labels or borders, transparent PNG if supported, otherwise flat solid pure white with no shadows. Each cell contains exactly one full figure, front-facing as seen through elevator glass, same face, hair, height, body shape, clothing, accessories, palette, linework and props; preserve identity precisely. Same camera, scale and ground baseline, generous margins, no overlap. Draw each pose independently with natural connected shoulders/elbows/wrists/fingers and correct hand perspective. No glass, background, text, walking animation, mutation, blood, extra arms, copied/cutout limbs or crossed-chest sling. Other hand holds the original prop if applicable.
Row 1 L→R: 0 anxious waiting arms down; 1 raises free hand toward glass, palm facing viewer; 2 open palm pressed forward at shoulder height, concerned expression; 3 knock windup, fist near same-side shoulder, anxious face.
Row 2 L→R: 4 fist extended toward viewer as if striking glass, realistic foreshortening; 5 recoil/withdrawal with continuous elbow; 6 desperate pleading, mouth open, raised brows, open palm forward; 7 exhausted, shoulders lowered, hands down, sad face.
Male: preserve the exact reference man's age, shoulders, build, suit/uniform and free hand; do not idealize or masculinize beyond reference.
Female: preserve the exact reference woman's age, natural build, hairstyle, uniform/dress, proportions and free hand; no glamour or sexualized posing.
Patient is the pose reference, not an identity replacement. Save the raw PNG with exact role name; do not crop or resize the grid yourself. Review all eight poses before importing.
