"""Gate: check a planned short against the user's standing rules that can be checked from short.json + props.json
(+ plan_log.txt). Run after plan.py and before rendering; exit code 1 on any FAIL.
usage: rules_check.py SHORT_DIR
Rules covered (see SKILL.md "0b. Rule register"):
  R-open     the short opens on a person: no graphic in the first 1.0 s
  R-cap      every graphic <= 4.0 s (+3 frames allowed only when a cutaway was snapped onto a cut)
  R-reuse    no graphic type used twice in one video
  R-beats    every beat lands inside its graphic's window, with >= 0.6 s left to read (beats used to switch parts
             off on purpose can be listed in short.json mg "late_beats_ok": [...])
  R-snap     every full-frame cutaway starts/ends ON a picture cut or >= 1.0 s (end) / 0.5 s (start) away from one
  R-gap      graphics never overlap; the speaker is visible >= 0.5 s between two graphics
  R-centre   band graphics are centred in the frame (cx 540) and fully inside it
  R-music    music disabled; R-trans no transitions
  R-voice    plan_log has no 'WARN cutaway'"""
import json, re, sys
from pathlib import Path

d = Path(sys.argv[1])
S = json.loads((d / "short.json").read_text(encoding="utf-8"))
P = json.loads((d / "props.json").read_text(encoding="utf-8"))
fps = P["fps"]
cut = set(S.get("cutaway_types", []))
fails, warns = [], []
F = lambda r, msg: fails.append(f"FAIL {r:9s} {msg}")
Wn = lambda r, msg: warns.append(f"warn {r:9s} {msg}")

bounds, acc = [], 0
for g in P["segments"]:
    acc += g["frames"]; bounds.append(acc)
total = P["durationInFrames"]
inner = [b for b in bounds[:-1]]                       # real picture cuts (the end of the video is not a cut)

mgs = sorted(P["mgs"], key=lambda m: m["from"])
if mgs and mgs[0]["from"] < fps:
    F("R-open", f"first graphic '{mgs[0]['type']}' starts at {mgs[0]['from'] / fps:.2f}s; open on the speaker")

types = [m["type"] for m in mgs]
for t in sorted({t for t in types if types.count(t) > 1}):
    F("R-reuse", f"graphic type '{t}' used {types.count(t)}x")

for m in mgs:
    f0, n = m["from"], m["frames"]
    f1 = f0 + n
    is_cut = m["type"] in cut
    snapped = is_cut and (f0 in inner or f1 in inner)
    if n > 4 * fps + (3 if snapped else 0):
        F("R-cap", f"{m['type']} lasts {n / fps:.2f}s")
    ok_late = set(next((x.get("late_beats_ok", []) for x in S["mgs"] if x["type"] == m["type"]), []))
    for k, b in m.get("beats", {}).items():
        if k in ok_late:
            continue
        if b < -0.05:
            Wn("R-beats", f"{m['type']}.{k} = {b:.2f}s: happened before the graphic (frame 0 shows the end state)")
        elif b > n / fps - 0.6:
            F("R-beats", f"{m['type']}.{k} = {b:.2f}s but the graphic ends at {n / fps:.2f}s: never (or barely) seen")
    if is_cut:
        nxt = min([c for c in inner if c >= f1], default=None)
        prv = max([c for c in inner if c <= f0], default=None)
        if nxt is not None and 0 < nxt - f1 < fps:
            F("R-snap", f"{m['type']} ends {(nxt - f1) / fps:.2f}s before a cut (speaker flash + jump cut)")
        if prv is not None and 0 < f0 - prv < fps / 2:
            F("R-snap", f"{m['type']} starts {(f0 - prv) / fps:.2f}s after a cut (speaker flash)")
    else:
        cx = m.get("cx", 540)
        half = 500 * (m.get("h") or 240) / 240
        if abs(cx - P["width"] / 2) > 2:
            F("R-centre", f"band {m['type']} centred at x {cx}, frame centre is {P['width'] // 2}")
        if cx - half < 0 or cx + half > P["width"]:
            F("R-centre", f"band {m['type']} spills out of the frame ({cx - half:.0f}..{cx + half:.0f})")

for a, b in zip(mgs, mgs[1:]):
    gap = b["from"] - (a["from"] + a["frames"])
    if gap < 0:
        F("R-gap", f"{a['type']} overlaps {b['type']}")
    elif gap < fps / 2:
        Wn("R-gap", f"only {gap / fps:.2f}s of speaker between {a['type']} and {b['type']}")

if S.get("music", {}).get("enabled", False):
    F("R-music", "music is enabled (user: no music)")
if S.get("max_transitions", 0) != 0:
    F("R-trans", f"max_transitions = {S.get('max_transitions')} (user: plain cuts only)")
log = d / "plan_log.txt"
if log.exists():
    for line in log.read_text(encoding="utf-8", errors="replace").splitlines():
        if "WARN cutaway" in line:
            F("R-snap", line.strip())
        if re.search(r"transition|blinds ->", line) and "-> blinds" in line:
            F("R-trans", line.strip())

for x in warns + fails:
    print(x)
print(f"{d.name}: {len(fails)} fail(s), {len(warns)} warning(s)")
sys.exit(1 if fails else 0)
