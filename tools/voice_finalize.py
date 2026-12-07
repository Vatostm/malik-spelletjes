"""Turn the best checked candidate of every sentence into voice/<lang>/<hash>.mp3 and write voice/manifest.json.
usage: voice_finalize.py phrases.json wavdir qa.json projectdir"""
import sys, os, json, subprocess, wave, tempfile, numpy as np
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0, os.path.dirname(__file__))
from voicekey import voice_file
phrases = json.load(open(sys.argv[1], encoding='utf-8'))
wavdir, qa = sys.argv[2], json.load(open(sys.argv[3], encoding='utf-8'))
proj = sys.argv[4]
jobs, manifest = [], {}
for L, items in phrases.items():
    os.makedirs(os.path.join(proj, 'voice', L), exist_ok=True)
    manifest[L] = []
    for it in items:
        rec = qa.get(L, {}).get(it['key'])
        if not rec: continue
        c = rec['cands'][rec['best']]
        if c['score'] < 0.62: continue  # clearly broken -> phone voice fallback
        h = voice_file(it['key'])
        src = os.path.join(wavdir, L, rec['best'])
        dst = os.path.join(proj, 'voice', L, h + '.mp3')
        jobs.append((src, dst, c.get('trim')))
        manifest[L].append(h)
def process(src, dst, trim):
    with wave.open(src) as w:
        sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
    if trim: a = a[:int(trim * sr)]
    fr = int(sr * 0.01)
    rms = np.array([np.sqrt(np.mean(a[i:i + fr] ** 2) + 1e-12) for i in range(0, max(1, len(a) - fr), fr)])
    db = 20 * np.log10(rms)
    loud = np.where(db > max(db.max() - 38, -55))[0]
    if len(loud):
        s0 = max(0, loud[0] * fr - int(0.04 * sr)); s1 = min(len(a), (loud[-1] + 1) * fr + int(0.12 * sr))
        a = a[s0:s1]
    voiced = a[np.abs(a) > 0.01]
    cur = np.sqrt(np.mean(voiced ** 2)) if len(voiced) else 0.05
    g = min(10 ** (-17 / 20) / max(cur, 1e-4), 0.89 / max(np.abs(a).max(), 1e-4))
    a = a * g
    n_in, n_out = int(0.008 * sr), int(0.03 * sr)
    a[:n_in] *= np.linspace(0, 1, n_in); a[-n_out:] *= np.linspace(1, 0, n_out)
    fd, tmp = tempfile.mkstemp(suffix='.wav'); os.close(fd)
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(a, -1, 1) * 32767).astype('<i2').tobytes())
    r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-ac', '1', '-ar', '24000', '-b:a', '56k', dst], capture_output=True, text=True)
    os.remove(tmp)
    if r.returncode: print('ffmpeg error', dst, r.stderr[:200])
def run(job): process(*job)
with ThreadPoolExecutor(8) as ex: list(ex.map(run, jobs))
json.dump(manifest, open(os.path.join(proj, 'voice', 'manifest.json'), 'w'), separators=(',', ':'))
print({L: len(v) for L, v in manifest.items()})
