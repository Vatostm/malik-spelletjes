"""Pick the best real recording + best moment for every sound with CLAP (audio-text matching),
then write sfx/<key>.mp3 and sfx/credits.json. usage: sfx_build.py srcdir projectdir"""
import os, sys, json, subprocess, tempfile, wave, numpy as np, torch
from transformers import ClapModel, ClapProcessor
src, proj = sys.argv[1], sys.argv[2]
sources = {}
for fn in ('sources.json', 'sources_ui.json', 'sources_ui2.json'):
    if os.path.exists(os.path.join(src, fn)):
        for k, v in json.load(open(os.path.join(src, fn), encoding='utf-8')).items(): sources.setdefault(k, []).extend(v)
# which candidates to consider (by title) + text prompt + clip length (s)
SPEC = {
  'cow': (['Cow Moo', 'Cow Moos 3x', 'Cow Mooing'], 'a cow mooing loudly', 2.4),
  'pig': (['Pig Oinking', 'Pig Oink'], 'a pig oinking and grunting', 1.8),
  'sheep': (['Sheep', 'Sheep Bleating', 'Bleat'], 'a sheep bleating baa', 1.8),
  'chicken': (['Chicken'], 'a hen chicken clucking', 2.0),
  'duck': (['Mallard Duck Quacking'], 'a duck quacking', 1.6),
  'horse': (['Horse Neigh'], 'a horse neighing', 2.2),
  'dog': (['Small Dog Barking', 'Labrador Barking Dog', 'Dogs Barking'], 'a dog barking woof woof', 1.6),
  'cat': (['Cat Meow', 'Cat Meow 2', 'Cat Meowing', 'Cat Meowing 2'], 'a cat meowing', 1.6),
  'car': (['Horn Honk', 'Old Car Starting'], 'a car horn honking beep beep', 1.6),
  'bus': (['Truck Idle And Pull Off'], 'a big diesel bus engine driving away', 2.4),
  'tractor': (['Tractor Digging'], 'a tractor diesel engine running', 2.4),
  'truck': (['Fire Truck Horn', 'Horn Honk'], 'a loud truck air horn', 1.8),
  'plane': (['Airplane Fly Over', 'Airplane Takeoff'], 'an airplane jet flying overhead', 2.8),
  'helicopter': (['Helicopter', 'Best Helicopter Pass', 'Helicopter Approach'], 'a helicopter rotor flying', 2.4),
  'train': (['Steam Train Whistle', 'Steam Train'], 'a steam train whistle choo choo', 2.6),
  'boat': (['Fog Horn'], 'a boat horn', 2.0),
  'ship': (['FogHorn Barge', 'Fog Horn'], 'a large ship foghorn', 2.6),
  'firetruck': (['Fire Truck Siren', 'Fire Trucks Sirens 2'], 'a fire truck siren', 2.6),
  'police': (['Police'], 'a police car siren', 2.4),
  'excavator': (['Trash Truck Reverse Beep', 'Tractor Digging'], 'a construction vehicle reversing beep beep', 2.4),
}
SPEC_UI = {
  'ui-correct': (['Front Desk Bell', 'Service Bell Help'], 'a bright bell ding', 1.0),
  'ui-wrong': (['Bouncy Bounce', 'Jack In The Box'], 'a soft cartoon boing bounce', 0.8),
  'ui-pop': (['Blop'], 'a soft bubble pop blop', 0.45),
  'ui-fanfare': (['5 Sec Crowd Cheer', 'Applause', '10 Second Applause'], 'people cheering and clapping hooray', 2.6),
  'ui-sparkle': (['Magic Wand Noise', 'Shooting Star'], 'a magical sparkle twinkle', 1.2),
  'ui-whoosh': (['Woosh', 'Flyby'], 'a quick whoosh', 0.6),
  'ui-scrub': (['Shampoo Hair', 'Electric Toothbrush', 'Broom Sweeping'], 'scrubbing and rubbing with soap', 0.6),
  'ui-brush': (['Electric Toothbrush'], 'brushing teeth with a toothbrush', 0.6),
  'ui-water': (['Running Water', 'Water'], 'water running from a tap', 1.6),
  'ui-munch': (['Apple Bite', 'Eating Chips'], 'crunchy munching eating', 1.2),
  'ui-giggle': (['Toddler Laugh', 'Funny Kid Giggle', 'Kid Giggle 2', 'Kids Laughing'], 'a happy toddler giggling', 1.4),
  'ui-brake': (['Truck Air Brakes'], 'air brakes hissing', 1.0),
  'ui-bubble': (['Large Bubble', 'Gum Bubble Pop', 'Bubbles'], 'a water bubble bloop', 0.5)
}
if len(sys.argv) > 3 and sys.argv[3] == 'ui': SPEC = SPEC_UI
if len(sys.argv) > 4: SPEC = {k: v for k, v in SPEC.items() if k in sys.argv[4].split(',')}
allsrc = {it['title']: it for lst in sources.values() for it in lst}
def load48k(fn):
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', fn, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True)
    return np.frombuffer(r.stdout, np.float32)
def F(x):
    if torch.is_tensor(x): return x
    for k in ('text_embeds', 'audio_embeds', 'pooler_output'):
        v = getattr(x, k, None)
        if v is not None: return v
    return x[0]
model = ClapModel.from_pretrained('laion/clap-htsat-unfused').eval()
proc = ClapProcessor.from_pretrained('laion/clap-htsat-unfused')
os.makedirs(os.path.join(proj, 'sfx'), exist_ok=True)
credits = {}
for key, (titles, prompt, length) in SPEC.items():
    with torch.no_grad():
        t = F(model.get_text_features(**proc(text=[prompt], return_tensors='pt', padding=True)))
        t = t / t.norm(dim=-1, keepdim=True)
    best = None
    for title in titles:
        it = allsrc.get(title)
        if not it: continue
        a = load48k(it['file'])
        if len(a) < 48000 * 0.12: continue
        L = int(length * 48000); hop = 24000
        starts = list(range(0, max(1, len(a) - L + 1), hop))[:40] or [0]
        wins = [np.pad(a[s:s + L], (0, max(0, L - len(a[s:s + L])))) for s in starts]
        with torch.no_grad():
            e = F(model.get_audio_features(**proc(audio=wins, sampling_rate=48000, return_tensors='pt')))
            e = e / e.norm(dim=-1, keepdim=True)
        sims = (e @ t.T).squeeze(-1).numpy()
        energy = np.array([np.sqrt(np.mean(w ** 2)) for w in wins])
        score = sims + 0.05 * (energy / (energy.max() + 1e-9))
        i = int(score.argmax())
        if best is None or sims[i] > best[0]:
            best = (float(sims[i]), it, starts[i] / 48000, wins[i])
    if not best:
        print('NONE', key); continue
    sim, it, start, w = best
    peak = np.abs(w).max() + 1e-9
    w = w / peak * 0.9
    n_in, n_out = int(0.02 * 48000), int(0.25 * 48000)
    w[:n_in] *= np.linspace(0, 1, n_in); w[-n_out:] *= np.linspace(1, 0, n_out)
    fd, tmp = tempfile.mkstemp(suffix='.wav'); os.close(fd)
    with wave.open(tmp, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(48000); f.writeframes((w * 32767).astype('<i2').tobytes())
    dst = os.path.join(proj, 'sfx', key + '.mp3')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af', 'loudnorm=I=-18:TP=-2', '-ar', '44100', '-ac', '1', '-b:a', '80k', dst])
    os.remove(tmp)
    credits[key] = {'title': it['title'], 'license': 'Public Domain' if it['license'] == 'Public Domain' else 'CC BY 3.0',
                    'author': it.get('author', 'SoundBible.com'), 'source': it['page'], 'clap': round(sim, 3), 'start': round(start, 2)}
    print(f'{key:10s} {sim:.3f}  {it["title"]}  @{start:.1f}s', flush=True)
cp = os.path.join(proj, 'sfx', 'credits.json')
old = json.load(open(cp, encoding='utf-8')) if os.path.exists(cp) else {}
old.update(credits)
json.dump(old, open(cp, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
