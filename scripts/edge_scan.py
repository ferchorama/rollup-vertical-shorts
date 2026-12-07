"""Find speech hiding at the EDGES of EDL pieces: voiced audio between a piece's `in` and its first forced-aligned
word, or between its last aligned word and `out`. A restart fragment ("an- And so...") sits there, outside every word
span, so stammer_scan (which inspects word spans) and CTC/Whisper (which absorb it into the next word) all miss it.
usage: edge_scan.py edl.json words_fa.json wide16k.wav OFFSET [min_s=0.12]
words_fa times are absolute source seconds; wide16k.wav starts at OFFSET."""
import json, sys
import numpy as np, soundfile as sf

edl = json.load(open(sys.argv[1], encoding="utf-8"))["pieces"]
fa = json.load(open(sys.argv[2], encoding="utf-8"))
y, sr = sf.read(sys.argv[3]); y = y if y.ndim == 1 else y.mean(1)
OFF = float(sys.argv[4]); MIN = float(sys.argv[5]) if len(sys.argv) > 5 else 0.12
F = int(0.02 * sr)
pk = 20 * np.log10(np.abs(y).max() + 1e-9)


def classes(t0, t1):
    """20 ms frames in [t0, t1): '#' voiced (> peak-30 dB), '-' soft, '.' silent (< peak-40 dB)."""
    a = y[max(0, int((t0 - OFF) * sr)):max(0, int((t1 - OFF) * sr))]
    out = ""
    for i in range(0, len(a) - F + 1, F):
        db = 20 * np.log10(np.sqrt((a[i:i + F] ** 2).mean()) + 1e-9)
        out += "#" if db > pk - 30 else ("-" if db > pk - 40 else ".")
    return out


def fragment(s):
    """Longest voiced run (s) that is cut off from the word by a dip reaching true silence ('.').
    Soft-only dips ('--') are consonant gaps in continuous speech: the aligner merely started the word late."""
    import re
    best = 0.0
    for m in re.finditer(r"#+", s):
        rest = s[m.end():]
        dip = re.match(r"[-.]+", rest)
        if dip and "." in dip.group(0) and dip.end() < len(rest):
            best = max(best, len(m.group(0)) * 0.02)
    return best


hits = 0
for i, p in enumerate(edl):
    t_in, t_out = p.get("src_in", p["in"]), p["out"]
    ws = [w for w in fa if t_in - 0.05 <= w["t"] < t_out]
    if not ws:
        continue
    lead = fragment(classes(t_in, ws[0]["t"] + 0.06))           # burst, silence, then the first word
    tail = fragment(classes(ws[-1]["e"] - 0.06, t_out)[::-1])   # mirrored: last word, silence, then a burst
    for side, v, gap in (("LEAD", lead, ws[0]["t"] - t_in), ("TAIL", tail, t_out - ws[-1]["e"])):
        if v >= MIN:
            hits += 1
            print(f"{side}? piece {i:2d}: {v:.2f}s separate voiced burst in a {gap:.2f}s edge | {p['text'][:60]}")
print(f"{hits} edge hit(s)")
