#!/usr/bin/env python3
"""Mini Muse — talking voxel background character for Map Explainer videos.

2D code-drawn adaptation of the Sandbox voxel Claude grammar: terracotta
blocky body that builds itself from falling cubes, hops at scene changes,
mouth sized by narration loudness every frame, blinks, breathes, waves
on the CTA. Generates transparent PNG frames, then composites them onto a
FINISHED Map Explainer video with ffmpeg overlay.

Usage:
  python3 mini_claude.py --audio voiceover.wav --duration 61 \
      --scenes 0,5.2,10.1,16.2 --out frames/
  ffmpeg -i finished.mp4 -framerate 30 -i frames/%04d.png \
      -filter_complex "[0:v][1:v]overlay=0:0" -c:a copy final.mp4

Requires: Pillow. Audio loudness read from a WAV (voiceover.wav from
voice_sync.py); without --audio the mouth uses a gentle sine fallback.
"""
import argparse, math, os, wave
from PIL import Image, ImageDraw

W, H, FPS = 540, 960, 30          # half-res overlay, scaled up by ffmpeg
BODY = (205, 111, 81, 255)        # terracotta #cd6f51
DARK = (20, 16, 14, 255)
CELL = 14                         # voxel size px
COLS, ROWS = 13, 10               # body grid


def loudness(path, duration):
    """Per-frame RMS 0..1 from a WAV file (mono or stereo, 16-bit)."""
    if not path:
        return [0.25 + 0.2 * math.sin(i / 5) for i in range(int(duration * FPS))]
    with wave.open(path) as w:
        n, ch, rate = w.getnframes(), w.getnchannels(), w.getframerate()
        raw = w.readframes(n)
    import struct
    samples = struct.unpack(f"<{len(raw)//2}h", raw)
    if ch == 2:
        samples = samples[::2]
    per = max(1, rate // FPS)
    out = []
    for i in range(int(duration * FPS)):
        chunk = samples[i * per:(i + 1) * per]
        rms = math.sqrt(sum(s * s for s in chunk) / max(1, len(chunk))) / 32768
        out.append(min(1.0, rms * 4.5))
    return out


def draw_frame(t, duration, scenes, level):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # hop: parabolic bounce in the 0.45s after each scene change
    hop = 0.0
    for s in scenes:
        dt = t - s
        if 0 <= dt < 0.45:
            hop = max(hop, math.sin(dt / 0.45 * math.pi) * 46)
    breathe = math.sin(t * 2.2) * 3
    cx, base = 118, H - 210 - hop + breathe   # lower-left, above captions
    bw, bh = COLS * CELL, ROWS * CELL
    x0, y0 = cx - bw // 2, base - bh
    build = min(1.0, t / 0.9)                # builds from cubes, first 0.9s
    for r in range(ROWS):
        for c in range(COLS):
            if (r * COLS + c) / (COLS * ROWS) > build:
                continue
            shade = 1.0 - 0.06 * (r / ROWS)
            col = tuple(int(v * shade) for v in BODY[:3]) + (255,)
            x, y = x0 + c * CELL, y0 + r * CELL
            d.rectangle([x, y, x + CELL - 2, y + CELL - 2], fill=col)
    # legs
    for lx in (x0 + 18, x0 + bw - 44):
        d.rectangle([lx, base, lx + 24, base + 30], fill=BODY)
    # eyes (blink every ~3.4s)
    blink = (t % 3.4) < 0.12
    for ex in (x0 + 46, x0 + bw - 62):
        if blink:
            d.rectangle([ex, y0 + 52, ex + 16, y0 + 56], fill=DARK)
        else:
            d.rectangle([ex, y0 + 40, ex + 16, y0 + 68], fill=DARK)
    # mouth: height from narration loudness, only while talking
    mh = 4 + int(level * 26) if level > 0.06 else 4
    d.rectangle([cx - 22, y0 + 92, cx + 22, y0 + 92 + mh], fill=DARK)
    # paws: rotate gently; wave in the last 3s (CTA)
    wave_ang = math.sin(t * 9) * 26 if t > duration - 3 else math.sin(t * 2.2) * 7
    for side, ang in ((-1, -wave_ang if t > duration - 3 else wave_ang), (1, wave_ang)):
        px = cx + side * (bw // 2 + 8)
        py = y0 + 78 + ang * (1 if side > 0 else 0.4)
        d.ellipse([px - 17, py - 17, px + 17, py + 17], fill=BODY)
    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--audio")
    ap.add_argument("--duration", type=float, required=True)
    ap.add_argument("--scenes", default="0", help="comma scene-change seconds")
    ap.add_argument("--out", default="frames")
    a = ap.parse_args()
    scenes = [float(s) for s in a.scenes.split(",") if s.strip()]
    levels = loudness(a.audio, a.duration)
    os.makedirs(a.out, exist_ok=True)
    for i in range(int(a.duration * FPS)):
        t = i / FPS
        draw_frame(t, a.duration, scenes, levels[min(i, len(levels) - 1)]).save(
            os.path.join(a.out, f"{i:04d}.png"))
    print(f"{int(a.duration*FPS)} frames -> {a.out}/")


if __name__ == "__main__":
    main()
