"""Turns the simplified 2011 district borders into site/map.js.
usage: python3 scripts/build_map.py districts.geojson   (DataMeet Census_2011, projected and simplified with mapshaper; see README)"""
import csv, json, os, sys, collections as C
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
g = json.load(open(sys.argv[1]))['features']
info = list(csv.DictReader(open(f'{ROOT}/data/districts.csv', encoding='utf-8-sig')))
states = sorted({r['state'] for r in info}); by = {int(r['census_code'].split('-')[1]): r for r in info if r['census_code']}
fix = {'Arunanchal Pradesh': 'Arunachal Pradesh', 'Andaman & Nicobar Island': 'Andaman & Nicobar Islands'}
def state(p):
    c = p['censuscode'] or 0
    if c in by: return by[c]['state']
    if 532 <= c <= 541: return 'Telangana'
    s = fix.get(p['ST_NM'], p['ST_NM']); return s if s in states else None
polys = lambda f: f['geometry']['coordinates'] if f['geometry']['type'] == 'MultiPolygon' else [f['geometry']['coordinates']]
pts = [p for f in g for a in polys(f) for ring in a for p in ring]
x0, x1, y0, y1 = min(p[0] for p in pts), max(p[0] for p in pts), min(p[1] for p in pts), max(p[1] for p in pts); k = 1000 / (x1 - x0)
Q = lambda p: (round((p[0] - x0) * k), round((y1 - p[1]) * k))
def path(rings):
    t = ''
    for q in rings:
        t += f'M{q[0][0]} {q[0][1]}l' + ' '.join(f'{b[0]-a[0]} {b[1]-a[1]}' for a, b in zip(q, q[1:-1])) + 'z'
    return t.replace(' -', '-')
areas, edges = [], C.defaultdict(C.Counter)
for f in g:
    p = f['properties']; s = state(p); c = int(p['censuscode'] or 0); rings = []
    assert s or c == 0, p
    for a in polys(f):
        for ring in a:
            q = []
            for x in ring:
                v = Q(x)
                if not q or v != q[-1]: q.append(v)
            if len(q) > 3: rings.append(q)
            elif not rings: X, Y = q[0]; rings.append([(X, Y), (X + 2, Y), (X + 2, Y + 2), (X, Y + 2), (X, Y)])
    for q in rings:
        for e in zip(q, q[1:]): edges[s][tuple(sorted(e))] += 1
    areas.append([c, states.index(s) if s else -1, path(rings), round(p['lat'], 3), round(p['lon'], 3)])
# A state's outline is every edge used by only one of its districts.
out = []
for s in states: out.append(''.join(f'M{a[0]} {a[1]}L{b[0]} {b[1]}' for (a, b), n in edges[s].items() if n % 2))
assert {a[0] for a in areas} >= set(by) and len(areas) == 641
J = lambda x: json.dumps(x, separators=(',', ':'))
with open(f'{ROOT}/site/map.js', 'w') as f:
    f.write('// Made by scripts/build_map.py from DataMeet 2011 district borders (CC BY 2.5 IN). Do not edit by hand.\n// Each area: [2011 Census code, state, shape, latitude, longitude]\n')
    f.write(f'window.L100MAP={{\nh:{round((y1 - y0) * k)},\nstates:{J(out)},\nareas:[\n' + ',\n'.join(J(a) for a in areas) + ']}\n')
print('areas', len(areas), 'matched', len(by), 'KB', os.path.getsize(f'{ROOT}/site/map.js') // 1024, 'states with no outline', [s for s, o in zip(states, out) if not o])
