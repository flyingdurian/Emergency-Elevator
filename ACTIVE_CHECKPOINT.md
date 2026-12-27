# Active checkpoint

Branch `dev/cursor-grok-cd001`. After this handoff is pushed, GitHub HEAD is the commit that contains these files. Integration HEAD stays `224e050`. This experimental branch is not the approved Candidate 02 baseline.

## This pass
Director required the original normal ChatGPT chat, not ChatGPT Work. The earlier clone blocker came from asking normal chat to run `git clone` in a sandbox that cannot resolve `github.com`. ChatGPT already read the repo through the GitHub connector.

Handoff docs now tell ChatGPT to continue in normal chat from the GitHub connector, return every changed file in full, and keep developing as full-stack lead.

Hold-route tests were updated to the live door timing. Local `hold-route`, `session`, `casual-route`, `campaign-route`, and `campaign-two` passed.

## Verified
Public playtest remains `dpl_KTYADga8zZ673hDXZ9pzbv4fXhgv` at https://ee-iphone-playtest.vercel.app/.
Casual: https://ee-iphone-playtest.vercel.app/?cast=supernatural&candidate=02&play=1&mode=casual&campaign=casual&campaignLevel=1

## Still open
ChatGPT normal chat should resume from the pushed GitHub branch. Catalog overlays remain review art. Opened crown still needs director look.
