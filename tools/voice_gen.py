"""Generate speech clips with Chatterbox Multilingual (built-in default voice).
usage: voice_gen.py phrases.json outdir worker nworkers [redo.json]
Writes outdir/<lang>/<hash>.wav ; skips existing unless listed in redo.json ({lang:[key,...]}, seed bumped)."""
import sys, os, json, time, wave, random, numpy as np, torch
sys.path.insert(0, os.path.dirname(__file__))
from voicekey import voice_file
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

phrases = json.load(open(sys.argv[1], encoding='utf-8'))
out, wi, nw = sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
redo = json.load(open(sys.argv[5], encoding='utf-8')) if len(sys.argv) > 5 else None
attempt = int(os.environ.get('ATTEMPT', '0'))

def save(fn, wav, sr):
    a = np.clip(wav.squeeze().cpu().numpy(), -1, 1)
    with wave.open(fn, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((a * 32767).astype('<i2').tobytes())

jobs = []
for L, items in phrases.items():
    os.makedirs(os.path.join(out, L), exist_ok=True)
    for it in items:
        fn = os.path.join(out, L, voice_file(it['key']) + ('.a%d.wav' % attempt if attempt else '.wav'))
        if redo is not None:
            if it['key'] in redo.get(L, []): jobs.append((L, it, fn))
        elif not os.path.exists(fn):
            jobs.append((L, it, fn))
only = [x for x in os.environ.get('LANGS', '').split(',') if x]
if only: jobs = [j for j in jobs if j[0] in only]
jobs.sort(key=lambda j: (j[1].get('prio', 0), ['nl', 'pl', 'en'].index(j[0])))
jobs = jobs[wi::nw]
print(f"worker {wi}: {len(jobs)} clips", flush=True)
m = ChatterboxMultilingualTTS.from_pretrained(device="cuda")
t0 = time.time()
for n, (L, it, fn) in enumerate(jobs):
    seed = (int(voice_file(it['key']), 16) + attempt * 7919) % (2**31)
    torch.manual_seed(seed); random.seed(seed); np.random.seed(seed % (2**32))
    text = it['text']
    try:
        ex, cfg = (0.6, 0.5) if attempt == 0 else ((0.45, 0.6) if attempt == 1 else (0.5, 0.4))
        wav = m.generate(text, language_id=L, exaggeration=ex, cfg_weight=cfg)
        save(fn, wav, m.sr)
    except Exception as e:
        print("ERR", L, text, e, flush=True)
    el = time.time() - t0
    print(f"{n+1}/{len(jobs)} {el/60:.1f}min {L} {text}", flush=True)
print(f"worker {wi}: done", flush=True)
