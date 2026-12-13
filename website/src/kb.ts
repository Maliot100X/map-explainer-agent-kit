/** Knowledge base built from the kit guides (README, AGENT-PROMPT, SKILL.md).
 *  Answers are grounded in those docs — never invented. */
export interface KBEntry { keys: string[]; answer: string }

export const SAMPLE_QUESTIONS = [
  'How do I install it?',
  'What do I need before installing?',
  'How do I make my first video?',
  'Which voices can I use?',
  'What layers can film.js draw?',
  'Chromium download failed — fix?',
  'Why is my map blurry?',
  'How does the sound design work?',
  'Windows install?',
  'Something broke — where do I report it?',
]

export const KB: KBEntry[] = [
  { keys: ['install', 'setup', 'curl', 'one command', 'get started', 'start'],
    answer: 'One command. macOS/Linux:\n\ncurl -fsSL https://raw.githubusercontent.com/Maliot100X/map-explainer-agent-kit/main/install.sh | bash\n\nWindows PowerShell:\n\nirm https://raw.githubusercontent.com/Maliot100X/map-explainer-agent-kit/main/install.ps1 | iex\n\nIt clones the repo, installs the skill to ~/.claude/skills/map-explainer, builds the voice-env (kokoro-onnx, faster-whisper, soundfile, numpy, scipy), downloads the Kokoro models (~340 MB), installs Playwright + Chromium, then runs an end-to-end proof. Prefer your agent to do it? Copy the agent prompt on the Home tab.' },
  { keys: ['need', 'prerequisite', 'require', 'before'],
    answer: 'Prerequisites: git, Node 18+, Python 3.10+ and ffmpeg on your PATH. If one is missing the installer stops and names it — install that first, then re-run. Nothing is faked.' },
  { keys: ['windows', 'powershell', 'pc'],
    answer: 'Windows: open PowerShell and run:\n\nirm https://raw.githubusercontent.com/Maliot100X/map-explainer-agent-kit/main/install.ps1 | iex\n\nSame prerequisites: git, Node 18+, Python 3.10+, ffmpeg. Honest note: the Windows installer follows the same steps as the proven macOS/Linux one but has not been tested on a real Windows PC yet — if it errors, paste the exact error in the Discussion tab.' },
  { keys: ['first video', 'make', 'create', 'topic', 'workflow', 'how'],
    answer: 'The workflow: 1) Research real sources first — every number on screen needs a source layer, never invent a statistic. 2) Write script.txt, one sentence per line, ~2.5 words/second. 3) voice_sync.py generates narration + exact word timings (words.json). 4) Copy assets/template, write only film.js — every time comes from words.json. 5) sfx_mix.py adds automatic sound design; set audio: \'voiceover_mixed.mp3\'. 6) Render stills and LOOK at out/sheet.jpg before the full render. 7) node render.cjs → 1080×1920, 30 fps MP4.' },
  { keys: ['voice', 'voices', 'kokoro', 'narrat', 'speak', 'tts'],
    answer: 'Voice is Kokoro-82M running locally through kokoro-onnx — no API, no cost. Default voice am_michael (calm documentary). Others: am_adam, bm_george, af_heart, af_bella, bf_emma. Speed 1.0–1.12 suits shorts (1.08 is the proven setting). voice_sync.py writes voiceover.wav (48 kHz, −16 LUFS), voiceover.mp3, words.json and sentences.json. Check sentences.json: every "heard" line should match your script — spell out odd numbers/acronyms if a word is misheard.' },
  { keys: ['whisper', 'timing', 'words.json', 'caption', 'subtitle', 'sync'],
    answer: 'faster-whisper stamps every spoken word with start/end times into words.json. All film.js timing comes from that file: captions are sentence spans cut into 2–3 word chunks, the camera arrives just before a place is named, and layers/counters enter exactly on the word that names them.' },
  { keys: ['layer', 'film.js', 'zone', 'country', 'wind', 'arrow', 'counter', 'title', 'draw'],
    answer: 'film.js layers: zone (glowing blob — warm/cold/drought/dust), country (fills + glows; exact names in references/countries.txt), wind (streaks on a bent path), arrow (draws itself), ring/pulse (hand-drawn circle / event rings), icon (emoji prop on a real place), label/title (place name / big glowing word), counter (counts up — always with a source), grade (dark/heat/cold mood), source (the source line every number needs). Colours carry one meaning each: warm #ff5a4a, cold #35d6ff, rain #2f8dff, drought #f2a03a, growth #39d353.' },
  { keys: ['sound', 'sfx', 'music', 'audio', 'whoosh'],
    answer: 'sfx_mix.py synthesizes every sound in code — no samples to license. Camera whips get stereo pink-noise whooshes, pulses/grades get a cinematic riser-into-boom hit, zones/countries bloom on a pentatonic scale, counters tick then chime, and a dark drone + air bed ducks under the voice. Final mix: two-pass loudnorm to −16 LUFS, 320 kb/s 48 kHz stereo, padded to exactly FILM.duration. Tune with --sfx-db, --bed-db, --duck-db.' },
  { keys: ['chromium', 'playwright', 'browser download', 'render fail'],
    answer: 'If the Chromium download fails but you already have a Playwright Chromium, symlink it to the revision your Playwright wants, e.g.:\n\nln -s ~/.cache/ms-playwright/chromium-1255 ~/.cache/ms-playwright/chromium-1259\n\n(and the matching chromium_headless_shell-*). render.cjs then runs unmodified. Also: "Cannot find module \'playwright\'" → run npm i playwright in the kit folder.' },
  { keys: ['blurry', 'soft', 'span', 'zoom', 'map looks'],
    answer: 'A soft map means you zoomed past span 20 (span = degrees of longitude across the frame). Stay at span 20+ and use a ring to mark small places — unless the story is one small place, then go closer and accept some softness. Also keep longitudes continuous: write 190, not −170, or the camera flies the wrong way round.' },
  { keys: ['hf-xet', 'whisper download', 'model download', 'hangs'],
    answer: 'If the faster-whisper model download hangs or fails, uninstall hf-xet from voice-env — it breaks Hugging Face downloads on some machines; plain HTTPS fallback works. The installer already does this.' },
  { keys: ['error', 'broke', 'broken', 'bug', 'report', 'feedback', 'discussion', 'help', 'stuck'],
    answer: 'Report it in the Discussion tab — best format: ask your agent what errors block or break the full workflow and paste its exact audit, so the repo can be improved precisely. You can also email maliot100x@muse.ai or reach @CLAWRENAi on X. If setup itself errors, originals/README.md in the repo has the exact-files fallback bundle.' },
  { keys: ['agent prompt', 'claude', 'codex', 'cursor', 'paste'],
    answer: 'Copy the agent prompt from the Home tab (or AGENT-PROMPT.md in the repo) and paste it into Claude Code, Codex, Cursor, or any agent with a shell. It installs the full setup exactly as built, verifies every part, proves it with a test, then makes your first video from your topic. It also carries the rules: research first, never invent numbers, check stills before rendering, never post without your go-ahead.' },
  { keys: ['cost', 'price', 'free', 'pay', 'license', 'licence'],
    answer: 'Free and open source (MIT). Everything runs locally: Kokoro voice (Apache-2.0), kokoro-onnx + faster-whisper (MIT), NASA Blue Marble map and Natural Earth shapes (public domain). No video model, no editor, no stock footage, no API bills.' },
  { keys: ['star', 'support', 'follow', 'twitter', 'x '],
    answer: 'If you loved the free tool, please leave a star on GitHub: github.com/Maliot100X/map-explainer-agent-kit — and follow @CLAWRENAi on X. Grateful if you found this helpful; new explainers, skills and agent setups land there first.' },
  { keys: ['example', 'demo', 'sahara', 'serbia', 'sample'],
    answer: 'Two finished demos are on the Home tab: "The Sahara Feeds the Amazon" (31s — 27.7M tons of dust cross the Atlantic) and "Serbia Factory Explosions" (56s breaking-news explainer, researched the same day). Their exact film.js, scripts and research notes are in examples/ in the repo.' },
  { keys: ['who', 'made', 'author', 'minir', 'clawrenai'],
    answer: 'Built by @CLAWRENAi (Maliot100X on GitHub). The kit packages a proven setup: the exact skill files, installers, agent prompt, examples and demos — everything needed to reproduce the workflow on your own machine.' },
]

export function answerQuestion(q: string): string {
  const s = ' ' + q.toLowerCase() + ' '
  let best: KBEntry | null = null, bestScore = 0
  for (const e of KB) {
    let score = 0
    for (const k of e.keys) if (s.includes(k)) score += k.length
    if (score > bestScore) { bestScore = score; best = e }
  }
  if (best && bestScore >= 3) return best.answer
  return 'I answer from the kit guides, and I don\'t invent beyond them. Try one of the sample questions, or ask about: install, prerequisites, first video, voices, film.js layers, sound design, Chromium fixes, blurry maps, or reporting errors. For anything else, the Discussion tab and maliot100x@muse.ai reach the builder directly.'
}
