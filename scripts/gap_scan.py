"""List silences inside EDL pieces (FA word gaps) longer than a threshold. usage: gap_scan.py edl.json words_fa.json [min_s=0.4]"""
import json, sys
e = json.load(open(sys.argv[1], encoding="utf-8"))["pieces"]; W = json.load(open(sys.argv[2], encoding="utf-8")); th = float(sys.argv[3]) if len(sys.argv) > 3 else 0.4
for i, p in enumerate(e):
    ws = [w for w in W if w["t"] >= p["in"] - 0.02 and w["e"] <= p["out"] + 0.02]
    for a, b in zip(ws, ws[1:]):
        if b["t"] - a["e"] >= th:
            print(f"piece {i:2d}: {b['t'] - a['e']:.2f}s between '{a['w']}'@{a['e']:.2f} and '{b['w']}'@{b['t']:.2f} | {p['text'][:50]}")
