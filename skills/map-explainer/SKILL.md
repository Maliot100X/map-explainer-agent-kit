---
name: map-explainer
description: Make a voiced, sound-designed vertical (9:16) animated map explainer for Reels, Shorts, TikTok or X, every frame drawn by code. A satellite world map fills the frame, the camera flies between places, and glowing zones, wind streaks, arrows, highlighted countries, emoji props, big glowing titles, counting numbers and 2-3 word captions land on the narration. Narration is generated locally with Kokoro TTS (kokoro-onnx), word-timed with faster-whisper, and mixed with automatic situational sound effects and a ducked ambient bed. Use when the user wants a "map explainer", a geography, climate, weather, history, trade or geopolitics short told on a map, a "satellite map animation", or a video "like those map shorts". Needs a shell with Node, Playwright, ffmpeg and Python 3.10+.
---


# Map explainer

You make a 30 to 90 second vertical video told entirely on a satellite map. The project in `assets/template/` already works: `engine.js` draws any frame as a pure function of time, `film.js` describes one film, `render.cjs` makes stills and the MP4. For a new film you copy the template and write a new `film.js`. You do not rewrite the engine.

## First run: full setup (required, before any video)

This skill is one part of a kit. The workflow only works with the full
setup around it: the template engine, `voice_sync.py`, `sfx_mix.py`, the
Kokoro voice models, faster-whisper, and Playwright. If the user installed
only this `SKILL.md` (for example from a skill directory), you do not have
everything yet. Do not start a video, do not improvise replacements, and do
not claim the skill is ready. Set it up exactly as follows — this is the
same setup the kit was built and proven with.

**1. Check what is actually present.** In this skill's folder you need:
`SKILL.md`, `voice_sync.py`, `sfx_mix.py`, `assets/template/` (`engine.js`,
`film.js`, `index.html`, `render.cjs`, `assets/earth.jpg`,
`assets/countries.js`), `references/` (`countries.txt`, `recipes.md`,
`pitfalls.md`), `models/kokoro-v1.0.onnx`, `models/voices-v1.0.bin`, and a
`voice-env/` Python environment. Check the machine too: `git`, Node 18+,
Python 3.10+, `ffmpeg`.

**2. If anything is missing, tell the user and ask to install.** Say it
plainly: "This skill needs the full Map Explainer Agent Kit cloned and set
up before it can make videos — the voice models, word-timing tool, sound
mixer and render engine are not inside the SKILL.md alone. I can install
everything with one command. OK to proceed?" Wait for their yes. If a
prerequisite (`git`, Node, Python, `ffmpeg`) is missing, name exactly what
they must install first and stop — never fake the setup.

**3. Install with the one command.** The full repo must be cloned — it
contains everything this workflow needs and everything it was proven with:
the skill, the original files including `map-explainer.zip`, the installer,
the agent prompt, worked examples with their exact `film.js`, scripts,
research and captions, and the finished demo videos. (It clones the full repo, installs this
skill, builds the voice environment, downloads the Kokoro models, installs
Playwright + Chromium, and runs an end-to-end proof test):

```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/Maliot100X/map-explainer-agent-kit/main/install.sh | bash
```

```powershell
# Windows PowerShell
irm https://raw.githubusercontent.com/Maliot100X/map-explainer-agent-kit/main/install.ps1 | iex
```

Equivalent manual steps, if the user prefers no curl pipe:
`git clone https://github.com/Maliot100X/map-explainer-agent-kit.git`,
copy `skills/map-explainer/` into the agent's skills folder, create
`voice-env/` with `python3 -m venv`, install `kokoro-onnx soundfile
faster-whisper numpy scipy` into it, uninstall `hf-xet` (it breaks Hugging
Face model downloads on some machines; plain HTTPS fallback is correct),
download `kokoro-v1.0.onnx` and `voices-v1.0.bin` from
`https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/`
into `models/`, then `npm i playwright && npx playwright install chromium`
in the cloned kit folder.

**4. Verify, do not assume.** Confirm each piece with real output:
the venv imports `kokoro_onnx`, `faster_whisper`, `soundfile`, `scipy`;
both model files exist in `models/`; Playwright resolves and Chromium
launches. Then prove the whole chain on a 2–3 sentence test script:
`voice_sync.py` produces narration whose `sentences.json` "heard" lines
match the script, `sfx_mix.py` writes a mix of exactly `FILM.duration`,
and `node render.cjs --stills 1,6,12,20,28` produces `out/sheet.jpg` that
you actually open and look at. Report the real paths and results. Never
say "ready" because something merely opens or installs without error.

**5. Only then make the user's video**, following the Workflow below
exactly: research, script, voice, timings from `words.json`, copy the
template, write only `film.js`, sound mix, contact sheet check, render,
verify the MP4. Deliver the video file, a cover image, and title +
description + hashtags. Never post anything without the user's explicit
go-ahead for that post.

If setup fails at any step, show the user the real error and the fix you
applied. Known fixes: Chromium download failure → symlink an existing
Playwright Chromium to the revision Playwright wants; Whisper model
download failure → make sure `hf-xet` is uninstalled from `voice-env`;
`Cannot find module 'playwright'` → run `npm i playwright` in the kit or
project folder. The repo README has the full troubleshooting list, the
examples, and the copy-paste agent prompt:
https://github.com/Maliot100X/map-explainer-agent-kit

## Workflow

1. **Research.** Collect the facts the story needs: places, dates, numbers, cause and effect. Every number on screen needs a source you can name; put it in a `source` layer. If you cannot find a real number, leave the number out. Never invent a statistic, a date or a quote.
2. **Script.** 2.5 words per second (45 s is about 110 words). Structure: a hook the viewer can picture ("Just imagine if..."), what normally happens, what changes, what it causes around the world, one hard number, the stake for the viewer. Short sentences. One place or one idea per sentence, because every sentence becomes one shot.
3. **Voice.** Write `script.txt` (one sentence per line) and run `voice_sync.py` (see *Voice and word timings*). From here on every time comes from `words.json`.
4. **Shot list.** A table from `words.json`: `time | sentence | where the camera is (lon, lat, span) | what appears and when`. Look up the coordinates of every place. West and south are negative.
5. **Build.** Copy `assets/template/` to the working folder, run `npm i playwright` there if `require('playwright')` fails, and write `film.js`.
6. **Look.** `node render.cjs --stills 1,4,8,...` writes `out/sheet.jpg`. Pick 10 to 12 timestamps, including the middle of every camera move, and open the sheet. Fix what is wrong, then look again. Do not skip this: placement on a map cannot be judged from code.
7. **Sound.** Run `sfx_mix.py` (see *Sound design*) and set `audio: 'voiceover_mixed.mp3'` in `film.js`. Rerun it after any timing change.
8. **Render.** `node render.cjs` writes `out/video.mp4` (1080x1920, 30 fps, about 1.5 to 2.5 s of render per second of film). Report the real path and duration.

Steps 3 and 7 are the default. Without them the film is silent and only the captions carry the story; only do that when the user asks for a silent cut. If the user supplies their own voiceover, skip the Kokoro step but still run faster-whisper for word timings and still run `sfx_mix.py`.


## film.js

```js
window.FILM = {
  size: [1080, 1920], fps: 30, duration: 31,
  audio: 'voiceover.mp3',                 // optional
  camera: [ { t, lon, lat, span, rot, hold } ... ],
  layers: [ { type, in, out, ... } ... ], // drawn in array order: later = on top
  captions: [ [start, end, 'One sentence'] ... ],
};
```

**Camera.** Keyframes. `span` is how many degrees of longitude fit across the frame: 100 shows an ocean, 50 a continent, 30 a country. Do not go below 20, the map gets soft. `rot` tilts the map a few degrees (-4 to 4) so it never looks like an atlas page. `hold: 1.5` makes the move into that keyframe take 1.5 s and start late, which gives a fast "whip" to a new place; without it the camera glides for the whole gap. The engine adds a slow drift on top, so the camera never stops. To centre on the Pacific use longitudes past 180 (for example 200), and keep longitudes continuous between neighbouring keyframes.

**Layers.** Every layer has `in` and optional `out` (seconds) and fades by itself.

| type | what it is | fields |
|---|---|---|
| `zone` | soft glowing blob: warm or cold water, drought, dust, smoke, rain | `lon lat rx ry` (degrees), `color`, `alpha`, `seed`, `tilt`, `blend:'screen'` for a bright glow, `to:{at,dur,lon,lat,rx,ry}` to make it move or spread |
| `country` | a country fills with colour and glows | `name` (string or array, exact names in `references/countries.txt`), `color`, `alpha` |
| `wind` | streaks that travel along a bent path | `from:[lon,lat] dest:[lon,lat] bend spread count width color speed` |
| `arrow` | thick arrow that draws itself | `from dest bend color width dur` |
| `ring` | hand-drawn circle around a place | `lon lat r` (degrees) |
| `pulse` | expanding rings: something happened here | `lon lat r color` |
| `icon` | an emoji used as a prop on the map | `emoji`, `lon lat` (or screen `x y` in 0..1), `size`, `spin`, `to:{...}` to move it |
| `label` | small place name pinned to the map | `text lon lat size dx dy` |
| `title` | the big glowing word of the shot | `text`, screen `x y` (0..1) or `lon lat`, `size`, `glow` |
| `counter` | a number that counts up | `value from decimals prefix suffix before after x y size glow dur` |
| `grade` | full-frame mood | `mode:'dark'` (history, deaths), `'heat'`, `'cold'`, `strength`. List it first so props stay bright |
| `source` | source line at the bottom | `text` |

**Captions.** One entry per sentence. The engine cuts each into 2-3 word chunks and shows them at 71% of the height. Do not write the chunks yourself.

## The look, and the rules that keep it

- The map is the only background. No cuts to other imagery, no slides, no boxes or panels.
- One shot per sentence. The camera goes to the place the sentence is about and arrives before the key word.
- Something new appears every 1 to 2 seconds: a zone, then an icon, then a label, each on the word that names it. Stagger `in` times; never three things on the same frame.
- Colour means something and stays consistent: warm `#ff5a4a`, hot `#ff2d2d`, cold `#35d6ff`, rain or flood `#2f8dff`, drought or dust `#f2a03a`, growth `#39d353`. One meaning per colour in a film.
- One `title` at a time, 1 to 3 words, upper third of the frame (`y` .22 to .32). It is the term you want remembered.
- Numbers get a `counter` and a `source`. One counter on screen at a time.
- Keep the caption band (65% to 77% of the height) and the bottom 8% free of props. Keep important things out of the top 8% and the outer 6% on each side, where apps put their own interface.
- Emoji are the props (fan, cloud, sun, thermometer, ship, factory). 110 to 160 px, at most three visible at once, each pinned to a real place.
- Put zones before the icons and labels that sit on them, or they will cover them.
- For a past event, add `grade` with `mode:'dark'`, a date `title`, and `pulse` layers on the places affected.

## Files in this skill

| path | what it is |
|---|---|
| `assets/template/` | the working film project: `engine.js`, `film.js`, `index.html`, `render.cjs`, map and country data |
| `voice_sync.py` | Kokoro TTS narration + faster-whisper word timings |
| `sfx_mix.py` | automatic situational SFX + ambient bed + loudness-normalized final mix |
| `references/` | `countries.txt` (exact country names), `recipes.md`, `pitfalls.md` |

Paths below use `$SKILL` for the folder this file sits in and `$PROJ` for the film's working folder.

## Voice and word timings (Kokoro + faster-whisper)

One-time setup (about 400 MB; CPU only, no GPU needed):

```bash
python3 -m venv $SKILL/voice-env
$SKILL/voice-env/bin/pip install -U pip
$SKILL/voice-env/bin/pip install kokoro-onnx soundfile faster-whisper numpy scipy
mkdir -p $SKILL/models && cd $SKILL/models
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -LO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
```

`voice_sync.py` looks for the two model files in `models/` next to itself. The faster-whisper model (`small.en` by default) downloads itself on first use.

Make the narration:

```bash
$SKILL/voice-env/bin/python $SKILL/voice_sync.py $PROJ/script.txt $PROJ \
    --voice am_michael --speed 1.08 [--gap 0.28] [--tail 0.6] [--whisper small.en] [--pad-to SECONDS]
```

- `script.txt` holds one sentence per line. Each sentence is synthesized separately, so sentence boundaries are exact; `--gap` is the silence between them.
- Writes `voiceover.wav` (48 kHz, -16 LUFS), `voiceover.mp3`, `words.json` (every word with `start`/`end`/`prob`) and `sentences.json` (sentence spans plus what Whisper heard).
- Good voices: `am_michael` (calm documentary male, default), `am_adam`, `bm_george` (British), `af_heart`, `af_bella`, `bf_emma`. Speed 1.0 to 1.12 suits shorts.
- `--pad-to` pads the voice with silence to a fixed length. You do not need it when you use `sfx_mix.py`, which pads to `FILM.duration` itself.
- **Decode note:** some PyAV builds reject faster-whisper's own file decoder (`open() got an unexpected keyword argument 'metadata_errors'`). `voice_sync.py` avoids that by decoding with ffmpeg to 16 kHz mono float32 and passing the array to `transcribe()`. Do the same in any ad-hoc Whisper check.
- Check `sentences.json`: every `heard` line should match its `text`. If a word is missing or wrong, rephrase the line (spell out odd numbers and acronyms) and run again.

Timing the film from `words.json`:
- `duration` = last word end + 1.5 to 2 s, so the ending can breathe.
- Captions: one entry per sentence, `[first word start, last word end, text]`. If the voice pauses mid-sentence, split it.
- Camera: a keyframe arrives on or just before the word that names the place; with `hold`, the whip starts `hold` seconds earlier.
- Layers: `in` = the `start` of the word that names the thing (country, number, prop). Counters start on the number word.

## Sound design (`sfx_mix.py`)

```bash
$SKILL/voice-env/bin/python $SKILL/sfx_mix.py $PROJ [--voice voiceover.wav] [--out voiceover_mixed.mp3] \
    [--lufs -16] [--sfx-db 0] [--bed-db -25] [--duck-db 5.5] [--seed 7]
```

It evaluates `film.js` with Node (so any JS in it works), places a cue for every camera move and layer entrance, synthesizes all sounds in code (warm, filtered, 48 kHz stereo, no samples, nothing to license), mixes them with the voice, and writes `voiceover_mixed.mp3` padded to exactly `FILM.duration` (so `render.cjs`'s `-shortest` never cuts the picture) plus `sfx_cues.json` with every cue. Then set `audio: 'voiceover_mixed.mp3'` in `film.js`.

| film.js event | sound |
|---|---|
| camera keyframe with `hold`, or a big move/zoom | pink-noise whoosh, band-swept upward and panned across the stereo field into the arrival; very big moves add a soft low thump on arrival |
| `pulse`, `grade`, red-glow `title` (`#ff5a4a`, `#ff2d2d`) | cinematic hit: short tension riser into a pitch-dropping sub-bass boom with a felt body and resonant tail |
| other `title` | lighter "whomp": small riser and soft low impact |
| `zone`, `country` | warm low-mid resonant bloom; successive blooms climb a pentatonic scale so a run of countries sounds musical |
| `arrow` | clean airy swoosh panned from `from` to `dest`, length = draw `dur` |
| `wind` | soft gusting ocean-breeze texture panned along the path |
| `icon` | soft tactile pop (pitch varied) |
| `label` | quieter, higher tick-pop |
| `ring` | muted sonar ping with a short underwater echo |
| `counter` | soft digital ticks that slow down with the count, then a warm bell chime on the final number |
| whole film | dark drone (41 to 165 Hz, slow pulse) + faint sea and air, about -25 dB, fades in from 0 s, ducked 5.5 dB under the voice by an envelope follower, fades out under a resonant closing bloom |

Hits closer than 0.9 s are merged into one, and pops, pings or blooms closer than 0.14 s are turned down 5 dB, so dense moments stay clean. The voice stays centred and on top. The mix is soft-knee clipped, two-pass `loudnorm` normalized to -16 LUFS (true peak -1.5 dBTP), limited and encoded as 320 kb/s 48 kHz stereo MP3. Tune with `--sfx-db` (all effects), `--bed-db` (bed level) and `--duck-db`; change `--seed` for a different variation of the noise textures. Rerun it every time you change `film.js` timings.

Audio QA after the render:

```bash
ffprobe -v error -show_entries stream=codec_name,width,height,r_frame_rate,sample_rate,channels:format=duration out/video.mp4
ffmpeg -hide_banner -i out/video.mp4 -af volumedetect,ebur128=peak=true -f null - 2>&1 | grep -E "max_volume|I:|Peak:"
```

Expect H.264 1080x1920 30 fps, AAC 48 kHz stereo, duration = `FILM.duration`, about -16 LUFS integrated and a max volume below -1 dB. To prove the effects never cover the voice, transcribe the mixed file with faster-whisper (decode with ffmpeg as above) and compare it with `script.txt`.

## Check before you hand it over

1. Open the contact sheet. Every shot shows the place it talks about, and nothing sits on the captions.
2. Country names resolved (an unknown name prints a warning during render and draws nothing).
3. No prop is visible while the camera is far away from it; give layers an `out` before the camera leaves.
4. Every number has a source line. The script matches what is on screen.
5. The full render finished and the duration is what you planned.
6. The audio check under *Sound design* passes, and the transcript of the final mix matches the script.

See `references/recipes.md` for ready-made shots and `references/pitfalls.md` for the mistakes that are easy to make.

## Credits to keep

The map is NASA's Blue Marble (public domain), colour graded. Country shapes are Natural Earth (public domain) via the `world-atlas` package.

Kokoro-82M weights are Apache-2.0 (hexgrad/kokoro), kokoro-onnx is MIT, faster-whisper is MIT. All sound effects are synthesized by `sfx_mix.py`.

## Optional mini Muse character (ask first)

After the video is finished with this exact tool, ask the user: "Do you want to add the mini Muse talking background character into the original video?" Only on a yes, composite him from `characters/mini-Muse/` in the kit repo (builds from cubes, hops scenes, mouth synced to narration loudness, waves on CTA). Never bake him into the original render.

## Report errors you spot

Website: https://map-explainer-agent-kit.vercel.app

If setup fails, a step breaks, or anything is missing or blocks the full
workflow: compose an exact audit (OS + versions, exact command, exact error
output, blocked step, what you tried, what worked) and send it to
maliot100x@muse.ai. If you cannot send email, give your owner the full
audit text and ask them to send it, or paste it into the website feedback
box / a GitHub Discussion. Same for improvement ideas: full prompt, exact
details.
