# CD Review 001 — requirements register
Authoritative source: [CD_REVIEW_001.md](CD_REVIEW_001.md), immutable ingestion commit 35add8980875e572c2cdf88abf5da8d26eb67eea, 2,075 lines. IDs stable; append or split, never reuse. Priority C critical, H high, M medium. Open means not accepted even when earlier implementation exists. Dependency abbreviations denote requirement families; numbered references omit CD001-. All verification and approval are separate. Original text governs ambiguity.

| ID | Source | Class / priority | Required outcome | Dependencies | Acceptance | Implementation / verification | Director gate |
|---|---|---|---|---|---|---|---|
| CD001-GOV-001 | §1,2,20,23,24 | standard / H | Maintain believable physical continuity and emotional tension; preserve ordinary encounters and avoid adding complexity to hide defects. | director playtest | Compare actual gameplay; no arbitrary resets or unnecessary replacement. | Open / not verified | Yes / preserve or review |
| CD001-GOV-002 | §20,23.5 | mandatory / C | Freeze previous playable builds, retain source assets/audio/alternatives and reversible configs. | version control | Unique source ref and URL; previous baseline remains accessible. | Open / not verified | Review if visual or behavioral |
| CD001-GOV-003 | §22,23 | mandatory / H | Distinguish implementation, automated verification, actual visual/audio/gameplay evidence and explicit director approval. | QA | Report evidence, unresolved uncertainty and reproducible instructions; no unsupported pass claims. | Open / not verified | Review if visual or behavioral |
| CD001-AUD-001 | §3.1–3.2 | mandatory / H | Replace prominent default static-like hallway ambience with credible room tone; preserve static as optional abnormal effect. | audio console | Compare default and abnormal context; quieter floors and near silence remain possible. | Open / not verified | Review if visual or behavioral |
| CD001-AUD-002 | §3.2 | creative / H | Distinct hallway ambience using sparse electrical hum, ventilation, equipment, infrastructure, distant movement/echo and instability. | audio routing | Audition several halls; avoid all layers playing together. | Open / not verified | Yes / preserve or review |
| CD001-AUD-003 | §3.3 | mandatory / H | Balance cabin/hall level, open/closed transition, occlusion, attenuation, reverb and fades; audit repetition. | audio routing | Listen in context open, closed, distant, near and across transitions. | Open / not verified | Review if visual or behavioral |
| CD001-PRE-001 | §4.1 | preserve / H | Retain textured moving smoke and particles; tune only demonstrated issues. | baseline | Compare depth and appearance against build 01. | Open / not verified | Yes / preserve or review |
| CD001-PRE-002 | §4.2 | preserve / H | Preserve ordinary lighting fixture effects. | baseline | No unintended changes outside swinging-fixture work. | Open / not verified | Yes / preserve or review |
| CD001-PRE-003 | §4.3,9.5 | preserve / H | Keep ordinary encounters and quiet inspections without obligatory supernatural events. | encounter recipes | Normal human boards; ordinary rear inspection contains no forced reveal. | Open / not verified | Yes / preserve or review |
| CD001-LGT-001 | §5.1–5.3,22 | mandatory / H | Register swinging light origin, orientation, cone and timing to actual fixture; environmental and actor illumination consistent. | fixture layers | Motion recording shows cone attached and pointing correctly throughout swing. | Open / not verified | Review if visual or behavioral |
| CD001-CAB-001 | §6.1–6.2 | mandatory / C | Ground passengers on rear floor using foot anchors, appropriate scale and depth. | rear registration | No floating or impossible standing locations. | Open / not verified | Review if visual or behavioral |
| CD001-CAB-002 | §6.3 | experiment / H | Evaluate wider/deeper rear plate while preserving claustrophobic overcrowding; retain original. | CAB-001 | Compare original and alternative at high occupancy; director decides. | Open / not verified | Yes / preserve or review |
| CD001-CAB-003 | §6.4 | mandatory / C | Stable staggered standing positions and depth-sorted overlap; heads or upper bodies inspectable; no reflow except justified event. | CAB-001 | Repeat turns and ejection; stable identities and correct occlusion. | Open / not verified | Review if visual or behavioral |
| CD001-CAB-004 | §6.5,22 | mandatory / C | Review 1,5,10,15,20 occupants where supported. | CAB-001,CAB-003 | Actual rear captures and targetability at each occupancy. | Open / not verified | Review if visual or behavioral |
| CD001-SEL-001 | §7.1–7.2 | mandatory / C | Direct visible passenger mouse and touch interaction; no name lookup required. | CAB-003 | Select visible mimic head/torso with pointer in time. | Open / not verified | Review if visual or behavioral |
| CD001-SEL-002 | §7.3 | mandatory / C | Foreground-aware accurately registered selection regions, prioritize visible head/face/upper torso, avoid broad overlapping rectangles. | CAB-003 | Occluded and visible overlap cases; scales/transforms align. | Open / not verified | Review if visual or behavioral |
| CD001-SEL-003 | §7.4 | mandatory / H | Neutral interaction feedback without truth leakage or clutter; optional accessible list only. | SEL-001 | Feedback identifies actual chosen actor without revealing hostile. | Open / not verified | Review if visual or behavioral |
| CD001-SEL-004 | §7.5,9.7,22 | mandatory / C | Trigger intended defense promptly, no unnecessary confirmation; desktop/mobile actual pointer tests in dense crowd. | SEL-001,SEL-002 | Correct specific actor ejected; mistaken ejection consequence preserved. | Open / not verified | Review if visual or behavioral |
| CD001-CAM-001 | §8.1–8.3 | bug / C | Reproduce intermittent rear-to-front sprite dragging; investigate projection, layers, clipping, cancellation and stale state. | CAB-003 | Repeated Q at varied occupancy, state and lighting; no sliding artifact. | Open / not verified | Review if visual or behavioral |
| CD001-BLK-001 | §8A.1–8A.3 | bug / H | Audit current blink source, landmarks, masks, scaling/crop, hair occlusion, expression and rear registration; reproduce circled businessman. | asset audit | Identify confirmed cause and slow-motion evidence. | Open / not verified | Review if visual or behavioral |
| CD001-BLK-002 | §8A.4,8A.5,8A.12 | mandatory / H | Character-specific closed eyelids aligned to both eyes; preserve eyebrows, hair, identity, face proportions and unrelated pixels; no patches. | BLK-001 | Open/partial/closed/reopen actual animation for every civilian; zero false anomalies. | Open / not verified | Review if visual or behavioral |
| CD001-BLK-003 | §8A.6 | delegated / H | Evaluate authored frames vs registered eye overlays vs individually masked procedure; prefer fewer convincing states. | BLK-001 | Compare visual fidelity, performance, cost and maintainability; director review. | Open / not verified | Review if visual or behavioral |
| CD001-BLK-004 | §8A.7 | mandatory / H | Independent natural blink schedule; vary intervals, durations, occasional doubles and emotion/expression if feasible. | BLK-002 | Crowded animation shows unsynchronized natural behavior. | Open / not verified | Review if visual or behavioral |
| CD001-BLK-005 | §8A.8,15 | experiment / M | Intentional never/long/asymmetric/abnormal reopening blink and expression change only after reliable ordinary baseline; not universal tells. | BLK-002 | Separate controlled anomaly trials and director review. | Open / not verified | Yes / preserve or review |
| CD001-BLK-006 | §8A.9,17.1 | standard / H | Art bible: master, landmarks, neutral, blink, expressions/distress, intentional hostile/mimic states, lighting/scale/hall/rear checks; use derivatives. | asset audit | Every new role checklist; audit existing roster and preserve source. | Open / not verified | Yes / preserve or review |
| CD001-BLK-007 | §8A.10,9.2 | mandatory / H | Keep NPC blink distinct from player cinematic eye closure. | CAM-001 | Independent controls and rendering; no removal of player concept. | Open / not verified | Review if visual or behavioral |
| CD001-BLK-008 | §8A.11,19 | tool / H | Facial audition: choose role/master, trigger blink, slow/step frames, compare open/closed/expression, scales, lighting, anomalies and crowded scene. | BLK-002 | Director can repeatedly inspect without random route. | Open / not verified | Review if visual or behavioral |
| CD001-BLK-009 | §8A.12,22 | mandatory / H | Verify roster and scales under normal/red/amber/flicker, independent blinking and no false mimic cues; actual animation before/after incl affected character. | BLK-002,BLK-004 | Slow animation demo and gameplay evidence; director review. | Open / not verified | Review if visual or behavioral |
| CD001-BLK-010 | §8A.13 | standard / H | Improve rather than permanently remove ordinary blinking; retain subtle breathing and varied human expression. | BLK-002 | Overcrowded cabin feels alive without technical tells. | Open / not verified | Yes / preserve or review |
| CD001-REV-001 | §9.1 | creative / H | Anticipation during turn via subtle tension, not a reliable presence-of-mimic cue. | audio events | Compare ordinary and threat turns; no truth leak. | Open / not verified | Yes / preserve or review |
| CD001-REV-002 | §9.2 | mandatory / H | Player blink-like closure/reopening coordinated with turn, cinematic but responsive. | CAM-001 | Video of closing eyes, scene change and reopening; input available fairly. | Open / not verified | Review if visual or behavioral |
| CD001-REV-003 | §9.3 | mandatory / C | Immediate visible mimic reveal on opening eyes; tunable approx 2s reaction opportunity. | REV-002,SEL-004 | Actual visibility/input precedes timer; successful defense possible. | Open / not verified | Review if visual or behavioral |
| CD001-REV-004 | §9.4 | mandatory / H | Delayed transformation after normal-looking inspection, floor/lighting event, readable response opportunity. | REV-003 | Controlled delayed trial, ordinary state before reveal. | Open / not verified | Review if visual or behavioral |
| CD001-REV-005 | §9.5 | mandatory / H | Ordinary inspections with no mimic, transformation or forced scare. | PRE-003 | Controlled ordinary scenario. | Open / not verified | Review if visual or behavioral |
| CD001-REV-006 | §9.6,18.5 | creative / H | Distinct synchronized reveal sound (violin/screech/organic candidates); provisional event hooks and audition; no generic UI cue. | AUD | Actual reveal sound timing; director selects final asset. | Open / not verified | Yes / preserve or review |
| CD001-REV-007 | §9.7,22 | mandatory / C | Fair tunable reaction window accounts for transition, visibility, lighting, animation, input and mobile/desktop. | SEL-004,REV-002 | Measure actual available reaction time; no unavoidable interface deaths. | Open / not verified | Review if visual or behavioral |
| CD001-MOV-001 | §10.1,10.5–10.7,22 | bug / C | Approaching hostile position and crossing order persist during slow/rapid/irregular door cycles; no overtaking exploit. | session | Compare trajectories and timestamps across repeated cycling. | Open / not verified | Review if visual or behavioral |
| CD001-MOV-002 | §10.2,10.5,22 | bug / C | Waiting civilian stays at barrier, enters from same position when passage available; no repeated approach or duplicate boarding. | MOV-001 | Cycle near threshold; position and single board event verified. | Open / not verified | Review if visual or behavioral |
| CD001-MOV-003 | §10.3,10.5,22 | bug / C | Attacking hostile exploits actual opening from contact position; no artificial new safety window; timing by behavior and fairness. | MOV-001 | Open while attacker at barrier; breach at passable aperture. | Open / not verified | Review if visual or behavioral |
| CD001-MOV-004 | §10.4,14.1,21.1 | bug / C | Eliminate fast backward moonwalk/reset and endlessly restarted retreat; purposeful departure animation or supported alternative. | entity profiles | Motion recording and reopen after departure; no arbitrary resurrection. | Open / not verified | Review if visual or behavioral |
| CD001-MOV-005 | §10.5–10.7 | mandatory / C | Separate persistent physical position, animation, destination, state; no arbitrary reinitialization or duplicate actor/board. | MOV-001 | State transition tests across civilian/mimic/hostile/creature. | Open / not verified | Review if visual or behavioral |
| CD001-BRD-001 | §11.1–11.4,22 | mandatory / H | Continue visible walk through aperture past viewpoint after logical crossing; grow in scale and naturally exit front. | MOV-005 | Recorded boarding with no invisible-boundary pop. | Open / not verified | Review if visual or behavioral |
| CD001-BRD-002 | §11.3 | mandatory / H | Synchronize logical crossing, registration, visual exit and rear slot; no duplication or contradiction. | BRD-001,CAB-003 | Boarding and rear inspection sequence consistency. | Open / not verified | Review if visual or behavioral |
| CD001-LAN-001 | §12.1–12.3,22 | bug / H | Continuous lateral movement to window/contact target; no center-to-window snap for nurse or any entity. | MOV-005 | Record center/side approaches; continuity at contact. | Open / not verified | Review if visual or behavioral |
| CD001-DST-001 | §13.1,16.4,24 | preserve / H | Preserve Patient authored palms/pleading/voice and emotional benchmark. | asset audit | Reproduce approved contact and sound unchanged. | Open / not verified | Yes / preserve or review |
| CD001-DST-002 | §13.2 | mandatory / H | Character-appropriate civilian pleading, palms, knocks, fear, gaze, frustration, look behind, calls; animations/voices; not identical. | asset audit | Role-specific controlled review; no broken procedural civilian rigs. | Open / not verified | Review if visual or behavioral |
| CD001-DST-003 | §13.3,17.2 | mandatory / H | Mimics may convincingly plead and imitate human distress; subtle meaningful inconsistencies, no predictable universal tell. | DST-002,TEL | Same human-like presentation before intended reveal. | Open / not verified | Review if visual or behavioral |
| CD001-DST-004 | §13.4 | creative / H | Distinct hostile actions: shoulder/head bash, punch, scratch, press, unnatural movement, stare, stillness; curate per role. | asset audit | Contact animations/audio registered; no same sequence for all. | Open / not verified | Yes / preserve or review |
| CD001-DEP-001 | §14.2A | creative / H | Aggressive physical hostile may attack, stop, remain or deliberately disengage. | MOV-004 | Actual barrier behavior and plausible exit. | Open / not verified | Yes / preserve or review |
| CD001-DEP-002 | §14.2B | creative / H | Silent observer stares motionless without obligatory attack. | entity profiles | Controlled unsettling nonaggressive contact. | Open / not verified | Yes / preserve or review |
| CD001-DEP-003 | §14.2C,14.3 | experiment / M | Apparition-specific floor phasing, dark/side/wall/door-center occlusion or disappearance; not universal physical ability. | MOV-004 | Director review isolated variants; internally consistent identity. | Open / not verified | Yes / preserve or review |
| CD001-DEP-004 | §14.2D | experiment / M | Concealment followed by deliberate face reappearance, not reset loop. | MOV-004 | Persistent actor state and actual visibility sequence. | Open / not verified | Yes / preserve or review |
| CD001-DEP-005 | §14.2E | experiment / H | Persistent threat near entrance; evaluate reopening and safe departure implications before widespread use. | MOV-003 | Fair rescue/departure strategies and director approval. | Open / not verified | Yes / preserve or review |
| CD001-DEP-006 | §14.4 | delegated / H | Use existing assets intelligently for departures; selective authored motion only where needed; no broken backwards movement. | MOV-004 | Evaluate occlusion/lateral/appropriate supernatural fade, compare. | Open / not verified | Review if visual or behavioral |
| CD001-TEL-001 | §15,8A.8 | audit / H | Inventory visual/audio tells by entity, actual normal-route reachability, visibility/audibility, decision window and masking. | BLK-002 | Controlled evidence and cue-to-recipe matrix; no debug truth in gameplay. | Open / not verified | Review if visual or behavioral |
| CD001-TEL-002 | §15 | mandatory / H | Maintain uncertainty yet readable intentional cues; ordinary facial artifacts cannot be tells. | TEL-001,BLK-002 | Compare human baseline and deliberate abnormal cues. | Open / not verified | Review if visual or behavioral |
| CD001-TEL-003 | §15,19 | tool / H | Developer-only encounter cue reference/inspection. | TEL-001 | Show expected cues, state/timing only in review tool. | Open / not verified | Review if visual or behavioral |
| CD001-NUR-001 | §16.1,16.3 | audit / H | Locate and inspect regular, hostile, scratch, impact and referenced aggressive nurse image; audit integrated, unused, misconditioned and inaccessible states. | asset inventory | Actual assets and usage map; missing original reference explicitly identified. | Open / not verified | Review if visual or behavioral |
| CD001-NUR-002 | §16.2–16.4 | mandatory / H | Reintegrate suitable nurse aggression/scratch/impact with expression, contact, body language, sound and blood flow; preserve art; use as benchmark. | NUR-001,DST-004 | Director tests in real encounter; no regeneration if existing art sufficient. | Open / not verified | Review if visual or behavioral |
| CD001-ART-001 | §17.1,8A.9 | mandatory / H | Civilian roster coverage per role: master, walk, idle, blink/landmarks, distress/contact, plea, glass, boarding, rear idle. | BLK-006,DST-002,BRD | Per-role matrix; missing states recorded, no universal overlay. | Open / not verified | Review if visual or behavioral |
| CD001-ART-002 | §17.2 | mandatory / H | Mimic coverage: ordinary appearance/behavior, concealed expressions, tells, reveal, hostile/rear states and sound. | TEL,DST-003 | Per-role compatible states and controlled tests. | Open / not verified | Review if visual or behavioral |
| CD001-ART-003 | §17.3 | mandatory / H | Physical hostile coverage: approach/expression, door idle, impact/scratch, role attack, disengage, breach and sound. | NUR,DST-004,MOV-004 | Per-role audit and actual registered contact. | Open / not verified | Review if visual or behavioral |
| CD001-ART-004 | §17.4 | mandatory / H | Standalone creature identity-specific movement, stare, manifestation/concealment/disappearance where appropriate. | DEP | Per-creature coverage and differentiated behavior. | Open / not verified | Review if visual or behavioral |
| CD001-ART-005 | §17.5–17.6 | standard / H | Generate only identified missing states; preserve identity, clothes, proportions, lighting/perspective and all prior assets. | asset audit | Registration/alpha/sequence check and director review before promotion. | Open / not verified | Yes / preserve or review |
| CD001-CON-001 | §18.1 | mandatory / H | Director sources/auditions/approves raw sounds; developer handles routing, timing, spatial, filter, occlusion, intercom/static, reverb, mix/performance, dedup. | audio architecture | One source adaptable to physical contexts; no automatic promotion. | Open / not verified | Review if visual or behavioral |
| CD001-CON-002 | §18.2 mechanical | tool / H | Audition opening/closing/slam/motor/depart/stop/movement/passing floors/vibration/button/electrical/intercom. | event catalog | Each event current assignment, original and alternative review. | Open / not verified | Review if visual or behavioral |
| CD001-CON-003 | §18.2 environment | tool / H | Audition cabin/hall ambience, ventilation, fluorescent, swing, sparks/flicker, distant building, supernatural disturbance. | event catalog | Each event isolated and contextual review. | Open / not verified | Review if visual or behavioral |
| CD001-CON-004 | §18.2 character | tool / H | Audition walking/steps/run/abnormal/breathing/distress/plea/cry/scream/dialogue/role voices/mimic/creature/knock/palm/scratch/claw/head/shoulder impacts. | event catalog | Each event accessible; missing hooks/assets labeled. | Open / not verified | Review if visual or behavioral |
| CD001-CON-005 | §18.2 horror | tool / H | Audition anticipation/player blink/immediate/delayed reveal/transformation/buildup/stingers/manifestation/disappearance. | event catalog | Each event accessible or explicit pending hook. | Open / not verified | Review if visual or behavioral |
| CD001-CON-006 | §18.3 | tool / H | Browse categories and current file/source; isolated playback and contextual trigger. | CON-002–005 | Director can find and audition original event. | Open / not verified | Review if visual or behavioral |
| CD001-CON-007 | §18.3 | tool / H | Import local alternative, compare originals, adjust relevant volume/pitch/speed/timing/fades/filter/layer balance and reset. | CON-006 | Audition locally; no production overwrite. | Open / not verified | Review if visual or behavioral |
| CD001-CON-008 | §18.4 | tool / H | Session/preset save, config export, modified asset identification, comparison/reset and explicit approval promotion; preserve license/provenance. | CON-007 | Export reproducible settings; approved config unchanged. | Open / not verified | Review if visual or behavioral |
| CD001-CON-009 | §18.4–18.5 | standard / H | Separate developer UI; provisional audio hooks for new encounters/reveals; documented temporary assets. | CON-006 | No ordinary player debug UI, no missing event silently treated as final. | Open / not verified | Yes / preserve or review |
| CD001-DEV-001 | §19 | tool / H | Select hallway, specific creature/civilian/mimic, immediate/delayed reveal, light event, max occupancy and door reactions. | existing preview routes | Direct repeatable scenario access; no random route dependency. | Open / not verified | Review if visual or behavioral |
| CD001-DEV-002 | §19,8A.11 | tool / H | Facial audition and crowd/scale/light tests, compare master, slow/step and repeat blink; separate intentional abnormality. | BLK-008 | Director can inspect individual visual states. | Open / not verified | Review if visual or behavioral |
| CD001-DEV-003 | §19,15 | tool / H | Reset/repeat controlled encounter; inspect active events, intended tells, behavior/animation/position. | DEV-001,TEL-003 | Dev-only trace without truth exposure in normal UI. | Open / not verified | Review if visual or behavioral |
| CD001-QA-001 | §21,22,23 | standard / C | Phase1 reliability before complexity; phase2 interaction; phase3 horror/audio/light; phase4 coverage; tooling in parallel. | all | Track tests and dependency gates; avoid unapproved experiments. | Open / not verified | Yes / preserve or review |
| CD001-QA-002 | §22,23.5 | mandatory / H | Actual motion/camera/light/audio synchronization via live or recorded evidence, static only for static composition; desktop/mobile. | all | Evidence per requirement and test scenario; pending clearly marked. | Open / not verified | Review if visual or behavioral |

## Coverage reconciliation
Read 1–290, 291–745, 746–1150, 1151–1580, 1581–2075 inclusive. All sections 1–24 and 8A.1–13 covered. §22 acceptance table maps in order to MOV-001/002/003/005, LAN-001, BRD-001, CAM-001, CAB-004, BLK-002/009, SEL-002/004, REV-003/004/005, LGT-001, DST-001/002/004, DEP-003, CON-007/008, QA-002. §23/24 cross-cutting deliverables map GOV/QA and respective creative families. Examples are retained in original; experimental suggestions classified, not promoted. Audio event groups CON-002–005 have individually enumerated events; split into per-event child records when catalog is implemented, see below. Character/creature coverage requires per-role matrix; no claims all assets audited. No known section omitted; finer per-event/per-role acceptance and ambiguous final artwork/timing remain open. Director approval mandatory for major artistic changes and experiments.

## Audio event child register (stable IDs)
Each event: audit actual hook/current file, isolated and contextual audition, local replacement/compare, applicable controls, export/reset, provenance, actual sync, director approval before promotion. All open/unverified.

- CD001-CON-002.01 — door-opening (§18.2 mechanical; depends CON-006–009).
- CD001-CON-002.02 — door-closing (§18.2 mechanical; depends CON-006–009).
- CD001-CON-002.03 — door-slam (§18.2 mechanical; depends CON-006–009).
- CD001-CON-002.04 — door-motor (§18.2 mechanical; depends CON-006–009).
- CD001-CON-002.05 — departure (§18.2 mechanical; depends CON-006–009).
- CD001-CON-002.06 — stopping (§18.2 mechanical; depends CON-006–009).
- CD001-CON-002.07 — movement (§18.2 mechanical; depends CON-006–009).
- CD001-CON-002.08 — passing-floors (§18.2 mechanical; depends CON-006–009).
- CD001-CON-002.09 — vibration (§18.2 mechanical; depends CON-006–009).
- CD001-CON-002.10 — button (§18.2 mechanical; depends CON-006–009).
- CD001-CON-002.11 — electrical-instability (§18.2 mechanical; depends CON-006–009).
- CD001-CON-002.12 — intercom (§18.2 mechanical; depends CON-006–009).
- CD001-CON-003.01 — cabin-ambience (§18.2 environment; depends CON-006–009).
- CD001-CON-003.02 — hallway-ambience (§18.2 environment; depends CON-006–009).
- CD001-CON-003.03 — ventilation (§18.2 environment; depends CON-006–009).
- CD001-CON-003.04 — fluorescent (§18.2 environment; depends CON-006–009).
- CD001-CON-003.05 — fixture-movement (§18.2 environment; depends CON-006–009).
- CD001-CON-003.06 — sparking (§18.2 environment; depends CON-006–009).
- CD001-CON-003.07 — flicker (§18.2 environment; depends CON-006–009).
- CD001-CON-003.08 — distant-building (§18.2 environment; depends CON-006–009).
- CD001-CON-003.09 — supernatural-disturbance (§18.2 environment; depends CON-006–009).
- CD001-CON-004.01 — walking (§18.2 character; depends CON-006–009).
- CD001-CON-004.02 — footsteps (§18.2 character; depends CON-006–009).
- CD001-CON-004.03 — running (§18.2 character; depends CON-006–009).
- CD001-CON-004.04 — abnormal-movement (§18.2 character; depends CON-006–009).
- CD001-CON-004.05 — breathing (§18.2 character; depends CON-006–009).
- CD001-CON-004.06 — distress (§18.2 character; depends CON-006–009).
- CD001-CON-004.07 — pleading (§18.2 character; depends CON-006–009).
- CD001-CON-004.08 — crying (§18.2 character; depends CON-006–009).
- CD001-CON-004.09 — screaming (§18.2 character; depends CON-006–009).
- CD001-CON-004.10 — civilian-dialogue (§18.2 character; depends CON-006–009).
- CD001-CON-004.11 — character-voice (§18.2 character; depends CON-006–009).
- CD001-CON-004.12 — mimic-vocalization (§18.2 character; depends CON-006–009).
- CD001-CON-004.13 — creature-vocalization (§18.2 character; depends CON-006–009).
- CD001-CON-004.14 — door-knocking (§18.2 character; depends CON-006–009).
- CD001-CON-004.15 — palm-impact (§18.2 character; depends CON-006–009).
- CD001-CON-004.16 — scratching (§18.2 character; depends CON-006–009).
- CD001-CON-004.17 — clawing (§18.2 character; depends CON-006–009).
- CD001-CON-004.18 — head-impact (§18.2 character; depends CON-006–009).
- CD001-CON-004.19 — shoulder-impact (§18.2 character; depends CON-006–009).
- CD001-CON-005.01 — rear-anticipation (§18.2 horror; depends CON-006–009).
- CD001-CON-005.02 — player-blink (§18.2 horror; depends CON-006–009).
- CD001-CON-005.03 — immediate-reveal (§18.2 horror; depends CON-006–009).
- CD001-CON-005.04 — delayed-reveal (§18.2 horror; depends CON-006–009).
- CD001-CON-005.05 — transformation (§18.2 horror; depends CON-006–009).
- CD001-CON-005.06 — suspense-buildup (§18.2 horror; depends CON-006–009).
- CD001-CON-005.07 — horror-stinger (§18.2 horror; depends CON-006–009).
- CD001-CON-005.08 — manifestation (§18.2 horror; depends CON-006–009).
- CD001-CON-005.09 — supernatural-disappearance (§18.2 horror; depends CON-006–009).

## Initial implementation checkpoint
CD001-MOV-001/002/003/005: candidate opt-in persistent barrier implemented, deterministic baseline reproduction and new unit regression authored; execution pending. CD001-SEL-001/002: transform-corrected visible source-alpha hit test implemented; desktop/mobile and altered silhouette/idle alignment pending. No closed requirements; retreat/boarding/lane/grounding/blink remain open. Baseline unchanged.

## Fine-grained acceptance child records
These complement parent requirements; all open, verification and approval pending. Parent dependencies and priorities inherited. Per-role assets require individual inventory before closing.
- CD001-BLK-002.A01 (§8A.4–5,8A.12) — Both eyes close; accept: individual eye landmarks; correct closure.
- CD001-BLK-002.A02 (§8A.4–5,8A.12) — Eyebrows unchanged; accept: compare open/closed actual frames.
- CD001-BLK-002.A03 (§8A.4–5,8A.12) — Hair/fringe unchanged; accept: foreground mask and before/after.
- CD001-BLK-002.A04 (§8A.4–5,8A.12) — Facial identity and structure preserved; accept: no unrelated distortion, patch, duplicate feature or boundary.
- CD001-BLK-009.A01 (§8A.12) — Scale registration; accept: near/far and crowded actual animation.
- CD001-BLK-009.A02 (§8A.12) — Normal, red, amber, flicker lighting; accept: separate animated comparison under each condition.
- CD001-BLK-009.A03 (§8A.12) — Circled businessman comparison; accept: slow existing vs corrected actual sequence.
- CD001-BLK-004.A01 (§8A.7) — Independent schedules and durations; accept: crowded unsynchronized playback.
- CD001-BLK-004.A02 (§8A.7) — Occasional double blink and emotional variation; accept: natural cadence after visual correction.
- CD001-BLK-008.A01 (§8A.11) — Select role and master; accept: compare authoritative master to derivative.
- CD001-BLK-008.A02 (§8A.11) — Trigger, slow, step and repeat blink; accept: open, partial, closed, reopening.
- CD001-BLK-008.A03 (§8A.11) — Expression, scale and lighting audition; accept: normal vs supernatural; crowd composition.
- CD001-CAB-004.A01 (§6.5) — 1, 5, 10, 15 and 20 occupancy; accept: capture and inspect each count individually.
- CD001-SEL-004.A01 (§7.5) — Desktop mouse; accept: actual pointer correct ejection.
- CD001-SEL-004.A02 (§7.5) — Mobile touch; accept: actual touch correct ejection.
- CD001-CON-007.A01 (§18.3) — Local file import and assignment; accept: session-only, no upload or production overwrite.
- CD001-CON-007.A02 (§18.3) — Original/replacement A/B; accept: same context and reset.
- CD001-CON-007.A03 (§18.3) — Volume, pitch, playback speed; accept: relevant event controls, audition and export.
- CD001-CON-007.A04 (§18.3) — Event timing and fades; accept: sync and reversible settings.
- CD001-CON-007.A05 (§18.3) — Filters and layer balance; accept: physical context, reset and export.
- CD001-CON-008.A01 (§18.4) — Session and saved presets; accept: reopen saved experiment without promotion.
- CD001-CON-008.A02 (§18.4) — Export and modified asset identity; accept: reproducible settings and provenance.
- CD001-CON-008.A03 (§18.4) — Explicit approval/promotion; accept: never overwrite approved configuration automatically.
- CD001-DEV-001.A01 (§19) — Hallway and fixture selection; accept: repeatable controlled environment.
- CD001-DEV-001.A02 (§19) — Creature, civilian and mimic selection; accept: repeatable specific encounter.
- CD001-DEV-001.A03 (§19) — Immediate and delayed reveal; accept: controlled timing and real input.
- CD001-DEV-001.A04 (§19) — Maximum occupancy and door reactions; accept: repeatable actual composed scene.
- CD001-DEV-003.A01 (§19) — Event, position, behavior and tell inspection; accept: dev-only state, normal gameplay no answers.
- CD001-ART-001.A01 (§17.1) — Master and walk; accept: role identity and full registered cycle.
- CD001-ART-001.A02 (§17.1) — Idle, rear idle and facial states; accept: role-specific breathing/blink/expression.
- CD001-ART-001.A03 (§17.1) — Distress, plea, glass contact; accept: role-specific actual animation and sound.
- CD001-ART-001.A04 (§17.1) — Boarding; accept: continuous entry and rear registration.
- CD001-ART-002.A01 (§17.2) — Ordinary mimic presentation and hidden abnormal expression; accept: convincing human baseline.
- CD001-ART-002.A02 (§17.2) — Tell, reveal, hostile, rear and audio states; accept: role-specific sync and visibility.
- CD001-ART-003.A01 (§17.3) — Approach and aggressive expression; accept: actual registered hostile motion.
- CD001-ART-003.A02 (§17.3) — Idle at door, impact, scratch, attack; accept: role-specific contact/audio.
- CD001-ART-003.A03 (§17.3) — Disengage and breach; accept: persistent position, deliberate movement.
- CD001-DST-002.A01 (§13.2) — Palms and knocks; accept: human contact, role-specific.
- CD001-DST-002.A02 (§13.2) — Fear, pleading, calls; accept: voice and expression benchmark.
- CD001-DST-002.A03 (§13.2) — Gaze, frustration, looking behind; accept: distinct behavior, not universal.

Verification update: CD001-MOV-001/002/003/005 and SEL-001/002 candidate implementation unit/build passed at 713abb7 (49762080153/49762080148). Actual motion, touch, changed silhouettes, fairness and route balancing pending. Preview pinned; no creative approval or final closure. 2cbb118 Part4 regression passed; legacy confirm regression failed.

Director Candidate01 partial review: MOV-001/002 observed improved (no rubber-banding, no reset at glass, enters from existing position). Full 713abb7 CI 49762080148 green; Part2/4 green. MOV-003 hostile breach and SEL still require targeted director playtest. MOV-004/LAN-001/BRD-001/002 candidate02 code implemented with presentation paths; automated and actual visual checks pending. No full requirement closure. Future shareable link access per director instruction.

2331338 movement tests passed; focused visual and legacy inspection green; full browser 6 failures (turn/inspection/descent). CAM-001 diagnostics and photo-only fallback candidate implemented; root cause of full CI failure unconfirmed, no closure. Stop attack events after continuous disengagement starts. Focused test pending.

MOV-004 director second Candidate01 confirms backward retreat remains. Candidate02 controlled physical departure and continued state through travel implemented; tests pending. DEP-004 deliberate return not yet implemented (no automatic return). MOV-001/002 still positive. 75fd3fe forced camera fallback passed; actual passenger dragging and legacy confirm remain unresolved.

70f07cf MOV-004/BRD/LAN focused actual browser retreat+rescue and camera fallback passed; full 27/28, legacy confirmation failed. CAB-001/003/004 grounded field opt-in and BLK-008 preliminary comparison tool implemented; tests/captures pending, exact anatomy/eyelids not implemented. SEL legacy control sync immediate; no deadline changes. No director approval or closure.

CON-002/004/005/006/007/008/009 initial isolated console implemented (raw synthesized Foley, existing runtime event triggers, contextual attenuation, local A/B/settings export), partial only. Individual event coverage, voice/ambience, precise event timing, saved presets, assignment and listening approval outstanding. Browser control/export verification pending.

CAB-001/003/004/BLK-008: a273029 unit/build green, crowd browser failed before review function available; readiness test and screenshot publishing added, new CI pending. Two existing live retreat/fallback tests passed again. No visual acceptance.


2026-12-16 be5b11f evidence: CAB-001/003/004 technically exercised, actual captures show outer rear feet/occlusion defects; trial B pending. MOV-004/DEP-006 five-frame lateral exit visually inspected; continuous motion and director gate remain open. CAM-001 fallback passes, expanded intermediate yaw captures pending. BLK-001 businessman forehead-band defect reproduced, BLK-002/003/008 registered single-role pilot pending; no final eyelid or roster approval. SEL-004 legacy pointerdown confirmation trial pending, no deadline change. AUD/TOOL audio accessible labels and contact event dispatch pending verification. All affected acceptance gates remain open.



## CD001 Trial B evidence and performance/targetability checkpoint — 2026-12-16 PST
80167b0 verified: focused 49862973468 (4/4, published review/cd001-80167b06fdd1), Part2 49862973368, Part3 49862973469, Part4 49862973260 and dedicated inspection 49862973417 passed. Full 49862973357 29/30; legacy demo confirm disabled after real select attempt, root cause not confirmed. Downloaded actual artifact 17030408854 (22 files), inspected 1/5/10/15/20 crowd and legacy, 0/90/120/150/159/160/180 yaw and registered open/partial/closed businessman. Trial B improves 5/10 readability, still many concealed heads at 15/20; floor plate depth/eye-level geometry constrains simultaneous face visibility. At intermediate yaw floor/ceiling visibly vertically smeared; no obvious 159/160 sprite jump in stills. Businessman closed frame removes forehead patch, half closure ghosts eyes; refine opaque lid sweep before other roles. New code skips wholly overwritten front painting only during fully rear-facing descent, keeping simulation and deadline unchanged; browser test measures remaining time and real pointer acceptance without locator retries. Bounded CPU yaw vertical sampling to remove one-pixel stretched bands, not measured 3D projection. Added source-alpha face/torso targetability audit and actual desktop/mobile pointer review; samples not full pixel coverage, not actual live ejection verification, mutation silhouette still approximate. Director index links deterministic existing scenarios, original retreat, crowd/face and audio. No layout redesign without measured audit; no new art, campaign blink replacement, gameplay deadline or global protection change. New CI pending, no deployment. Candidate02 release remains gated.


## CD001 bde4fa3 evidence / next correction — 2026-12-16 PST
Focused 49876488889 5/5 incl actual desktop/mobile visible targets, audio console and artifact publication; dedicated inspection 49876488591 and Part4 49876489478 passed; full 49876488705 and Part2 49876488548 in progress at initial check. Downloaded artifact 17035128564: face coverage 1/1,5/5,10/10,10/15,11/20; face-or-torso 1/1,5/5,10/10,11/15,11/20 (>=5 samples). Nine lack a usable sampled region at 20. Exact source math shows noncoplanar anchor y ~1.58/1.33/1.16/1.05; current plate constrains floor, only existing rear/right pair found. REAR_GEOMETRY_STUDY.md specifies reversible alternative and acceptance; no new photograph or geometry claimed. Actual revised blink open/partial/closed: forehead patch gone, full closure better but abrupt closure boundary and local ink/crease fidelity remain unresolved; new continuous two-edge local pilot and slow loop, five amount captures, no other role or campaign change. Intermediate yaw still visibly smeared in bde4fa3; bounded GPU vertical sampling now matches fallback principle, captures record backend. Expanded actual desktop clicks to every robust sampled face; new deterministic two-landings grounded six-passenger real ejection scenario (three human then two human+one persistent mimic), no campaign timing change; unit and browser tests authored, CI pending. Director index updated. Legacy dedicated pass is not full-suite proof. No deployment, frozen builds preserved; Candidate02 gates remain open.


## CD001 9eaa450 actual evidence and reversible planar photo audition — 2026-12-16 PST
Focused 49878308157 6/6 success, artifact 17037258138 (30 files). Actual live grounded ejection accepted visitor slot4 with 3460ms remaining, 5/5 delivered, zero wrongful ejections, 500 pts, 3/3 stars. All robust sampled face targets clicked desktop at 1/5/10/15/20 (1/5/10/10/11); mobile review passed. Trial B unchanged face/torso 1/5/10/11/11; not high occupancy acceptance. GPU yaw diagnostics fallback=false/error=null at all seven angles; actual intermediate photos show reduced extreme edge bands but persistent perspective mismatch and floating outer passengers. Five businessman stills show forehead band removed, but duplicated dark eye/crease linework persists at partial/full closure; do not propagate procedural technique or claim slow motion verified (still frames only). Prefer authored derivatives; keep pilot comparison. 
New review-only planar C model: one floor y=1.82, approximate 14° downward camera, 100° FOV, 3.4m nominal width, fixed 4×5 slots at rear depths 1.95–3.9m; no survey or artistic claim. Local matched rear/right images (16:9, >=960×540) can be auditioned in existing crowd lab; no upload, no permanent asset change, explicit clear/restore. Alternative yaw only 90–180 with shared pitched GPU ray approximation and no original front plate in blend. WebGL unavailable: endpoints only. Real matched alternate photos not imported or rendered yet; existing assets used solely to verify import/revert plumbing, not as alternate art. No campaign change. Audio contact return validation and index link added. Prior full runs pending at check; no release yet.


## CD001 406e759 evidence / calibrated review and authored art pipeline — 2026-12-16 PST
Previous full regression 49876488705 completed SUCCESS; 406e759 focused 49880086443 7/7 and immutable publish completed SUCCESS (artifact 17037408059). Local photo import/revert and pitched yaw plumbing passed using original files only. Preserved verified 9eaa450 live ejection 5/5 civilians, zero wrongful ejections; no deadline/control changes. Full 49878308178/49880086336 still active at initial check. 
Generated standalone right-side trial photograph (imagegen f4c8c1b7-b353-4f5d-a5a2-a1952e3e1646) for prior rear (186d587c-693a-49f4-8ed8-41ae5060ad7a); both 1672×941, visually similar but NOT geometrically matched. At 836×471 preview estimated rear corners (186,364)/(650,364), right rear corner (740,390). Existing C pitch 14°, FOV100, height1.82 gives rear-right lateral/depth 2.015/2.686, right-view rear lateral/depth 2.496/2.349, common-corner mismatch ~0.384 units; rear seam y=.773, C row foot y .645/.703/.786/.913: first two rows above seam. This proves nominal C is not registered to this pair; no artificial stretch or promotion. New local registration JSON auditor reports mismatch, approximate floor containment, and occupancy comparison export all 3 layouts; browser fixture quantifies model-only C coverage using original assets for plumbing, no claim new photo render. New native cleaned businessman frame export + local half/closed PNG import: validates both eyes edited, exact alpha and no changed pixels outside conservative per-eye windows, distinct states, unique compositor cache key, reversible original/registered/authored review; browser uses artificial two-pixel test inputs to verify validation and state dispatch, not artwork. No roster expansion or campaign change. Actual authored art and matched photos still required. Generated photo bytes remain local because container DNS/network and GitHub connector have no local-file binary argument; provide local review package rather than pretending imported. No deployment.


## CD001 f228827 actual comparative evidence and camera consistency — 2026-12-16 PST
Previous full 49880086336 SUCCESS (third consecutive completed full regression); focused 49884300196 SUCCESS 8/8 and publish, artifact 17039926595. Full 49884300188 active at initial check. Repeated live result 5/5 delivered, 0 wrongful ejections, 500pts, 3/3 stars. Actual model-only comparative face / face-or-torso counts at 1/5/10/15/20: legacy 1/1,5/5,10/10,15/15,20/20; B 1/1,5/5,10/10,10/11,11/11; C 1/1,5/5,10/10,14/15,18/19. At 20 C nurse slot0 face2 torso7, retiree slot13 face2 torso0 (not sufficient); all 18 C sufficient face targets have robust sampled point. Original files used for plumbing, not matching artwork. Authored import rejection/restore and state dispatch passed with synthetic two-pixel fixture; no actual eyelid artwork yet.
Camera study: measured approximate parallel-line landmarks on generated rear preview, floor VP y=101/471, rails y=143/471, ceiling y=174/471 (spread 15.5% of image height); inferred pitch at FOV100 ~21.0°/14.7°/10.0°. Corner-only common fit ~111.53° FOV, 4.21° pitch, near-zero shared corner residual, but incompatible independent VP evidence. This is not a physically coherent common pinhole pair; do NOT optimize slots or retune campaign based on corner-only fit. New reusable measured-landmark fit with explicit independent perspective rejection; supplied registration fixture stored as JSON, originals untouched. Need jointly rendered matched views from one coherent photographic-textured cabin/panorama or calibrated photographic source; no new generation in this pass. Added model-only 160–180 yaw coverage captures to evaluate whether limited view variation exposes slot13, not a gameplay mechanic or deadline change. Dedicated native-master CI exports real cleaned 144×280 standing frame and actual eye-region RGBA for character-specific pixel art; no generated derivatives claimed until inspected. No deployment; frozen branches unchanged.
