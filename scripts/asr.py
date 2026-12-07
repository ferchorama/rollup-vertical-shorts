"""Word-level ASR with faster-whisper (kit venv, CUDA).

usage: asr.py IN.wav OUT.json OFFSET_S [model]

The initial_prompt biases spelling towards the names a clip actually contains. It was
hardcoded to one episode's guest and vocabulary, which pulled every later transcription
towards those words. Pass ASR_PROMPT (env var) or the 5th argument instead:

    ASR_PROMPT="Acme, Jane Doe, quarterly earnings" python scripts/asr.py in.wav out.json 0
"""
import sys, json, os
from pathlib import Path

# The kit is the sibling rollup-cold-intro skill; resolve it, never hardcode a drive.
_kit = Path(__file__).resolve().parent.parent.parent / "rollup-cold-intro" / "scripts"
sys.path.insert(0, str(_kit))
import introkit as ik
ik._cuda_dll_bootstrap()
from faster_whisper import WhisperModel
src, out, off = sys.argv[1], sys.argv[2], float(sys.argv[3])
name = sys.argv[4] if len(sys.argv) > 4 else "large-v3"
prompt = (sys.argv[5] if len(sys.argv) > 5 else os.environ.get("ASR_PROMPT", "")) or None
m = WhisperModel(name, device="cuda", compute_type="float16", download_root=str(ik.models_dir()))
segs, info = m.transcribe(src, language="en", word_timestamps=True, vad_filter=False, beam_size=5,
                          condition_on_previous_text=False,
                          initial_prompt=prompt)
words = []
for s in segs:
    for w in s.words:
        words.append(dict(w=w.word.strip(), t=round(w.start + off, 3), e=round(w.end + off, 3), p=round(w.probability, 3)))
json.dump(words, open(out, "w", encoding="utf-8"), indent=0)
print(" ".join(f"[{x['t']:.2f}]{x['w']}" for x in words))
