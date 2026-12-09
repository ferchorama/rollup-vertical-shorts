"""Render every picture segment to a 1080x1920 plate: CUDA decode -> static crop -> Real-ESRGAN x4
(the kit's upscale.process_shot, fp16 on CUDA) -> area resize -> h264_nvenc. usage: plates.py short.json [--only K,K]"""
import json, subprocess, sys, time
from pathlib import Path
cfg = Path(sys.argv[1]).resolve(); C = json.loads(cfg.read_text(encoding="utf-8")); HERE = cfg.parent
sys.path.insert(0, str(Path(__file__).resolve().parent)); import siblings
siblings.use(C, HERE, "kit_dir")
import upscale  # the kit's Real-ESRGAN path, unchanged
plan = json.loads((HERE / "plan.json").read_text(encoding="utf-8"))
only = set(int(x) for x in sys.argv[3].split(",")) if len(sys.argv) > 3 else None
pub = Path(C["remotion_public"]); FPS = C["fps"]
model, dev = upscale.load_model(Path(C["upscale_weights"]), upscale.DENOISE, "cuda")
ENC = ["-c:v", "h264_nvenc", "-preset", "p6", "-tune", "hq", "-rc", "constqp", "-qp", "15", "-pix_fmt", "yuv420p",
       "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-g", "15"]
t_all = time.time()
for k, s in enumerate(plan["segments"]):
    if only and k not in only: continue
    dst = pub / s["file"]
    n = s["head"] + s["frames"] + s["tail"]
    t0 = s["src0"] - s["head"] / FPS
    x, y, w, h = s["crop"]
    job = dict(ff="ffmpeg", before=["-hwaccel", "cuda", "-ss", f"{t0:.4f}"], src=C["src"], after=[], U=(x, y, w, h),
               out_wh=(C["width"], C["height"]), n=n, fps=FPS, vf="format=yuv420p", enc=ENC, dst=str(dst))
    upscale.process_shot(job, model=model, device=dev)
    if s.get("freeze"):  # hold the last frame under the music ring-out (the source cuts away right after the last word)
        tmp = dst.with_suffix(".tmp.mp4"); dst.rename(tmp)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-vf", f"tpad=stop_mode=clone:stop={s['freeze']}",
                        *ENC, str(dst)], check=True); tmp.unlink()
    got = int(subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-select_streams", "v:0", "-show_entries",
                              "stream=nb_read_frames", "-of", "csv=p=0", str(dst)], capture_output=True, text=True).stdout.strip())
    want = n + s.get("freeze", 0)
    print(f"seg{k:02d} {dst.name}: {got}/{want} frames{'' if got == want else '  <-- MISMATCH'}", flush=True)
print(f"all plates in {time.time() - t_all:.0f}s")
