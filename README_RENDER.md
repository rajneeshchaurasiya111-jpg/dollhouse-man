# Dollhouse Man — GitHub parallel render

1. Is folder ko GitHub repo me push karo (node_modules/out ignore ho jayenge; `package-lock.json` zaroori hai).
2. GitHub -> Actions -> **Parallel Video Render** -> Run workflow.
   - video: `02_dollhouse_man`, composition: `Video` (1080x1920) ya `Preview` (540x960 quick check)
   - look: `lite` (fast) ya `full`; chunks: 14; audio: `public/dollhouse/master_audio.wav`
3. Steps: plan (frames timeline se auto: 1766) -> gates -> 14 chunks parallel (video only) -> ffmpeg merge + master audio mux.
4. Result: Actions run page -> Artifacts -> `final-video` (final_02_dollhouse_man.mp4). Expected ~8-15 min.

Audio dobara banana ho to: `python3 src/engine/tools/mix_audio.py` (AUDIO_SHEET.json se, -14 LUFS).
Note: `public/sfx`, `bgm.wav`, `amb.wav` gitignored hain (master_audio.wav already mixed hai, wahi mux hota hai).
