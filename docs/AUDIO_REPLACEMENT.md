# Owner-editable audio workflow
Status: current provisional audio contract and Part 3 plan; not a final sound bank.

Keep original dry source recordings. Suggested delivery: mono PCM WAV, 48 kHz, 16/24 bit, no baked radio, reverb, distortion, pitch effects or clipping. Preserve a short natural lead/tail. The game will apply filtering, gain, spatial position, door-aperture occlusion, intercom treatment and stress effects at runtime. Stereo ambience is acceptable where spatial playback is not required. No mandatory loudness processing by the owner.

## Existing replaceable voice assets
- public/audio/floor-voice.mp3 and floor-voice.json: currently a concatenated bank with a segment start and duration (seconds) for ground, basement, and digits 0–9. The manifest's asset field can point to a WAV instead, but segment times must be regenerated from the new recording; do not simply rename an MP3. The current game speaks floor digits, not whole-number performances. Final whole-floor vocabulary to be decided in Part 3.
- public/audio/patient-plea-0.mp3 and patient-plea-1.mp3, referenced by patient-plea.json: “Help me. Please.” and “Please open the door.” The manifest accepts changed filenames; tests also check the listed byte counts and SHA-256, so update them together.
- Player wheel speech is currently browser synthesis and not a committed audio recording.

## Suggested delivery naming for Part 3 (not currently loaded)
Use stable descriptive cue names, not arbitrary file numbers. Examples:
- voices/player/player_urgency_01.wav, player_apology_01.wav
- voices/civilians/patient_plea_01.wav, patient_thanks_01.wav
- voices/intercom/floor_050.wav, emergency_message_01.wav
- foley/doors/door_close_motor_01.wav, door_latch_01.wav, glass_rattle_01.wav
- foley/creatures/chorus_breath_01.wav, crawler_scrape_01.wav, heavy_ram_01.wav
- ambience/hall_drip_01.wav, shaft_motor_loop_01.wav

These are proposed names for raw deliveries, not existing files. Provide a short cue list with intended use and alternate takes. Preserve original files/version history before master replacement. Part 3 must implement a manifest-driven sample bank with stable cue IDs, per-cue gain/loop/pan/occlusion settings, and fallback synthesized sounds when no replacement is present. Owner may edit in Audition, upload WAVs, and review actual game playback before master approval. Never replace a committed binary without checking registration and verifying runtime playback. No external audio tool or paid generation needed for this pass.
