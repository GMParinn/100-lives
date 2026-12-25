"""Turns data/facts.csv and the state outlines into docs/data.js, checking everything on the way.
usage: python3 scripts/build_data.py [states.geojson]"""
import csv, json, sys, os, collections as C
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Left out everywhere: the data.gov.in file and the official fact sheets disagree in phase-2 states and Delhi.
DROP = {'women_literate_15_49'}
rows = list(csv.DictReader(open(f'{ROOT}/data/facts.csv', encoding='utf-8-sig')))
facts = [f for f in dict.fromkeys(r['fact_id'] for r in rows) if f not in DROP]
d = C.defaultdict(dict)
for r in rows: d[(r['state'], r['district'])][r['fact_id']] = r
assert len(d) == 707 and len(facts) == 28
# NFHS-4 (2015-16), only where the borders match. The sex ratio is left out: it swings too much between surveys to compare in one district.
old = C.defaultdict(dict)
for r in csv.DictReader(open(f'{ROOT}/data/nfhs4.csv', encoding='utf-8')):
    if r['fact_id'] != 'sex_ratio_at_birth': old[(r['state'], r['district'])][r['fact_id']] = r
facts4 = [f for f in facts if any(f in z for z in old.values())]
assert len(facts4) == 18 and not set(old) - set(d)
def earlier(k):
    assert not old.get(k) or info[k]['census_code'], k
    v, m = [], ''
    for f in facts4:
        r = old.get(k, {}).get(f); x = r['nfhs4'] if r else ''
        v.append(float(x) if x else None); m += '.' if not r or not r['flag'] else r['flag'][0]
    return [v, m if m.strip('.') else ''] if any(x is not None for x in v) else [0, '']
def label(s, n):
    if s == 'NCT of Delhi' and n not in ('New Delhi', 'Shahdara'): return n + ' Delhi'
    if s == 'Sikkim': return n.replace('  ', ' ').replace('District', 'Sikkim')
    return {'Leh(Ladakh)': 'Leh', 'Nicobars': 'Nicobar', 'Sri Potti Sriramulu Nello': 'Sri Potti Sriramulu Nellore', 'North Twenty Four Pargana': 'North Twenty Four Parganas', 'South Twenty Four Pargana': 'South Twenty Four Parganas'}.get(n, n)
states = sorted({s for s, _ in d})
# Second file: Hindi names and 2011 Census facts. names_extra.csv holds our own fixes and newer names, kept apart from it.
info = {(r['state'], r['district']): r for r in csv.DictReader(open(f'{ROOT}/data/districts.csv', encoding='utf-8-sig'))}
more = {(r['state'], r['district']): r for r in csv.DictReader(open(f'{ROOT}/data/names_extra.csv', encoding='utf-8'))}
assert set(info) == set(d) and not set(more) - set(d), set(more) - set(d)
out = []
for (s, n), z in sorted(d.items(), key=lambda k: (k[0][0], k[0][1])):
    assert set(z) >= set(facts), (s, n)
    vals, marks = [], ''
    for f in facts:
        r = z[f]; v = r['nfhs5'].strip()
        if v == '':
            assert 'withheld_star' in r['flag'], (s, n, f)
            vals.append(None); marks += 'w'; continue
        v = float(v); assert v >= 0 and (v <= 100 or f == 'sex_ratio_at_birth'), (s, n, f, v)
        # One decimal, as the official fact sheets print it. Never let rounding turn "a few" into "none" or "nearly all" into "all".
        q = round(v) if f == 'sex_ratio_at_birth' else round(v, 1)
        if q == 0 and v > 0: q = .1
        if q == 100 and v < 100: q = 99.9
        vals.append(q); marks += 's' if 'small_sample' in r['flag'] else '.'
    a, b = info[(s, n)], more.get((s, n), {})
    assert bool(a['census_code']) == bool(a['population']) == ('no_2011_match' not in a['flag']), (s, n)
    out.append([label(s, n), states.index(s), vals, marks if marks.strip('.') else '', b.get('hindi_fix') or a['district_hindi'], b.get('also_known_as', ''), int(a['population'] or 0), int((a['census_code'] or '-0').split('-')[1]), *earlier((s, n))])
assert len({(o[0], o[1]) for o in out}) == 707
J = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))
with open(f'{ROOT}/docs/data.js', 'w') as f:
    f.write('// Made by scripts/build_data.py. Do not edit by hand.\n// Each district: [name, state, values in the order of "facts", marks (s small sample, w withheld), Hindi name, other names, people in 2011, 2011 Census code]\n// The last two are 0 where the borders changed after 2011.\n// Then the 2015-16 values in the order of "facts4" (0 if there are none to compare) and their marks.\nwindow.L100={\n')
    f.write(f'facts:{J(facts)},\nfacts4:{J(facts4)},\nstates:{J(states)},\nd:[\n' + ',\n'.join(J(o) for o in out) + ']}\n')
c = C.Counter(''.join(o[3] for o in out)); print('districts', len(out), 'facts', len(facts), 'small', c['s'], 'withheld', c['w'], 'KB', os.path.getsize(f'{ROOT}/docs/data.js') // 1024)
