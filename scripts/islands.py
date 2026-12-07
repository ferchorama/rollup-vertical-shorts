"""Split gated speech into islands separated by >= GAP s below QUIET dB; transcribe each island alone (CUDA).
usage: islands.py audio16k.wav offset t0 t1 OUT.json [quiet_db] [gap_s]"""
import sys, json, wave, numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent / 'rollup-cold-intro' / 'scripts'))
import introkit as ik; ik._cuda_dll_bootstrap()
from faster_whisper import WhisperModel
w_ = wave.open(sys.argv[1]); sr = w_.getframerate()
y = np.frombuffer(w_.readframes(w_.getnframes()), np.int16).astype(np.float32) / 32768
off, t0, t1, outp = float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
Q = float(sys.argv[6]) if len(sys.argv) > 6 else -55; GAP = float(sys.argv[7]) if len(sys.argv) > 7 else 0.06
hop = int(sr * 0.005); a0 = int((t0 - off) * sr); seg = y[a0:int((t1 - off) * sr)]
n = len(seg) // hop
db = 20 * np.log10(np.sqrt(np.mean(seg[:n * hop].reshape(n, hop) ** 2, 1)) + 1e-9)
db = np.convolve(db, np.ones(4) / 4, "same"); loud = db > Q
isl, k = [], 0
while k < n:
    if loud[k]:
        j = k
        while j < n and (loud[j] or (j + int(GAP / 0.005) < n and loud[j:j + int(GAP / 0.005)].any())): j += 1
        if (j - k) * 0.005 >= 0.06: isl.append([k, j])
        k = j
    else: k += 1
m = WhisperModel("large-v3", device="cuda", compute_type="float16", download_root=str(ik.models_dir()))
out = []
for a, b in isl:
    s = np.concatenate([np.zeros(sr // 4, np.float32), seg[a * hop:b * hop], np.zeros(sr // 4, np.float32)])
    r, _ = m.transcribe(s, language="en", beam_size=5, condition_on_previous_text=False, without_timestamps=True)
    txt = "".join(x.text for x in r).strip()
    out.append(dict(t=round(t0 + a * 0.005, 3), e=round(t0 + b * 0.005, 3), text=txt))
    print(f"{t0 + a * 0.005:8.3f}-{t0 + b * 0.005:8.3f} ({(b - a) * 0.005:4.2f}s) {txt}")
json.dump(out, open(outp, "w", encoding="utf-8"), indent=0)
