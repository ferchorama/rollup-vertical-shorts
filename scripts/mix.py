"""Voice + optional music bed (beat-grid loop, sidechain duck; music.enabled=false -> none) + whooshes, -14 LUFS / TP <= -1.5 dBTP. usage: mix.py short.json"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf, pyloudnorm as pyln
cfg = Path(sys.argv[1]).resolve(); C = json.loads(cfg.read_text(encoding="utf-8")); H = cfg.parent
plan = json.loads((H / "plan.json").read_text(encoding="utf-8")); MP = plan["music"]
MUSIC = C.get("music", {}).get("enabled", True) and MP is not None
sr = 48000
s = lambda t: int(round(t * sr))
total = int(round(plan["total_frames"] / C["fps"] * sr))
voice, vsr = sf.read(H / "dialog.wav", always_2d=True)
assert vsr == sr, vsr
meter = pyln.Meter(sr)
xf = s(0.025); r = np.linspace(0, 1, xf)[:, None]
if MUSIC:
    cue, csr = sf.read(C["music"]["file"], always_2d=True); assert csr == sr
    # passes: [offset, x1) [y1, x2) ... [yN, end of cue); each splice is an equal-power 25 ms crossfade on a downbeat
    starts = [MP["offset"]] + [j["cue_to"] for j in MP["jumps"]]
    ends = [j["cue_from"] for j in MP["jumps"]] + [len(cue) / sr]
    bed = cue[s(starts[0]):s(ends[0])]
    for j, a0, a1 in zip(MP["jumps"], starts[1:], ends[1:]):
        B = cue[s(a0) - xf:s(a1)]   # B starts one crossfade early, so the target downbeat lands exactly at j["at"]
        assert abs(len(bed) - s(j["at"])) < s(0.01), ("splice drifted off the plan", len(bed) / sr, j)
        bed = np.concatenate([bed[:-xf], bed[-xf:] * np.cos(r * np.pi / 2) + B[:xf] * np.sin(r * np.pi / 2), B[xf:]])
    bed = np.pad(bed, ((0, max(0, total - len(bed))), (0, 0)))[:total]
    bed *= 10 ** ((C["mix"]["bed_lufs"] - meter.integrated_loudness(bed)) / 20)
    # lift the bed once the voice is done, so the final hit lands; fade the last 0.35 s
    t = np.arange(total) / sr
    end_v = plan["T"]["speech_end"]
    lift = 10 ** (C["mix"]["end_lift_db"] / 20)
    g = np.where(t < end_v, 1.0, 1 + (lift - 1) * np.clip((t - end_v) / 0.25, 0, 1))
    g *= np.clip((t[-1] - t) / 0.35, 0, 1)
    bed *= g[:, None]
else:
    bed = np.zeros((total, 2))  # no music: a silent bed keeps the same graph (duck / amix) and changes nothing
v = np.pad(voice, ((0, total - len(voice)), (0, 0)))
v *= 10 ** ((C["mix"]["voice_lufs"] - meter.integrated_loudness(voice)) / 20)
sf.write(H / "bed.wav", bed, sr, subtype="FLOAT"); sf.write(H / "voice.wav", v, sr, subtype="FLOAT")
# whooshes: one-shots at plan["sfx"] times; each hit is pulled down until its loudest 100 ms sits >= under_voice_db
# below the voice around it (rule from rollup-faceless-vertical: nothing competes with a word)
fx = np.zeros_like(bed)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
for e in plan.get("sfx", []):
    w, wsr = sf.read(H / C["sfx"]["dir"] / f"{e['key']}.wav", always_2d=True)
    assert wsr == sr, (e["key"], wsr)
    w = w[:, :2] if w.shape[1] >= 2 else np.repeat(w, 2, 1)
    w = w * e["gain"]
    a0 = s(e["start_t"]); w = w[max(0, -a0):]; a0 = max(0, a0); w = w[:total - a0]
    pk = s(e["peak_t"]); win = slice(max(0, pk - s(0.05)), pk + s(0.05)); vwin = slice(max(0, pk - s(0.3)), pk + s(0.3))
    seg = np.zeros_like(bed); seg[a0:a0 + len(w)] = w
    vl = rms(v[vwin]); fl = rms(seg[win])
    if vl > -60 and fl > vl - C["sfx"]["under_voice_db"]:
        seg *= 10 ** ((vl - C["sfx"]["under_voice_db"] - fl) / 20)
    e["level_vs_voice_db"] = round(rms(seg[win]) - vl, 1) if vl > -60 else None
    fx += seg
    print(f"sfx {e['key']:17s} @{e['peak_t']:6.2f}s  {e['level_vs_voice_db']} dB vs voice")
sf.write(H / "sfx.wav", fx, sr, subtype="FLOAT")
SC = C["mix"]; fc = ("[0:a]highpass=f=75,acompressor=threshold=-22dB:ratio=2.5:attack=6:release=120:makeup=2dB,asplit=2[v][key];"
      f"[1:a][key]sidechaincompress=threshold={SC['sc_threshold']}:ratio={SC['sc_ratio']}:attack=25:release=420:knee=6:makeup=1[duck];"
      "[v][duck][2:a]amix=inputs=3:normalize=0:duration=first[mix]")
def run(extra_fc, out, cap=False):
    return subprocess.run(["ffmpeg", "-hide_banner", "-y", "-i", str(H / "voice.wav"), "-i", str(H / "bed.wav"), "-i", str(H / "sfx.wav"),
                           "-filter_complex", fc + extra_fc, "-map", "[o]", "-ar", "48000", *out],
                          capture_output=True, text=True, check=True)
p1 = run(";[mix]loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json[o]", ["-f", "null", "-"])
m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", p1.stderr).group(0))
ln = (f";[mix]loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:measured_I={m['input_i']}:measured_TP={m['input_tp']}"
      f":measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}[o]")
run(ln, ["-c:a", "pcm_s24le", str(H / "mix.wav")])
print("pass1", {k: m[k] for k in ("input_i", "input_tp", "input_lra")})
# ducking report: bed level under speech vs in the gaps
d = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(H / "mix.wav"), "-af", "ebur128=peak=true", "-f", "null", "-"],
                   capture_output=True, text=True).stderr
print("\n".join(l for l in d.splitlines()[-12:] if l.strip()))
