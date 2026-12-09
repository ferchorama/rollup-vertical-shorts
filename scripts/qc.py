"""QC of the DELIVERED vertical short (run in the kit venv: cv2 + faster-whisper + PIL).

usage: qc.py short.json FINAL.mp4 REFERENCE_COLD_INTRO.mp4 REF_TIME_S OUT_DIR

1 ffprobe: resolution, fps, codecs, duration
2 EBU R128 (ffmpeg ebur128, true peak)
3 re-transcribe the rendered audio (Whisper large-v3, CUDA, word timestamps) and diff it against the caption words:
  text errors (insert / delete / substitute) and timing drift of matched words
4 a frame 2 frames after every cut: YuNet face box inside the frame and clear of the caption ink, captions inside the
  X safe zone; contact sheet with the safe zone, face box and caption ink box drawn on
5 side-by-side: a frame of an approved cold-intro render next to a frame of this short (caption style)
"""
import difflib, json, re, subprocess, sys, wave
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

cfg = Path(sys.argv[1]).resolve(); C = json.loads(cfg.read_text(encoding="utf-8")); HERE = cfg.parent
final, ref, ref_t, out = Path(sys.argv[2]), Path(sys.argv[3]), float(sys.argv[4]), Path(sys.argv[5])
out.mkdir(parents=True, exist_ok=True)
plan = json.loads((HERE / "plan.json").read_text(encoding="utf-8"))
props = json.loads((HERE / "props.json").read_text(encoding="utf-8"))
capw = json.loads((HERE / "words_cap.json").read_text(encoding="utf-8"))
FPS, W, H = C["fps"], C["width"], C["height"]
SAFE = C["qc_safe"]  # X overlay keep-out: top, bottom, left, right (px)
report = {}

# 1 ffprobe ------------------------------------------------------------------------------------------
pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                                "format=duration,size,bit_rate:stream=codec_type,codec_name,profile,width,height,r_frame_rate,avg_frame_rate,pix_fmt,color_space,sample_rate,channels,bit_rate,nb_frames",
                                "-of", "json", str(final)], capture_output=True, text=True).stdout)
report["ffprobe"] = pr

# 2 loudness -----------------------------------------------------------------------------------------
e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(final), "-map", "0:a", "-af", "ebur128=peak=true", "-f", "null", "-"],
                   capture_output=True, text=True).stderr
summ = e[e.rfind("Summary:"):]
grab = lambda k: float(re.search(k + r":\s+(-?[\d.]+)", summ).group(1))
report["loudness"] = dict(integrated_lufs=grab("I"), lra_lu=grab("LRA"), true_peak_dbtp=grab("Peak"))

# 3 re-transcribe + diff -----------------------------------------------------------------------------
sys.path.insert(0, str(Path(__file__).resolve().parent)); import siblings  # noqa: E402
KIT = siblings.use(C, HERE, "kit_dir", "remokit_dir")
import introkit as ik  # noqa: E402
ik._cuda_dll_bootstrap()
from faster_whisper import WhisperModel  # noqa: E402
wav = out / "final16k.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(final), "-vn", "-ac", "1", "-ar", "16000", str(wav)], check=True)
m = WhisperModel("large-v3", device="cuda", compute_type="float16", download_root=str(ik.models_dir()))
segs, _ = m.transcribe(str(wav), language="en", word_timestamps=True, beam_size=5, condition_on_previous_text=False, vad_filter=True)
asr = [dict(w=w.word.strip(), t=w.start, e=w.end) for s in segs for w in s.words]
NUM = {"100x": "100x", "10k": "10k", "$1": "1", "$10,000": "10000", "10,000": "10000", "1": "1", "million": "million"}


def toks(ws):
    o = []
    for w in ws:
        k = re.sub(r"[^a-z0-9$,']", "", w["w"].lower().replace("-", ""))
        k = NUM.get(k, k.replace("$", "").replace(",", ""))
        if k: o.append((k, w))
    return o


A, B = toks(capw), toks(asr)
sm = difflib.SequenceMatcher(a=[x[0] for x in A], b=[x[0] for x in B], autojunk=False)
errors, drift = [], []
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op == "equal":
        for k in range(i2 - i1):
            drift.append(B[j1 + k][1]["t"] - A[i1 + k][1]["t"])
    else:
        errors.append(dict(op=op, t=round(A[i1][1]["t"] if i1 < len(A) else A[-1][1]["t"], 2),
                           caption=" ".join(x[1]["w"] for x in A[i1:i2]), heard=" ".join(x[1]["w"] for x in B[j1:j2])))
d = np.array(drift)
report["transcript"] = dict(caption_words=len(A), asr_words=len(B), matched=int(len(d)),
                            word_accuracy=round(len(d) / max(1, len(A)), 4),
                            drift_ms=dict(median=round(float(np.median(d)) * 1000), p95_abs=round(float(np.percentile(np.abs(d), 95)) * 1000),
                                          max_abs=round(float(np.abs(d).max()) * 1000)),
                            differences=errors, asr_text=" ".join(w["w"] for w in asr))

# 4 frame at every cut --------------------------------------------------------------------------------
det = cv2.FaceDetectorYN.create(str(KIT["kit_dir"].parent / "assets/models/face_detection_yunet_2023mar.onnx"), "", (W, H), 0.6, 0.3, 20)
cuts, f = [], 0
segs_p = props["segments"]
mid_transition = []
for k, s in enumerate(segs_p):
    prev = plan["segments"][k - 1] if k else None
    if prev and prev["transition"]:  # judge the settled frame after the slide; log the mid-slide frame separately
        mid_transition.append(plan["segments"][k]["f0"])
        cuts.append((k, plan["segments"][k]["f0"] + prev["tail"] + 2))
    else:
        cuts.append((k, plan["segments"][k]["f0"] + 2))
ink_by_frame = []
for c in props["captions"]:
    ink_by_frame.append((c["from"], c["from"] + c["frames"], c["words"]))
rows, thumbs = [], []
font = ImageFont.truetype(str(KIT["remokit_dir"].parent / "assets/fonts/JetBrainsMono[wght].ttf"), 26)
for k, fno in cuts:
    t = fno / FPS
    png = out / f"cut{k:02d}.png"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.4f}", "-i", str(final), "-frames:v", "1", str(png)], check=True)
    img = cv2.imread(str(png))
    _, fs = det.detect(img)
    fs = [] if fs is None else [r[:4].tolist() for r in fs]
    face = max(fs, key=lambda r: r[2] * r[3]) if fs else None
    # caption ink active on this frame (page start <= t)
    ink = None
    for a, b, ws in ink_by_frame:
        if a <= fno < b:
            lt = (fno - a) / FPS
            act = [w for w in ws if w["t"] - 0.04 <= lt]
            if act:
                pg = act[-1]["page"]; pw = [w for w in ws if w["page"] == pg]
                ink = [min(w["ink"][0] for w in pw), min(w["ink"][1] for w in pw), max(w["ink"][2] for w in pw), max(w["ink"][3] for w in pw)]
    ok_face = face is not None and face[0] >= 0 and face[1] >= 0 and face[0] + face[2] <= W and face[1] + face[3] <= H
    clear = face is None or ink is None or face[1] + face[3] < ink[1]
    in_safe = ink is None or (ink[0] >= SAFE["left"] and ink[2] <= W - SAFE["right"] and ink[1] >= SAFE["top"] and ink[3] <= H - SAFE["bottom"])
    rows.append(dict(seg=k, frame=fno, t=round(t, 2), faces=len(fs), face=[round(v) for v in face] if face else None,
                     face_in_frame=ok_face, caption_clear_of_face=clear, caption_ink=ink, caption_in_safe_zone=in_safe,
                     scale=plan["segments"][k]["scale"], who=plan["segments"][k]["who"]))
    im = Image.open(png).convert("RGB"); dr = ImageDraw.Draw(im, "RGBA")
    dr.rectangle([0, 0, W, SAFE["top"]], fill=(255, 0, 0, 60)); dr.rectangle([0, H - SAFE["bottom"], W, H], fill=(255, 0, 0, 60))
    dr.rectangle([W - SAFE["right"], 0, W, H], fill=(255, 0, 0, 60)); dr.rectangle([0, 0, SAFE["left"], H], fill=(255, 0, 0, 60))
    if face: dr.rectangle([face[0], face[1], face[0] + face[2], face[1] + face[3]], outline=(0, 255, 0, 255), width=6)
    if ink: dr.rectangle(ink, outline=(0, 200, 255, 255), width=5)
    ok = ok_face and clear and in_safe and len(fs) == 1
    dr.rectangle([0, 0, W, 64], fill=(0, 0, 0, 200))
    dr.text((14, 16), f"seg{k:02d} {t:6.2f}s x{plan['segments'][k]['scale']:.2f} {plan['segments'][k]['who']} {'OK' if ok else 'CHECK'}", fill=(0, 255, 0) if ok else (255, 80, 80), font=font)
    thumbs.append(im.resize((270, 480), Image.LANCZOS))
cols = 9
sheet = Image.new("RGB", (cols * 270, ((len(thumbs) + cols - 1) // cols) * 480), (16, 16, 16))
for i, th in enumerate(thumbs):
    sheet.paste(th, ((i % cols) * 270, (i // cols) * 480))
sheet.save(out / "contact_sheet_cuts.jpg", quality=90)
report["frames"] = rows
report["mid_transition_frames_not_judged"] = mid_transition

# 5 side-by-side vs an approved cold-intro render ------------------------------------------------------
ref_png = out / "ref_coldintro.png"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(ref_t), "-i", str(ref), "-frames:v", "1", str(ref_png)], check=True)
tsel = C["qc_style_frame_s"]
mine = out / "style_short.png"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(tsel), "-i", str(final), "-frames:v", "1", str(mine)], check=True)
r = Image.open(ref_png).convert("RGB"); s = Image.open(mine).convert("RGB")
hh = 1080
r = r.resize((round(r.width * hh / r.height), hh), Image.LANCZOS); s = s.resize((round(s.width * hh / s.height), hh), Image.LANCZOS)
sbs = Image.new("RGB", (r.width + s.width + 30, hh + 70), (12, 12, 12)); sbs.paste(r, (0, 70)); sbs.paste(s, (r.width + 30, 70))
dd = ImageDraw.Draw(sbs)
dd.text((16, 20), f"APPROVED COLD INTRO: {ref.name} @ {ref_t:.1f}s", fill=(255, 255, 255), font=font)
dd.text((r.width + 46, 20), f"THIS SHORT @ {tsel:.1f}s", fill=(255, 255, 255), font=font)
sbs.save(out / "side_by_side_caption_style.jpg", quality=92)

(out / "qc_report.json").write_text(json.dumps(report, indent=1), encoding="utf-8")
bad = [x for x in rows if not (x["face_in_frame"] and x["caption_clear_of_face"] and x["caption_in_safe_zone"] and x["faces"] == 1)]
print(json.dumps(dict(loudness=report["loudness"], transcript={k: v for k, v in report["transcript"].items() if k != "asr_text"},
                      frames_checked=len(rows), frames_flagged=bad), indent=1))
