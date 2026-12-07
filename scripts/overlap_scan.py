"""Every-frame check: YuNet face boxes on the delivered file vs the caption ink of the page on screen, band graphics and cards (from props).
usage: overlap_scan.py props.json FINAL.mp4 [step]"""
import json, subprocess, sys
from pathlib import Path
import cv2, numpy as np
props = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8")); final = sys.argv[2]; step = int(sys.argv[3]) if len(sys.argv) > 3 else 1
W, H, FPS = props["width"], props["height"], props["fps"]
det = cv2.FaceDetectorYN.create(str(Path(__file__).resolve().parent.parent.parent / 'rollup-cold-intro' / 'assets' / 'models' / 'face_detection_yunet_2023mar.onnx'), "", (W // 2, H // 2), 0.6, 0.3, 20)
def ink_at(f):
    for c in props["captions"]:
        if c["from"] <= f < c["from"] + c["frames"]:
            lt = (f - c["from"]) / FPS
            act = [w for w in c["words"] if w["t"] - 0.04 <= lt]
            if act:
                pg = act[-1]["page"]; pw = [w for w in c["words"] if w["page"] == pg and w["t"] - 0.04 <= lt]
                return [min(w["ink"][0] for w in pw), min(w["ink"][1] for w in pw) - 0.3 * pw[0]["size"], max(w["ink"][2] for w in pw), max(w["ink"][3] for w in pw)]
    return None
def boxes_at(f):
    """caption ink + any band graphic / info card on screen at frame f (cutaways cover the face by design)"""
    out = []
    ink = ink_at(f)
    if ink: out.append(("caption", ink))
    for m in props.get("mgs", []):
        if m.get("box") and m["from"] + 3 <= f < m["from"] + m["frames"] - 3: out.append(("mg:" + m["type"], m["box"]))
    for c in props.get("cards", []):
        if c["from"] + 3 <= f < c["from"] + c["frames"] - 3: out.append(("card", [c["cx"] - 470, c["top"], c["cx"] + 470, c["top"] + 210]))
    return out
def cutaway_at(f):
    return any(not m.get("box") and m["from"] <= f < m["from"] + m["frames"] for m in props.get("mgs", []))
p = subprocess.Popen(["ffmpeg", "-v", "error", "-hwaccel", "cuda", "-i", final, "-vf", f"scale={W // 2}:{H // 2}", "-pix_fmt", "bgr24", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
f, hits = 0, []
while True:
    b = p.stdout.read(W * H * 3 // 4)
    if len(b) < W * H * 3 // 4: break
    if f % step == 0:
        img = np.frombuffer(b, np.uint8).reshape(H // 2, W // 2, 3)
        _, fs = det.detect(img)
        if fs is not None and not cutaway_at(f):
            for kind, box in boxes_at(f):
                for r in fs:
                    x, y, w, h = (r[:4] * 2).tolist()
                    ox = min(x + w, box[2]) - max(x, box[0]); oy = min(y + h, box[3]) - max(y, box[1])
                    if ox > 0 and oy > 0: hits.append((f, round(f / FPS, 2), [round(x), round(y), round(w), round(h)], [kind] + [round(v) for v in box], round(oy)))
    f += 1
runs = []
for h in hits:
    if runs and h[0] - runs[-1][-1][0] <= step * 2: runs[-1].append(h)
    else: runs.append([h])
print(f"{f} frames scanned (every {step}); overlapping frames: {len(hits)}; runs: {len(runs)}")
for r in runs: print(f"  {r[0][1]:6.2f}-{r[-1][1]:6.2f}s  n={len(r)}  face {r[0][2]}  ink {r[0][3]}  max vertical overlap {max(x[4] for x in r)}px")
