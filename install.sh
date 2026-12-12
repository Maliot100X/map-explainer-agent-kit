#!/usr/bin/env bash
# Map Explainer Agent Kit — one-command installer (macOS / Linux)
#   curl -fsSL https://raw.githubusercontent.com/Maliot100X/map-explainer-agent-kit/main/install.sh | bash
# Options:
#   INSTALL_DIR=~/map-explainer-agent-kit   where to clone (default: ~/map-explainer-agent-kit)
#   SKILL_DIR=~/.claude/skills/map-explainer  where the agent skill is installed
#   SKIP_BROWSER=1  skip Playwright Chromium download
#   SKIP_MODELS=1   skip Kokoro model download
#   SKIP_TEST=1     skip the end-to-end proof test
set -euo pipefail

REPO_URL="${REPO_URL:-https://github.com/Maliot100X/map-explainer-agent-kit.git}"
INSTALL_DIR="${INSTALL_DIR:-$HOME/map-explainer-agent-kit}"
SKILL_DIR="${SKILL_DIR:-$HOME/.claude/skills/map-explainer}"
say() { printf '\n\033[1;36m== %s\033[0m\n' "$*"; }
die() { printf '\033[1;31mERROR: %s\033[0m\n' "$*" >&2; exit 1; }

say "Map Explainer Agent Kit installer"
for cmd in git python3 node npm ffmpeg curl; do
  command -v "$cmd" >/dev/null 2>&1 || die "$cmd is required but not found. Install it first (Node 18+, Python 3.10+, ffmpeg), then re-run."
  echo "  ok  $cmd $($cmd --version 2>/dev/null | head -1)"
done

# 1. Get the files (clone, or update, or use the folder this script lives in)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]:-$0}")" 2>/dev/null && pwd || echo "")"
if [ -n "$SCRIPT_DIR" ] && [ -f "$SCRIPT_DIR/skills/map-explainer/SKILL.md" ] && [ "$SCRIPT_DIR" != "$INSTALL_DIR" ]; then
  SRC="$SCRIPT_DIR"; echo "  using local copy: $SRC"
elif [ -d "$INSTALL_DIR/.git" ]; then
  say "Updating $INSTALL_DIR"; git -C "$INSTALL_DIR" pull --ff-only; SRC="$INSTALL_DIR"
else
  say "Cloning into $INSTALL_DIR"; git clone --depth 1 "$REPO_URL" "$INSTALL_DIR"; SRC="$INSTALL_DIR"
fi

# 2. Install the skill exactly as shipped
say "Installing skill -> $SKILL_DIR"
mkdir -p "$SKILL_DIR"
cp -R "$SRC/skills/map-explainer/." "$SKILL_DIR/"
ls "$SKILL_DIR" >/dev/null && echo "  skill files copied"

# 3. Voice environment: Kokoro TTS (kokoro-onnx) + faster-whisper + audio libs
say "Creating voice environment (Python venv)"
if [ ! -x "$SKILL_DIR/voice-env/bin/python" ]; then
  python3 -m venv "$SKILL_DIR/voice-env"
fi
"$SKILL_DIR/voice-env/bin/python" -m pip install -q --upgrade pip
"$SKILL_DIR/voice-env/bin/python" -m pip install -q kokoro-onnx soundfile faster-whisper numpy scipy
# hf-xet breaks Hugging Face model downloads on some machines; plain HTTPS works everywhere.
"$SKILL_DIR/voice-env/bin/python" -m pip uninstall -q -y hf-xet >/dev/null 2>&1 || true
"$SKILL_DIR/voice-env/bin/python" - <<'PY'
import importlib.metadata as m
for p in ["kokoro-onnx", "faster-whisper", "soundfile", "numpy", "scipy"]:
    print(f"  ok  {p} {m.version(p)}")
PY

# 4. Kokoro model files (~340 MB, Apache-2.0 weights from hexgrad/kokoro)
mkdir -p "$SKILL_DIR/models"
if [ "${SKIP_MODELS:-0}" != "1" ]; then
  say "Downloading Kokoro models"
  cd "$SKILL_DIR/models"
  [ -f kokoro-v1.0.onnx ] || curl -fLO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
  [ -f voices-v1.0.bin ]  || curl -fLO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
  ls -lh kokoro-v1.0.onnx voices-v1.0.bin
fi

# 5. Render side: Playwright + Chromium in the kit folder
say "Installing Playwright (render engine)"
cd "$SRC"
[ -f package.json ] || npm init -y >/dev/null 2>&1
npm i --no-audit --no-fund playwright >/dev/null 2>&1 || npm i playwright
node -e "console.log('  ok  playwright', require('playwright/package.json').version)"
if [ "${SKIP_BROWSER:-0}" != "1" ]; then
  npx playwright install chromium || echo "  WARN: Chromium download failed. If you already have a Playwright Chromium, symlink it to the revision Playwright wants (see README Troubleshooting)."
fi

# 6. Proof test: voice + word timings + SFX + stills, end to end
if [ "${SKIP_TEST:-0}" != "1" ] && [ "${SKIP_MODELS:-0}" != "1" ]; then
  say "Proof test (voice, timings, sound, stills)"
  TEST="$SRC/.install-test"; rm -rf "$TEST"; mkdir -p "$TEST"
  cp -R "$SKILL_DIR/assets/template/." "$TEST/"
  printf 'Just imagine the Sahara sending food across the ocean.\nEvery year, dust from Africa crosses the Atlantic.\n' > "$TEST/script.txt"
  "$SKILL_DIR/voice-env/bin/python" "$SKILL_DIR/voice_sync.py" "$TEST/script.txt" "$TEST" --voice am_michael --speed 1.08
  (cd "$TEST" && NODE_PATH="$SRC/node_modules" node render.cjs --stills 1,6,12,20,28)
  test -f "$TEST/out/sheet.jpg" && echo "  ok  stills rendered: $TEST/out/sheet.jpg"
  test -f "$TEST/words.json" && echo "  ok  word timings: $TEST/words.json"
fi

say "DONE — Map Explainer is ready"
cat <<EOF
  Skill:      $SKILL_DIR
  Kit:        $SRC
  Examples:   $SRC/examples/   Demos: $SRC/demos/

  Make your first film:
    1. Copy the template:   cp -R "$SKILL_DIR/assets/template" my-film && cd my-film
    2. Write script.txt (one sentence per line), then:
       "$SKILL_DIR/voice-env/bin/python" "$SKILL_DIR/voice_sync.py" script.txt .
    3. Write film.js timed from words.json, then:
       "$SKILL_DIR/voice-env/bin/python" "$SKILL_DIR/sfx_mix.py" .
       node render.cjs --stills 1,6,12,20,28   # check out/sheet.jpg
       node render.cjs                          # out/video.mp4 (1080x1920)

  Or paste AGENT-PROMPT.md into your AI agent and let it do everything.
  Follow the author: https://x.com/CLAWRENAi
EOF
