"""wav2vec2 (torchaudio MMS_FA) forced alignment of a word list to audio, on CUDA.
usage: align.py words.json audio.wav audio_offset t0 t1 OUT.json [patch.json]
patch.json: [{"t0":..,"t1":..,"words":"um because no one like because previously ..."}] replaces ASR words in [t0,t1)."""
import os, sys, json, re
os.environ.setdefault("TORCH_HOME", os.path.join(os.path.dirname(__file__), "..", "..", ".cache", "torch"))
import torch, torchaudio, soundfile as sf, numpy as np
words = json.load(open(sys.argv[1], encoding="utf-8"))
y, sr = sf.read(sys.argv[2], always_2d=True); y = y.mean(1).astype(np.float32)
off, t0, t1, outp = float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), sys.argv[6]
patch = json.load(open(sys.argv[7])) if len(sys.argv) > 7 else []
toks = [w["w"] for w in words if t0 <= w["t"] < t1 and not any(p["t0"] <= w["t"] < p["t1"] for p in patch)]
times = [w["t"] for w in words if t0 <= w["t"] < t1 and not any(p["t0"] <= w["t"] < p["t1"] for p in patch)]
for p in patch:  # insert patched words at their position
    k = next((i for i, t in enumerate(times) if t >= p["t0"]), len(times))
    pw = p["words"].split(); toks[k:k] = pw; times[k:k] = [p["t0"]] * len(pw)
SPOKEN = {"100x": "hundred x", "10k": "ten k", "$1": "one", "$10,000": "ten thousand"}
def norm(w):
    w = w.lower().strip()
    if w in SPOKEN: return SPOKEN[w]
    w = re.sub(r"[^a-z' ]", "", w.replace("-", " "))
    return w.strip() or "*"
bundle = torchaudio.pipelines.MMS_FA
dev = "cuda" if torch.cuda.is_available() else "cpu"
model = bundle.get_model(with_star=True).to(dev).eval()
tok, aligner = bundle.get_tokenizer(), bundle.get_aligner()
a, b = int((t0 - off) * sr), int((t1 - off) * sr)
wav = torchaudio.functional.resample(torch.from_numpy(y[a:b])[None], sr, bundle.sample_rate)
transcript = []
src_idx = []
for i, w in enumerate(toks):
    for part in norm(w).split():
        transcript.append(part); src_idx.append(i)
with torch.inference_mode():
    em, _ = model(wav.to(dev))
    spans = aligner(em[0], tok(transcript))
ratio = wav.shape[1] / em.shape[1] / bundle.sample_rate
res = {}
for j, sp in enumerate(spans):
    i = src_idx[j]
    s, e = t0 + sp[0].start * ratio, t0 + sp[-1].end * ratio
    sc = float(np.mean([x.score for x in sp]))
    r = res.setdefault(i, dict(w=toks[i], t=s, e=e, score=sc))
    r["e"] = e; r["score"] = min(r["score"], sc)
out = [dict(w=r["w"], t=round(r["t"], 3), e=round(r["e"], 3), score=round(r["score"], 3)) for i, r in sorted(res.items())]
json.dump(out, open(outp, "w", encoding="utf-8"), indent=0)
print(f"aligned {len(out)} words on {dev}; low-score (<0.3): " + ", ".join(f"{o['w']}@{o['t']:.2f}" for o in out if o["score"] < 0.3))
