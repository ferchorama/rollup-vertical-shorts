"""setup_env.py: one cross-platform setup for rollup-vertical-shorts (setup.ps1 / setup.sh call this).

    python scripts/setup_env.py [--work DIR] [--gpu] [--no-siblings]

1. checks node / npm / ffmpeg / ffprobe / git and says how to get what is missing
2. makes DIR/.venv (default: the folder you run it from, never the skill folder) and installs
   requirements.txt into it, plus requirements-gpu.txt with --gpu (CUDA wheels if nvidia-smi works)
3. records where your skills live in ~/.rollup-local.json ("skills_home"), so copies of scripts/
   inside a project still find rollup-cold-intro and rollup-cold-intro-remotion
4. clones those two sibling skills next to this one if they are missing (skip: --no-siblings)
5. runs doctor.py with the new venv
Nothing here names a path on any particular computer.
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SKILL = HERE.parent
sys.path.insert(0, str(HERE))
import siblings  # noqa: E402

HINT = {"darwin": "brew install node ffmpeg git", "linux": "sudo apt install nodejs npm ffmpeg git",
        "win32": "winget install OpenJS.NodeJS Gyan.FFmpeg Git.Git"}


def run(cmd: list[str]) -> None:
    print("    $", " ".join(cmd), flush=True)
    subprocess.run(cmd, check=True)


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default=os.getcwd())
    ap.add_argument("--gpu", action="store_true", help="also install torch + torchaudio")
    ap.add_argument("--no-siblings", action="store_true")
    a = ap.parse_args()
    work = Path(a.work).resolve()

    print("==> tools")
    missing = [c for c in ("node", "npm", "ffmpeg", "ffprobe", "git") if not shutil.which(c)]
    for c in ("node", "npm", "ffmpeg", "ffprobe", "git"):
        print(f"    {c:8s}", shutil.which(c) or "MISSING")
    if missing:
        print(f"    install with: {HINT.get(sys.platform, HINT['linux'])}")

    print(f"\n==> .venv in {work}")
    venv = work / ".venv"
    uv = shutil.which("uv")
    if not venv.exists():
        run([uv, "venv", str(venv)] if uv else [sys.executable, "-m", "venv", str(venv)])
    vpy = venv / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
    pip = [uv, "pip", "install", "--python", str(vpy)] if uv else [str(vpy), "-m", "pip", "install"]
    run(pip + ["-r", str(SKILL / "requirements.txt")])
    if a.gpu:
        cuda = shutil.which("nvidia-smi") and subprocess.run(["nvidia-smi"], capture_output=True).returncode == 0
        idx = "https://download.pytorch.org/whl/" + ("cu128" if cuda else "cpu")
        print(f"    torch wheels: {'CUDA' if cuda else 'CPU'}")
        run(pip + ["-r", str(SKILL / "requirements-gpu.txt"), "--index-url", idx])

    print("\n==> skills home")
    cfg = Path.home() / ".rollup-local.json"
    data = siblings._read(cfg)
    data["skills_home"] = str(SKILL.parent)
    cfg.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    print(f"    {cfg}: skills_home = {SKILL.parent}")

    if not a.no_siblings and shutil.which("git"):
        print("\n==> sibling skills")
        for key, (name, _env, marker, url) in siblings.KITS.items():
            dest = SKILL.parent / name
            if siblings._scripts(dest, marker):
                print(f"    {name}: present")
            elif dest.exists():
                print(f"    {name}: {dest} exists but has no {marker}; left alone")
            else:
                run(["git", "clone", "--depth", "1", url, str(dest)])

    print()
    subprocess.run([str(vpy), str(HERE / "doctor.py")])
    print(f"\nsetup: run the skill's scripts with {vpy}")


if __name__ == "__main__":
    main()
