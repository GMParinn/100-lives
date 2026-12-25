"""Reads the NFHS-4 (2015-16) column of the district fact-sheet PDFs into data/nfhs4.csv.
Kept only where the 2011 borders match, so both surveys describe the same land.
usage: python3 -I scripts/read_nfhs4.py PDF_ROOT"""
import csv, os, re, sys, subprocess, collections as C
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
src = open(f'{HERE}/check_pdfs.py').read(); exec(src[:src.index('def main')])   # the same label patterns
V2 = r'\s*(\(?[\d,]*\.?\d+\)?|\*)(?:\s+(\(?[\d,]*\.?\d+\)?|\*|na))?(?=\s|$)'
def text(f):
    t = subprocess.run(['pdftotext', '-layout', f, '-'], capture_output=True, text=True).stdout
    head = re.search(r'NFHS-5.{0,40}?NFHS-4', re.sub(r'\s+', ' ', t))
    return t.replace('’', "'").replace('–', '-'), bool(head)
def pairs(f):
    raw, head = text(f); t = re.sub(r'\s+', ' ', raw); out = {}
    # Each label must be followed by its own two numbers, before the next numbered row starts.
    for k, p in P.items():
        m = re.search(p + V2, t)
        if not m and k == 'full_vaccination_12_23m': m = re.search(r'fully vaccinated based on information from either vaccination card or\s*(\(?[\d.]+\)?|\*)\s+(\(?[\d.]+\)?|\*|na)', t)
        if m: out[k] = (m[1], m[2])
    for k, p in (('high_blood_sugar', BS), ('high_blood_pressure', BP)):
        for sex, m in zip(('women', 'men'), re.findall(p + V2, t)): out[f'{k}_{sex}_15plus'] = m
    return out, head
pdf = {(norm(os.path.basename(dp)), norm(f)): os.path.join(dp, f) for dp, _, fs in os.walk(sys.argv[1]) for f in fs if not f.startswith('.')}
with ThreadPoolExecutor(os.cpu_count()) as ex: got = dict(zip(pdf, ex.map(pairs, pdf.values())))
d = C.defaultdict(dict)
for x in csv.DictReader(open(f'{ROOT}/data/facts.csv', encoding='utf-8-sig')): d[(x['state'], x['district'])][x['fact_id']] = x
info = {(r['state'], r['district']): r for r in csv.DictReader(open(f'{ROOT}/data/districts.csv', encoding='utf-8-sig'))}
num = lambda v: None if v in (None, '', '*', 'na') else float(re.sub(r'[(),]', '', v))
def score(k, g):
    q = [(num(a), num(d[k][f]['nfhs5'])) for f, (a, b) in g.items() if f != 'women_literate_15_49']; q = [(a, b) for a, b in q if None not in (a, b)]
    return sum(abs(a - b) <= (.6 if b > 200 else .06) for a, b in q) / max(1, len(q)) if len(q) > 15 else 0
rows, st, nohead, nocol, miss = [], C.Counter(), [], [], C.Counter(); used = {}
for k in d:
    s = norm(k[0])[:4]; c = [(score(k, g), f) for f, (g, h) in got.items() if f[0][:4] == s or f[0].startswith(('nct', 'jammu', 'ladakh', 'dadra', 'andaman'))]
    top = max(c, default=(0, None))
    if top[0] < .97: st['no pdf'] += 1; print('no pdf match', k, round(top[0], 2)); continue
    assert top[1] not in used, (k, used.get(top[1])); used[top[1]] = k
    g, head = got[top[1]]; same = bool(info[k]['census_code'])
    has = sum(num(b) is not None for a, b in g.values())
    st[('same borders' if same else 'borders changed', 'NFHS-4 column' if has > 5 else 'none')] += 1
    if not same: continue
    if has <= 5: nocol.append(k); continue
    if not head: nohead.append(k)
    for f in d[k]:
        if f == 'women_literate_15_49': continue
        a, b = g.get(f, (None, None))
        if b in (None, '', 'na'): miss[f] += 1; continue
        rows.append([*k, f, '' if b == '*' else num(b), 'withheld_star' if b == '*' else 'small_sample' if '(' in b else ''])
with open(f'{ROOT}/data/nfhs4.csv', 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['state', 'district', 'fact_id', 'nfhs4', 'flag']); w.writerows(rows)
print(dict(st)); print('rows', len(rows)); print('missing or na by fact', miss.most_common()); print('same borders but no NFHS-4 column', len(nocol), nocol[:40]); print('column heading not found', len(nohead), nohead[:5])
