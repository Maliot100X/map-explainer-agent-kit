#!/usr/bin/env python3
"""Situational SFX + ambient bed for Map Explainer films.

Usage:
  /workspace/map-explainer/voice-env/bin/python /workspace/map-explainer/sfx_mix.py PROJECT_DIR \
      [--voice voiceover.wav] [--out voiceover_mixed.mp3] [--lufs -16] [--sfx-db 0] [--bed-db -25] [--duck-db 5.5] [--seed 7]

Reads PROJECT_DIR/film.js (evaluated with node, so any JS syntax works) and the voice track,
places a cue for every camera whip and layer entrance, synthesizes warm stereo sound design
(48 kHz float), ducks an ambient bed under the voice, soft-limits, loudness-normalizes
(two-pass ffmpeg loudnorm) and writes PROJECT_DIR/<out> padded to exactly FILM.duration,
plus PROJECT_DIR/sfx_cues.json. Everything is synthesized: no sample packs, no licences.
"""
import argparse, json, os, subprocess, re
import numpy as np, soundfile as sf
from scipy import signal

SR = 48000

# ---------------------------------------------------------------- helpers
def load_film(proj):
    js = ("const vm=require('vm'),fs=require('fs');const c={window:{}};vm.createContext(c);"
          "vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),c);process.stdout.write(JSON.stringify(c.window.FILM))")
    out = subprocess.run(['node', '-e', js, os.path.join(proj, 'film.js')], check=True, capture_output=True, text=True).stdout
    return json.loads(out)

def sos(kind, f, order=2):
    return signal.butter(order, f, btype=kind, fs=SR, output='sos')

def filt(x, kind, f, order=2):
    return signal.sosfilt(sos(kind, f, order), x)

def pink(n, rng):
    w = rng.standard_normal(n)
    b = [0.049922035, -0.095993537, 0.050612699, -0.004408786]
    a = [1, -2.494956002, 2.017265875, -0.522189400]
    p = signal.lfilter(b, a, w)
    return p / (np.std(p) + 1e-9)

def brown(n, rng):
    b = np.cumsum(rng.standard_normal(n)); b = filt(b, 'highpass', 20)
    return b / (np.std(b) + 1e-9)

def env_adsr(n, a, r, curve=3.0):
    """attack a seconds (eased), exponential-ish release over the rest."""
    t = np.arange(n) / SR; na = max(1, int(a * SR))
    e = np.ones(n)
    e[:na] = (np.sin(np.linspace(0, np.pi / 2, na))) ** 2
    rel = t[na:] - t[na] if n > na else np.array([])
    e[na:] = np.exp(-curve * rel / max(r, 1e-3))
    return e

def fade_edges(x, fi=0.004, fo=0.02):
    n = len(x); a = min(n, int(fi * SR)); b = min(n, int(fo * SR))
    sh = (-1, 1) if x.ndim == 2 else (-1,)
    if a: x[:a] *= np.linspace(0, 1, a).reshape(sh)
    if b: x[-b:] *= np.linspace(1, 0, b).reshape(sh)
    return x

def pan_st(mono, pan):
    """equal-power pan; pan scalar or array in [-1,1]."""
    p = (np.clip(pan, -1, 1) + 1) * np.pi / 4
    return np.stack([mono * np.cos(p), mono * np.sin(p)], 1)

def db(x): return 10 ** (x / 20)

def norm_peak(x, peak_db):
    m = np.max(np.abs(x)) + 1e-9
    return x * db(peak_db) / m

# ---------------------------------------------------------------- sound design
def whoosh(dur, pan0, pan1, rng, bright=1.0):
    """bandpassed pink noise that swells, sweeps up in pitch and across the stereo field, then lets go."""
    n = int(dur * SR); x = pink(n, rng); t = np.linspace(0, 1, n)
    lo = filt(x, 'bandpass', [180, 700]); mid = filt(x, 'bandpass', [700, 2600]); hi = filt(x, 'bandpass', [2600, 6500 * bright])
    sw = t ** 1.6                                   # sweep position
    y = lo * (1 - sw) * 1.1 + mid * (0.35 + 0.65 * np.sin(np.pi * sw)) + hi * sw ** 2 * 0.55
    peak = 0.82
    e = np.where(t < peak, (t / peak) ** 2.4, np.exp(-(t - peak) / (1 - peak) * 4.0))
    y *= e
    y = filt(y, 'lowpass', 9000)
    st = pan_st(y, pan0 + (pan1 - pan0) * t)
    # tiny decorrelation so it feels wide
    st[:, 1] = np.roll(st[:, 1], int(0.0007 * SR))
    return fade_edges(st)

def boom(dur=2.6, f0=62, f1=30, rng=None, riser=1.1, weight=1.0):
    """cinematic hit: soft riser into a deep pitch-dropping sub + felt-like body. Returns (stereo, hit_offset)."""
    rn = int(riser * SR); hn = int(dur * SR)
    parts = []
    if rn:
        t = np.linspace(0, 1, rn)
        r = filt(pink(rn, rng), 'bandpass', [300, 3200]) * t ** 3 * 0.35
        f = 90 + 110 * t ** 2; ph = 2 * np.pi * np.cumsum(f) / SR
        r += np.sin(ph) * t ** 2.5 * 0.25 + np.sin(ph * 1.5) * t ** 3 * 0.12
        r[-int(0.03 * SR):] *= np.linspace(1, 0, int(0.03 * SR))   # suck-in right before the hit
        rs = np.stack([r, np.roll(r, int(0.004 * SR))], 1) * 0.6
        parts.append(rs)
    t = np.arange(hn) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 3.2); ph = 2 * np.pi * np.cumsum(f) / SR
    sub = np.sin(ph) * np.exp(-t * 1.5) * (1 - np.exp(-t * 400))
    body = filt(pink(hn, rng), 'lowpass', 240, 4) * np.exp(-t * 5.5) * 0.7
    thump = filt(pink(hn, rng), 'bandpass', [60, 500]) * np.exp(-t * 28) * 0.9
    tail = (np.sin(2 * np.pi * 98 * t) * 0.10 + np.sin(2 * np.pi * 147 * t) * 0.06) * np.exp(-t * 1.2) * (1 - np.exp(-t * 6))
    h = (sub * 1.0 + body + thump) * weight + tail
    h = np.tanh(h * 1.2) / 1.2
    hs = np.stack([h, h], 1)
    hs[:, 0] += filt(body, 'highpass', 90) * 0.15; hs[:, 1] -= filt(body, 'highpass', 90) * 0.15
    hs = fade_edges(hs)
    if rn:
        return np.concatenate([parts[0], hs]), riser
    return hs, 0.0

def bloom(freq, dur=2.4, pan=0.0, rng=None):
    """warm resonant swell: detuned low-mid partials through a soft lowpass."""
    n = int(dur * SR); t = np.arange(n) / SR
    y = np.zeros(n)
    for mult, amp in ((1, 1.0), (1.5, 0.45), (2, 0.35), (3, 0.12)):
        for det in (-0.6, 0.6):
            y += amp * np.sin(2 * np.pi * (freq * mult + det) * t + rng.uniform(0, 6.28))
    y = filt(y, 'lowpass', 1400)
    e = env_adsr(n, 0.38, dur - 0.38, 3.2)
    y *= e
    st = pan_st(y, pan)
    st[:, 1] = np.roll(st[:, 1], int(0.011 * SR))
    return fade_edges(st, 0.01, 0.2)

def air(dur, pan0, pan1, rng, lo=350, hi=2400, gust=True):
    """soft directional breeze / swoosh."""
    n = int(dur * SR); t = np.linspace(0, 1, n)
    x = filt(pink(n, rng), 'bandpass', [lo, hi])
    e = np.sin(np.pi * t) ** 1.5
    if gust: e *= 0.75 + 0.25 * np.sin(2 * np.pi * (1.3 * t * dur) + rng.uniform(0, 6))
    return fade_edges(pan_st(x * e, pan0 + (pan1 - pan0) * t), 0.01, 0.05)

def pop(freq, pan, rng):
    """soft tactile pop: quick pitch-dropping sine + a muffled transient."""
    n = int(0.18 * SR); t = np.arange(n) / SR
    f = freq * (0.62 + 0.38 * np.exp(-t * 60)); ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * np.exp(-t * 34)
    y += filt(rng.standard_normal(n), 'bandpass', [900, 3200]) * np.exp(-t * 180) * 0.25
    y = filt(y, 'lowpass', 5000)
    return fade_edges(pan_st(y, pan), 0.001, 0.02)

def ping(freq, pan, rng):
    """muted sonar ping with a short underwater-ish echo."""
    n = int(1.4 * SR); t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * 2.01 * t)) * np.exp(-t * 4.2) * (1 - np.exp(-t * 900))
    y = filt(y, 'lowpass', 2600)
    d = int(0.19 * SR); echo = np.zeros(n); echo[d:] = y[:-d] * 0.35
    d2 = int(0.38 * SR); echo[d2:] += y[:-d2] * 0.14
    st = np.stack([y + filt(echo, 'lowpass', 1500) * 0.9, y + np.roll(filt(echo, 'lowpass', 1500), int(0.02 * SR))], 1)
    st[:, 0] *= np.cos((pan + 1) * np.pi / 4) * 1.41; st[:, 1] *= np.sin((pan + 1) * np.pi / 4) * 1.41
    return fade_edges(st, 0.002, 0.1)

def tick(freq, rng):
    n = int(0.03 * SR); t = np.arange(n) / SR
    y = filt(rng.standard_normal(n), 'bandpass', [freq * 0.8, freq * 1.3]) * np.exp(-t * 320)
    y += np.sin(2 * np.pi * freq * 0.5 * t) * np.exp(-t * 260) * 0.5
    return fade_edges(np.stack([y, y], 1), 0.0005, 0.005)

def chime(freq, rng):
    n = int(2.0 * SR); t = np.arange(n) / SR
    y = np.zeros(n)
    for m, a, dcy in ((1, 1, 2.4), (2.0, 0.35, 3.5), (3.01, 0.18, 5), (4.2, 0.07, 7)):
        y += a * np.sin(2 * np.pi * freq * m * t + rng.uniform(0, 6)) * np.exp(-t * dcy)
    y *= (1 - np.exp(-t * 600))
    y = filt(y, 'lowpass', 4200)
    st = np.stack([y, np.roll(y, int(0.009 * SR))], 1)
    return fade_edges(st, 0.001, 0.2)

def bed(dur, rng):
    """dark geopolitical drone + faint maritime air; slow pulse; resonant tail."""
    n = int(dur * SR); t = np.arange(n) / SR
    pulse = 0.78 + 0.22 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.42 * t - np.pi / 2)) ** 2
    L = np.zeros(n); R = np.zeros(n)
    for f, a in ((41.2, 0.9), (55.0, 1.0), (82.4, 0.55), (110.0, 0.28), (164.8, 0.12)):
        for ch, det in ((L, -0.18), (R, 0.21)):
            lfo = 0.85 + 0.15 * np.sin(2 * np.pi * rng.uniform(0.03, 0.09) * t + rng.uniform(0, 6))
            ch += a * lfo * np.sin(2 * np.pi * (f + det) * t + rng.uniform(0, 6))
    drone = np.stack([L, R], 1) * pulse[:, None]
    drone = signal.sosfilt(sos('lowpass', 420, 2), drone, axis=0)
    sea = np.stack([brown(n, rng), brown(n, rng)], 1)
    sea = signal.sosfilt(sos('bandpass', [90, 900], 2), sea, axis=0)
    swell = 0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * t)[:, None] * np.array([1, 0.8])
    air_ = np.stack([pink(n, rng), pink(n, rng)], 1)
    air_ = signal.sosfilt(sos('bandpass', [1800, 6000], 2), air_, axis=0) * 0.06
    b = drone / (np.std(drone) + 1e-9) + 0.55 * sea / (np.std(sea) + 1e-9) * swell + air_
    return b

# ---------------------------------------------------------------- cue placement
REDS = ('#ff5a4a', '#ff2d2d', '#ff3b3b', '#e53935')
PENTA = [0, 2, 4, 7, 9]

def cam_pan(cam, t, lon):
    """rough screen pan (-1..1) of a longitude at time t from the camera keyframes."""
    ks = cam; k = ks[0]
    for c in ks:
        if c['t'] <= t: k = c
    return float(np.clip((lon - k['lon']) / (k['span'] / 2), -0.85, 0.85))

def place(film):
    cues = []; cam = film.get('camera', []); D = film['duration']
    for i in range(1, len(cam)):
        a, b = cam[i - 1], cam[i]
        dist = np.hypot(b['lon'] - a['lon'], b['lat'] - a['lat']) / max(b['span'], a['span'])
        zoom = abs(np.log(b['span'] / a['span']))
        if b.get('hold') or dist > 0.3 or zoom > 0.45:
            dur = min(max(b.get('hold', 1.0), 0.7), 1.5) + 0.2
            direction = np.sign(b['lon'] - a['lon']) or 1
            cues.append(dict(kind='whoosh', t=b['t'], at_end=True, dur=dur, pan0=-0.7 * direction, pan1=0.7 * direction,
                             big=bool(dist > 1.0 or zoom > 0.8)))
    for L in film.get('layers', []):
        ty, t0 = L['type'], L['in']
        if ty in ('grade', 'pulse'):
            cues.append(dict(kind='boom', t=t0, weight=1.0 if ty == 'grade' or str(L.get('color', '')).lower() in REDS else 0.7, src=ty))
        elif ty == 'title':
            g = str(L.get('glow', '')).lower()
            cues.append(dict(kind='boom' if g in REDS else 'whomp', t=t0, weight=0.8, src='title', text=L.get('text')))
        elif ty in ('zone', 'country'):
            lon = L.get('lon')
            cues.append(dict(kind='bloom', t=t0, pan=cam_pan(cam, t0, lon) if lon is not None else 0.0, src=ty, name=L.get('name')))
        elif ty in ('arrow', 'wind'):
            f, d = L.get('from', [0, 0]), L.get('dest', [0, 0])
            dur = (L.get('dur', 0.8) + 0.35) if ty == 'arrow' else min(3.0, max(1.2, (L.get('out', t0 + 2.5) - t0) * 0.6))
            cues.append(dict(kind=ty, t=t0, dur=dur, pan0=cam_pan(cam, t0, f[0]), pan1=cam_pan(cam, t0, d[0])))
        elif ty in ('icon', 'label', 'ring'):
            lon = L.get('lon'); pan = cam_pan(cam, t0, lon) if lon is not None else (L.get('x', .5) - .5) * 1.4
            cues.append(dict(kind={'icon': 'pop', 'label': 'tick_pop', 'ring': 'ping'}[ty], t=t0, pan=pan, src=ty))
        elif ty == 'counter':
            cues.append(dict(kind='counter', t=t0, dur=L.get('dur', 1.2), value=L.get('value')))
    cues.append(dict(kind='tail', t=max(0.0, D - 3.2)))
    cues.sort(key=lambda c: c['t'])
    # rate-limit small cues so dense moments stay musical
    last = {}; out = []; last_hit = -9
    for c in cues:
        if c['kind'] in ('boom', 'whomp'):            # one hit per moment: merge hits closer than 0.9 s
            if c['t'] - last_hit < 0.9: continue
            last_hit = c['t']
        grp = c['kind'] if c['kind'] not in ('pop', 'tick_pop', 'ping') else 'small'
        if grp in ('small', 'bloom') and c['t'] - last.get(grp, -9) < 0.14:
            c['gain_db'] = -5.0
        last[grp] = c['t']; out.append(c)
    return out

# ---------------------------------------------------------------- render
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('project')
    ap.add_argument('--voice', default='voiceover.wav')
    ap.add_argument('--out', default='voiceover_mixed.mp3')
    ap.add_argument('--lufs', type=float, default=-16.0)
    ap.add_argument('--sfx-db', type=float, default=0.0, help='overall SFX bus trim')
    ap.add_argument('--bed-db', type=float, default=-25.0, help='ambient bed level (dBFS RMS before ducking)')
    ap.add_argument('--duck-db', type=float, default=5.5)
    ap.add_argument('--seed', type=int, default=7)
    a = ap.parse_args()
    proj = os.path.abspath(a.project); rng = np.random.default_rng(a.seed)
    film = load_film(proj); D = float(film['duration']); N = int(round(D * SR))

    # voice -> 48k mono float (ffmpeg decode handles any format)
    vtmp = os.path.join(proj, '_voice48.wav')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(proj, a.voice), '-ac', '1', '-ar', str(SR), '-c:a', 'pcm_f32le', vtmp], check=True)
    v, _ = sf.read(vtmp, dtype='float64'); os.remove(vtmp)
    v = np.pad(v, (0, max(0, N - len(v))))[:N]

    sfx = np.zeros((N, 2))
    def add(buf, t, gain_db=0.0):
        s = int(round(t * SR))
        if s < 0: buf = buf[-s:]; s = 0
        e = min(N, s + len(buf))
        if e > s: sfx[s:e] += buf[:e - s] * db(gain_db)

    cues = place(film); counts = {}; pitch_i = 0
    for c in cues:
        k = c['kind']; g = c.get('gain_db', 0.0); counts[k] = counts.get(k, 0) + 1
        if k == 'whoosh':
            w = whoosh(c['dur'], c['pan0'], c['pan1'], rng, 1.1 if c['big'] else 0.9)
            w = norm_peak(w, -13 if c['big'] else -16)
            add(w, c['t'] - c['dur'] * 0.82, g)
            if c['big']:
                th, _ = boom(1.2, 70, 40, rng, riser=0, weight=0.6); add(norm_peak(th, -19), c['t'], g)
        elif k == 'boom':
            b, off = boom(2.8, 64, 29, rng, riser=1.1, weight=c['weight']); add(norm_peak(b, -9 if c['weight'] >= 1 else -12), c['t'] - off, g)
        elif k == 'whomp':
            b, off = boom(1.6, 80, 45, rng, riser=0.6, weight=0.5); add(norm_peak(b, -17), c['t'] - off, g)
        elif k == 'bloom':
            f = 110 * 2 ** (PENTA[pitch_i % 5] / 12); pitch_i += 1
            add(norm_peak(bloom(f, 2.4, c['pan'], rng), -21), c['t'] - 0.12, g)
        elif k == 'wind':
            add(norm_peak(air(c['dur'], c['pan0'], c['pan1'], rng), -22), c['t'] - 0.1, g)
        elif k == 'arrow':
            add(norm_peak(air(c['dur'], c['pan0'], c['pan1'], rng, 500, 3800, gust=False), -19), c['t'] - 0.05, g)
        elif k in ('pop', 'tick_pop'):
            f = (520 if k == 'pop' else 760) * 2 ** (rng.choice(PENTA) / 12)
            add(norm_peak(pop(f, c['pan'], rng), -18 if k == 'pop' else -23), c['t'], g)
        elif k == 'ping':
            add(norm_peak(ping(1046.5 * 2 ** (rng.choice([0, 2, 7]) / 12), c['pan'], rng), -21), c['t'], g)
        elif k == 'counter':
            d = c['dur']; nt = max(6, int(d * 16))
            for j in range(nt):                        # ease-out spacing, like the number slowing down
                u = j / nt; tt = c['t'] + d * (1 - (1 - u) ** 0.6) * 0.98
                add(norm_peak(tick(2400 + 300 * (j % 3), rng), -27 - 4 * (1 - u)), tt, g)
            add(norm_peak(chime(659.25, rng), -19), c['t'] + d, g)
        elif k == 'tail':
            b = bloom(55, 3.2, 0.0, rng); b += bloom(82.4, 3.2, 0.0, rng) * 0.6
            add(norm_peak(b, -18), c['t'], g)
    sfx *= db(a.sfx_db)

    # ambient bed, ducked by an envelope follower on the voice
    b = bed(D, rng); b = b / (np.sqrt(np.mean(b ** 2)) + 1e-9) * db(a.bed_db)
    rms = np.sqrt(signal.sosfilt(sos('lowpass', 15, 1), v ** 2).clip(0))
    act = np.clip((20 * np.log10(rms + 1e-9) + 45) / 15, 0, 1)        # 0 below -45 dB, 1 above -30 dB
    att, rel = np.exp(-1 / (0.04 * SR)), np.exp(-1 / (0.35 * SR))
    env = np.empty(N); y = 0.0; a32, r32 = att ** 32, rel ** 32
    for i in range(0, N, 32):                                          # fast block follower
        x = act[i]; y = (a32 * y + (1 - a32) * x) if x > y else (r32 * y + (1 - r32) * x)
        env[i:i + 32] = y
    duck = db(-a.duck_db * env)
    fin = np.clip(np.arange(N) / (1.2 * SR), 0, 1) ** 2
    fout = np.clip((N - np.arange(N)) / (2.5 * SR), 0, 1) ** 1.5
    b *= (duck * fin * fout)[:, None]

    mix = np.stack([v, v], 1) + sfx + b
    mix = np.where(np.abs(mix) > 0.8, np.sign(mix) * (0.8 + 0.2 * np.tanh((np.abs(mix) - 0.8) / 0.2)), mix)  # soft knee
    mix[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))[:, None]

    raw = os.path.join(proj, '_mix_raw.wav'); sf.write(raw, mix.astype(np.float32), SR, subtype='FLOAT')
    meas = subprocess.run(['ffmpeg', '-hide_banner', '-i', raw, '-af', f'loudnorm=I={a.lufs}:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                          capture_output=True, text=True).stderr
    m = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', meas, re.S).group(0))
    ln = (f"loudnorm=I={a.lufs}:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
          f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    out = os.path.join(proj, a.out)
    af = f"{ln},aresample={SR},alimiter=limit=0.89:attack=5:release=60:level=false,apad,atrim=0:{D}"
    codec = ['-c:a', 'libmp3lame', '-b:a', '320k'] if out.endswith('.mp3') else ['-c:a', 'aac', '-b:a', '256k']
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', raw, '-af', af, '-ar', str(SR), '-ac', '2', *codec, out], check=True)
    os.remove(raw)
    json.dump(dict(duration=D, cues=cues, counts=counts), open(os.path.join(proj, 'sfx_cues.json'), 'w'), indent=1, default=float)
    print('cues:', ', '.join(f'{k} {n}' for k, n in sorted(counts.items())), f'| total {sum(counts.values())}')
    print(f'input loudness {m["input_i"]} LUFS -> target {a.lufs}; wrote {out} ({D:.2f}s, 48 kHz stereo)')

if __name__ == '__main__':
    main()
