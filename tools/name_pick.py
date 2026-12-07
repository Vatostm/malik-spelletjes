"""Whisper-check the pieces, keep the cleanest, splice them into the Dutch Rayan clips. usage: name_pick.py partsdir wavdir"""
import sys, os, wave, glob, re, difflib, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from voicekey import voice_file
from faster_whisper import WhisperModel
pdir, wdir = sys.argv[1], sys.argv[2]
m = WhisperModel('medium', device='cuda', compute_type='float16')
def load(f):
    with wave.open(f) as w: sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
    return a, sr
def heard(a, sr, lang):
    a16 = np.interp(np.linspace(0, len(a) - 1, int(len(a) * 16000 / sr)), np.arange(len(a)), a).astype(np.float32)
    segs, _ = m.transcribe(a16, language=lang, beam_size=5)
    return re.sub(r'[^\w\s]', '', ' '.join(s.text for s in segs).lower()).strip()
def best(tag, lang, want):
    res = []
    for f in sorted(glob.glob(os.path.join(pdir, tag + '_*.wav'))):
        a, sr = load(f); h = heard(a, sr, lang)
        res.append((difflib.SequenceMatcher(None, want, h).ratio() - 0.02 * len(a) / sr, h, a, sr))
    res.sort(key=lambda x: -x[0]); print(tag, [(round(r[0], 2), r[1]) for r in res]); return res[0]
def trim(a, th=0.02):
    idx = np.where(np.abs(a) > th)[0]
    return a[max(0, idx[0] - 400): idx[-1] + 2400] if len(idx) else a
name = best('name', 'pl', 'rajan')
for key, tag, want in [('hallo rayan', 'hallo', 'hallo'), ('wat knap, rayan', 'watknap', 'wat knap')]:
    g = best(tag, 'nl', want)
    y = np.concatenate([trim(g[2]), np.zeros(int(g[3] * 0.09), np.float32), trim(name[2])])
    fn = os.path.join(wdir, 'nl', voice_file(key) + '.a9.wav')
    with wave.open(fn, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(g[3]); w.writeframes((y * 32767).astype('<i2').tobytes())
    print('spliced', key, fn)
