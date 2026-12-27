# Milestone 02 — Campaign 1 and vertical play

Experimental. Not director-approved as the live Candidate 02 baseline.

## Campaign 1
Campaign 1 is 15 levels. Each level is 12 authored rescue floors: 50, 46, 42, 38, 34, 30, 26, 22, 18, 14, 8, and 1. A stage is one elevator stop. The rescue quota is the authored human count for that level. The cabin carries into the next level. Caps are upper bounds, not quotas. The cabin hard max stays 27. A full cabin denies extra boarding and leaves the extra person in the hall.

Nightmare is the default campaign: mimics, cabin checks, and the same authored stages. Classic uses those same stages with civilians only. Rear cabin and turnaround stay in Nightmare. Classic keeps the front door view. Anti-turtle is live on Campaign 1: a closed door stays safe, and waiting is no longer free.

The original ten-landing Candidate 02 route stays at `/?cast=supernatural&candidate=02`. The earlier 36-stop authored route was a technical demo of halls, lighting, and weather. Campaign 1 reuses that content as a playable campaign.

Jump to a stage for review: `/?cast=supernatural&candidate=02&campaign=02&play=1&campaignStage=11`

Halls reuse registered plates and existing systems: lighting styles, smoke, cabin power loss, mutation matrix, mid-walk tells, fog mutations, side door, grate, ceiling crawl, and corner peeks. Descent keeps the departing hallway and lighting. Floors 8 and 1 are complete blackouts. The handheld industrial flashlight is shelved for a later milestone and is not in play. A wall floodlight turns on only for complete blackouts.

Weather and damage vary by floor: exhaust variation 1 and 2, burst-pipe mist, smoke-screen halls, clear and muddy leaks, muddy rain, and two fire variations. Smoke-screen floors reveal a silhouette over the last few seconds, legs first, then torso, then head. Later civilians walk faster, so a run is no longer a reliable hostile tell. Fire does not injure.

Inspection look time on Candidate 02 and Campaign 1 is 5 seconds. After the doors close, descent pauses briefly, then travel time follows the authored floor delta. Campaign 1 is 15 levels, and each level has its own release or pressure pace. After a level, the report shows the score, then the next level or the level list. Placeholder sounds, named for replacement, cover hallway mutation snaps, torso rips, screeches, bone cracks, fog silhouette shifts, cabin mimic snaps, inspection jump-scares, and flicker reveals. Mimic flicker reveals also slow the cabin clock for a heartbeat feel.

The cabin pulse is a tension meter. Boss floors stay later. The Milestone 03 roll-up blast door and special variants are recorded in `docs/MILESTONE_03.md` and are not in this build.

## Landing and save
`/` shows the Emergency Elevator title over looping elevator artwork. Campaign 1 opens Nightmare or Classic, then a level list. Continue restores the last unfinished Campaign 1 run: stage, cabin, score, and mode. Continue accepts stages through 12 and levels through 15. Options stores volume and tilt. A failed or extracted run clears the save. Hidden natures stay in the save blob and are not shown on the landing.

Retail play hides the lab header, footer, Restart button, and debug Start / enable sound control. After load, one Start tap unlocks sound, requests tilt, and begins the run. That Start button does not return on later floors. After a death, Ride again returns to the landing.

## Vertical play
Desktop landscape play keeps the wide cabin view. The heartrate sits on the cabin. `&portrait=1`, or a portrait phone viewport, uses a tall camera. The elevator fills the phone width and height. The camera pulls back enough to show the door frames so the tall view reads as intentional. The landscape mirror and photographic panel are omitted. Two wordless buttons sit along the bottom in the original positions: door on the left, descend on the right. Hidden left and right edge buttons pan the door view. Phone tilt still looks around. Letting go returns the look to center. Nightmare turning is a sideways flick or Q. Classic does not turn to the rear cabin. This portrait camera is experimental.

## Out of scope
No boss floors. No blast-door stages. No special-variant stages. The original Candidate 02 ten-landing route stays the approved baseline until the director signs this campaign off.
