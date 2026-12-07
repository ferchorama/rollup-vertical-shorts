"""Force-align the EDL's display text to the assembled dialogue (timeline times), per piece, wav2vec2 MMS_FA on CUDA.
usage: caption_words.py edl.json dialog.wav OUT.json"""
import os, sys, json, re
os.environ.setdefault("TORCH_HOME", os.path.join(os.path.dirname(__file__), "..", "..", ".cache", "torch"))
import torch, torchaudio, soundfile as sf, numpy as np
e = json.load(open(sys.argv[1], encoding="utf-8")); y, sr = sf.read(sys.argv[2], always_2d=True); y = y.mean(1).astype(np.float32)
SPOKEN = {"100x": "a hundred x", "10k": "ten k", "$1": "one", "$10,000": "ten thousand dollar", "ai": "a i", "ai-generated": "a i generated"}
def norm(w):
    k = re.sub(r"[.,?!]+$", "", w.lower())
    if k in SPOKEN: return SPOKEN[k].split()
    k = re.sub(r"[^a-z' ]", " ", k.replace("-", " ")).split()
    return k or ["*"]
b = torchaudio.pipelines.MMS_FA; dev = "cuda"
model = b.get_model(with_star=True).to(dev).eval(); tok, aligner = b.get_tokenizer(), b.get_aligner()
out = []
for pi, p in enumerate(e["pieces"]):
    disp = p["text"].split()
    a, z = int(p["t_in"] * sr), int(p["t_out"] * sr)
    wav = torchaudio.functional.resample(torch.from_numpy(y[a:z])[None], sr, b.sample_rate)
    parts, owner = [], []
    for i, w in enumerate(disp):
        for x in norm(w): parts.append(x); owner.append(i)
    with torch.inference_mode():
        em, _ = model(wav.to(dev)); spans = aligner(em[0], tok(parts))
    r = wav.shape[1] / em.shape[1] / b.sample_rate
    acc = {}
    for j, sp in enumerate(spans):
        i = owner[j]; s0, s1 = p["t_in"] + sp[0].start * r, p["t_in"] + sp[-1].end * r
        sc = float(np.mean([x.score for x in sp]))
        if i not in acc: acc[i] = dict(w=disp[i], t=s0, e=s1, score=sc, piece=pi, who=p["who"])
        else: acc[i]["e"] = s1; acc[i]["score"] = min(acc[i]["score"], sc)
    for i in sorted(acc): out.append({k: (round(v, 3) if isinstance(v, float) else v) for k, v in acc[i].items()})
json.dump(out, open(sys.argv[3], "w", encoding="utf-8"), indent=0)
low = [f"{o['w']}@{o['t']:.2f}({o['score']:.2f})" for o in out if o["score"] < 0.15]
print(len(out), "caption words; low-confidence (<0.15):", ", ".join(low) or "none")
