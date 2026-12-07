"""English clips with Kokoro (natural, fast). usage: voice_gen_kokoro.py phrases.json outdir [voice]"""
import sys, os, json, wave, time, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from voicekey import voice_file
from kokoro import KPipeline
phrases = json.load(open(sys.argv[1], encoding='utf-8'))
out = os.path.join(sys.argv[2], 'en'); os.makedirs(out, exist_ok=True)
voice = sys.argv[3] if len(sys.argv) > 3 else 'af_heart'
pipe = KPipeline(lang_code='a')
items = sorted(phrases['en'], key=lambda x: x.get('prio', 0))
t0 = time.time()
for n, it in enumerate(items):
    fn = os.path.join(out, voice_file(it['key']) + '.wav')
    if os.path.exists(fn): continue
    chunks = [a.numpy() if hasattr(a, 'numpy') else np.asarray(a) for _, _, a in pipe(it['text'], voice=voice, speed=0.95)]
    if not chunks: continue
    a = np.clip(np.concatenate(chunks), -1, 1)
    with wave.open(fn, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000); w.writeframes((a * 32767).astype('<i2').tobytes())
    if n % 50 == 0: print(f'{n+1}/{len(items)} {(time.time()-t0)/60:.1f}min {it["text"]}', flush=True)
print('done', flush=True)
