# EMERGENCY ELEVATOR
## Creative Director's Playthrough Report & Development Directive
### First Playable Build — Creative Review 001

**From:** Creative Director  
**To:** AI Lead Developer  
**Subject:** First Playable Build Evaluation, Critical Bug Corrections, Gameplay Refinement, Atmospheric Direction, Animation Coverage, and Creative Director Tooling

---

# 1. Introduction and Development Philosophy

I have now personally experienced approximately five to ten playthroughs of our first playable build of Emergency Elevator.

This represents an important transition in our development process. Until now, much of our development has involved conceptual discussions, asset generation, technical implementation, mechanical experimentation, and reviewing individual components without my being able to experience everything together as an actual player.

Now that I can play the game, I can finally evaluate how these individual components interact and whether they successfully produce the experience I have envisioned.

I want you to understand that this feedback is not simply a collection of technical complaints. It includes:

- My immediate emotional reactions as a player.
- My observations about immersion and atmosphere.
- Features that successfully captured my original vision.
- Features that have potential but require substantial refinement.
- Disappointments regarding previously discussed artistic directions.
- Reproducible gameplay bugs.
- Problems with visual continuity and physical believability.
- Suggestions for expanding our encounter behaviors.
- Expectations regarding my involvement as Creative Director moving forward.

There is considerable potential in the current build. Several implementations have successfully demonstrated what Emergency Elevator could become. However, there are also moments when the game unintentionally becomes comical rather than frightening because of unnatural animation transitions, positioning errors, repetitive behaviors, or mechanical inconsistencies.

Our objective moving forward should not simply be to add more content.

**Our objective is to make the existing experience convincing, cohesive, atmospheric, frightening, responsive, and physically believable.**

I want us to enter a more collaborative phase of development where I can regularly experience playable builds, evaluate individual changes, audition assets, and participate directly in shaping the game's artistic and atmospheric identity.

Do not interpret everything in this report as an instruction to blindly replace existing work. Preserve successful implementations, investigate the underlying problems, and contribute your own technical and creative expertise.

I also want your professional assessment of the ideas I am proposing, particularly where implementation limitations, alternative solutions, or better design possibilities exist.

---

# 2. Overall Creative Direction: Horror Through Believability

One of the most important conclusions from my playthroughs is that Emergency Elevator becomes significantly more effective when the entities, environments, animations, sounds, and player interactions feel like parts of the same believable physical space.

Conversely, the horror is immediately undermined when:

- Characters snap into predetermined positions.
- Creatures suddenly move backwards without appropriate animations.
- Passengers appear to float above the elevator floor.
- Closing or opening the doors resets character positions.
- An approaching entity abruptly disappears upon crossing an invisible boundary.
- Lighting effects behave independently of their physical light sources.
- Camera transitions visibly drag character sprites across the screen.
- The player must interact with an abstract interface instead of responding to the threat directly.

These individual problems may appear relatively minor from a technical implementation perspective, but collectively they substantially affect the player's emotional experience.

The player should feel as though they are trapped inside an actual elevator, surrounded by actual people, uncertain which of those people are human, and encountering increasingly disturbing phenomena throughout the building.

They should not feel as though they are interacting with a collection of moving sprites, scripted positions, and UI buttons.

Please use this distinction as a guiding principle throughout the next development phase.

---

# 3. Hallway Ambience and Environmental Audio

**Priority: High — Atmospheric refinement**

## 3.1 Current observation

One of the first things I noticed during my playthroughs is the extremely prominent environmental sound that becomes audible when the elevator doors open.

There is a loud, almost static-feedback-like ambience coming from the hallway.

I do not necessarily dislike the sound itself. However, I do not believe it accurately represents the atmospheric direction I want for the game, particularly if it is the default ambience associated with opening the elevator doors.

It feels more like an artificial horror sound layer than the natural sound of an eerie, abandoned, distressed, or otherwise unsettling hallway.

## 3.2 Desired atmospheric direction

I want the hallway ambience to feel grounded in a believable environment before we introduce more overtly supernatural or disturbing elements.

Potential environmental components include:

- Quiet, distant room tone.
- Electrical humming from fluorescent lights.
- Subtle ventilation sounds.
- Distant mechanical equipment.
- Building infrastructure noises.
- Occasional electrical instability.
- Distant footsteps or movement.
- Subtle echoes.
- Unidentifiable noises originating elsewhere on the floor.
- Deliberate periods of near-silence.

These sounds should not necessarily all play simultaneously.

Different hallways and floor conditions should have their own atmospheric identities. Some should feel unnaturally quiet. Others may contain environmental disturbances or subtle indications that something is wrong.

The existing static-like ambience may still be useful for particular supernatural encounters, corrupted floors, electrical events, or other abnormal conditions.

I am not requesting that it be permanently discarded. I am questioning its suitability as a prominent default hallway sound.

## 3.3 Technical expectations

Please evaluate:

- Hallway ambience volume relative to cabin ambience.
- The transition between closed-door and open-door acoustics.
- Appropriate audio occlusion when the doors close.
- Distance-based attenuation where applicable.
- Environmental reverb.
- Appropriate fading and transition curves.
- Whether the ambience is unnecessarily aggressive or repetitive.

Opening the elevator doors should feel like exposing the player to another physical environment, not simply activating a loud audio file.

---

# 4. Environmental Effects That Are Working Well

**Priority: Preserve and refine, not replace unnecessarily**

During my playthroughs, there were several environmental implementations that I genuinely enjoyed.

## 4.1 Hallway smoke and atmospheric particles

The moving smoke effects look textured and convincing.

They contribute positively to the atmosphere, provide depth to the hallway, and help establish a distinct environmental mood.

I do not currently have a major complaint about these effects.

Please preserve their existing strengths. Any future adjustments should be made carefully rather than replacing them unnecessarily.

## 4.2 General lighting fixtures

The ordinary lighting fixtures and several of their associated effects appear to be functioning appropriately.

They contribute to the atmosphere and generally feel suitable for the environment.

My specific concern regarding lighting relates to the swinging fixture implementation, which is discussed separately below.

## 4.3 Ordinary civilian encounters

There were encounters where approaching figures looked completely normal, entered the elevator, and did not immediately reveal anything unusual.

This is important.

Not every encounter needs to contain an obvious supernatural event. Ordinary encounters provide contrast, establish expectations, and create opportunities for suspicion to develop naturally.

The game should preserve these quieter moments rather than making every floor immediately dramatic or hostile.

---

# 5. Swinging Hallway Light Fixture

**Priority: High — Visual implementation correction**

## 5.1 Current observation

I encountered a hallway containing a swinging light fixture while a silhouette or figure was approaching from the distance.

Conceptually, I really like this encounter.

A physically unstable light fixture swinging from side to side can create an unsettling atmosphere, intermittently reveal approaching figures, and alter the visibility of the environment.

However, I do not like the current relationship between the physical fixture and its projected light.

At present, the lighting effect feels almost as though the player is holding a flashlight and swinging it from left to right.

The fixture itself is visibly swinging, but the projected light does not appear to follow its actual physical orientation convincingly. At times, the illumination appears to move in the opposite direction from where the fixture should be projecting light.

This breaks the illusion that the fixture is the actual source of illumination.

## 5.2 Required correction

The projected light should be visually registered to the physical light fixture.

As the fixture swings:

- The light's direction should correspond to the orientation of the fixture.
- The illuminated region should behave like a directional light cone.
- Its origin should remain attached to the physical fixture.
- Its movement should follow the same timing and rotation.
- Environmental illumination should respond consistently to its changing direction.
- Where technically possible, approaching entities should also be affected by the changing illumination.

The effect should feel as though the hallway is being illuminated by an unstable hanging fixture, not by an invisible moving flashlight.

## 5.3 Implementation discretion

I understand that our environments and characters are largely constructed from photographic and 2D assets.

I am not prescribing a specific rendering implementation.

You may achieve this through properly registered lighting layers, transformed masks, projected textures, dynamic gradients, or another appropriate technique.

What matters is the final visual result and its physical believability.

---

# 6. Rear Elevator View: Passenger Positioning, Perspective, and Capacity

**Priority: Critical — Core visual and gameplay presentation**

## 6.1 Current observation

When I turn around to inspect the passengers, the positioning of the characters frequently does not correspond convincingly to the perspective of the elevator's rear background.

Many passengers appear to be standing outside the painted floor area.

Consequently, some characters look as though they are floating or standing somewhere that is physically impossible according to the background.

I acknowledge that I originally approved the rear elevator concept without sufficiently considering how it would accommodate a large number of passengers during actual gameplay.

At that time, I was primarily evaluating the layout and visual appearance.

Now that I have experienced the populated elevator, I can see that the background, character placement, and intended passenger capacity are not working together convincingly.

## 6.2 Desired result

Every passenger should appear physically grounded within the elevator.

Their feet, scale, positioning, overlap, and apparent depth should correspond to a believable standing position inside the cabin.

Our intended gameplay may require approximately 15–20 passengers to occupy the elevator.

I understand that this creates practical challenges because our characters are 2D assets rather than fully three-dimensional physical actors.

However, I believe we can overcome these limitations through intelligent scene composition, perspective management, and sprite layering.

## 6.3 Possible rear cabin redesign

I am open to redesigning or visually expanding the rear-facing elevator interior.

We may need to cheat the physical dimensions slightly to accommodate the intended gameplay.

The rear view can be composed to provide greater apparent depth or usable standing space without making the elevator feel like an enormous empty room.

The intended emotional experience is still that of an overcrowded elevator.

The player should feel surrounded by people.

The cabin should feel claustrophobic, congested, uncomfortable, and potentially beyond its intended capacity.

However, the overcrowding must look believable rather than appearing to be caused by characters floating over an unsuitable background.

## 6.4 Crowd composition and layering

We do not need every passenger's entire body to remain visible.

In a naturally overcrowded elevator, people would partially obscure one another.

It is completely acceptable for passengers to overlap, provided that:

- Their head or sufficient portions of their upper body remain visible.
- The player can identify and inspect them.
- Their positioning corresponds to an intentional standing location.
- Their scale is appropriate for their apparent distance.
- Foreground passengers correctly obscure background passengers.
- The composition does not prevent the player from identifying a mimic during a legitimate reveal.

Consider using a perspective-aware placement field, staggered standing positions, depth sorting, and consistent foot-ground anchors.

Passenger positions should remain stable between rear-view inspections unless an actual in-game event justifies movement.

I would rather have a convincing, densely layered crowd than a collection of fully visible characters standing in impossible locations.

## 6.5 Visual acceptance criteria

Please test the rear cabin at multiple occupancy levels, including approximately:

- One passenger.
- Five passengers.
- Ten passengers.
- Fifteen passengers.
- Twenty passengers, if supported by the current gameplay capacity.

At every occupancy level, the crowd should feel like it belongs inside the same physical elevator.

---

# 7. Direct Passenger Selection and Mimic Elimination

**Priority: Critical — Core gameplay usability**

## 7.1 Current problem

During rear-facing inspections, I encountered situations where I could visually identify a mimic or hostile passenger.

However, the current interaction system requires me to identify that passenger through a separate interface containing NPC names or identifiers.

For example, I may see a clearly threatening figure but then have to determine whether that figure corresponds to Doctor One or another unfamiliar NPC label.

I do not necessarily know which listed name corresponds to the particular person I am looking at.

By the time I look away from the creature, examine the interface, identify the appropriate character, and select the correct option, I may already be dead.

This is frustrating for the wrong reason.

The difficulty should originate from identifying a dangerous entity and reacting under pressure.

It should not originate from trying to translate an unfamiliar NPC identifier into the character visibly standing in front of me.

## 7.2 Required interaction redesign

The player must be able to directly select the passenger they are looking at.

On desktop, this should be possible through mouse interaction.

On mobile, it should be possible through direct touch interaction.

If I identify a mimic, my natural reaction is to click or tap its head or upper body immediately.

The interaction system should accommodate that instinct.

I should be able to visually identify the entity and directly select it without looking away to search a separate list of names.

## 7.3 Character selection regions

Each passenger should have an appropriate interactive selection region corresponding to its visible position.

The head is particularly important because it is likely to remain visible even inside a heavily crowded elevator.

Potential interaction regions include:

- Head.
- Face.
- Upper torso.
- Other sufficiently visible character areas.

These regions should remain aligned with character positions and animation states.

Because passengers will overlap, selection accuracy is essential.

Do not simply create large rectangular hitboxes that cover multiple passengers indiscriminately.

Consider visible sprite masks, smaller prioritized head hitboxes, foreground-aware selection, depth-aware hit testing, or another appropriate solution.

I am delegating the precise implementation to you.

## 7.4 Selection feedback

There should be sufficient feedback for the player to understand which passenger they are interacting with.

However, selection indicators should not unintentionally spoil the mimic identification mechanic or clutter the visual composition.

The game must not automatically tell the player which passenger is hostile before they have recognized the appropriate tell.

The existing NPC list may remain as an optional or accessibility-related interaction method if useful, but it should no longer be the primary method required during time-sensitive encounters.

## 7.5 Acceptance criteria

When a mimic reveals itself, the player should be able to:

1. Recognize the threatening passenger visually.
2. Immediately click or tap that specific passenger.
3. Correctly trigger the intended purge, elimination, or existing defensive interaction.
4. Accomplish this without needing to identify an abstract NPC name.
5. Reliably select the correct character even in a densely populated elevator.

The exact relationship between selection and the existing purge mechanic should be evaluated carefully so that unnecessary confirmation steps do not consume the player's limited reaction time.

---

# 8. Rear-View Camera Turn: Clipping and Sprite Dragging Bug

**Priority: Critical — Reproducible intermittent visual bug**

## 8.1 Current observation

When using the Q-turn mechanic to rotate the view, I have noticed an intermittent visual issue.

Sometimes, when returning from the rear-facing view to the forward-facing position, the passenger sprites are visibly dragged toward the left side of the screen as part of the camera transition.

The characters appear to travel with the transition before the normal view is restored.

This does not occur every time. Sometimes the transition appears to function correctly.

I do not currently know what triggers the inconsistency.

## 8.2 Expected behavior

When the player turns around, the passengers should remain physically located where they are standing inside the elevator.

The player is rotating their viewpoint.

The passengers are not rotating or moving with the player.

The camera transition must not visually carry passenger sprites across the screen as though they are attached to the player's viewpoint.

## 8.3 Investigation requirements

Please investigate:

- Camera transition transforms.
- Scene-layer hierarchies.
- Passenger sprite parenting.
- Rear-view visibility and clipping.
- Transition timing.
- Animation cancellation or interruption.
- Potential stale transforms.
- Whether intermittent state changes allow rear-view sprites to remain visible during the forward-facing transition.

These are suggested areas of investigation, not confirmed causes.

Please identify the actual root cause rather than masking the symptom.

Repeated Q-turns should remain visually consistent across different occupancy levels, passenger animation states, elevator lighting conditions, and encounter states.

---

# 8A. NPC Blinking System — Facial Animation, Overlay Registration, and Visual Integrity

**Priority: High — Visual defect directly affecting core gameplay and immersion**

## 8A.1 Current observation

Another issue I noticed during my playthroughs, which I neglected to mention in my initial report, concerns the NPC blinking system.

I appreciate that blinking has been implemented because subtle human behaviors are important to making our passengers feel alive rather than appearing as static character illustrations.

However, I am dissatisfied with the current execution of the blinking system.

During gameplay, it appears that the blinking effect uses an arbitrary facial overlay that is not properly registered to each individual character's facial anatomy.

When certain passengers blink, I notice several visual abnormalities:

- Portions of their eyebrows appear to change or become obscured.
- Parts of their hair or fringe appear to be affected by the blinking overlay.
- The surrounding facial features appear to shift or become distorted.
- In some instances, only part of an eye appears to blink.
- The eyelids do not always align convincingly with the character's actual eyes.
- Some blinking transitions produce visible compositing artifacts.
- The affected facial region occasionally looks like a separate image patch placed over the character's face rather than a natural facial movement.

These problems are particularly noticeable while inspecting passengers in the rear-facing elevator view.

I have attached a screenshot in which I circled one of the affected passengers in blue. Although the issue is difficult to capture because blinking occurs very quickly, I managed to capture an example of the visual inconsistency.

Please use this screenshot as supporting evidence, but reproduce and inspect the actual animated behavior rather than relying exclusively on the still image.

## 8A.2 Why this is particularly problematic for Emergency Elevator

In another type of game, an imperfect blinking animation might be considered a relatively minor visual issue.

However, in Emergency Elevator, facial integrity is directly connected to our core gameplay mechanics.

We are deliberately asking players to:

- Closely inspect passengers' faces.
- Observe their eyes and expressions.
- Identify unusual facial behavior.
- Distinguish ordinary civilians from concealed mimics.
- Recognize subtle visual abnormalities.
- React to transformations within a limited amount of time.

Consequently, unintended facial distortions caused by a poorly implemented blinking system can be mistaken for legitimate supernatural tells.

A completely ordinary civilian may appear suspicious, not because we intentionally designed them to behave suspiciously, but because their facial animation is incorrectly composited.

This creates false information for the player.

There is an important distinction between a character appearing uncanny because we intentionally designed them that way and a character appearing uncanny because their animation implementation is technically defective.

We must not confuse the two.

The ordinary civilian baseline needs to be visually reliable before we can introduce meaningful abnormalities through mimic behavior.

## 8A.3 Investigate the existing blinking implementation

Please audit the current blinking system and determine exactly how it is being applied to our character assets.

Specifically, investigate:

- Whether a generic blinking overlay is being reused across multiple characters.
- Whether the overlay is generated procedurally or sourced from dedicated character artwork.
- Whether eye positions are individually registered for each character.
- Whether the affected regions extend beyond the intended eyelid area.
- Whether transparent masks are correctly defined.
- Whether the overlay is being scaled consistently with the character sprite.
- Whether character-specific facial proportions are being respected.
- Whether sprite cropping, texture coordinates, or anchor points are contributing to the misalignment.
- Whether rear-cabin perspective scaling affects blinking registration.
- Whether hair and foreground facial features are correctly layered above the blinking effect.
- Whether different expression states invalidate the existing blinking coordinates.

These are potential areas of investigation, not confirmed technical causes.

Please identify the actual underlying problem before deciding on the appropriate solution.

I do not want this issue addressed through another approximate overlay that merely makes the defect less noticeable.

## 8A.4 Required visual standard

A normal blink should affect the character's eyelids and the immediately relevant eye region.

Any surrounding facial movement should be anatomically appropriate and intentionally authored.

During an ordinary blink:

- The eyebrows should remain consistent unless intentional expression movement is involved.
- The hair and fringe should remain unchanged.
- The character's facial structure should remain consistent.
- The eyes should close naturally.
- The eyelids should align with the character's individual eye shape.
- The character's identity should remain completely consistent.
- No unrelated sections of the face should disappear, shift, or become distorted.
- There should be no visible rectangular patches, duplicated facial features, hard compositing boundaries, or misregistered textures.

The closed-eye state should look as though the original artist drew the same character with their eyes closed.

It should not look like a generic eye-closing effect was placed over an existing illustration.

## 8A.5 Character-specific blinking and facial registration

Our character library contains individuals with substantially different facial anatomy and artistic characteristics.

These include differences in:

- Eye size.
- Eye shape.
- Eye spacing.
- Eyebrow placement.
- Facial proportions.
- Age.
- Hair and fringe placement.
- Facial expressions.
- Head orientation.
- Character-specific visual design.

A blinking system that works convincingly for one character may not automatically work for another.

For example, a character with large, prominent eyes requires a different closed-eye presentation than an elderly civilian with smaller, narrower eyes.

Similarly, characters whose hair partially covers their eyes require appropriate handling of facial occlusion.

Please avoid assuming that a universally positioned or universally shaped blinking overlay will work across the entire character roster.

A shared blinking system is acceptable from an architectural perspective, provided the actual visual implementation respects each character's individual anatomy.

**We can standardize the animation system without standardizing everyone's face.**

## 8A.6 Recommended implementation approaches

I am open to your technical judgment regarding the most appropriate implementation.

However, I would like you to evaluate the following possibilities.

### Approach A — Dedicated character-specific blink frames

Each character receives properly registered facial animation frames derived from their approved master asset.

Potential states include:

- Eyes fully open.
- Eyes partially closed.
- Eyes fully closed.
- Eyes reopening.

These frames should preserve the character's identity, hairstyle, eyebrows, facial proportions, clothing, lighting, and surrounding artwork.

Where practical, intermediate frames can create a smoother transition.

### Approach B — Character-specific eye-region overlays

Rather than generating or replacing the entire character sprite, we could create precisely registered eye-region assets for each character.

These assets would contain only the necessary eyelid and eye changes, with appropriate transparency and masking.

This may offer a more resource-efficient solution while still maintaining visual quality.

The overlay must be individually authored or accurately adapted to the character's actual eye anatomy.

### Approach C — Individually registered procedural blinking

If our current architecture supports procedural facial animation, you may investigate whether the system can be substantially improved through character-specific facial landmarks, masks, anchor points, and appropriate deformation.

However, I would only support retaining a procedural approach if the final result meets our visual quality standards.

Resource efficiency alone does not justify visibly inaccurate facial animation.

### Implementation preference

I would prefer a smaller number of convincing, properly registered facial animation states over a more sophisticated universal system that produces inconsistent visual results.

Please assess which approach offers the best balance of visual quality, scalability, performance, asset-generation requirements, and long-term maintainability.

If additional character-specific assets need to be generated, I am willing to allocate resources toward that work.

## 8A.7 Natural blinking behavior and timing

Once the visual implementation has been corrected, please also ensure that the timing of ordinary civilian blinking feels natural.

Passengers should not all blink simultaneously or at mechanically predictable intervals.

Consider:

- Independent blinking schedules for each passenger.
- Natural variation in blinking frequency.
- Occasional consecutive blinks.
- Variation appropriate to a character's emotional state.
- Slightly different blinking durations where suitable.
- Appropriate interaction between blinking and other facial expressions.

A calm civilian, a terrified patient, and an exhausted passenger may exhibit different subtle behaviors.

However, please do not introduce unnecessary complexity at the expense of correcting the existing visual defects.

The immediate priority is to make an ordinary blink look convincing.

## 8A.8 Relationship to mimic tells and supernatural facial behavior

A properly implemented ordinary blinking system also provides us with additional creative opportunities.

Once players become accustomed to believable human blinking, we can potentially introduce intentional abnormalities as part of specific mimic or creature behaviors.

Possible examples include:

- A passenger who rarely or never blinks.
- An unnaturally prolonged blink.
- Unusual asymmetrical eyelid movement.
- A blink that briefly exposes an abnormal eye.
- A subtle facial change occurring during a blink.
- Eyes reopening into a different expression.
- An apparently ordinary passenger briefly exhibiting an unnatural facial state.

These are experimental suggestions for future encounter design, not immediate requirements.

They should not become universal mimic tells or make identification overly predictable.

More importantly, we cannot effectively introduce intentional facial abnormalities while ordinary character animations are already producing unintended abnormalities.

The distinction must be deliberate, readable, and technically controlled.

## 8A.9 Integration with the character art bible

Please incorporate facial animation integrity into the broader character asset and animation coverage audit requested later in this report.

Whenever we introduce a new civilian character, we should establish an appropriate standard for:

- Master character appearance.
- Facial registration.
- Neutral expression.
- Natural blinking.
- Relevant emotional expressions.
- Distress states.
- Character-specific abnormal or hostile expressions, where applicable.
- Mimic reveal states, where applicable.
- Compatibility with different lighting conditions.
- Compatibility with hallway and rear-cabin presentation.

These should become established components of our character development pipeline rather than features we repeatedly attempt to retrofit after introducing new characters.

Where possible, maintain the approved master image as the authoritative reference for all subsequent facial and animation states.

Avoid unnecessary regeneration of the entire character if the required facial state can be produced through a precisely registered derivative.

## 8A.10 Distinguish NPC blinking from the player's eye-blink transition

I want to explicitly clarify that this complaint concerns the blinking animations of individual NPCs.

It is separate from the cinematic first-person eye-blink transition that I requested for the Q-turn and rear-view inspection mechanic.

I still want the player's brief eye-closing and reopening effect during the suspenseful rear-facing transition, as described in Section 9.

Please do not interpret this feedback as a request to remove or abandon that concept.

These are two separate systems with different creative purposes:

- NPC blinking establishes believable character behavior.
- Player eye-blink transitions establish suspense and control the dramatic presentation of the rear-facing reveal.

Both should be implemented appropriately.

## 8A.11 Creative Director testing and facial animation auditioning

As part of the developer-only encounter inspection tools discussed later in this report, I would like the ability to evaluate individual character facial states without having to repeatedly play through randomized encounters.

Potential capabilities include:

- Selecting an individual character.
- Viewing their approved master appearance.
- Triggering an ordinary blink.
- Slowing down the blinking animation.
- Stepping through individual animation frames.
- Comparing open-eye and closed-eye states.
- Previewing facial expression states.
- Evaluating the character at different sprite scales.
- Viewing the character under different cabin lighting conditions.
- Inspecting intentional mimic facial abnormalities separately.
- Testing the character within a crowded rear-cabin composition.

This would make it significantly easier for me to identify registration problems and approve facial animation quality.

## 8A.12 Acceptance criteria

Before considering the blinking system corrected, please verify the following:

1. Both eyes close appropriately during an ordinary blink.
2. Eyelids remain aligned with each character's actual eye anatomy.
3. Hair and eyebrows are not unintentionally affected.
4. No unrelated facial regions are distorted.
5. No visible overlay boundaries or image-patch artifacts appear.
6. Character identity remains consistent throughout the animation.
7. Blinking remains correctly registered at different character scales.
8. Blinking works correctly across the existing civilian roster.
9. Facial animation remains convincing under normal, red, amber, and flickering cabin lighting.
10. Ordinary blinking does not produce unintended mimic-like visual abnormalities.
11. Multiple passengers blink independently and naturally.
12. Intentional abnormal facial behaviors remain distinguishable from technical animation defects.
13. The corrected implementation is verified through actual animated gameplay, not exclusively static screenshots.

Please provide representative before-and-after comparisons, including the affected character shown in my attached screenshot.

I would particularly like to review a slowed-down demonstration of the existing and corrected blinking animations so that I can properly evaluate their visual integrity.

## 8A.13 Final creative expectation

I do not want the blinking system removed simply because the current implementation is problematic.

I want it improved.

Subtle blinking, breathing, expressions, and other small human behaviors are precisely the details that can make our overcrowded elevator feel disturbingly alive.

When I turn around and see fifteen to twenty passengers staring at me, I want them to feel like individual people occupying the same physical space.

Some may blink. Some may look frightened. Some may appear exhausted. Some may be unusually still.

The player should be questioning whether these people are genuinely human.

They should not be questioning whether their faces are incorrectly rendered.

The difference is fundamental to the horror experience we are trying to create.

---

# 9. Redesigning the Mimic Reveal Experience

**Priority: Critical — Signature horror mechanic**

The rear-facing mimic inspection should become one of the defining horror experiences of Emergency Elevator.

At present, I do not feel that the reveal consistently delivers the suspense, anticipation, fear, or dramatic impact I originally envisioned.

## 9.1 Anticipation before the player turns

When the player decides to turn around, there should be a deliberate sense of anticipation.

The player should be uncertain about what they are about to see.

I want the act of turning around to carry psychological weight.

There should be appropriate suspenseful audio, potentially involving a gradual buildup, subtle tension, or a cinematic horror-style sound design.

The player should begin to anticipate that something may be wrong without necessarily knowing whether there is an actual threat.

Importantly, this suspense must not become a reliable audio indicator that a mimic is present.

Even an ordinary rear-view inspection should retain some uncertainty.

## 9.2 Eye-blink transition

I previously described a brief blink-like visual transition during the turn.

I want to revisit that concept.

Rather than immediately presenting the rear cabin, the transition should briefly simulate the player's eyes closing and reopening as they turn around.

The intended sequence is something resembling:

1. The player initiates the turn.
2. A subtle suspenseful buildup accompanies the movement.
3. The player's vision briefly closes or darkens like a natural blink.
4. The rear-facing view becomes visible as the eyes reopen.
5. The player sees the passengers standing behind them.

I want this to have a slightly cinematic or slow-motion-like quality where appropriate, without making the controls feel unnecessarily sluggish.

The moment of opening the eyes should become psychologically significant.

The player should never become entirely comfortable with what they might see when the cabin is revealed.

## 9.3 Reveal scenario A: Immediate visible threat

There should be encounters where a mimic has already revealed itself before the player finishes turning.

The player opens their eyes and immediately sees something disturbing among otherwise ordinary passengers.

This can produce a jumpscare-like moment.

The player should then have a brief but reasonable opportunity to react.

My initial expectation is approximately two seconds, although this should remain tunable based on actual playtesting.

The threat should feel urgent without producing deaths that the player could not reasonably prevent.

## 9.4 Reveal scenario B: Delayed transformation

There should also be encounters where the player turns around and initially sees nothing obviously wrong.

The passengers may appear entirely normal.

They may blink, stand quietly, look toward the player, or exhibit other ordinary human behaviors.

Then, during a subsequent event, the situation changes.

For example:

- The elevator passes another floor.
- The cabin lights momentarily flicker.
- The lighting temporarily changes to a brownish, amber, red, or otherwise abnormal tone.
- A particular passenger briefly reveals its true nature.

The player must recognize the change and respond before the opportunity expires.

This creates a different kind of tension from the immediate reveal.

The player cannot necessarily conclude that everyone is safe simply because the initial inspection looked normal.

## 9.5 Reveal scenario C: Ordinary inspection

There must also be occasions when the player turns around and nothing happens.

No transformation.

No hostile passenger.

No obligatory jumpscare.

These moments are essential because predictable horror is less effective.

I want players to feel uncertain rather than learn that every rear-facing inspection must produce a particular event.

## 9.6 Mimic reveal audio

When an actual mimic reveal occurs, I want an appropriate, distinctive sound event.

Potential directions include:

- A sudden dissonant violin sting.
- A sharp horror screech.
- A disturbing organic sound.
- A brief cinematic tension release.
- An unsettling supernatural audio signature.

These are examples of the emotional effect I want, not final sound asset specifications.

The sound should accentuate the visual revelation and urgency.

It should not feel like a generic interface notification.

I want the player to experience the sensation of recognizing something horrifying among ordinary people.

## 9.7 Gameplay fairness

The approximate two-second reaction window should be treated as an initial creative target, not an inflexible final value.

The timer should account for:

- Completion of the relevant visual transition.
- Actual visibility of the threatening character.
- Input availability.
- Mobile and desktop interaction differences.
- Animation readability.
- Any intentional lighting obscuration.

The player must not lose meaningful reaction time while the game is still preventing them from seeing or interacting with the threat.

Horror and urgency are desirable.

Unavoidable deaths caused by interface or transition timing are not.

---

# 10. Critical Encounter Movement Bug: Door Cycling and Position Rubber-Banding

**Priority: Critical — Gameplay-breaking exploit and immersion failure**

This is one of the most significant problems I encountered repeatedly during my playthroughs.

It affects civilians, mimics, hostiles, and creatures in different ways.

The common issue is that opening and closing the elevator doors appears to reset, displace, or otherwise incorrectly modify encounter character positions.

## 10.1 Bug A: Hostile entities can be pushed backwards through door cycling

### Reproduction

1. Encounter a floor containing an approaching hostile or creature and at least one civilian.
2. Allow the hostile to approach ahead of the civilian.
3. Close the elevator doors.
4. Reopen the doors.
5. Repeat the closing and opening sequence multiple times.

### Observed result

The hostile or creature is repeatedly displaced backwards along the hallway.

Meanwhile, the civilian can continue advancing.

This allows the civilian to eventually overtake the hostile, even when the hostile was originally ahead.

I specifically noticed this behavior with the stitched-face-like creature, among other hostile encounters.

The displacement is visually obvious.

It does not look like a believable character reaction. It looks like a game-state or positioning error.

### Gameplay consequence

The player can gain an unintended advantage by repeatedly cycling the elevator doors.

Instead of responding to a legitimate threat, the player can manipulate the hostile's position and effectively push it away.

This undermines the game's encounter mechanics and destroys the intended tension.

## 10.2 Bug B: Civilians repeatedly move backwards when the doors reopen

### Reproduction

1. Allow an approaching civilian to reach the closed elevator doors.
2. Observe the civilian standing directly in front of the glass.
3. Open the doors.
4. Close the doors again before the encounter completes.
5. Reopen them.
6. Repeat.

### Observed result

The civilian is displaced backwards by several apparent feet and then resumes walking toward the elevator.

The process can be repeated indefinitely.

Instead of immediately entering through the newly opened doorway, the civilian appears to be reset to an earlier position in the approach animation or movement sequence.

This looks unnatural and becomes increasingly comical when repeated.

### Expected result

If a civilian is already standing directly outside the elevator doors, reopening the doors should allow that civilian to proceed from their existing position.

They should not need to repeat the final portion of their approach.

## 10.3 Bug C: Hostiles attacking the doors are reset instead of breaching

### Reproduction

1. Allow a hostile or creature to reach the elevator doors.
2. Close the doors.
3. Allow the hostile to begin banging, clawing, or otherwise attacking the doors.
4. Reopen the doors while the entity remains immediately outside.
5. Close and reopen the doors repeatedly.

### Observed result

The hostile is displaced backwards and resumes its approach or attack sequence.

Instead of exploiting the open doorway, the hostile is repeatedly returned to an earlier position.

This sequence can continue indefinitely.

### Expected result

If a hostile is already attacking the elevator doors and the player opens them, that hostile should be able to immediately exploit the opening according to its encounter rules.

The player has effectively opened the barrier protecting them.

There should be a very limited opportunity to respond, potentially only a fraction of a second for aggressive entities already positioned at the entrance.

The exact timing should correspond to the creature's behavior, attack type, and fairness requirements.

The player should not be rewarded with additional reaction time because the hostile has been artificially moved backwards.

## 10.4 Bug D: Unnatural backwards departure movement

In certain encounters, after a hostile has unsuccessfully attacked the doors several times, it suddenly retreats backwards down the hallway and disappears.

The movement can resemble extremely fast backwards moonwalking.

This is particularly damaging to the horror atmosphere.

The creature may initially appear threatening, but the unnatural backwards animation makes the encounter unintentionally ridiculous.

Sometimes reopening the doors causes the same entity to approach again.

This makes the sequence feel like an endlessly repeatable animation loop rather than a meaningful interaction with an unpredictable hostile.

## 10.5 Fundamental movement requirement

Opening and closing the elevator doors must not arbitrarily reset an entity's physical position.

The doors should function as a barrier.

They should not function as a mechanism that repeatedly restarts an approaching entity's movement sequence.

Entities should maintain persistent movement and encounter state unless an intentional, clearly presented behavior requires otherwise.

For example:

- An approaching entity continues its approach.
- A blocked entity remains at the barrier.
- A civilian waiting at the door enters when passage becomes available.
- A hostile attacking the barrier can attempt to enter if it opens.
- An entity that has legitimately departed remains departed unless an intentional return behavior is triggered.

The movement system must distinguish between the entity's position, animation, destination, and behavioral state.

A change in animation should not automatically cause a change in physical position.

## 10.6 Suggested technical investigation

Please investigate whether the underlying issue relates to:

- Encounter state reinitialization.
- Position resets during door-state transitions.
- Approach progress being recalculated incorrectly.
- Animation changes resetting movement coordinates.
- Threshold crossing being implemented as a position assignment.
- Multiple encounter updates occurring during door cycling.
- Repeated activation of spawn or approach logic.
- Invalid transitions between approach, waiting, attacking, boarding, and departing states.

I am not asserting that any of these are the confirmed cause.

Please reproduce the behavior, identify the underlying architecture responsible, and resolve the root cause across all relevant entity types.

## 10.7 Acceptance criteria

Repeated door cycling must not:

- Push hostiles backwards.
- Allow civilians to overtake hostiles solely because of a state reset.
- Reset a waiting civilian's approach.
- Return an attacking hostile to an earlier movement position.
- Repeatedly restart a completed departure sequence.
- Create additional artificial safety windows.
- Duplicate entities or trigger boarding more than once.

Test slow, rapid, and irregular door cycling across different encounter types.

---

# 11. Civilian and Mimic Boarding: Physical Elevator Entry

**Priority: High — Immersion and spatial continuity**

## 11.1 Current observation

When a civilian or concealed mimic reaches a certain invisible boundary near the elevator entrance, they appear to immediately disappear from the forward-facing view.

I understand that this boundary likely represents the point at which the game registers the entity as having entered the elevator.

However, the visual presentation does not convincingly communicate that a person has physically entered and moved behind the player.

## 11.2 Desired boarding experience

I want approaching characters to physically walk through the open elevator doorway and continue past the player's viewpoint.

The player should see the passenger come close enough that it feels like another person is actually entering the elevator.

They should grow appropriately in apparent size as they approach.

They should cross the doorway threshold and continue into the cabin.

They should then disappear naturally from the forward-facing view because they have moved past the player, not because the game has abruptly removed their sprite.

This is a small but important distinction.

The intended experience is that someone has entered the player's personal space and is now standing behind them.

This becomes particularly unsettling when the player is uncertain whether that person is human.

## 11.3 Separation of logical boarding and visual boarding

It is acceptable to retain the existing invisible boundary as the logical boarding trigger.

However, the visual sequence should continue after that trigger.

Consider separating:

- Logical doorway crossing.
- Passenger registration.
- The remainder of the visible boarding animation.
- Assignment to a rear-cabin standing position.
- Completion of the boarding presentation.

These events should remain synchronized so that an entity cannot be registered multiple times or appear inconsistently between the forward and rear views.

## 11.4 Creative importance

I understand that some of our reference games may not implement this degree of physical continuity.

That does not mean Emergency Elevator must accept the same limitation.

I want our game to establish its own identity through stronger presentation, atmosphere, and believable interactions.

---

# 12. Hallway Lane Transitions and Position Snapping

**Priority: High — Animation and spatial refinement**

## 12.1 Current observation

I noticed an encounter involving a nurse approaching in a predetermined hallway lane.

Initially, the nurse walks near the central portion of the hallway.

Because the elevator doors are closed, part of the nurse's body is obscured by the center section of the doors.

When the nurse reaches a particular boundary, she abruptly snaps into another position directly in front of one of the elevator's glass windows.

I understand why this is happening from a gameplay perspective.

We want the approaching character to become clearly visible through the glass when interacting with the player.

I agree with that objective.

I do not agree with the abrupt positional transition.

## 12.2 Required behavior

The entity should naturally move into the desired final standing position.

If a nurse is approaching from the central lane but ultimately needs to stand in front of a particular window, her movement path should gradually guide her into that position.

She should not suddenly teleport sideways when she reaches a predetermined threshold.

## 12.3 General movement principle

This applies to all characters, not just the nurse.

Whenever an entity changes lanes, approaches an interaction point, moves toward a glass panel, or transitions into a door-contact animation, its physical movement should remain continuous.

Potential approaches include curved movement paths, gradual lateral interpolation, properly registered interaction anchors, or additional transition animations where necessary.

The important requirement is that positional adjustments look intentional and physically plausible.

**Characters should transition into positions, not snap into positions.**

---

# 13. Door Interactions: Human Distress, Mimic Deception, and Creature Aggression

**Priority: High — Core artistic identity and encounter design**

One of the most successful implementations I experienced was the patient's distress reaction.

I want to explain why I consider this important because it provides a strong example of the quality and emotional direction I want across the game.

## 13.1 Patient distress interaction — successful implementation

When I closed the elevator doors on a civilian, the patient reacted in a very human-like manner.

The patient approached the glass, pleaded to be let inside, and interacted with the door using their hands and palms.

The associated voices and physical behavior created the impression that this was a distressed person who desperately wanted to enter the elevator.

This is precisely the type of encounter presentation I had envisioned.

It makes the player feel that their decisions have consequences.

It also creates emotional pressure.

When someone is pleading for help, the player may feel compelled to reopen the doors.

However, because mimics can potentially imitate these same behaviors, the player cannot necessarily trust what they are seeing.

Please preserve this implementation and use it as a quality benchmark for future civilian reaction states.

## 13.2 Human civilian behavior

Civilian reactions may include, depending on the character and circumstances:

- Pleading to be admitted.
- Pressing their palms against the glass.
- Knocking on the door.
- Showing visible fear or distress.
- Looking directly at the player.
- Becoming frustrated.
- Looking behind themselves into the hallway.
- Calling for help.
- Displaying character-appropriate emotional reactions.

These behaviors should be supported by appropriate animations and voice lines.

Not every civilian should respond identically.

## 13.3 Mimic behavior

Mimics should be capable of exhibiting convincing human distress.

This is important to their deception.

A pleading civilian should not automatically be assumed safe.

A mimic may use the same emotional presentation to manipulate the player into opening the elevator doors.

We should also preserve opportunities for subtle inconsistencies, abnormal expressions, inappropriate timing, or other meaningful tells.

However, these should be designed carefully so that players cannot immediately identify every mimic through an obvious repetitive behavior.

## 13.4 Creature and overt hostile behavior

Creatures and overtly hostile entities should generally interact with the doors differently from ordinary distressed humans.

Possible behaviors include:

- Shoulder-bashing the door.
- Head-bashing the door.
- Punching the glass or door panels.
- Scratching or clawing the glass.
- Aggressively pressing against the barrier.
- Violent or unnatural movements.
- Staring through the glass.
- Remaining eerily motionless.
- Displaying disturbing facial or physical reactions.

These are behavioral possibilities, not instructions for every creature to perform every action.

Variation is essential.

I do not want each creature encounter to become the same sequence with a different sprite.

---

# 14. Creature Departure, Persistence, and Supernatural Behavior

**Priority: High — Behavioral refinement and creative experimentation**

## 14.1 Current dissatisfaction

When certain creatures fail to enter the elevator, they abruptly move backwards and disappear down the hallway.

As described previously, this does not feel frightening.

It looks like the game is reversing or resetting an animation.

We need a more convincing and artistically appropriate way of handling encounters that do not result in boarding or an attack.

## 14.2 Different creatures should respond differently

Not every hostile should repeatedly attack the doors.

Some creatures may be violent and aggressive.

Some may appear intelligent.

Some may be supernatural apparitions.

Some may simply observe the player.

Their behavior should contribute to their identity.

Consider establishing multiple door-interaction and departure profiles.

### Profile A — Aggressive physical hostile

The entity attacks the barrier.

After one or more attempts, it may stop, remain nearby, or deliberately leave.

Its departure should feel like a continuation of its behavior rather than an animation reset.

### Profile B — Silent observer

The entity approaches the glass but does not attack.

It simply stands there and looks directly at the player.

It may remain completely motionless for an uncomfortable amount of time.

The absence of aggression can itself become unsettling.

### Profile C — Supernatural apparition

An entity with appropriate supernatural characteristics may disappear through an unnatural environmental transition.

Possible presentations include:

- Gradually phasing into the floor.
- Melting into the darkness.
- Moving toward the side of the hallway and disappearing beyond the visible area.
- Appearing to pass into a wall.
- Moving toward the central section of the elevator doors, becoming obscured, and vanishing.

The player does not necessarily need to witness the entire disappearance explicitly.

The uncertainty of not knowing exactly where the creature went can be more disturbing than a fully explained visual effect.

### Profile D — Concealment and reappearance

A creature may appear to leave the visible portion of the doorway.

After a period of uncertainty, its head or face may slowly reappear in one of the glass windows.

It may resume observing the player or begin attacking the doors again.

This should feel like a deliberate encounter behavior, not the game repeatedly resetting the entity.

### Profile E — Persistent threat

Some entities may not immediately leave at all.

They may remain near the entrance even after the player has closed the doors.

This creates the possibility of additional tension when the player considers reopening them.

However, I recognize that persistent threats may introduce more advanced gameplay considerations, including encounter progression, threat readability, and whether the player can safely depart.

I would like your input before making this behavior widespread.

## 14.3 Important distinction regarding supernatural effects

The supernatural disappearance ideas are experimental creative suggestions.

I believe they have potential, but I have not yet seen how they will look in practice.

I do not want every human-like hostile or physical mutant to suddenly acquire the ability to phase through solid surfaces.

That could undermine the internal consistency of our creature design.

Use these behaviors where they suit the identity and established characteristics of the entity.

Physical hostiles should generally behave physically unless there is a deliberate artistic reason for them not to.

## 14.4 Existing asset limitations

I understand that we do not currently have dedicated backwards-walking animation sheets for every character.

I do not necessarily want us to generate backwards-walking sheets for every entity just to solve this problem.

We should first consider how our existing assets can support more intelligent departures.

Occlusion, movement into darkness, natural lateral displacement, appropriate fading for supernatural entities, or selective new animation states may solve the issue more effectively.

However, do not use existing asset limitations as justification for retaining visibly broken backwards movement.

---

# 15. Encounter Tells and Player Readability

**Priority: High — Gameplay communication and design evaluation**

We have previously discussed visual and audio tells associated with creatures, mimics, and other threats.

After approximately five to ten playthroughs, I am still not entirely sure what many of those intended tells are.

This does not necessarily mean they are absent.

They may exist but be too subtle, too inconsistent, insufficiently presented, or difficult to distinguish from unrelated atmospheric effects.

I would like you to investigate this.

Please evaluate:

- Which tells are currently implemented.
- Which entity types use them.
- Whether they are actually reachable during normal gameplay.
- Whether the cues are rendered and audible as intended.
- Whether players have enough opportunity to recognize them.
- Whether unrelated sounds or environmental effects obscure them.
- Whether the tells meaningfully influence player decision-making.

I do not want all threats to become obvious.

Uncertainty is fundamental to the game.

However, there is an important difference between an intentionally subtle tell and a tell that the player cannot reasonably perceive.

Additionally, as detailed in Section 8A, unintended facial animation artifacts must not be mistaken for legitimate mimic tells. Poorly registered blinking overlays, distorted facial features, partially closing eyes, and unintended changes to eyebrows or hair can make ordinary civilians appear suspicious for entirely incorrect reasons.

Please establish a visually reliable baseline for ordinary human facial behavior before introducing intentional supernatural facial abnormalities. Players must be able to distinguish deliberately designed mimic tells from technical animation defects. Any abnormal blinking or facial behavior intended as a gameplay tell must be deliberately authored, consistently implemented, and independently verifiable.

I would like a developer-only reference or inspection tool that allows me to understand what cues an encounter is supposed to contain without exposing those answers during ordinary gameplay.

This would help me assess whether a cue is artistically effective or mechanically ineffective.

---

# 16. Nurse Character Art Direction and Previously Developed Reaction Assets

**Priority: High — Artistic quality restoration and expansion**

I want to specifically revisit the nurse character and the extensive artistic development we previously carried out.

This is an area where I feel some disappointment because I believed the quality and variety we achieved with the nurse would become a foundational part of our art bible for subsequent characters.

## 16.1 The nurse assets I particularly enjoyed

I previously reviewed nurse assets showing aggressive, distressed, and hostile reactions.

One of the strongest examples involved a disgruntled or hostile nurse attacking the elevator door, clawing or striking the glass, and spewing blood from her mouth.

This captured a very particular horror feeling that I genuinely enjoyed.

The nurse looked vicious, disturbing, desperate, and threatening.

It felt like something from a horror film.

I specifically referenced an image showing this kind of interaction.

I have also reviewed asset variations identified as or resembling:

- Nurse Scratch Walk.
- Nurse Impact Walk.
- Regular Nurse.
- Hostile Nurse.

The impact and aggressive reaction concepts were particularly effective.

Please locate and inspect the existing assets, including the previously referenced nurse image and animation sheets, rather than relying solely on this written description.

## 16.2 Why this direction matters

The quality I am describing is not simply about gore.

The important elements are the combination of:

- Character expression.
- Physical aggression.
- Convincing contact with the elevator door.
- Disturbing body language.
- Visible emotional intensity.
- Appropriate animation.
- Accompanying sounds.
- A sense that the character desperately wants to reach the player.

The player should experience something substantially more disturbing than a hostile sprite standing outside the doors.

The entity should feel like it is physically interacting with the barrier separating it from the player.

## 16.3 Reintegration of existing assets

Please audit the nurse assets we have already produced.

Determine:

- Which assets are currently implemented.
- Which exist in the repository but are not connected to gameplay.
- Which are being used under incorrect conditions.
- Which animation states are currently inaccessible.
- Which require additional registration or integration.
- Whether any of the existing sequences need refinement.

Do not unnecessarily regenerate assets that already meet our quality standards.

Where the existing assets are suitable, integrate them properly.

I want to experience these previously developed behaviors during actual gameplay.

## 16.4 Art bible expectations

My understanding was that the quality and reaction-state variety demonstrated by our patient and nurse development would influence the artistic standard for subsequent characters.

I had expected that new characters would generally be introduced with more than just a master image and walking animation.

I expected an appropriate collection of expressive and interactive states that would allow them to participate convincingly in our encounter system.

It is disappointing that not every character currently appears to have this degree of coverage.

I understand that this may have resulted from the pace and scope of development.

However, we now need to address the missing coverage retroactively.

---

# 17. Retroactive Character Animation and Reaction-State Expansion

**Priority: High — Content quality and consistency**

Please conduct an animation and behavioral coverage audit across our existing character library.

This should include ordinary civilians, mimics, physical hostiles, mutants, and standalone creatures.

The goal is not to force every character into the same animation template.

The goal is to provide every character with the states necessary to convincingly perform its intended encounter behaviors.

## 17.1 Baseline civilian coverage

Where appropriate, civilian characters should support:

- A registered master appearance.
- Walking animation.
- Idle or waiting behavior.
- Blinking and subtle expression states.
- Character-specific open-eye, partially closed-eye, and fully closed-eye animation states.
- Precisely registered facial landmarks, eye-region assets, and transparency masks where applicable.
- Preservation of the character's original eyebrows, hair, facial anatomy, and identity throughout facial animations.
- Proper facial animation registration across different sprite scales, expressions, and lighting conditions.
- Door-contact positioning.
- Distress reactions.
- Pleading or vocal reactions.
- Appropriate physical interaction with the glass.
- Boarding presentation.
- Rear-cabin idle presentation.

Character-specific behavior should remain possible.

A doctor, nurse, patient, or other civilian should not necessarily express distress in exactly the same manner.
As detailed in Section 8A, natural blinking and correctly registered facial animation states must become part of our standard character asset development pipeline and art bible. Every existing civilian character should be audited for facial animation quality, and future characters should receive appropriate character-specific facial states during their initial development rather than requiring repeated retroactive corrections.

A shared animation controller is acceptable, but a generic visual overlay must not be used indiscriminately across characters with different facial anatomy.

## 17.2 Mimic coverage

Depending on the particular mimic design:

- Convincing ordinary human appearance.
- Appropriate civilian behavior.
- Concealed abnormal expressions.
- Character-specific visual tells.
- Reveal or transformation states.
- Hostile reaction states.
- Appropriate rear-cabin presentation.
- Relevant sound and voice events.

Mimics must remain capable of participating in normal-looking encounters before their true nature becomes apparent.

## 17.3 Physical hostile coverage

Where appropriate:

- Hostile approach.
- Aggressive facial or bodily expression.
- Door-contact idle.
- Impact or striking animation.
- Scratching or clawing animation.
- Character-specific attack states.
- Deliberate disengagement behavior.
- Entry or breach behavior.
- Associated sound events.

The nurse impact and scratch concepts are useful quality references.

## 17.4 Standalone creature coverage

Standalone creatures should receive behavior and animation coverage according to their individual identity.

Some may require aggressive physical animations.

Others may benefit more from subtle movement, staring, unnatural postures, manifestation, concealment, or supernatural disappearance.

I do not want us to diminish the individuality of our standalone creatures by making them all behave like ordinary hostile humans.

## 17.5 Asset generation expectations

If additional assets are genuinely necessary to achieve this quality, I am willing to invest additional generation resources.

I do not want to compromise an important aspect of the game's artistic identity simply because the existing asset coverage is incomplete.

However, use those resources intelligently.

Audit what we already possess, identify specific deficiencies, and generate the required missing states with consistent character identity and registration.

Our animation sheets should remain visually consistent with the established master character assets.

Avoid identity drift, inconsistent clothing, unexpected changes in body proportions, inappropriate lighting changes, and mismatched perspective between animation states.

## 17.6 Avoid unnecessary asset waste

Preserve existing generated assets, even when they are not immediately integrated.

They may be useful in later encounters, alternate behaviors, or character variations.

Do not permanently discard previous work simply because we are refining the current implementation.

---

# 18. Creative Director Audio Audition and Tuning System

**Priority: High — Essential collaborative development tooling**

One of my most important requests for the next development build is that I be given greater direct control over the game's audio auditioning and tuning process.

I want to actively participate in shaping the sound identity of Emergency Elevator.

There are certain sounds I can identify more effectively by hearing them in the actual gameplay context than by attempting to describe them through text.

## 18.1 Division of responsibilities

I want our responsibilities to be separated in a way that allows us to collaborate efficiently.

### My responsibilities as Creative Director

I want the ability to:

- Source appropriate raw audio assets.
- Create or generate alternative sound assets where necessary.
- Experiment with different sounds.
- Audition sounds inside their intended gameplay context.
- Compare variations.
- Evaluate emotional impact.
- Adjust relevant artistic audio parameters.
- Approve sounds for final integration.
- Provide feedback based on actual gameplay.

### Your responsibilities as AI Lead Developer

You should remain responsible for the technical audio implementation, including:

- Event integration.
- Audio routing.
- Spatial presentation.
- Distance attenuation.
- Environmental filtering.
- Occlusion.
- Muffled audio behind closed doors or walls.
- Intercom processing.
- Electrical static processing where appropriate.
- Reverb and environmental response.
- Mixing.
- Performance.
- Playback timing.
- Audio synchronization with animations and gameplay events.
- Prevention of audio duplication and unintended overlap.

For example, I may find an appropriate raw civilian voice recording.

You would then ensure that the voice sounds physically appropriate when spoken from behind a closed elevator door, across a hallway, or through an intercom.

I do not necessarily need to source separate preprocessed versions for every acoustic condition.

The game's audio system should handle those conditions wherever practical.

## 18.2 Audio event coverage

I want the ability to audition and replace sounds across the game's audio event system.

This should include, but should not be limited to:

### Elevator and mechanical sounds

- Door opening.
- Door closing.
- Door slamming.
- Door motor operation.
- Elevator departure.
- Elevator stopping.
- Elevator movement.
- Passing floors.
- Mechanical vibration.
- Button interactions.
- Electrical instability.
- Intercom activity.

### Environmental sounds

- Cabin ambience.
- Hallway ambience.
- Ventilation.
- Fluorescent lighting.
- Light fixture movement.
- Electrical sparking.
- Lighting flickers.
- Distant building sounds.
- Supernatural environmental disturbances.

### Character sounds

- Walking.
- Footsteps.
- Running or abnormal movement where applicable.
- Breathing.
- Distress.
- Pleading.
- Crying.
- Screaming.
- Civilian dialogue.
- Character-specific voice lines.
- Mimic vocalizations.
- Creature vocalizations.
- Door knocking.
- Palm impacts.
- Scratching.
- Clawing.
- Head impacts.
- Shoulder impacts.
- Other appropriate physical interactions.

### Horror and suspense sounds

- Rear-view anticipation.
- Eye-blink transition.
- Immediate mimic reveal.
- Delayed mimic reveal.
- Transformation.
- Suspense buildup.
- Horror stingers.
- Creature manifestation.
- Supernatural disappearance.
- Other significant encounter events.

I want this system to cover the audio architecture broadly rather than giving me access to only a handful of predetermined sounds.

## 18.3 Proposed Creative Director audio console

Please consider implementing a dedicated development-only Creative Director audio console or sound auditioning panel.

Ideally, it should allow me to:

- Browse audio events by category.
- Identify the currently assigned audio file.
- Preview an isolated sound.
- Trigger that sound within its intended gameplay context.
- Import or assign an alternative local audio file.
- Compare the original and replacement.
- Adjust volume.
- Adjust pitch where appropriate.
- Adjust playback speed where appropriate.
- Adjust event timing.
- Experiment with fades.
- Inspect or tune applicable filter parameters.
- Adjust the relative balance between audio layers.
- Reset to the original implementation.

Not every parameter needs to be available for every sound.

The interface should expose controls that make sense for the relevant audio event.

## 18.4 Save, export, and approval workflow

My experimental changes should not automatically overwrite the approved production audio configuration.

I want the ability to audition changes privately in a development build.

Once I am satisfied with a particular replacement or configuration, I can instruct you to integrate it into the live game.

Consider supporting:

- Session-based experimentation.
- Saved audition presets.
- Exportable audio configuration.
- Clear identification of modified assets.
- Original-versus-replacement comparison.
- Restoration of default settings.
- An approval or promotion workflow.
- Appropriate documentation of the finalized asset assignments.

Preserve asset provenance and licensing information for externally sourced sounds before they are incorporated into a distributed build.

The development tools should remain separate from the ordinary player-facing interface.

## 18.5 Immediate implementation expectation

For newly developed encounters and reveal mechanics, please implement the appropriate audio event hooks even if the initial sounds are temporary.

You may assign your own provisional sounds.

I can then evaluate them in context and replace or refine them using the auditioning system.

This allows technical development and creative audio development to progress collaboratively without requiring the final sound selection to be determined in advance.

---

# 19. Developer Playtesting and Encounter Inspection Tools

**Priority: Recommended — Facilitate effective creative collaboration**

Now that I can personally experience the game, I want to avoid situations where I have to complete numerous random playthroughs simply to encounter a particular feature that needs review.

As a supporting development capability, I would like you to consider providing tools that allow me to directly inspect the content we are developing.

Potential capabilities include:

- Selecting a particular hallway.
- Triggering a specific creature encounter.
- Spawning a particular civilian.
- Testing a particular mimic.
- Triggering immediate and delayed mimic reveals.
- Testing particular lighting events.
- Testing maximum passenger occupancy.
- Auditioning character reaction states.
- Previewing individual character blinking and facial expression states.
- Comparing approved master character artwork against animated facial states.
- Slowing down facial animations and stepping through individual animation frames.
- Repeatedly triggering individual NPC blinks for visual inspection.
- Testing facial animation registration at different sprite scales and under different cabin lighting conditions.
- Independently auditioning ordinary human facial behaviors and intentional mimic abnormalities.
- Inspecting facial animation quality within crowded rear-cabin compositions.
- Testing door-contact animations.
- Repeating a particular encounter.
- Inspecting active audio and visual events.
- Resetting a controlled scenario.

A developer-only inspection mode could optionally expose information such as an entity's current behavioral state, animation state, encounter type, position, and intended tells.

These tools should not reveal hidden information during ordinary gameplay.

Their purpose is to allow me to efficiently evaluate artistic and technical implementations without relying entirely on randomized encounter generation.

This is particularly important as our content library continues to expand.

---

# 20. Preservation of Existing Work and Iterative Development

I want to reiterate an important concern I previously expressed before the first playable build became available.

We have already produced a considerable amount of work, including visual assets, sound designs, encounter mechanics, character variations, animation states, environmental effects, and gameplay systems.

Before having access to a playable build, I was unable to experience many of these individual iterations in their intended context.

One of my concerns is that we may have previously changed or replaced something that I would have preferred, without my ever having had the opportunity to experience the original implementation.

I do not want that pattern to continue.

Moving forward, please preserve our ability to compare significant creative changes.

Where practical:

- Preserve a stable playable baseline.
- Keep previous versions of important sound assignments.
- Retain previous visual assets.
- Document substantial gameplay changes.
- Preserve alternative artistic implementations.
- Use reversible configurations or development toggles where appropriate.
- Provide incremental playable builds for creative review.

I do not want the next iteration to introduce so many simultaneous changes that I can no longer determine which individual changes improved or worsened the experience.

This does not mean development should stop or become inefficient.

It means our development process should now support meaningful collaboration between the Creative Director and AI Lead Developer.

---

# 21. Recommended Development Prioritization

I want you to evaluate this entire report and establish a technically coherent implementation plan.

My recommended prioritization is as follows.

## Phase 1 — Correct fundamental gameplay and rendering defects

Address the issues that currently undermine the game's basic reliability:

- Door cycling position resets.
- Hostile displacement exploits.
- Civilian rubber-banding.
- Incorrect hostile behavior when an attacked door is opened.
- Unnatural backwards departure movement.
- Character lane snapping.
- Q-turn sprite dragging and clipping.
- Rear-cabin passenger grounding and positioning.
- Correct NPC blinking overlays, facial compositing artifacts, and character-specific facial registration defects identified in Section 8A.
- Establish a visually reliable baseline for ordinary civilian facial animations before expanding facial abnormalities and mimic-specific visual tells.

These defects should be resolved before substantially expanding encounter complexity.

## Phase 2 — Refine core player interaction

Improve the defining gameplay loop:

- Direct passenger selection.
- Reliable desktop and mobile interaction.
- Crowded passenger readability.
- Physical boarding presentation.
- Appropriate hostile entry behavior.
- Fair and tunable reaction timing.

## Phase 3 — Improve the signature horror presentation

Develop and refine:

- Rear-view suspense.
- Eye-blink camera transition.
- Immediate mimic revelations.
- Delayed mimic transformations.
- Reveal sound events.
- Swinging light fixture accuracy.
- Hallway audio atmosphere.
- Visual and audio tell readability.

## Phase 4 — Expand character reactions and encounter diversity

- Audit existing character assets.
- Reinstate suitable nurse reaction assets.
- Preserve successful patient distress behavior.
- Expand missing civilian reaction states.
- Expand missing character-specific blinking and facial expression assets.
- Incorporate facial animation registration and quality verification into the permanent character development pipeline and art bible.
- Improve mimic deception behaviors.
- Expand hostile door-contact animations.
- Introduce creature-specific behavioral profiles.
- Experiment with appropriate supernatural departure sequences.
- Generate additional assets only where needed.

## Parallel development — Creative Director tooling

The audio auditioning system and controlled encounter testing capabilities should not necessarily wait until every preceding phase is complete.

They are important tools for my participation in the development process.

I would prefer that foundational versions become available early enough for me to evaluate subsequent implementations.

Do not interpret these phases as a rigid sequence that prevents related technical work from being completed together.

Use your judgment regarding dependencies and implementation efficiency.

---

# 22. Testing and Acceptance Requirements

Do not consider a feature complete solely because its code has been implemented.

I want it to be tested in the actual playable experience.

Please establish appropriate test coverage for the following scenarios.

| Test scenario | Expected result |
|---|---|
| Repeatedly open and close doors while a hostile approaches | Hostile maintains appropriate physical movement without artificial displacement |
| Civilian reaches closed doors | Civilian remains correctly positioned at the barrier |
| Reopen doors for a waiting civilian | Civilian continues forward naturally from the existing position |
| Open doors while a hostile is attacking them | Hostile responds appropriately to the available opening |
| Repeat door cycling rapidly | No position reset, duplication, unintended safety exploit, or broken encounter state |
| Character approaches from a partially obscured lane | Character transitions naturally into its interaction position |
| Passenger boards the elevator | Visible movement continues naturally through the doorway and past the player |
| Repeated Q-turns | No passenger sprite dragging, clipping, or unintended scene transforms |
| Rear view with maximum supported occupancy | Passengers remain grounded, appropriately layered, and inspectable |
| Ordinary NPC blinking | Both eyes close naturally without unintended changes to eyebrows, hair, facial structure, or surrounding artwork |
| Blinking across different character designs | Eyelid animations remain correctly registered to each character's individual facial anatomy |
| Blinking at different sprite scales | Facial animation remains correctly aligned regardless of passenger position, apparent distance, or perspective scaling |
| Blinking under different lighting conditions | No visible compositing boundaries, texture patches, or facial distortion under normal, red, amber, or flickering lighting |
| Multiple passengers blinking in a crowded cabin | Characters blink independently and naturally without synchronization or registration defects |
| Ordinary civilian blinking versus intentional mimic abnormalities | Technical animation artifacts do not create false mimic tells or interfere with legitimate threat identification |
| Select an overlapping passenger | The intended passenger receives the interaction |
| Mimic reveals immediately | Visual reveal, sound, input availability, and reaction timing function coherently |
| Mimic reveals during a later lighting event | Transformation remains perceptible and mechanically fair |
| Ordinary rear-facing inspection | No unnecessary forced jumpscare or automatic indication of safety or danger |
| Swinging light fixture | Projected illumination follows the actual fixture orientation |
| Civilian distress encounter | Registered animations, emotional presentation, and audio function together |
| Hostile door-contact encounter | Aggressive reactions correspond convincingly to the physical barrier |
| Supernatural departure | Disappearance feels intentional and suits the entity's established identity |
| Audio replacement audition | Alternative sound can be tested without destroying the approved configuration |
| Desktop and mobile testing | Critical interactions remain usable on both intended platforms |

Where possible, provide actual gameplay evidence demonstrating the corrected behavior.

Screenshots may be sufficient for static composition issues.

Movement, camera transitions, lighting behavior, animation continuity, and sound synchronization should be evaluated through live gameplay or recorded demonstrations.

Please do not treat static screenshots as sufficient verification of animated behavior.

---

# 23. Expected Response From the AI Lead Developer

Before proceeding indiscriminately with every proposed change, I want you to demonstrate that you understand the complete report and the creative reasoning behind it.

Your response should include:

## 23.1 Technical assessment

- Your understanding of the reported bugs.
- Which issues you can reproduce.
- The confirmed underlying causes where identified.
- Which issues may share a common architectural cause.
- Potential implementation constraints.
- Any areas where additional investigation is required.

Do not present hypothetical root causes as confirmed facts.

## 23.2 Creative assessment

- Your interpretation of the desired horror experience.
- Your opinion regarding the proposed creature behaviors.
- Whether there are stronger alternatives to particular ideas.
- Which existing implementations you believe should be preserved.
- How the patient's distress and nurse aggression assets can become quality benchmarks.
- How encounter diversity can be improved without excessive repetition.

I welcome disagreement where it is supported by technical or creative reasoning.

I want your contribution as Lead Developer, not simply agreement with everything I suggest.

## 23.3 Asset assessment

- Existing asset coverage.
- Missing animation and reaction states.
- Existing assets that can be reintegrated.
- Additional assets that genuinely need to be generated.
- Character consistency or registration problems.
- Proposed solutions to coverage deficiencies.

## 23.4 Implementation plan

Provide a prioritized plan that distinguishes:

- Critical bugs.
- Core gameplay improvements.
- Artistic refinements.
- Asset integration.
- New asset generation.
- Experimental behaviors.
- Creative Director tooling.
- Testing and verification.

## 23.5 Playable development deliverables

I want the results delivered through incremental, accessible playable development builds wherever practical.

Please maintain a clear change log so that I can understand what has changed between iterations.

For substantial creative changes, preserve comparison options when feasible.

When a feature is ready for my review, explain what I should specifically test and how I can reliably encounter it.

The purpose of this next phase is to allow me to experience the improvements directly and provide further feedback based on actual gameplay.

---

# 24. Final Creative Direction

Emergency Elevator has considerable potential.

My playthroughs have demonstrated that some of our original ideas are effective when experienced in their intended gameplay context.

The patient's distress reaction is an excellent example.

The textured hallway smoke is another.

The nurse aggression and impact assets represent an artistic direction I strongly want to preserve and expand.

The concept of swinging environmental lighting has significant potential.

The concept of inspecting an overcrowded elevator containing potentially concealed mimics remains compelling.

However, the execution must become more convincing.

I want the player to feel uncomfortable when a stranger walks through the elevator doorway and passes them.

I want them to hesitate when someone outside the glass desperately pleads for help.

I want them to question whether that frightened civilian is actually human.

I want an aggressive nurse striking the glass to feel genuinely disturbing.

I want a creature silently staring through the window to be frightening without requiring constant movement or aggression.

I want the player to feel apprehensive every time they turn around to inspect the people standing behind them.

I want the moment their eyes reopen to carry uncertainty.

I want them to experience a genuine moment of panic when they recognize something that should not be standing among the passengers.

Most importantly, I want the game to earn these emotional responses through convincing presentation and meaningful interaction, not through broken movement, arbitrary state resets, excessive audio, or frustrating interface limitations.

We should not confuse having a feature implemented with having that feature successfully realized.

We have now reached the stage where the difference matters.

Please treat this report as the first substantial creative evaluation of our playable game and as the foundation for our next collaborative development iteration.

Preserve what is working.

Correct what is broken.

Refine what has potential.

Recover the artistic quality we have already demonstrated.

And give me the tools to actively participate in shaping the experience from this point forward.

**End of Creative Director's Playthrough Report 001.**