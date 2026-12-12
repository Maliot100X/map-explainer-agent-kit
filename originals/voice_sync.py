#!/usr/bin/env python3
"""Voice + word timings for Map Explainer films.

Usage:
  /workspace/map-explainer/voice-env/bin/python /workspace/map-explainer/voice_sync.py script.txt OUTDIR \
      [--voice am_michael] [--speed 1.08] [--gap 0.28] [--tail 0.6] [--whisper small.en] [--pad-to SECONDS]

script.txt: one sentence per line (blank lines ignored).
Writes OUTDIR/voiceover.wav, voiceover.mp3 (-16 LUFS), words.json, sentences.json.
Sentences are synthesized one by one with Kokoro, so sentence boundaries are exact;
faster-whisper gives per-word start/end, assigned to sentences by time.
"""
import argparse, json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
MODELS = os.path.join(HERE, 'models')

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('script'); ap.add_argument('outdir')
    ap.add_argument('--voice', default='am_michael')
    ap.add_argument('--speed', type=float, default=1.08)
    ap.add_argument('--lang', default='en-us')
    ap.add_argument('--gap', type=float, default=0.28, help='silence between sentences (s)')
    ap.add_argument('--lead', type=float, default=0.15, help='silence before first sentence (s)')
    ap.add_argument('--tail', type=float, default=0.6, help='silence after last sentence (s)')
    ap.add_argument('--whisper', default='small.en')
    ap.add_argument('--pad-to', type=float, default=None, help='pad final audio with silence to this length (s)')
    ap.add_argument('--lufs', type=float, default=-16.0)
    a = ap.parse_args()

    from kokoro_onnx import Kokoro
    os.makedirs(a.outdir, exist_ok=True)
    lines = [l.strip() for l in open(a.script, encoding='utf-8') if l.strip()]
    k = Kokoro(os.path.join(MODELS, 'kokoro-v1.0.onnx'), os.path.join(MODELS, 'voices-v1.0.bin'))
    sr = 24000; chunks = [np.zeros(int(a.lead * sr), np.float32)]; t = a.lead; spans = []
    for i, line in enumerate(lines):
        samples, sr = k.create(line, voice=a.voice, speed=a.speed, lang=a.lang)
        samples = np.asarray(samples, np.float32)
        # trim leading/trailing near-silence so boundaries are tight
        nz = np.where(np.abs(samples) > 0.01)[0]
        if len(nz): samples = samples[max(0, nz[0] - int(.02 * sr)): nz[-1] + int(.06 * sr)]
        d = len(samples) / sr
        spans.append({'i': i, 'text': line, 'start': round(t, 3), 'end': round(t + d, 3)})
        chunks.append(samples); t += d
        gap = a.tail if i == len(lines) - 1 else a.gap
        chunks.append(np.zeros(int(gap * sr), np.float32)); t += gap
        print(f'[{i+1}/{len(lines)}] {d:5.2f}s  {line}', flush=True)
    audio = np.concatenate(chunks)
    if a.pad_to and a.pad_to * sr > len(audio):
        audio = np.concatenate([audio, np.zeros(int(a.pad_to * sr) - len(audio), np.float32)])
    raw = os.path.join(a.outdir, '_raw.wav'); sf.write(raw, audio, sr)

    wav = os.path.join(a.outdir, 'voiceover.wav'); mp3 = os.path.join(a.outdir, 'voiceover.mp3')
    norm = f'loudnorm=I={a.lufs}:TP=-1.5:LRA=11'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', norm, '-ar', '48000', '-ac', '1', wav], check=True)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '192k', mp3], check=True)
    os.remove(raw)

    from faster_whisper import WhisperModel
    m = WhisperModel(a.whisper, device='cpu', compute_type='int8')
    pcm = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', wav, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], check=True, capture_output=True).stdout
    segs, _ = m.transcribe(np.frombuffer(pcm, np.float32), language='en', word_timestamps=True, beam_size=5,
                           initial_prompt=' '.join(lines)[:800])
    words = []
    for s in segs:
        for w in s.words:
            words.append({'word': w.word.strip(), 'start': round(w.start, 3), 'end': round(w.end, 3), 'prob': round(w.probability, 3)})
    for w in words:
        mid = (w['start'] + w['end']) / 2
        best = min(spans, key=lambda s: 0 if s['start'] - .15 <= mid <= s['end'] + .15 else min(abs(mid - s['start']), abs(mid - s['end'])))
        w['sentence'] = best['i']
    for s in spans:
        ws = [w for w in words if w['sentence'] == s['i']]
        s['words'] = [w['word'] for w in ws]
        s['heard'] = ' '.join(s['words'])
        if ws: s['first_word'] = ws[0]['start']; s['last_word'] = ws[-1]['end']
    dur = len(audio) / sr
    json.dump({'duration': round(dur, 3), 'voice': a.voice, 'speed': a.speed, 'words': words}, open(os.path.join(a.outdir, 'words.json'), 'w'), indent=1)
    json.dump({'duration': round(dur, 3), 'sentences': spans}, open(os.path.join(a.outdir, 'sentences.json'), 'w'), indent=1)
    print(f'audio {dur:.2f}s, {len(words)} words, {len(spans)} sentences -> {a.outdir}')

if __name__ == '__main__':
    main()
