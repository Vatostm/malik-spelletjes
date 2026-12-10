"""Check generated clips with Whisper. usage: voice_qa.py phrases.json wavdir qa.json redo.json
Scores every candidate (<hash>.wav, <hash>.a1.wav, ...), finds a trim point when the model added extra words,
and writes redo.json with sentences whose best score is still low."""
import sys, os, json, glob, wave, re, difflib, numpy as np
sys.path.insert(0, os.path.dirname(__file__))
from voicekey import voice_file
from faster_whisper import WhisperModel

phrases = json.load(open(sys.argv[1], encoding='utf-8'))
wavdir, qa_path, redo_path = sys.argv[2], sys.argv[3], sys.argv[4]
qa = json.load(open(qa_path, encoding='utf-8')) if os.path.exists(qa_path) else {}
NUM = {'nl': 'één twee drie vier vijf zes zeven acht negen tien', 'pl': 'jeden dwa trzy cztery pięć sześć siedem osiem dziewięć dziesięć',
       'en': 'one two three four five six seven eight nine ten'}
def norm(s, L):
    s = s.lower()
    for i, w in enumerate(NUM[L].split()):
        s = re.sub(r'\b%d\b' % (i + 1), w, s)
    s = s.replace('een', 'één') if L == 'nl' and s.strip() in ('een', '1') else s
    s = s.replace('’', "'")
    # the name Phoebe is respelled for the TTS (Fiebie / Fibi / Feebee): accept any spelling whisper hears
    s = re.sub(r"\b(?:ph|f|v)(?:oe|ie|ee|ea|i|e|y)[ -]?b+(?:ie|ee+|ey|i+|e|y)\b", 'phoebe', s)
    s = re.sub(r"\b(?:ph|f|v)(?:oe|ie|ee|ea|i|e|y)[ -]?b+(?:ie|ee+|ey|i+|e|y)(?='?s\b)", 'phoebe', s)
    s = re.sub(r"[^\w\s']", ' ', s)
    return re.sub(r'\s+', ' ', s).strip()
def sim(a, b): return difflib.SequenceMatcher(None, a, b).ratio()
def load16k(f):
    with wave.open(f) as w:
        sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
    n = int(len(a) * 16000 / sr)
    return np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a).astype(np.float32), len(a) / sr

m = WhisperModel("medium", device="cuda", compute_type="float16")
redo, checked = {}, 0
for L, items in phrases.items():
    qa.setdefault(L, {})
    for it in items:
        h = voice_file(it['key'])
        cands = sorted(glob.glob(os.path.join(wavdir, L, h + '.wav')) + glob.glob(os.path.join(wavdir, L, h + '.a*.wav')))
        if not cands: continue
        rec = qa[L].get(it['key'], {'cands': {}})
        want = norm(it['text'], L)
        for c in cands:
            name = os.path.basename(c)
            if name in rec['cands']: continue
            audio, dur = load16k(c)
            segs, _ = m.transcribe(audio, language=L, beam_size=5, word_timestamps=True, condition_on_previous_text=False)
            words = [w for s in segs for w in (s.words or [])]
            heard = norm(' '.join(w.word for w in words), L)
            full = sim(want, heard)
            best, trim = full, None
            for k in range(1, len(words)):
                pk = sim(want, norm(' '.join(w.word for w in words[:k]), L))
                if pk > best + 0.04 and pk >= 0.7:
                    best, trim = pk, round(words[k - 1].end + 0.15, 2)
            rec['cands'][name] = {'score': round(best, 3), 'trim': trim, 'heard': heard, 'dur': round(dur, 2)}
            checked += 1
            if checked % 50 == 0: print('checked', checked, flush=True)
        bestname = max(rec['cands'], key=lambda n: rec['cands'][n]['score'])
        rec['best'] = bestname
        qa[L][it['key']] = rec
        if rec['cands'][bestname]['score'] < 0.72 and len(rec['cands']) < 3:
            redo.setdefault(L, []).append(it['key'])
json.dump(qa, open(qa_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
json.dump(redo, open(redo_path, 'w', encoding='utf-8'), ensure_ascii=False)
tot = sum(len(v) for v in qa.values()); bad = sum(len(v) for v in redo.values())
low = [(L, k, r['cands'][r['best']]['score'], r['cands'][r['best']]['heard']) for L in qa for k, r in qa[L].items() if r['cands'][r['best']]['score'] < 0.72]
print(f'checked {checked} new; {tot} sentences; {bad} to redo; {len(low)} still low')
for x in low[:40]: print('LOW', x)
