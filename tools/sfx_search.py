"""Search Wikimedia Commons for freely licensed audio. usage: sfx_search.py out.json"""
import json, sys, urllib.request, urllib.parse, re
UA = {'User-Agent': 'KidsLearningGames-SoundFetcher/1.0 (private family project)'}
QUERIES = {
  'cow': ['cow moo', 'cattle mooing'], 'pig': ['pig grunt', 'pig oink'], 'sheep': ['sheep bleat', 'sheep baa'],
  'chicken': ['hen clucking', 'chicken clucking'], 'duck': ['duck quack', 'mallard quack'], 'horse': ['horse neigh', 'horse whinny'],
  'dog': ['dog bark', 'dog barking'], 'cat': ['cat meow', 'cat meowing'],
  'car': ['car horn', 'car engine start'], 'bus': ['bus horn', 'bus door'], 'tractor': ['tractor engine', 'tractor'],
  'truck': ['truck air horn', 'lorry horn'], 'plane': ['airplane flyover', 'jet aircraft takeoff'], 'helicopter': ['helicopter flyby', 'helicopter'],
  'train': ['steam locomotive whistle', 'steam train'], 'boat': ['boat horn', 'motorboat'], 'ship': ['ship horn', 'ship foghorn'],
  'firetruck': ['fire engine siren', 'Martinshorn'], 'police': ['police siren', 'police car siren'], 'excavator': ['excavator', 'reversing beeper'],
  'rooster': ['rooster crowing']
}
FREE = re.compile(r'public domain|cc0|cc[- ]by(?![- ]nc)', re.I)
out = {}
for key, qs in QUERIES.items():
    seen = {}
    for q in qs:
        params = {'action': 'query', 'format': 'json', 'generator': 'search', 'gsrnamespace': '6', 'gsrlimit': '25',
                  'gsrsearch': f'{q} filemime:audio', 'prop': 'imageinfo', 'iiprop': 'url|size|mime|extmetadata',
                  'iiextmetadatafilter': 'LicenseShortName|Artist|LicenseUrl'}
        url = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(params)
        try:
            data = json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30))
        except Exception as e:
            print('ERR', key, q, e); continue
        for p in (data.get('query', {}).get('pages', {}) or {}).values():
            ii = (p.get('imageinfo') or [{}])[0]
            md = ii.get('extmetadata', {})
            lic = md.get('LicenseShortName', {}).get('value', '')
            if not FREE.search(lic) or 'nc' in lic.lower() or 'nd' in lic.lower().replace('and', ''): continue
            artist = re.sub('<[^>]+>', '', md.get('Artist', {}).get('value', '')).strip()
            seen[p['title']] = {'title': p['title'], 'url': ii.get('url'), 'size': ii.get('size'), 'mime': ii.get('mime'),
                                'license': lic, 'artist': artist[:120], 'page': 'https://commons.wikimedia.org/wiki/' + urllib.parse.quote(p['title'].replace(' ', '_'))}
    out[key] = sorted(seen.values(), key=lambda x: x['size'] or 0)[:12]
    print(key, len(out[key]), ' | '.join(x['title'][5:60] for x in out[key][:5]), flush=True)
json.dump(out, open(sys.argv[1], 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
