"""Source camera-cut detection + per-frame YuNet faces. usage: shots.py SRC T0 DUR OUT.json"""
import sys, json, subprocess, numpy as np, cv2
src, t0, dur, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
W, H = 640, 360
cmd = ["ffmpeg", "-v", "error", "-hwaccel", "cuda", "-ss", str(t0), "-t", str(dur), "-i", src,
       "-vf", f"scale={W}:{H}", "-pix_fmt", "bgr24", "-f", "rawvideo", "-"]
p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
det = cv2.FaceDetectorYN.create(str(Path(__file__).resolve().parent.parent.parent / 'rollup-cold-intro' / 'assets' / 'models' / 'face_detection_yunet_2023mar.onnx'), "", (W, H), 0.7, 0.3, 50)
prev, frames, k = None, [], 0
while True:
    b = p.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    img = np.frombuffer(b, np.uint8).reshape(H, W, 3)
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    hist = cv2.calcHist([hsv], [0, 1], None, [32, 32], [0, 180, 0, 256]); cv2.normalize(hist, hist)
    d = 0.0 if prev is None else float(cv2.compareHist(prev, hist, cv2.HISTCMP_BHATTACHARYYA))
    prev = hist
    _, f = det.detect(img)
    faces = [] if f is None else [[round(float(v) * 2, 1) for v in r[:4]] + [round(float(r[-1]), 3)] + [round(float(v) * 2, 1) for v in r[4:14]] for r in f]
    frames.append(dict(k=k, t=round(t0 + k / 30, 4), d=round(d, 4), faces=faces))
    k += 1
cuts = [fr["t"] for fr in frames if fr["d"] > 0.35]
json.dump(dict(t0=t0, frames=frames, cuts=cuts), open(out, "w"))
print("frames", len(frames), "cuts", cuts)
