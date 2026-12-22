"""Mardin Kapı–Keçi Burcu çevresinin yaya yolları ve çimenleri (OSM, ODbL) → park.json (yarım metre tamsayı).
python -I scripts/diyarbakir/park.py osm_mk.json src/app/games/diyarbakirsur/park.json"""
import json, math, sys
d = json.load(open(sys.argv[1]))['elements']; KX, KZ = 111320 * math.cos(math.radians(37.911)), 110950
N = {e['id']: (round((e['lon'] - 40.2310) * KX * 2), round((37.9110 - e['lat']) * KZ * 2)) for e in d if e['type'] == 'node'}
pts = lambda w: [v for n in w['nodes'] if n in N for v in N[n]]
way, grass = [], []
for e in d:
    t = e.get('tags', {})
    if e['type'] != 'way': continue
    if t.get('highway') in ('footway', 'path', 'steps', 'pedestrian'): way.append(pts(e))
    if t.get('landuse') == 'grass': grass.append(pts(e))
json.dump({'src': '© OpenStreetMap katkıcıları (ODbL)', 'way': way, 'grass': grass}, open(sys.argv[2], 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(way), len(grass))
