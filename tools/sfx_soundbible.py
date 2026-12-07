"""Collect Public-Domain / CC-BY sound effects from SoundBible.com search results.
usage: sfx_soundbible.py outdir  -> outdir/<key>/<n>.mp3 + outdir/sources.json"""
import re, os, sys, json, time, html, urllib.request, urllib.parse
UA = {'User-Agent': 'Mozilla/5.0 (private family learning app; sound credits kept)'}
Q_UI = {
  'ui-correct': ['ding', 'bell ding', 'chime'], 'ui-wrong': ['boing', 'cartoon'], 'ui-pop': ['pop', 'bubble pop'],
  'ui-fanfare': ['kids cheering', 'children cheering', 'cheering', 'applause'], 'ui-sparkle': ['magic wand', 'twinkle', 'fairy'],
  'ui-whoosh': ['whoosh', 'swoosh'], 'ui-scrub': ['scrubbing', 'brushing teeth', 'brush'], 'ui-water': ['water faucet', 'running water', 'sink'],
  'ui-munch': ['eating', 'crunch', 'apple bite'], 'ui-giggle': ['baby laugh', 'giggle', 'kid laugh'], 'ui-snap': ['click', 'snap'],
  'ui-shutter': ['garage door', 'rolling door'], 'ui-brake': ['brakes', 'tire screech'], 'ui-bubble': ['bubble', 'bubbles']
}
Q = {
  'cow': ['cow moo', 'cow'], 'pig': ['pig'], 'sheep': ['sheep'], 'chicken': ['chicken', 'hen'], 'duck': ['duck'],
  'horse': ['horse'], 'dog': ['dog bark'], 'cat': ['cat meow'], 'rooster': ['rooster'],
  'car': ['car horn', 'car start'], 'bus': ['bus'], 'tractor': ['tractor'], 'truck': ['truck horn', 'truck'],
  'plane': ['airplane', 'jet'], 'helicopter': ['helicopter'], 'train': ['train whistle', 'steam train'],
  'boat': ['boat horn'], 'ship': ['ship horn', 'fog horn'], 'firetruck': ['fire truck', 'fire siren'],
  'police': ['police siren'], 'excavator': ['backhoe', 'construction'],
}
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
if len(sys.argv) > 2 and sys.argv[2] == 'ui': Q = Q_UI
if len(sys.argv) > 2 and sys.argv[2] == 'ui2':
    Q = Q_UI = {'ui-correct': ['glockenspiel', 'xylophone', 'service bell', 'bell'], 'ui-munch': ['chewing', 'crunching', 'chips'], 'ui-shutter': ['metal door', 'roll up door', 'shutter']}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40).read()
sources = {}
for key, qs in Q.items():
    items, seen = [], set()
    for q in qs:
        s = get('https://soundbible.com/search.php?q=' + urllib.parse.quote(q)).decode('utf-8', 'ignore')
        for m in re.finditer(r'data-source="(mp3/[^"]+)".*?<h4>([^<]+)</h4>.*?<h3><a href=\'([^\']+)\'>([^<]+)</a>', s, re.S):
            src, lic, page, title = m.groups()
            if src in seen or lic.strip() not in ('Public Domain', 'Attribution 3.0'): continue
            seen.add(src); items.append({'src': src, 'license': lic.strip(), 'page': 'https://soundbible.com/' + page, 'title': html.unescape(title)})
        time.sleep(1)
    items = items[:6]
    os.makedirs(os.path.join(out, key), exist_ok=True)
    for i, it in enumerate(items):
        fn = os.path.join(out, key, f'{i}.mp3')
        try:
            if not os.path.exists(fn):
                open(fn, 'wb').write(get('https://soundbible.com/' + urllib.parse.quote(it['src'])))
                time.sleep(0.6)
            p = get(it['page']).decode('utf-8', 'ignore')
            a = re.search(r'Recorded by\s*([^<|]+)|Uploaded by\s*([^<|]+)|by\s*<a[^>]*>([^<]+)</a>', p)
            it['author'] = next((g.strip() for g in (a.groups() if a else []) if g), 'SoundBible.com')
            it['file'] = fn
        except Exception as e:
            print('ERR', key, it['title'], e)
    sources[key] = [it for it in items if 'file' in it]
    print(key, len(sources[key]), ' | '.join(f"{x['title']} ({x['license']})" for x in sources[key]), flush=True)
json.dump(sources, open(os.path.join(out, ('sources_ui2.json' if sys.argv[2] == 'ui2' else 'sources_ui.json') if Q is Q_UI else 'sources.json'), 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
