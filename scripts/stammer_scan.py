"""Flag hidden stammers inside EDL pieces (the C05 'can't b-b-be modular' that Whisper, MMS and CTC all smoothed over).
A word is suspect when Whisper's span is long for its letters AND the audio inside it breaks into more voiced bursts
than the word has syllables (a pause = one burst + silence; a stammer = several bursts with short dips).
usage: stammer_scan.py edl.json words_wide.json wide16k.wav OFFSET [extra_t0 extra_t1 ...]"""
import json, re, sys
import numpy as np, soundfile as sf
e = json.load(open(sys.argv[1], encoding="utf-8"))["pieces"]; W = json.load(open(sys.argv[2], encoding="utf-8"))
y, sr = sf.read(sys.argv[3]); off = float(sys.argv[4]); HOP = int(0.02 * sr)

def bursts(t0, t1):
    a = y[int((t0 - off) * sr):int((t1 - off) * sr)]
    db = np.array([20 * np.log10(np.sqrt((a[i:i + HOP] ** 2).mean()) + 1e-9) for i in range(0, len(a) - HOP, HOP)])
    if not len(db): return 0
    on = db > db.max() - 14            # voiced relative to the word's own peak
    n, gap = 0, 99
    for v in on:
        if v:
            if gap >= 2: n += 1        # a dip of >= 40 ms starts a new burst
            gap = 0
        else: gap += 1
    return n

def syll(w): return max(1, len(re.findall(r"[aeiouy]+", w.lower())))

for i, p in enumerate(e):
    for w in W:
        if w["t"] >= p["in"] - 0.02 and w["e"] <= p["out"] + 0.02:
            n = len(re.sub(r"[^a-z]", "", w["w"].lower())); d = w["e"] - w["t"]
            if d > 0.45 and d > 0.09 * n + 0.25:
                b = bursts(w["t"], w["e"]); s = syll(w["w"])
                if b >= s + 2:
                    print(f"STAMMER? piece {i:2d}: '{w['w']}' {w['t']:.2f}-{w['e']:.2f} {d:.2f}s, {b} bursts vs {s} syllable(s) | {p['text'][:56]}")
