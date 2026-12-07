"""Settle a disputed wording acoustically: CTC loss (MMS_FA, CUDA) of each candidate text against one EDL piece's audio.
Lower wins; > ~4 nats apart is decisive. usage: ctc.py edl.json dialog16k.wav PIECE "candidate one" "candidate two" ..."""
import json, os, re, sys
os.environ.setdefault("TORCH_HOME", os.path.join(os.path.dirname(__file__), "..", "..", ".cache", "torch"))
import torch, torchaudio, soundfile as sf
e = json.load(open(sys.argv[1], encoding="utf-8"))["pieces"]; y, sr = sf.read(sys.argv[2])
B = torchaudio.pipelines.MMS_FA; m = B.get_model().cuda().eval(); dic = B.get_dict()
p = e[int(sys.argv[3])]; a = y[int(p["t_in"] * sr):int(p["t_out"] * sr)]
with torch.inference_mode():
    em, _ = m(torch.tensor(a, dtype=torch.float32)[None].cuda())
em = torch.log_softmax(em, -1).cpu()
for text in sys.argv[4:]:
    toks = [dic[c] for c in re.sub(r"[^a-z ]", "", text.lower()) if c in dic]
    loss = torch.nn.functional.ctc_loss(em.transpose(0, 1), torch.tensor([toks], dtype=torch.int32), torch.tensor([em.shape[1]]),
                                        torch.tensor([len(toks)]), blank=0, reduction="sum")
    print(f"{float(loss):8.1f}  {text}")
