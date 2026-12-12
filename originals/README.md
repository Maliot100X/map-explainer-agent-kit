# 📦 Originals — the exact files, untouched

This folder is the fallback. It contains the exact files the kit was built
from, byte-for-byte as they were originally sent — nothing edited, nothing
regenerated:

| file | what it is |
|---|---|
| `SKILL.md` | the original skill guide (voice + sound version) |
| `voice_sync.py` | Kokoro narration + faster-whisper word timings |
| `sfx_mix.py` | automatic situational sound design |
| `map-explainer-tutorial.pdf` | the tutorial |
| `map-explainer.zip` | the template zip: engine, film, render script, satellite map, country data, references |
| `exact-files-as-sent.zip` | all five files above in one download |

## If your setup hits errors, use these

If the installer or your agent's setup does not produce the same working
result, do not improvise replacements. Take the exact files and rebuild
by hand:

```bash
# 1. Download the exact bundle
curl -LO https://github.com/Maliot100X/map-explainer-agent-kit/raw/main/originals/exact-files-as-sent.zip
unzip exact-files-as-sent.zip -d map-explainer-exact && cd map-explainer-exact

# 2. Unzip the template exactly as it is
unzip map-explainer.zip -d template-unzipped

# 3. Put the skill together exactly as shipped
mkdir -p ~/.claude/skills/map-explainer
cp SKILL.md voice_sync.py sfx_mix.py map-explainer-tutorial.pdf ~/.claude/skills/map-explainer/
# copy assets/ and references/ from template-unzipped into the skill folder,
# keeping the same folder names, then follow the First run setup in SKILL.md
# (voice-env, Kokoro models, Playwright, proof test).
```

Note: the `SKILL.md` in this folder is the original. The working copy at
[`skills/map-explainer/SKILL.md`](../skills/map-explainer/SKILL.md) is the
same guide plus the required first-run setup section that orders every
agent to clone the full repo and verify everything before making a video.
Use the working copy for daily work; use these originals to recover the
exact starting point whenever something goes wrong.
