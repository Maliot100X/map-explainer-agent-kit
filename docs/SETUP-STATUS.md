# Map Explainer — setup status (2026-12-12, Minir's order)

Installed exactly as sent (sha256-verified copies of Minir's files):
- `SKILL.md` (map-explainer skill), `voice_sync.py`, `sfx_mix.py`, `map-explainer-tutorial.pdf`
- Skill home: `~/workspace/custom-skills/map-explainer/`
- Working folder: `~/workspace/map-explainer/` (Playwright installed there, test project in `test-proj/`)

## Voice + sound — READY, proven end to end
- `voice-env/` venv (Python 3.12): kokoro-onnx 0.6.1, faster-whisper 1.2.1,
  soundfile 0.14.0, numpy 2.5.5, scipy 1.18.1, onnxruntime 1.32.0, ctranslate2 4.9.3
- `models/kokoro-v1.0.onnx` (311M) + `models/voices-v1.0.bin` (27M) — Kokoro-82M
  weights (hexgrad/kokoro, Apache-2.0) run through kokoro-onnx; no torch needed.
- faster-whisper `small.en` model downloaded to HF cache (464M).
- hf-xet was REMOVED from voice-env: known VM gotcha (2026-11-28) — it breaks
  HF model downloads here; plain HTTPS fallback works.
- Proof 2026-12-12 (`~/workspace/map-explainer/test-proj/`):
  - `voice_sync.py` am_michael @1.08: 3 sentences, 10.81s, 26 words,
    Whisper `heard` matched script exactly on all 3 lines.
  - `sfx_mix.py` on a test film.js: 14 cues (whoosh/whomp/bloom/wind/arrow/pop/
    ping/tick_pop/tail), voiceover_mixed.mp3 exactly 12.30s, 48kHz stereo,
    -16 LUFS target, max_volume -2.2 dB.
  - Mixed file re-transcribed with faster-whisper: full script recovered
    word-for-word — SFX do not cover the voice.

## Render side — tools ready, template MISSING
- Node v24.22.1, npm 10.9.4, ffmpeg 8.1.2, Playwright 1.66.0 (in
  `~/workspace/map-explainer/`), Chromium 159 at
  `~/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome` — launch +
  screenshot proven; Noto Color Emoji present, colour emoji render.
- NOT in what Minir sent (tutorial says these come in `map-explainer.zip`):
  - `assets/template/` — `engine.js`, example `film.js`, `index.html`,
    `render.cjs`, satellite map + country data
  - `references/countries.txt`, `references/recipes.md`, `references/pitfalls.md`
- Without the template there is no map engine to render with. Do NOT invent a
  replacement engine and call it the skill. Ask Minir for the zip.
- When the zip arrives: unzip into this skill folder (assets/template +
  references), copy template to a project folder, `npm i playwright` there
  (or reuse ~/workspace/map-explainer/node_modules), run
  `node render.cjs --stills ...` first, check sheet.jpg, then full render.
  Note: render.cjs may need the Chromium executablePath above if its own
  Playwright browser download is absent.

## Commands
```bash
SKILL=~/workspace/custom-skills/map-explainer
$SKILL/voice-env/bin/python $SKILL/voice_sync.py $PROJ/script.txt $PROJ --voice am_michael --speed 1.08
$SKILL/voice-env/bin/python $SKILL/sfx_mix.py $PROJ   # then audio:'voiceover_mixed.mp3' in film.js
```
Workflow, layer table, look rules, colour meanings, QA: see SKILL.md.
Never invent a statistic/date/quote; every on-screen number needs a source layer.

## Update 2026-12-12 22:13 — COMPLETE
Minir sent map-explainer.zip. Installed assets/template (engine.js, film.js,
index.html, render.cjs, earth.jpg 4096x2048, countries.js), references/
(countries.txt, recipes.md, pitfalls.md), README, docs/preview.jpg.
Kept the newer voice/SFX SKILL.md (zip's SKILL.md is the older silent version).
Playwright 1.66 browser download failed; chromium-1259/headless-shell-1259
symlinked to installed 1255 builds — render.cjs runs unmodified.
Example film proven voiced: ~/workspace/map-explainer/example-sahara/
(Kokoro am_michael, captions/layers synced to words.json, sfx_mix 25 cues)
-> out/sahara-amazon-map-explainer.mp4, 31.0s, 1080x1920, 30fps, H264+AAC
48k stereo, 15MB, render 2m57s for 930 frames. NOT posted.
