"""Every-frame check that overlap_scan.py can't do: FULL-FRAME cutaways vs captions.
overlap_scan skips cutaways (they have no band box), so a chip or icon drawn low in a cutaway can sit on the captions
unnoticed. User, 2026-12-04, C08 v3 "How GrokBot works": "captions collide with the motion graphics" (the ONE SHARED
COMPUTER chip at top 1180 landed on the caption line).
Method: cutaway backdrops are dark. For each cutaway frame, take a strip CLEAR px tall directly above the highest caption
ink of the shots on screen (x 40..1040). Count bright pixels (luma > LUMA) there. Captions are below the strip, so
only graphic content can light it. A run of >= 2 frames over FRAC is a collision.
usage: cutaway_caption_scan.py props.json VIDEO.mp4 short.json [CLEAR=40] [FRAC=0.05] [LUMA=150]"""
import json, sys
import cv2, numpy as np

props = json.load(open(sys.argv[1], encoding="utf-8"))
cap = cv2.VideoCapture(sys.argv[2])
cut = set(json.load(open(sys.argv[3], encoding="utf-8")).get("cutaway_types", []))
CLEAR = int(sys.argv[4]) if len(sys.argv) > 4 else 40
FRAC = float(sys.argv[5]) if len(sys.argv) > 5 else 0.05   # calibrated 2026-12-04: real collisions 0.31-0.41; caption-entry glow false hits <= 0.032
LUMA = int(sys.argv[6]) if len(sys.argv) > 6 else 150
fps = props["fps"]


def ink_top(f):
    tops = [w["ink"][1] for c in props["captions"] if c["from"] <= f < c["from"] + c["frames"] for w in c["words"]]
    return min(tops) if tops else None


wins = [(m["from"] + 2, m["from"] + m["frames"] - 2, m["type"]) for m in props["mgs"] if m["type"] in cut]
bad = 0
f = 0
hits = {}
while True:
    ok, fr = cap.read()
    if not ok:
        break
    w = next((x for x in wins if x[0] <= f < x[1]), None)
    if w:
        top = ink_top(f)
        if top is not None:
            y1 = int(top) - 4
            y0 = max(0, y1 - CLEAR)
            g = cv2.cvtColor(fr[y0:y1, 40:1040], cv2.COLOR_BGR2GRAY)
            frac = float((g > LUMA).mean())
            hits.setdefault(w[2], []).append((f, frac))
    f += 1
for typ, rows in hits.items():
    over = [r for r in rows if r[1] > FRAC]
    runs, s, prev = [], None, None
    for fr_, _ in over:
        if s is None or fr_ != prev + 1:
            if s is not None and prev - s + 1 >= 2:
                runs.append((s, prev))
            s = fr_
        prev = fr_
    if s is not None and prev - s + 1 >= 2:
        runs.append((s, prev))
    bad += len(runs)
    mx = max(r[1] for r in rows)
    print(f"{typ:10s} max bright fraction above captions {mx:.4f}  collisions: "
          + (", ".join(f"{a / fps:.2f}-{b / fps:.2f}s" for a, b in runs) if runs else "none"))
print(f"{bad} cutaway/caption collision run(s) (strip {CLEAR}px above caption ink, luma>{LUMA}, frac>{FRAC})")
sys.exit(1 if bad else 0)
