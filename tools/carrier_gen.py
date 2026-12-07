"""Hard single words: say them inside a carrier sentence (Chatterbox), cut out later with Whisper timestamps.
usage: carrier_gen.py jobs.json outdir   (jobs: [{lang, key, carrier, target}])"""
import sys, os, json, wave, numpy as np, torch
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
jobs = json.load(open(sys.argv[1], encoding='utf-8')); out = sys.argv[2]
m = ChatterboxMultilingualTTS.from_pretrained(device='cuda')
for j in jobs:
    for k in range(3):
        torch.manual_seed(1000 + k * 77)
        wav = m.generate(j['carrier'], language_id=j['lang'], exaggeration=0.5, cfg_weight=0.5)
        a = np.clip(wav.squeeze().cpu().numpy(), -1, 1)
        with wave.open(os.path.join(out, f"{j['hash']}_{k}.wav"), 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(m.sr); w.writeframes((a * 32767).astype('<i2').tobytes())
    print('ok', j['carrier'], flush=True)
