"""Checks that site/data.js still says what data/facts.csv says. usage: python3 scripts/test_data.py"""
import csv, json, os, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
t = open(f'{R}/site/data.js').read(); get = lambda k: json.loads(re.search(rf'^{k}:(.*?),?\}}?$', t, re.M)[1])
facts, states = get('facts'), get('states'); d = json.loads(t[t.index('\nd:[') + 3:t.rindex(']') + 1])
src = {}
for r in csv.DictReader(open(f'{R}/data/facts.csv', encoding='utf-8-sig')): src.setdefault((r['state'], r['district']), {})[r['fact_id']] = r
assert len(d) == len(src) == 707 and 'women_literate_15_49' not in facts
n = blank = 0
for (s, _), z, x in ((k, src[k], x) for k, x in zip(sorted(src), d)):
    assert states[x[1]] == s and len(x[2]) == 28
    for i, f in enumerate(facts):
        a, v, m = z[f], x[2][i], (x[3] or '.' * 28)[i]; n += 1
        if v is None: blank += 1; assert m == 'w' and a['nfhs5'] == ''; continue
        o = float(a['nfhs5']); assert abs(o - v) <= (.5 if f.startswith('sex') else .1) and (v == 0) == (o == 0) and (m == 's') == ('small_sample' in a['flag'])
assert blank == 16 and n == 707 * 28
old = {}
for r in csv.DictReader(open(f'{R}/data/nfhs4.csv', encoding='utf-8')): old[(r['state'], r['district'], r['fact_id'])] = r
f4 = get('facts4'); m = 0
for k, x in zip(sorted(src), d):
    for i, f in enumerate(f4):
        r = old.get((*k, f)); v = x[8][i] if x[8] else None
        assert (v is None) == (not r or r['nfhs4'] == ''), (k, f)
        if v is not None: m += 1; assert v == float(r['nfhs4']) and (x[9] or '.' * 18)[i] == ('s' if r['flag'] else '.')
print('ok:', m, 'NFHS-4 values match in', sum(bool(x[8]) for x in d), 'districts')
print('ok:', n, 'values match,', blank, 'blank (withheld by the survey)')
