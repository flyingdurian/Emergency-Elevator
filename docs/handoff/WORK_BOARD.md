# Work board

Live claim list. Update this before starting and before ending a pass. One owner per claimed system.

## Snapshot
- Date: 2026-12-24
- Integration HEAD: `224e050` on `dev/milestone-01-foundation`
- Experimental HEAD: `cbbe753` on `dev/cursor-grok-cd001`
- Local experimental branch is ahead 1 of `origin/dev/cursor-grok-cd001` and has a large uncommitted Milestone 02 tree
- ChatGPT cannot resume that tree from GitHub until the director authorizes commit and push
- Public playtest: `dpl_KTYADga8zZ673hDXZ9pzbv4fXhgv` at https://ee-iphone-playtest.vercel.app/
- Experimental branch is not the approved Candidate 02 baseline

## Active claims
| Owner | Topic | Branch | Base SHA | Files | Status |
|---|---|---|---|---|---|
| Cursor/Grok | Milestone 02 experimental campaign, Casual, catalog, Casual breakout | `dev/cursor-grok-cd001` | `cbbe753` | dirty tree listed in `CHATGPT_HANDOFF.md` | Handoff started. Claim stays with Cursor/Grok until the snapshot is committed or the director reassigns it. |
| ChatGPT | Standby | none | none | none | Resume only after the snapshot is available and a claim is written here. |

## Safe ChatGPT starter claims after the snapshot lands
These avoid the current Casual/session/compositor edits if Cursor/Grok still owns that dirty tree:
- `hold-route.test.mjs` line 9 failure, isolated to hold-route
- Mutation catalog art review notes and studio mapping, without changing live spawn rules
- Sound catalog replacement pass in `src/audio/` and `dev/sound-catalog.html`
- Portrait layer tuner polish in `src/dev/portrait-layer-tuner.mjs`
- Milestone 03 blast-door design notes only, no gameplay wiring

## Shared-file lock
Until the Milestone 02 snapshot is committed or split, treat these as Cursor/Grok owned: `src/core/session.mjs`, `src/art/front-lab.mjs`, `src/art/front-compositor.mjs`, `src/art/modular-control-panel.mjs`, `index.html`.

## Open director gates
- Catalog overlays are implemented for review, not a finished approved art pass
- Opened crown closed-to-open sequence still needs director look
- Casual close, breakout, and spawn rewrite need director play on the public link
- No commit unless the director asks
