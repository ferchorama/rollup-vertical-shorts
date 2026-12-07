"""Word-level ASR on several short windows of one wav in one model load. usage: asr_windows.py wav16k offset t0:t1 t0:t1 ..."""
import sys, wave, numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent / 'rollup-cold-intro' / 'scripts'))
import introkit as ik; ik._cuda_dll_bootstrap()
from faster_whisper import WhisperModel
w_ = wave.open(sys.argv[1]); sr = w_.getframerate(); y = np.frombuffer(w_.readframes(w_.getnframes()), np.int16).astype(np.float32) / 32768; off = float(sys.argv[2])
m = WhisperModel("large-v3", device="cuda", compute_type="float16", download_root=str(ik.models_dir()))
for span in sys.argv[3:]:
    a, b = map(float, span.split(":"))
    seg = y[int((a - off) * sr):int((b - off) * sr)].astype(np.float32)
    segs, _ = m.transcribe(seg, language="en", word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    print(span, " ".join(f"{w.word.strip()}[{a + w.start:.2f}-{a + w.end:.2f}]" for s in segs for w in s.words))
