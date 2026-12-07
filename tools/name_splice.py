"""Names the Dutch voice can't say: record the greeting in Dutch and the name in Polish, then join them.
usage: name_splice.py wavdir"""
import sys, os, wave, numpy as np, torch
sys.path.insert(0, os.path.dirname(__file__))
from voicekey import voice_file
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
out = sys.argv[1]
m = ChatterboxMultilingualTTS.from_pretrained(device='cuda')
def gen(text, lang, seed):
    torch.manual_seed(seed)
    return np.clip(m.generate(text, language_id=lang, exaggeration=0.55, cfg_weight=0.5).squeeze().cpu().numpy(), -1, 1)
def trim(a, th=0.02):
    idx = np.where(np.abs(a) > th)[0]
    return a[max(0, idx[0] - 400): idx[-1] + 2400] if len(idx) else a
JOBS = [('hallo rayan', 'Hallo!'), ('wat knap, rayan', 'Wat knap!')]
for k, (key, nl_text) in enumerate(JOBS):
    for v in range(3):
        a = trim(gen(nl_text, 'nl', 300 + v * 11)); b = trim(gen('Rajan!', 'pl', 500 + v * 13))
        gap = np.zeros(int(m.sr * 0.09), np.float32)
        y = np.concatenate([a, gap, b])
        fn = os.path.join(out, 'nl', f'{voice_file(key)}.a{3 + v}.wav')
        with wave.open(fn, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(m.sr); w.writeframes((y * 32767).astype('<i2').tobytes())
        print('ok', fn, flush=True)
