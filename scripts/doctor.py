"""doctor.py: can this machine build a vertical short?   python scripts/doctor.py

One line per dependency, the fix under anything missing; exits 1 if a required one is absent.
Optional ones (warn) only block the script named beside them.
"""
from __future__ import annotations

import importlib
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
OK, WARN, BAD = "ok  ", "warn", "FAIL"
rows: list[tuple[str, str, str, str]] = []


def tool(name, fix, need=True):
    p = shutil.which(name)
    rows.append((OK if p else (BAD if need else WARN), name, p or "missing", fix))
    return p


def mod(name, pip, need=True, why=""):
    try:
        m = importlib.import_module(name)
        rows.append((OK, name, getattr(m, "__version__", "importable"), ""))
    except Exception:
        rows.append((BAD if need else WARN, name, "not importable" + (f" ({why})" if why else ""), f"pip install {pip}  (or run setup)"))


def main() -> None:
    v = sys.version_info
    rows.append((OK if v >= (3, 10) else BAD, "python", f"{v.major}.{v.minor}.{v.micro}", "Python 3.10+"))
    tool("node", "install Node >= 20: https://nodejs.org")
    tool("npm", "ships with Node")
    ff = tool("ffmpeg", "install ffmpeg and put it on PATH")
    tool("ffprobe", "ships with ffmpeg")
    if ff:
        enc = subprocess.run([ff, "-hide_banner", "-encoders"], capture_output=True, text=True).stdout
        rows.append((OK if "h264_nvenc" in enc else WARN, "h264_nvenc", "available" if "h264_nvenc" in enc else
                     "missing (plates.py encodes with NVENC)", "an NVIDIA GPU + an ffmpeg build with nvenc"))
    for name, pip, why in [("numpy", "numpy", ""), ("cv2", "opencv-python-headless", ""), ("PIL", "pillow", ""),
                           ("soundfile", "soundfile", ""), ("faster_whisper", "faster-whisper", "")]:
        mod(name, pip)
    mod("torch", "-r requirements-gpu.txt", need=False, why="align.py, caption_words.py, ctc.py, plates.py")
    mod("torchaudio", "-r requirements-gpu.txt", need=False, why="ctc.py, align.py")

    import earshot_sfx
    try:
        rows.append((OK, "earshot", earshot_sfx.earshot_bin(), ""))
    except SystemExit as e:
        rows.append((WARN, "earshot", "missing (earshot_sfx.py; the shipped takes in assets/sfx still work)", str(e)))

    import siblings
    for key, (name, env, marker, url) in siblings.KITS.items():
        try:
            rows.append((OK, name, str(siblings.find(key)), ""))
        except SystemExit as e:
            rows.append((BAD, name, "missing", str(e).splitlines()[-2].strip()))

    w = max(len(r[1]) for r in rows)
    bad = 0
    for state, name, found, fix in rows:
        print(f"[{state}] {name:<{w}}  {found}")
        if state != OK and fix:
            print(f"       -> {fix}")
        bad += state == BAD
    print("\ndoctor:", f"{bad} blocking problem(s)." if bad else "ready.")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
