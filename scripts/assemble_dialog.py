"""Concatenate EDL pieces (src in/out + optional pad seconds of held source silence) from a source wav.
Raised-cosine edges. Writes timeline in/out back into the EDL. usage: assemble_dialog.py spec.json src.wav offset OUT.wav EDL_OUT.json"""
import sys, json, numpy as np, soundfile as sf
s = json.load(open(sys.argv[1], encoding="utf-8")); y, sr = sf.read(sys.argv[2], always_2d=True); off = float(sys.argv[3])
fade = int(sr * 0.010); ramp = (0.5 - 0.5 * np.cos(np.linspace(0, np.pi, fade)))[:, None]
parts, t, problems = [], 0.0, []
for p in s["pieces"]:
    p["src_in"], p["src_out"] = p["in"], p["out"] + p.get("pad", 0.0)
    a, b = int(round((p["src_in"] - off) * sr)), int(round((p["src_out"] - off) * sr))
    if p.get("pad"):  # the held pad must be real source silence (gated track)
        tail = y[int(round((p["out"] - off) * sr)) + fade:b]
        lvl = 20 * np.log10(np.sqrt(np.mean(tail ** 2)) + 1e-9) if len(tail) else -200
        if lvl > -50: problems.append(f"pad after '{p['text'][:30]}' not silent in source ({lvl:.0f} dB): muted")
    bo = int(round((p["out"] - off) * sr))
    seg = y[a:bo].copy()
    for g0, g1, db in p.get("gain", []):  # clip gain on a swallowed word: [src_t0, src_t1, dB], 20 ms ramps
        i0, i1 = int(round((g0 - p["src_in"]) * sr)), int(round((g1 - p["src_in"]) * sr)); r = int(sr * 0.02)
        env = np.ones(len(seg)); env[i0:i1] = 10 ** (db / 20)
        env[max(0, i0 - r):i0] = np.linspace(1, 10 ** (db / 20), i0 - max(0, i0 - r))
        env[i1:i1 + r] = np.linspace(10 ** (db / 20), 1, len(env[i1:i1 + r]))
        seg *= env[:, None]
    seg[:fade] *= ramp; seg[-fade:] *= ramp[::-1]
    seg = np.concatenate([seg, np.zeros((b - bo, y.shape[1]))])   # pad = digital silence, picture keeps running
    p["t_in"] = round(t, 4); t += len(seg) / sr; p["t_out"] = round(t, 4); p["dur"] = round(p["t_out"] - p["t_in"], 4)
    parts.append(seg)
s["speech_len"] = round(t, 4)
sf.write(sys.argv[4], np.concatenate(parts), sr, subtype="PCM_24")
json.dump(s, open(sys.argv[5], "w", encoding="utf-8"), indent=1)
print("dialog", round(t, 3), "s;", "; ".join(problems) or "all pads silent")
