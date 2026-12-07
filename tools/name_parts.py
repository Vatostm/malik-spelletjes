"""Record candidate pieces for name splicing. usage: name_parts.py outdir"""
import sys, os, wave, numpy as np, torch
from chatterbox.mtl_tts import ChatterboxMultilingualTTS
out = sys.argv[1]; m = ChatterboxMultilingualTTS.from_pretrained(device='cuda')
PARTS = [('nl', 'Hallo!', 'hallo'), ('nl', 'Wat knap!', 'watknap'), ('pl', 'Rajan!', 'name')]
for lang, text, tag in PARTS:
    for v in range(6):
        torch.manual_seed(900 + v * 17)
        a = np.clip(m.generate(text, language_id=lang, exaggeration=0.55, cfg_weight=0.5).squeeze().cpu().numpy(), -1, 1)
        with wave.open(os.path.join(out, f'{tag}_{v}.wav'), 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(m.sr); w.writeframes((a * 32767).astype('<i2').tobytes())
print('done')
