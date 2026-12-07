"""Prove the only non-voice sound in a short is the allowed whoosh takes. usage: audit_audio.py CLIP_DIR"""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf
H = Path(sys.argv[1]); C = json.loads((H / "short.json").read_text(encoding="utf-8")); plan = json.loads((H / "plan.json").read_text(encoding="utf-8"))
ALLOWED = {"whoosh-clean", "whoosh-jump"}
bed, sr = sf.read(H / "bed.wav", always_2d=True); fx, _ = sf.read(H / "sfx.wav", always_2d=True)
print(f"music bed: peak {np.abs(bed).max():.1e} (0 = silent)")
keys = [e["key"] for e in plan["sfx"]]
print("planned hits:", keys, "| outside allowed:", set(keys) - ALLOWED or "none")
pools = {k for p in C["sfx"]["pools"].values() for k in p}
print("pool takes:", sorted(pools), "| outside allowed:", pools - ALLOWED or "none")
print("sfx dir contents:", sorted(p.name for p in (H / C["sfx"]["dir"]).glob("*.wav")))
mask = np.zeros(len(fx), bool)
for e in plan["sfx"]:
    w, _ = sf.read(H / C["sfx"]["dir"] / f"{e['key']}.wav", always_2d=True)
    a = int(round(e["start_t"] * sr)); mask[max(a, 0):a + len(w)] = True
    seg = fx[max(a, 0):a + len(w), 0]; ref = w[: len(seg), 0]
    r = np.corrcoef(seg, ref)[0, 1] if seg.std() > 0 else 0
    print(f"  {e['key']:13s} @ {e['peak_t']:6.2f}s  correlation with the take {r:.4f}")
print(f"sfx track energy outside the planned hits: peak {np.abs(fx[~mask]).max() if (~mask).any() else 0:.1e} (0 = nothing else)")
