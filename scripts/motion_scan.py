"""Flag motion-graphic PAUSES: runs of frames inside a graphic's window where its region barely changes.
User rule (2026-12-04): "Some motion graphic animations have pauses, this is unacceptable, they should have
continuous movement".
Per graphic: region = full frame above the captions (cutaway) or the band rect (band). Per frame pair: mean absolute
grey-level difference inside the region (half-res). A run of >= MIN_RUN frames under THR is a pause.
The wipe-in/out frames at each end are skipped.
usage: motion_scan.py props.json VIDEO.mp4 [THR=0.5] [MIN_RUN=6] [CUTAWAY_TYPES_JSON=short.json]"""
import json, sys
import cv2, numpy as np

props = json.load(open(sys.argv[1], encoding="utf-8"))
cap = cv2.VideoCapture(sys.argv[2])
THR = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5   # calibrated: frozen graphic over a scrolling grid = 0.29-0.33, continuous motion >= 0.79
MIN_RUN = int(sys.argv[4]) if len(sys.argv) > 4 else 6
cut = set(json.load(open(sys.argv[5], encoding="utf-8")).get("cutaway_types", [])) if len(sys.argv) > 5 else None

frames = []
while True:
    ok, fr = cap.read()
    if not ok:
        break
    frames.append(cv2.resize(cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY), (540, 960), interpolation=cv2.INTER_AREA).astype(np.float32))
H, W = 960, 540
bad = 0
for m in props["mgs"]:
    f0, n = m["from"], m["frames"]
    band = m.get("h") is not None and (cut is None or m["type"] not in cut)
    if band:
        k = m["h"] / 240
        x0, x1 = (m["cx"] - 500 * k) / 2, (m["cx"] + 500 * k) / 2
        y0, y1 = m["top"] / 2, (m["top"] + m["h"]) / 2
    else:
        x0, x1, y0, y1 = 0, W, 90, 590          # above the caption zone (~1180 px full-res)
    x0, x1, y0, y1 = int(max(0, x0)), int(min(W, x1)), int(max(0, y0)), int(min(H, y1))
    d = []
    for f in range(f0 + 9, min(f0 + n - 7, len(frames) - 1)):
        d.append(float(np.abs(frames[f + 1][y0:y1, x0:x1] - frames[f][y0:y1, x0:x1]).mean()))
    d = np.array(d)
    runs, s = [], None
    for i, v in enumerate(list(d < THR) + [False]):
        if v and s is None:
            s = i
        if not v and s is not None:
            if i - s >= MIN_RUN:
                runs.append((round((f0 + 9 + s) / 30, 2), round((i - s) / 30, 2)))
            s = None
    bad += len(runs)
    print(f"{m['type']:10s} {f0 / 30:6.2f}s +{n / 30:4.2f}s  motion min {d.min() if len(d) else 0:5.2f} median {np.median(d) if len(d) else 0:5.2f}"
          f"  pauses: {runs if runs else 'none'}")
print(f"{bad} pause(s) (THR {THR}, >= {MIN_RUN} frames)")
