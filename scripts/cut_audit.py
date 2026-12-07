"""Audit every word-level cut: does it remove something audible? A cut that removes only silence or a breath is a
needless jump cut. User, 2026-12-04, C07 v3: "there are too many cuts in mustafa's speech", "Specially after: we went
to great lengths" (that cut removed 0.27 s of digital-level silence, -42 dB).
For each boundary between two pieces of the SAME speaker that is not already continuous, it measures the removed
source gap. Gaps <= MAX_GAP s whose loudest 20 ms frame is below the speech p95 by >= QUIET dB are flagged
CLOSE: set the next piece's "in" to the previous piece's "out" (and drop a "pad" between them). plan.py then plays
them as one shot. Louder gaps (fillers, stammers, restarts) are KEEP, and CTC/stammer_scan decide those.
Also reports cuts per minute and shots under MIN_SHOT s.
usage: cut_audit.py edl_spec.json wide16k.wav OFFSET [MAX_GAP=0.6] [QUIET=24] [MIN_SHOT=0.6]
       (run from the short dir; reads props.json for shot lengths if present)"""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf

spec = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
x, sr = sf.read(sys.argv[2])
x = x.mean(1) if x.ndim > 1 else x
OFF = float(sys.argv[3])
MAX_GAP = float(sys.argv[4]) if len(sys.argv) > 4 else 0.6
QUIET = float(sys.argv[5]) if len(sys.argv) > 5 else 24.0
MIN_SHOT = float(sys.argv[6]) if len(sys.argv) > 6 else 0.6
H = sr // 50
db = 20 * np.log10(np.sqrt((x[: len(x) // H * H].reshape(-1, H) ** 2).mean(1)) + 1e-9)
ref = np.percentile(db, 95)


def peak(a, b):
    i0, i1 = int((a - OFF) * 50), int((b - OFF) * 50)
    return float(db[i0:i1].max()) - ref if i1 > i0 else -99.0


P = spec["pieces"]
close = keep = 0
for i in range(1, len(P)):
    q, p = P[i - 1], P[i]
    if q["who"] != p["who"]:
        continue
    a = q["out"] + q.get("pad", 0.0)
    gap = p["in"] - q["out"]
    if abs(p["in"] - a) < 0.02 or abs(gap) < 0.02:
        continue
    lv = peak(q["out"], p["in"])
    # calibrated on C07: closed gaps that were silence/breath peaked -26.9..-41.9 dB; -21.8 dB was a stretched "to"
    # (possible "to- to" stutter), so -QUIET..-18 dB is CHECK (listen / ctc.py), never auto-closed
    verdict = "CLOSE" if gap <= MAX_GAP and lv <= -QUIET else ("CHECK" if gap <= MAX_GAP and lv <= -18 else "keep ")
    close += verdict == "CLOSE"
    keep += verdict != "CLOSE"
    print(f"{verdict} p{i - 1:02d}->p{i:02d} removes {gap:4.2f}s, loudest {lv:+5.1f} dB vs speech   "
          f"'{q['text'][-28:]}' | '{p['text'][:28]}'")
pp = Path("props.json")
if pp.exists():
    pr = json.loads(pp.read_text(encoding="utf-8"))
    segs = pr["segments"]
    dur = pr["durationInFrames"] / pr["fps"]
    short = [round(s["frames"] / pr["fps"], 2) for s in segs if s["frames"] / pr["fps"] < MIN_SHOT]
    b, acc = [], 0
    for s in segs:
        acc += s["frames"]; b.append(acc)
    cutaways = [(m["from"], m["from"] + m["frames"]) for m in pr["mgs"] if m.get("h") is None]
    vis = [c for c in b[:-1] if not any(f0 <= c <= f1 for f0, f1 in cutaways)]
    print(f"{len(segs) - 1} picture cuts, {len(vis)} visible (not under a cutaway) in {dur:.1f}s = "
          f"{60 * len(vis) / dur:.1f} visible/min (target <= ~20); shots < {MIN_SHOT}s: {short or 'none'}")
print(f"{close} needless cut(s) to close, {keep} kept (they remove sound)")
sys.exit(1 if close else 0)
