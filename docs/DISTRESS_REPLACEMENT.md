# Civilian reaction replacement — owner acceptance gate
26 civilians require separately authored reaction sheets; patient-distress is the reference and remains unchanged. No additional walking-only characters until the bank is complete. All procedural variants (including native schoolgirl and five-role mesh) remain temporary/unapproved, not final art. The five-role final mesh trial improved elbow continuity but failed actual contact/plea readability: raised hand reads as waving and expression remains neutral. Stop procedural experimentation.

## First generation batch
| Role | Runway task | Status |
| --- | --- | --- |
| athletic-man | 9aeab23b-28b7-476c-8ca3-1b3a4bba5d4d | submitted |
| athletic-woman | 102fda0d-c3f9-4c9b-91f4-57b36640755e | submitted |
| salaryman | f63526ae-8a73-46ec-8930-433cc1969f0b | submitted |

18 credits spent, 100 reported remaining. Reference: exact installed walking atlas at 5a2ab5e. Validate first three before more spending; no assumption that remaining credits cover 23 more at 6 each.

## Registration contract
One identity per square 4x2 sprite atlas, eight complete poses matching the existing distress clock: neutral, raise open palm, pressed palm, knock windup, knock contact, recoil, plea with face expression, exhausted. Preserve identity, costume, props, two connected arms, wrists/fingers, natural shoulder/elbow anatomy, consistent scale and foot anchor. Source transparency, no clipping, no duplicate frames. Normalize to 224x448 cells, 896x896 lossless WebP, record byte count, sha256, frame registration and source task. Use public/art/characters/distress-expansion.json only after real visual inspection; merge independent role entries with poseSource authored. Keep old walk manifests intact. Existing procedural art remains temporary fallback until corresponding authored entry is installed, never accepted by a test alone.

## Remaining backlog
nurse, doctor, janitor, visitor, orderly, security, administrator, relative, technician, grandmother, courier, commuter, retiree, student, teacher, businessman, mechanic, young-woman, young-man, schoolgirl, russian-schoolgirl, delivery-man, japanese-schoolboy. 23 not yet generated. Each identity needs neutral/contact/plea and temporal review behind glass; no new character count. Full Part 2 remains blocked until accepted.

Preparation helper: `python scripts/prepare-authored-distress.py SOURCE.png ROLE TASK_ID --out STAGING_DIRECTORY` requires genuine alpha, checks eight cells and clipped bounds, uses one common scale with a fixed foot baseline, writes candidate WebP/hash metadata and light/dark review sheets. Bounds centering is not skeletal registration; verify pose drift and identity manually. No automatic manifest enable. If the source lacks real alpha, extract and inspect the matte separately before processing. This helper is not yet exercised on the new generation outputs.
