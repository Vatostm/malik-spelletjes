"""Cut the target word(s) out of carrier recordings with Whisper word timestamps -> <wavdir>/<lang>/<hash>.a3.wav
usage: carrier_cut.py jobs.json carrierdir wavdir"""
import sys, os, json, wave, re, difflib, numpy as np
from faster_whisper import WhisperModel
jobs = json.load(open(sys.argv[1], encoding='utf-8')); cdir, wavdir = sys.argv[2], sys.argv[3]
m = WhisperModel('medium', device='cuda', compute_type='float16')
norm = lambda s: re.sub(r'[^\w\s]', '', s.lower()).strip()
for j in jobs:
    want = norm(j['target']).split(); best = None
    for k in range(3):
        f = os.path.join(cdir, f"{j['hash']}_{k}.wav")
        with wave.open(f) as w: sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
        a16 = np.interp(np.linspace(0, len(a) - 1, int(len(a) * 16000 / sr)), np.arange(len(a)), a).astype(np.float32)
        segs, _ = m.transcribe(a16, language=j['lang'], word_timestamps=True, beam_size=5)
        words = [w for s in segs for w in (s.words or [])]
        n = len(want)
        for i in range(len(words) - n + 1):
            got = ' '.join(norm(w.word) for w in words[i:i + n])
            sc = difflib.SequenceMatcher(None, ' '.join(want), got).ratio()
            if best is None or sc > best[0]:
                best = (sc, a, sr, words[i].start, words[i + n - 1].end)
    if not best or best[0] < 0.75: print('miss', j['target'], best and round(best[0], 2)); continue
    sc, a, sr, s0, s1 = best
    seg = a[max(0, int((s0 - 0.06) * sr)): int((s1 + 0.18) * sr)]
    with wave.open(os.path.join(wavdir, j['lang'], j['hash'] + '.a3.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((seg * 32767).astype('<i2').tobytes())
    print('cut', j['target'], round(sc, 2), f'{s0:.2f}-{s1:.2f}', flush=True)
