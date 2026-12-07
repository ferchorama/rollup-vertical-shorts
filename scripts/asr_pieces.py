"""Transcribe each EDL piece of the assembled dialogue on its own (joint check). usage: asr_pieces.py edl.json dialog16k.wav"""
import sys, json, wave, numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent / 'rollup-cold-intro' / 'scripts'))
import introkit as ik; ik._cuda_dll_bootstrap()
from faster_whisper import WhisperModel
e = json.load(open(sys.argv[1], encoding="utf-8"))
w_ = wave.open(sys.argv[2]); sr = w_.getframerate(); y = np.frombuffer(w_.readframes(w_.getnframes()), np.int16).astype(np.float32) / 32768
m = WhisperModel("large-v3", device="cuda", compute_type="float16", download_root=str(ik.models_dir()))
for k, p in enumerate(e["pieces"]):
    seg = np.concatenate([np.zeros(sr // 4, np.float32), y[int(p["t_in"] * sr):int(p["t_out"] * sr)], np.zeros(sr // 4, np.float32)])
    segs, _ = m.transcribe(seg, language="en", beam_size=5, condition_on_previous_text=False, without_timestamps=True)
    print(f"{k:2d} [{p['t_in']:6.2f}] {''.join(s.text for s in segs).strip()}")
