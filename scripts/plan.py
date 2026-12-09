"""plan.py -- vertical short planner.

EDL (timeline + source times) + YuNet face tracks + force-aligned caption words + music beat grid
  -> picture segments (static face-centred crop each, 100 % / 115 % alternating, hard cuts),
     slide transitions (head / tail handles nudged onto the beat, never across a source camera cut),
     music loop plan (downbeat-aligned splice, final hit after the last word),
     caption layout solved by remokit.Layout (the cold-intro solver, unchanged) at 1080x1920,
     info cards (every string checked against the transcript), Remotion props.json.

usage: plan.py short.json
"""
from __future__ import annotations

import json
import math
import re
import sys
from pathlib import Path

import numpy as np

cfg_path = Path(sys.argv[1]).resolve()
C = json.loads(cfg_path.read_text(encoding="utf-8"))
HERE = cfg_path.parent
sys.path.insert(0, str(Path(__file__).resolve().parent)); import siblings  # noqa: E402
KIT = siblings.use(C, HERE, "remokit_dir", "kit_dir")
import remokit  # noqa: E402  (cold-intro Remotion edition: Layout + scrim maths)

FPS, W, H = C["fps"], C["width"], C["height"]
SW, SH = C["src_w"], C["src_h"]
edl = json.loads((HERE / C["edl"]).read_text(encoding="utf-8"))
FACE_FILES = [json.loads((HERE / f).read_text()) for f in (C["faces"] if isinstance(C["faces"], list) else [C["faces"]])]
words = json.loads((HERE / C["words"]).read_text(encoding="utf-8"))
pieces = edl["pieces"]
cam_cuts = sorted({c for ff in FACE_FILES for c in ff["cuts"]})


def fr(t: float) -> int:
    return int(round(t * FPS))


# ------------------------------------------------------------------ 1. picture segments
segs = []
# User (2026-12-04, C07): "there are too many cuts in mustafa's speech". A cut is only worth it when it removes something
# audible (stammer, filler, long hesitation). Pieces that are CONTINUOUS in the source (piece.src_in == previous src_out,
# same speaker) are one shot: no cut, no punch-in change at their boundary. Close a silent/breath gap in edl_spec by
# setting the next piece's "in" to the previous "out" and it plays as one shot.
runs = []
for pi, p in enumerate(pieces):
    if runs:
        q = pieces[runs[-1][-1]]
        if q["who"] == p["who"] and abs(p["src_in"] - (q["src_in"] + q["t_out"] - q["t_in"])) < 1.5 / FPS and abs(p["t_in"] - q["t_out"]) < 1.5 / FPS:
            runs[-1].append(pi)
            continue
    runs.append([pi])
def piece_at(t, run):
    # sample half a frame in: a rounded frame boundary can sit a hair before the piece's t_in
    return next((i for i in run if pieces[i]["t_in"] - 1e-6 <= t < pieces[i]["t_out"] + 1e-6), run[-1])
for run in runs:
    first, last = pieces[run[0]], pieces[run[-1]]
    f0, f1 = fr(first["t_in"]), fr(last["t_out"])
    splits = [f0, f1]
    if (f1 - f0) / FPS > C["split_over_s"]:  # punch-in inside a long shot, on a word gap near the middle
        pw = [w for w in words if w["piece"] in run]
        gaps = [((a["e"] + b["t"]) / 2) for a, b in zip(pw, pw[1:])]
        mid = (first["t_in"] + last["t_out"]) / 2
        if gaps:
            g = min(gaps, key=lambda x: abs(x - mid))
            if fr(g) - f0 > 1.2 * FPS and f1 - fr(g) > 1.2 * FPS:
                splits = [f0, fr(g), f1]
    for a, b in zip(splits, splits[1:]):
        pi = piece_at((a + 0.5) / FPS, run)
        p = pieces[pi]
        src0 = p["src_in"] + (a / FPS - p["t_in"])
        segs.append(dict(piece=pi, who=p["who"], f0=a, f1=b, frames=b - a, src0=src0, head=0, tail=0, transition=0,
                         split=len(splits) > 2 and a != splits[0], run=run))

# ------------------------------------------------------------------ 2. music grid + loop plan (optional)
# music off (user, 2026-12-04: "Remove background music"): no beat grid, the short ends end_tail_s after the last word,
# transitions split their handles evenly.
MUSIC = C.get("music", {}).get("enabled", True)
host_idx = [i for i, p in enumerate(pieces) if p["who"] != "guest"]
T1 = pieces[1]["t_in"]; S_END = pieces[-1]["t_out"]
T2 = pieces[host_idx[0]]["t_in"] if host_idx else None
T3 = pieces[host_idx[-1] + 1]["t_in"] if host_idx and host_idx[-1] + 1 < len(pieces) else None
if not MUSIC:
    MP = None
    end_t = S_END + C.get("end_tail_s", 0.8)
    total_frames = fr(end_t)
    CB = np.array([])
else:
    ma = json.loads((HERE / C["music"]["analysis"]).read_text())[C["music"]["key"]]
    bars = np.array(ma["bars"]); ibi = ma["ibi_median"]
    beats_cue = np.array(sorted({round(b + m * ibi, 4) for b in bars for m in range(4)}))
    HIT = C["music"]["hit"]
    T1 = pieces[1]["t_in"]
    host_idx = [i for i, p in enumerate(pieces) if p["who"] != "guest"]
    T2 = pieces[host_idx[0]]["t_in"]
    T3 = pieces[host_idx[-1] + 1]["t_in"]
    S_END = pieces[-1]["t_out"]
    CUT_T = np.array([p["t_in"] for p in pieces[1:]])   # loop splices must land on a picture cut (a downbeat on a cut)
    NJ = C["music"].get("jumps", 1)


    def plan_music():
        """cue = [o, x1) + [y1, x2) + ... + [yN, hit]; every jump x->y is bar->bar (downbeat to downbeat), lands within
        0.12 s of a picture cut, plays >= 6 s per pass, and the final hit falls 0.05-0.75 s after the last word."""
        best = None
        def rec(o, t_clip, cue_pos, jumps, score):
            nonlocal best
            if len(jumps) == NJ:
                hit = t_clip + HIT - cue_pos
                gap = hit - S_END
                if 0.05 <= gap <= 0.75:
                    sc = score + abs(gap - 0.25)
                    if best is None or sc < best[0]:
                        best = (sc, dict(offset=round(o, 4), jumps=jumps, hit_at=round(float(hit), 4)))
                return
            for x in bars:
                if x - cue_pos < 6.0:
                    continue
                J = t_clip + x - cue_pos
                err = np.abs(CUT_T - J).min()
                if err > 0.12 or J > S_END - 3:
                    continue
                for y in bars:
                    if y < 1.6 or y >= x - 6:
                        continue
                    rec(o, J, y, jumps + [dict(at=round(float(J), 4), cue_from=round(float(x), 4), cue_to=round(float(y), 4))], score + err * 2)
        for o in [b - T1 for b in beats_cue if 0 <= b - T1 <= 3.5]:
            rec(round(float(o), 4), 0.0, float(o), [], 0.0)
        return best


    best = plan_music()
    if not best:
        sys.exit("no music plan fits: relax constraints")
    MP = best[1]
    end_t = MP["hit_at"] + C["music"]["ring_s"]
    total_frames = fr(end_t)


    def clip_beats() -> np.ndarray:
        out, pos, t = [], MP["offset"], 0.0
        for j in MP["jumps"] + [dict(at=None, cue_from=beats_cue[-1] + 1, cue_to=None)]:
            seg = beats_cue[(beats_cue >= pos - 1e-3) & (beats_cue < j["cue_from"] - 1e-3)]
            out.append(seg - pos + t)
            if j["at"] is None:
                break
            t, pos = j["at"], j["cue_to"]
        return np.concatenate(out)


    CB = clip_beats()

# ------------------------------------------------------------------ 3. transitions on the beat
def cam_after(t):
    return min([c for c in cam_cuts if c > t] + [1e9])


def cam_before(t):
    return max([c for c in cam_cuts if c <= t] + [-1e9])


trans_into = set()
for k in range(1, len(segs)):
    a, b = segs[k - 1], segs[k]
    boundary = pieces[a["piece"]]["who"] != pieces[b["piece"]]["who"] or (pieces[a["piece"]].get("role") == "hook" and pieces[b["piece"]].get("role") != "hook")
    if boundary and not b["split"]:
        trans_into.add(k)
# user, 2026-12-04: "reduce the number of transitions, more plain cuts" -> only the return from a host to the guest
# may carry a transition, and at most max_transitions of those; everything else is a plain cut
if C.get("transition_only_return_to_guest", False):
    trans_into = {k for k in trans_into if segs[k - 1]["who"] != "guest" and segs[k]["who"] == "guest"}
trans_into = set(sorted(trans_into)[:C.get("max_transitions", 99)])
N = C["transition_frames"]
for k in sorted(trans_into):
    a, b = segs[k - 1], segs[k]
    a_src_end = a["src0"] + a["frames"] / FPS
    max_tail = int(math.floor((cam_after(a_src_end - 1e-3) - a_src_end) * FPS)) - 1
    max_head = int(math.floor((b["src0"] - cam_before(b["src0"] + 1e-3)) * FPS)) - 1
    cut = b["f0"] / FPS
    beat = CB[np.argmin(np.abs(CB - cut))] if len(CB) else cut
    d = int(round((beat - cut) * FPS))           # want midpoint = cut + (tail - head) / 2 on the beat
    tail = int(round(N / 2 + d)); tail = max(0, min(N, tail))
    head = N - tail
    if tail > max_tail:
        tail = max(0, max_tail); head = N - tail
    if head > max_head:
        head = max(0, max_head); tail = N - head
    if tail > max_tail or head < 0:
        print(f"[plan] WARN transition into seg {k}: not enough handle (tail<={max_tail}, head<={max_head}); hard cut")
        continue
    mid = cut + (tail - head) / 2 / FPS
    if len(CB) and abs(mid - beat) > C.get("max_beat_err_s", 9):
        print(f"[plan] transition into seg {k}: handles only reach {abs(mid - beat) * 1000:.0f} ms off the beat; hard cut")
        continue
    a["tail"], b["head"], a["transition"] = tail, head, N
    a["transition_mid"] = round(mid, 3); a["beat_err_ms"] = round((mid - beat) * 1000)

# ------------------------------------------------------------------ 4. static crop per segment (face detection, no tracking)
def faces_in(t0, t1, who):
    out = []
    frames = [f for ff in FACE_FILES for f in ff["frames"] if t0 - 1e-3 <= f["t"] < t1 - 0.5 / FPS]   # half-open: the frame AT t1 belongs to the next segment (often a camera cut)
    for f in frames:
        fs = f["faces"]
        if not fs:
            continue
        if who == "guest":
            c = min(fs, key=lambda r: abs(r[0] + r[2] / 2 - SW / 2))
        elif who == "hostR":  # the right-hand face of the hosts' two-shot (active speaker by mouth motion)
            c = max(fs, key=lambda r: r[0] + r[2] / 2)
        else:  # hostL: the left-hand face of the hosts' two-shot
            c = min(fs, key=lambda r: r[0] + r[2] / 2)
        out.append(c)
    return np.array(out)


scale_seq = C["scales"]
for k, s in enumerate(segs):
    sq = C.get("scales_by_who", {}).get(s["who"], scale_seq)   # wide two-shot hosts sit low: never 100 %, or the chin eats the graphics band
    s["scale"] = pieces[s["piece"]].get("scale", sq[k % len(sq)])   # per-piece override (EDL "scale"): a forward lean at 100 % can eat the band
    t0 = s["src0"] - s["head"] / FPS
    t1 = s["src0"] + (s["frames"] + s["tail"]) / FPS
    fb = faces_in(t0, t1, s["who"])
    if len(fb) == 0:
        sys.exit(f"[plan] no face in seg {k}")
    cx = float(np.median(fb[:, 0] + fb[:, 2] / 2)); cy = float(np.median(fb[:, 1] + fb[:, 3] / 2))
    fw = float(np.median(fb[:, 2]))
    ch = SH / s["scale"]; cw = ch * W / H
    cw, ch = int(round(cw / 2) * 2), int(round(ch / 2) * 2)
    x = min(max(0, cx - cw / 2), SW - cw)
    y = min(max(0, cy - C["face_y_frac"] * ch), SH - ch)
    s["crop"] = [int(round(x)), int(round(y)), cw, ch]
    # drift check: every sampled face must sit inside the crop with its full width
    lo = (fb[:, 0] - x).min(); hi = (x + cw - (fb[:, 0] + fb[:, 2])).max()
    inside = ((fb[:, 0] >= x) & (fb[:, 0] + fb[:, 2] <= x + cw)).mean()
    off = np.abs((fb[:, 0] + fb[:, 2] / 2) - (x + cw / 2)).max() / cw
    chin = float((fb[:, 1] + fb[:, 3]).max())                       # LOWEST face edge (source px) seen in the segment: a lean must not reach the band
    s["face"] = dict(cx=round(cx, 1), cy=round(cy, 1), w=round(fw, 1), inside=round(float(inside), 3), max_off=round(float(off), 3),
                     chin_out=round((chin - y) * H / ch))              # ... in output px
    if inside < 1.0 or off > C["recenter_over"]:
        print(f"[plan] WARN seg {k}: face drifts (inside {inside:.2f}, off {off:.2f}) -> split for a re-centre cut")

# ------------------------------------------------------------------ 5. captions (cold-intro components, layout by remokit.Layout)
STRIP = re.compile(r"[.,;:!]+$")
GOLD = [g.lower() for g in C["gold"]]


def disp(w):
    return STRIP.sub("", w)


lay = remokit.Layout(None, dict(width=2 * C["safe"]["center_x"], caption_size_anton=C["caption_size_anton"],
                                caption_size_playfair=C["caption_size_playfair"], caption_capitalise=True))
MAXW = C["safe"]["maxw"]
cap_words, kinds = {}, {}
for pi, p in enumerate(pieces):
    pw = [w for w in words if w["piece"] == pi]
    kinds[pi] = "anton" if p.get("voice", p["who"]) == "guest" else "playfair"
    cap_words[str(pi)] = [dict(w=disp(w["w"]), t=round(w["t"] - p["t_in"], 3), e=round(w["e"] - p["t_in"], 3)) for w in pw]
# rule 050: ONE claim size for the whole short, the largest at which every single word fits maxw
claim = lay.fit_claim_size([dict(i=pi, kind="clip", maxw=MAXW, lines=[dict(kind=kinds[pi], words=list(range(len(wl))))])
                            for pi, wl in ((int(k), v) for k, v in cap_words.items())], cap_words)


def rows(kind, ws):
    """rows this page would take, measured with remokit's own tokeniser + balanced wrap"""
    size = lay.size[kind] or 88
    toks = [lay.tok(kind, size, w.upper() if remokit.THEME[kind]["upper"] else w, MAXW) for w in ws]
    return len(lay.wrap(toks, MAXW))


cap_shots = []
for pi, p in enumerate(pieces):
    pw = [w for w in words if w["piece"] == pi]
    wl, kind = cap_words[str(pi)], kinds[pi]
    lines, page, cur = [], 0, []
    # pages: grow while the page stays <= max_rows rows and <= max_words words; always break after
    # sentence punctuation or before a > 0.3 s pause (the reader's eye resets with the voice)
    for j, w in enumerate(pw):
        cur.append(j)
        nxt = pw[j + 1] if j + 1 < len(pw) else None
        brk = (nxt is None or len(cur) >= C["page_max_words"] or re.search(r"[.,?!]$", w["w"])
               or nxt["t"] - w["e"] > 0.3
               or rows(kind, [wl[i]["w"] for i in cur] + [wl[j + 1]["w"]]) > C["page_max_rows"])
        if brk:
            gold = [i for i in cur if wl[i]["w"].lower() in GOLD]
            lines.append(dict(kind=kind, words=list(cur), page=page, gold=gold if kind == "anton" else []))
            page += 1; cur = []
    cap_shots.append(dict(i=pi, kind="clip", side="left", maxw=MAXW, align="center",
                          caption_bottom=C["safe"]["caption_bottom"], lines=lines))
captions = []
for pi, shot in enumerate(cap_shots):
    p = pieces[pi]
    wl = cap_words[str(pi)]
    laid, side = lay.shot(shot, wl)
    pages = []
    for ln in shot["lines"]:
        if ln["words"]:
            pages.append(dict(page=ln["page"], start=wl[ln["words"][0]]["t"]))
    f0, f1 = fr(p["t_in"]), fr(p["t_out"])
    if pi == len(pieces) - 1:
        f1 = total_frames - C["end_clear_frames"]
    captions.append(dict(kind="clip", i=pi, from_=f0, frames=f1 - f0, words=laid, pages=pages, side="left",
                         index=C["colour_index"].get(p.get("voice", p["who"]), C["colour_index"]["guest"]), firstWord=wl[0]["t"] if wl else 0, tag={}, last=False))
ink = [w["ink"] for c in captions for w in c["words"]]
ink_box = [min(i[0] for i in ink), min(i[1] for i in ink), max(i[2] for i in ink), max(i[3] for i in ink)]

# ------------------------------------------------------------------ 6. info cards + tag (transcript-verified)
spoken = " ".join(w["w"] for w in words).lower()
norm_spoken = re.sub(r"[^a-z0-9$ ]", " ", spoken)


def anchor(piece, word, which="t"):
    word, _, nth = word.partition("#")   # "who#2" = the second "who" in the piece
    n = int(nth or 1)
    for w in words:
        if w["piece"] == piece and disp(w["w"]).lower() == word.lower():
            n -= 1
            if n == 0:
                return w[which]
    sys.exit(f"[plan] card anchor '{word}' not found in piece {piece}")


cards = []
for c in C["cards"]:
    for ev in c["evidence"]:  # the claim each card shows must be in the transcript, verbatim
        if re.sub(r"[^a-z0-9$ ]", " ", ev.lower()) not in norm_spoken:
            sys.exit(f"[plan] card '{c['label']}': evidence '{ev}' is not in the transcript")
    t0 = anchor(c["piece"], c["at"]) + c.get("lead", -0.12)
    t1 = pieces[c["until_piece"]]["t_out"] + c.get("hold", 0.0)
    card = dict(from_=fr(t0), frames=fr(t1) - fr(t0), top=c["top"], cx=C["safe"]["center_x"], label=c["label"],
                accent=c["accent"], value=c["value"], note=c.get("note"), size=c["size"])
    over = [sg for sg in segs if sg["f0"] - sg["head"] < card["from_"] + card["frames"] and sg["f1"] + sg["tail"] > card["from_"]]
    card["top"] = int(max(c["top"], max(sg["face"]["chin_out"] for sg in over) + C.get("mg_chin_margin", 24)))
    if c.get("to"):
        card.update(to=c["to"], toNote=c.get("toNote"), swapAt=fr(anchor(c["swap_piece"], c["swap_at"]) - 0.05) - fr(t0))
    cards.append(card)

# motion graphics: every one anchored to a spoken word, every beat inside it timed to a word onset, every string
# backed by verbatim transcript evidence. Band graphics sit between the lowest chin of the shots they span and the top
# of the caption ink (checked here, and again every frame on the render by overlap_scan.py); cutaways cover the frame.
CUTAWAY = set(C.get("cutaway_types", ["flood", "code", "access", "trophy"]))   # must match isCutaway() in MotionGraphics.tsx
mgs = []
for m in C.get("mgs", []):
    for ev in m["evidence"]:
        if re.sub(r"[^a-z0-9$ ]", " ", ev.lower()) not in norm_spoken:
            sys.exit(f"[plan] mg '{m.get('label')}': evidence '{ev}' is not in the transcript")
    t0 = anchor(m["piece"], m["at"]) + m.get("lead", -0.1)
    t1 = pieces[m["until_piece"]]["t_out"] + m.get("hold", 0.0)
    f0, f1 = fr(t0), fr(t1)
    if m["type"] in CUTAWAY and C.get("cutaway_snap", True):
        # User (2026-12-04): "the jump cut that comes immediately after mustafa is back on screen after that graphic is
        # unnecessary". A full-frame graphic that ends a few frames before a picture cut flashes the speaker for 3-4
        # frames and then jump-cuts. Snap: start ON a cut that is < 0.5 s earlier; end ON a cut that is < 1.0 s later
        # (the graphic hides the edit and we come back on the new shot), as long as the 4 s cap holds.
        cuts = [sg["f0"] for sg in segs[1:]]
        prev = max([c for c in cuts if c <= f0], default=None)
        if prev is not None and f0 - prev < fr(0.5):
            f0 = prev
        nxt = min([c for c in cuts if c >= f1], default=None)
        if nxt is not None and 0 < nxt - f1 < fr(1.0):
            if nxt - f0 <= fr(C.get("mg_max_s", 4.0)) + C.get("snap_overrun_frames", 3):   # <= 0.1 s over the cap beats a 3-frame flash + jump cut
                f1 = nxt
            else:
                print(f"[plan] WARN cutaway '{m.get('label')}' ends {(nxt - f1) / FPS:.2f}s before a cut and can't reach it under the cap: "
                      f"move its start later or its end earlier", flush=True)
        t0 = f0 / FPS
    beats = {k: round(anchor(v[0], v[1]) - t0, 3) for k, v in m.get("beats", {}).items()}
    mg = dict(type=m["type"], from_=f0, frames=f1 - f0, wipe=C.get("cutaway_wipe", True), top=0, cx=m.get("cx", C["safe"]["center_x"]), accent=m["accent"], alt=m.get("alt", m["accent"]),
              label=m.get("label"), sub=m.get("sub"), beats=beats, text=m.get("text", {}), **({"bg": m["bg"]} if m.get("bg") else {}), **({"over": True} if m.get("over_captions") else {}))
    if m["type"] not in CUTAWAY:
        over = [sg for sg in segs if sg["f0"] - sg["head"] < f1 and sg["f1"] + sg["tail"] > f0]
        chin = max(sg["face"]["chin_out"] for sg in over)
        caps = [w["ink"][1] for c in captions if c["from_"] < f1 and c["from_"] + c["frames"] > f0 for w in c["words"]]
        cap_top = min(caps) if caps else C["safe"]["caption_bottom"]
        top = max(C["mg_band_top"], chin + C.get("mg_chin_margin", 24))   # margin covers source-vs-render face-box differences
        h = min(C["mg_band_h"], int(cap_top - 10 - top))                    # shrink the band rather than touch a face
        if h < C.get("mg_band_min_h", 170):
            sys.exit(f"[plan] mg '{m.get('label')}' does not fit between chin {chin} and caption top {cap_top:.0f}; segs " + str([(sg["piece"], sg["who"], sg["scale"], sg["face"]["chin_out"]) for sg in over]))
        mg["top"] = int(top); mg["h"] = h
        half = 500 * h / 240                                               # MotionGraphics.tsx BAND_W = 1000 at 240 px, scaled
        mg["box"] = [round(mg["cx"] - half), int(top), round(mg["cx"] + half), int(top) + h]   # follows a per-mg "cx" override
    mgs.append(mg)
for a, b in zip(mgs, mgs[1:]):
    if b["from_"] < a["from_"] + a["frames"]:
        sys.exit(f"[plan] mg overlap: {a['label']} / {b['label']}")
for c in cards:
    for m in mgs:
        if c["from_"] < m["from_"] + m["frames"] and m["from_"] < c["from_"] + c["frames"]:
            sys.exit(f"[plan] card '{c['label']}' overlaps mg '{m['label']}'")

tags = []
for t in C["tags"]:
    f0 = fr(pieces[t["piece"]]["t_in"]); f1 = fr(pieces[t["until_piece"]]["t_out"])
    tags.append(dict(kind="clip", i=900 + len(tags), from_=f0, frames=f1 - f0, side="left", index=C["colour_index"]["guest"],
                     tag=dict(name=t["name"], role=t["role"]), tagOffsetY=C["safe"]["tag_offset_y"], words=[], pages=[]))

# ------------------------------------------------------------------ 6b. whooshes (Earshot takes, assets/sfx; user 2026-12-08)
# one on every scene change: each full-frame cutaway's wipe in and wipe out, each transition, each speaker-change hard cut.
# The take's measured PEAK lands one frame after the picture event (light before sound). Takes rotate: least-used first,
# never more than max_uses, never the same take twice in a row.
sfx = []
if C.get("sfx"):
    SX = C["sfx"]; WT = json.loads((HERE / SX["timing"]).read_text())
    uses = {k: 0 for pool in SX["pools"].values() for k in pool}
    last = None
    events = []
    for m in mgs:
        if m["type"] in CUTAWAY:
            wf = SX["wipe_frames"] // 2 if C.get("cutaway_wipe", True) else 0   # a hard-cut cutaway: the event IS its first frame
            if "cutaway_in" in SX.get("events", ["cutaway_in", "cutaway_out", "transition", "speaker_cut"]):
                events.append(("enter", m["from_"] + wf, f"cutaway in: {m['label']}"))
            if "cutaway_out" in SX.get("events", ["cutaway_in", "cutaway_out", "transition", "speaker_cut"]):
                events.append(("exit", m["from_"] + m["frames"] - wf, f"cutaway out: {m['label']}"))
    for k in range(1, len(segs)):
        a, b = segs[k - 1], segs[k]
        if a["transition"]:
            events.append(("cut", b["f0"] + (a["tail"] - b["head"]) // 2, f"transition into seg{k}"))
        elif a["who"] != b["who"] and "speaker_cut" in SX.get("events", ["speaker_cut"]):
            events.append(("cut", b["f0"], f"speaker cut into seg{k}"))
    for kind, f_evt, why in sorted(events, key=lambda e: e[1]):
        pool = sorted((k for k in SX["pools"][kind] if uses[k] < SX["max_uses"] and k != last), key=lambda k: uses[k])
        if not pool:
            sys.exit(f"[plan] sfx pool '{kind}' exhausted")
        key = pool[0]; uses[key] += 1; last = key
        t_peak = (f_evt + 1) / FPS
        sfx.append(dict(key=key, kind=kind, why=why, peak_t=round(t_peak, 3), start_t=round(t_peak - WT[key]["peak_t"], 3), gain=SX["gain"][kind]))
    n_takes = len({k for p in SX["pools"].values() for k in p})   # a 2-take library (user rule) must repeat; only alternation is enforced then
    if len({x["key"] for x in sfx}) < min(len(sfx), n_takes) and len(sfx) <= 6:
        sys.exit("[plan] sfx: a take repeats in a short list")
    if len({x["key"] for x in sfx}) < min(6, len(sfx), n_takes):
        sys.exit("[plan] sfx: fewer than 6 different takes")

# ------------------------------------------------------------------ 7. outputs
pub = Path(C["remotion_public"]); (pub / C["name"]).mkdir(parents=True, exist_ok=True)
remokit_scrim = pub / C["name"] / "scrim.png"
yy = np.arange(H, dtype=np.float32)[:, None] / H
a = (0.80 * np.clip((yy - 0.50) / 0.30, 0, 1) ** 1.4 + 0.50 * np.clip((0.20 - yy) / 0.20, 0, 1) ** 1.6)
al = np.repeat((np.clip(a, 0, 0.9) * 255).astype(np.uint8), W, 1)
from PIL import Image  # noqa: E402
Image.fromarray(np.dstack([np.zeros_like(al)] * 3 + [al]), "RGBA").save(remokit_scrim)

for k, s in enumerate(segs):
    s["file"] = f"{C['name']}/seg{k:02d}_{s['scale']:.2f}.mp4"
props = dict(fps=FPS, width=W, height=H, durationInFrames=total_frames,
             segments=[dict(file=s["file"], frames=s["frames"] + (total_frames - segs[-1]["f1"] if k == len(segs) - 1 else 0),
                            head=s["head"], tail=s["tail"], transition=s["transition"]) for k, s in enumerate(segs)],
             captions=[{**{k: v for k, v in c.items() if k != "from_"}, "from": c["from_"]} for c in captions],
             tags=[{**{k: v for k, v in t.items() if k != "from_"}, "from": t["from_"]} for t in tags],
             cards=[{**{k: v for k, v in c.items() if k != "from_"}, "from": c["from_"]} for c in cards],
             mgs=[{**{k: v for k, v in m.items() if k != "from_"}, "from": m["from_"]} for m in mgs],
             scrim=f"{C['name']}/scrim.png",
             fonts=dict(claim="fonts/Archivo[wdth,wght].ttf", serif="fonts/InstrumentSerif-Italic.ttf", mono="fonts/JetBrainsMono[wght].ttf"),
             grain=C["grain"], intensity=C["intensity"])
segs[-1]["freeze"] = total_frames - segs[-1]["f1"]
(HERE / "props.json").write_text(json.dumps(props, indent=1), encoding="utf-8")
plan = dict(music=MP, end_t=round(end_t, 3), total_frames=total_frames, T=dict(T1=T1, T2=T2, T3=T3, speech_end=S_END),
            claim_size=claim, caption_ink_box=ink_box, segments=segs, cards=cards, mgs=mgs, tags=tags, sfx=sfx)
(HERE / "plan.json").write_text(json.dumps(plan, indent=1), encoding="utf-8")

print(f"[plan] {len(segs)} picture segments, {len(captions)} caption shots, claim size {claim}px, ink box {[round(v) for v in ink_box]}")
print(f"[plan] music: {MP}; end {end_t:.2f}s = {total_frames} frames")
for m in mgs:
    print(f"  mg {m['type']:9s} {m['from_'] / FPS:6.2f}-{(m['from_'] + m['frames']) / FPS:6.2f}s top {m['top']} h {m.get('h', '-')} beats {m['beats']} {m['label']}")
for x in sfx:
    print(f"  sfx {x['key']:17s} peak {x['peak_t']:6.2f}s  {x['why']}")
for c in cards:
    print(f"  card      {c['from_'] / FPS:6.2f}-{(c['from_'] + c['frames']) / FPS:6.2f}s top {c['top']} {c['label']}")
for k, s in enumerate(segs):
    tr = f" -> blinds {s['transition']}f (tail {s['tail']}, next head {segs[k + 1]['head']}, mid {s['transition_mid']}s, beat err {s['beat_err_ms']}ms)" if s["transition"] else ""
    print(f"  seg{k:02d} p{s['piece']:02d} {s['who']:5s} tl {s['f0'] / FPS:6.2f}-{s['f1'] / FPS:6.2f} src {s['src0']:8.3f} x{s['scale']:.2f} crop {s['crop']} face {s['face']}{tr}")
