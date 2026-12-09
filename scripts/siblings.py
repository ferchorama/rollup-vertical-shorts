"""Find the two sibling skills this one builds on, on any computer.

    rollup-cold-intro           introkit.py, upscale.py, face model    (config key "kit_dir")
    rollup-cold-intro-remotion  remokit.py, fonts                       (config key "remokit_dir")

Each is looked for, in order:
  1. env var ROLLUP_COLD_INTRO / ROLLUP_COLD_INTRO_REMOTION (the skill folder or its scripts/)
  2. the short.json value, read relative to short.json, then to this skill's folder
  3. "kit_dir" / "remokit_dir" in this skill's .rollup-local.json (never committed)
  4. a folder of that name next to this skill (the usual clone layout)
  5. a folder of that name in "skills_home" from ~/.rollup-local.json (setup writes it,
     so copies of scripts/ inside a project folder still find the skills)
and must contain its marker file. Otherwise it stops and says how to get it.
"""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
KITS = {
    "kit_dir": ("rollup-cold-intro", "ROLLUP_COLD_INTRO", "introkit.py",
                "https://github.com/ferchorama/rollup-intro-skill"),
    "remokit_dir": ("rollup-cold-intro-remotion", "ROLLUP_COLD_INTRO_REMOTION", "remokit.py",
                    "https://github.com/ferchorama/rollup-cold-intro-remotion"),
}


def _read(p: Path) -> dict:
    try:
        return json.loads(p.read_text(encoding="utf-8"))
    except (FileNotFoundError, ValueError):
        return {}


def _local() -> dict:
    return _read(SKILL / ".rollup-local.json")


def skills_home() -> Path | None:
    v = os.environ.get("ROLLUP_SKILLS_HOME") or _read(Path.home() / ".rollup-local.json").get("skills_home")
    return Path(v) if v else None


def _scripts(p: Path, marker: str) -> Path | None:
    for d in (p, p / "scripts"):
        if (d / marker).is_file():
            return d.resolve()
    return None


def find(key: str, C: dict | None = None, cfg_dir: Path | None = None) -> Path:
    name, env, marker, url = KITS[key]
    tried: list[str] = []
    cands: list[Path] = []
    if os.environ.get(env):
        cands.append(Path(os.environ[env]))
    if C and C.get(key):
        v = Path(C[key])
        cands += [v] if v.is_absolute() else [b / v for b in (cfg_dir, SKILL) if b]
    if _local().get(key):
        cands.append(Path(_local()[key]))
    cands.append(SKILL.parent / name)
    if skills_home():
        cands.append(skills_home() / name)
    for c in cands:
        hit = _scripts(c, marker)
        if hit:
            return hit
        tried.append(str(c))
    sys.exit(f"[{SKILL.name}] cannot find the {name} skill (needs {marker}). Tried:\n  " + "\n  ".join(tried)
             + f"\nFix: clone it next to this skill  ->  git clone {url} \"{SKILL.parent / name}\"\n"
             f"     or set {env} to where it is (or run this skill's setup, which records where your skills live).")


def use(C: dict, cfg_dir: Path, *keys: str) -> dict[str, Path]:
    """Resolve the kits and put their scripts/ on sys.path (first key first)."""
    got = {k: find(k, C, cfg_dir) for k in keys}
    sys.path[:0] = [str(got[k]) for k in keys]
    return got
