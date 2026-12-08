# Cuts the four feedback sounds out of the user's marimba recording (spec AU-31; 8 Dec 2026), for tools/ui-sounds.cjs to carry into the course.
# Usage: python tools/ui-cut.py <marimba_sfx_sequence.wav> <out folder>      (writes ui-select.wav, ui-correct.wav, ui-incorrect.wav, ui-clue.wav)
# The recording plays four hits with two seconds of silence between them, three times over; the takes are identical, so the first is used.
# Each hit is taken from its onset with a 2 ms fade in, its tail faded with a cosine to the Style guide's length. A two-note sound's second hit
# came 0.5-0.6 s after the first: it is moved to 100 ms (Correct, C4 then G4) and 80 ms (Clue found, C5 then G5). Incorrect (C3, 131 Hz) is cut
# steeply below 250 Hz, which laptop and phone speakers do not play: there it measured 14 dB under Correct, and the same peak now goes to what
# they do play (+9.5 dB). Each peak is levelled to -19 dBFS, 1 dB under the Style guide's ceiling. Needs numpy, and ffmpeg for the cut below 250 Hz.
import os, subprocess, sys, tempfile, wave
import numpy as np

src, out = sys.argv[1], sys.argv[2]
with wave.open(src) as w:
    sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
ONSET = {'select': 0.000, 'correct': 2.282, 'correct2': 2.857, 'incorrect': 5.404, 'clue': 8.802, 'clue2': 9.302}   # s, take 1

def at(t, d): i = max(0, int(t * sr)); return x[i: i + int(d * sr)].copy()
def fade(s, ms):
    n = min(int(ms / 1000 * sr), len(s)); s[-n:] *= 0.5 * (1 + np.cos(np.linspace(0, np.pi, n))); return s
def hit(t0, length_ms, fade_ms): return fade(at(t0 - .002, length_ms / 1000), fade_ms)
def two(t0, t2, gap_ms, first_ms, total_ms, fade_ms):
    a, b = hit(t0, first_ms, 25), hit(t2, total_ms - gap_ms, fade_ms)
    s = np.zeros(int(total_ms / 1000 * sr)); s[:len(a)] += a; g = int(gap_ms / 1000 * sr); s[g:g + len(b)] += b[:len(s) - g]; return s
def lowcut(s, hz):   # three 2-pole high-passes in ffmpeg: steep, and the same as when the user chose it
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, 'a.wav'), os.path.join(d, 'b.wav'); write(a, s, level=False)
        f = ','.join([f'highpass=f={hz}:poles=2'] * 3); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a, '-af', f, b], check=True)
        with wave.open(b) as w: return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
def write(path, s, level=True):
    if level: s = s * (10 ** (-19 / 20) / np.max(np.abs(s)))
    s = s.copy(); n = int(.002 * sr); s[:n] *= np.linspace(0, 1, n)
    with wave.open(path, 'w') as o:
        o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes((np.clip(s, -1, 1) * 32767).astype(np.int16).tobytes())

sounds = {
    'select': hit(ONSET['select'], 60, 30),                                        # F4, 60 ms (Style guide 40-60)
    'correct': two(ONSET['correct'], ONSET['correct2'], 100, 130, 250, 90),         # 250 ms (200-250)
    'incorrect': lowcut(hit(ONSET['incorrect'], 210, 80), 250),                     # 210 ms (180-220)
    'clue': two(ONSET['clue'], ONSET['clue2'], 80, 110, 300, 110),                  # 300 ms (about 300)
}
for k, s in sounds.items():
    write(os.path.join(out, 'ui-' + k + '.wav'), s)
    print(f'ui-{k}.wav  {len(s) / sr * 1000:.0f} ms')
