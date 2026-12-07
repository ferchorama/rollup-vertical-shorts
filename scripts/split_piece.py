"""Split one EDL piece at an internal pause and re-index short.json (mgs, beats, tags) to match.
usage: split_piece.py DIR IDX OUT_A IN_B "text a" "text b"   (edits DIR/edl_spec.json and DIR/short.json in place)"""
import json, re, sys
d, idx, oa, ib, ta, tb = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]), sys.argv[5], sys.argv[6]
STRIP = re.compile(r"[.,;:!]+$")
w2 = {STRIP.sub("", w).lower() for w in tb.split()}
e = json.load(open(f"{d}/edl_spec.json", encoding="utf-8")); p = e["pieces"][idx]
a = {k: v for k, v in p.items() if k not in ("pad", "role")}; b = dict(p)
a.update(out=oa, text=ta); b.update(**{"in": ib}, text=tb); b.pop("scale", None)
e["pieces"][idx:idx + 1] = [a, b]
json.dump(e, open(f"{d}/edl_spec.json", "w", encoding="utf-8"), indent=1)
c = json.load(open(f"{d}/short.json", encoding="utf-8"))
def mv(pi, word=None): return pi + 1 if pi > idx or (pi == idx and word is not None and STRIP.sub("", word.split("#")[0]).lower() in w2) else pi
for m in c["mgs"]:
    m["piece"] = mv(m["piece"], m["at"]); m["until_piece"] = m["until_piece"] + 1 if m["until_piece"] >= idx else m["until_piece"]
    m["beats"] = {k: [mv(v[0], v[1]), v[1]] for k, v in m["beats"].items()}
for t in c["tags"]:
    t["piece"] = mv(t["piece"]); t["until_piece"] = t["until_piece"] + 1 if t["until_piece"] >= idx else t["until_piece"]
json.dump(c, open(f"{d}/short.json", "w", encoding="utf-8"), indent=1)
print(f"{d}: split piece {idx} -> '{ta}' | '{tb}'")
