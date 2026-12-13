# Mini Muse — talking background character

A small voxel Muse who lives in the lower-left of a finished Map Explainer
video: he **builds himself from falling cubes** in the first ~0.9s, **hops
at every scene change**, **mouth moves with the narration loudness** every
frame (only while talking), blinks, breathes, and **waves on the CTA**.

![preview](preview.png)

## The rule

The character is **optional and added afterwards**. First finish the video
with the exact Map Explainer tool. Then the agent **must ask**:

> Do you want to add the mini Muse talking background character into the
> original video?

Only add him on a yes. Never bake him into the original render.

## How to add him (after the video is finished)

```bash
# 1. Generate transparent character frames, timed to the narration.
#    --scenes = your scene-change seconds (from sentences.json starts)
python3 characters/mini-Claude/mini_claude.py \
  --audio voiceover.wav --duration 61 \
  --scenes 0,5.2,10.1,16.2,21.0 --out mini-frames/

# 2. Composite onto the finished video (audio untouched)
ffmpeg -i finished.mp4 -framerate 30 -i mini-frames/%04d.png \
  -filter_complex "[1:v]scale=1080:1920[c];[0:v][c]overlay=0:0" \
  -c:a copy final-with-mini-claude.mp4
```

Screen-recording insets (install terminal, repo, website) composite the
same way: rounded-corner crop, `overlay` at the narration moment that
mentions them, muted — narration + SFX stay the only audio.

## Honest limits

- This is a **2D code-drawn adaptation** of the Sandbox voxel Claude
  grammar (terracotta `#cd6f51`, 13×10 voxel body, 4 legs, black 1×2
  eyes), proven in the kit promo video — **not** the full three.js
  Sandbox engine (discs path, cube-built UI cards, crane recap), which
  needs a real GPU and its own skill.
- Mouth sync is loudness-based, not phoneme lip-sync.
- He sits lower-left and can touch the first caption word in some frames;
  keep captions readable and check stills before delivering.
