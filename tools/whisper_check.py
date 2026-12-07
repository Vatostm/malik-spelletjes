import sys, glob, os, wave, numpy as np
def load16k(f):
    with wave.open(f) as w:
        sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(np.float32) / 32768
    n = int(len(a) * 16000 / sr)
    return np.interp(np.linspace(0, len(a) - 1, n), np.arange(len(a)), a).astype(np.float32)
from faster_whisper import WhisperModel
m = WhisperModel("medium", device="cuda", compute_type="float16")
for f in sorted(glob.glob(os.path.join(sys.argv[1], "*.wav"))):
    L = os.path.basename(f).split("_")[0]
    segs, info = m.transcribe(load16k(f), language=L, beam_size=5)
    txt = " ".join(s.text.strip() for s in segs)
    print(os.path.basename(f), "|", txt, flush=True)
