import sys, time, torch, os, wave, numpy as np
def save(fn, wav, sr):
    a = np.clip(wav.squeeze().cpu().numpy(), -1, 1)
    with wave.open(fn, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((a * 32767).astype('<i2').tobytes())
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
t0 = time.time()
m = ChatterboxMultilingualTTS.from_pretrained(device="cuda")
print("load", round(time.time() - t0, 1), "s", flush=True)
tests = {
  "nl": ["Waar is de rode tractor?", "Goed zo!", "De koe zegt boe!", "Het vliegtuig vliegt hoog in de lucht."],
  "pl": ["Gdzie jest czerwony traktor?", "Brawo!", "Krowa robi muuu!", "Samolot leci wysoko na niebie."],
  "en": ["Where is the red tractor?", "Well done!"],
}
for L, arr in tests.items():
    for cfg in (0.5, 0.0):
        for i, t in enumerate(arr):
            t1 = time.time()
            wav = m.generate(t, language_id=L, exaggeration=0.6, cfg_weight=cfg)
            save(f"{out}/{L}_{cfg}_{i}.wav", wav, m.sr)
            print(L, cfg, i, round(time.time() - t1, 2), "s", round(wav.shape[-1] / m.sr, 2), "sec audio", flush=True)
