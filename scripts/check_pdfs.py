"""Compare facts.csv with the official NFHS-5 district fact-sheet PDFs.
usage: python3 -I check_pdfs.py facts.csv PDF_ROOT"""
import csv, os, re, subprocess, sys, collections as C
from concurrent.futures import ThreadPoolExecutor
P = {
 'sex_ratio_at_birth': r'Sex ratio at birth for children born in the last five years \(females per 1,000 males\)',
 'institutional_births': r'\d+\. Institutional births \(%\)',
 'full_vaccination_12_23m': r"fully vaccinated based on information from either vaccination card or mother's recall ?\d* ?\(%\)",
 'stunting_under5': r'under 5 years who are stunted \(height-for-age\) ?\d* ?\(%\)',
 'underweight_under5': r'under 5 years who are underweight \(weight-for-age\) ?\d* ?\(%\)',
 'anaemia_children_6_59m': r'Children age 6-59 months who are anaemic \(<11\.0 g/dl\) ?\d* ?\(%\)',
 'preschool_age5': r'attended pre-primary school during the school year 2019-20 \(%\)',
 'women_literate_15_49': r'Women who are literate ?\d* ?\(%\)',
 'women_10plus_years_schooling': r'Women with 10 or more years of schooling \(%\)',
 'females_6plus_ever_attended_school': r'Female population age 6 years and above who ever attended school \(%\)',
 'women_20_24_married_before_18': r'Women age 20-24 years married before age 18 years \(%\)',
 'women_15_19_mothers_or_pregnant': r'already mothers or pregnant at the time of the survey \(%\)',
 'any_family_planning_method': r'\d+\. Any method ?\d* ?\(%\)',
 'menstrual_hygiene_15_24': r'hygienic methods of protection during their menstrual period ?\d* ?\(%\)',
 'electricity': r'households with electricity \(%\)',
 'improved_drinking_water': r'improved drinking-water source ?\d* ?\(%\)',
 'improved_sanitation': r'improved sanitation facility ?\d* ?\(%\)',
 'clean_cooking_fuel': r'using clean fuel for cooking ?\d* ?\(%\)',
 'health_insurance': r'health insurance/financing scheme \(%\)',
 'anaemia_all_women_15_49': r'All women age 15-49 years who are anaemic ?\d* ?\(%\)',
 'overweight_obese_women_15_49': r'Women who are overweight or obese \(BMI ≥ ?25\.0 kg/m2\) ?\d* ?\(%\)',
 'tobacco_women_15plus': r'Women age 15 years and above who use any kind of tobacco \(%\)',
 'tobacco_men_15plus': r'(?<!Wo)Men age 15 years and above who use any kind of tobacco \(%\)',
 'alcohol_women_15plus': r'Women age 15 years and above who consume alcohol \(%\)',
 'alcohol_men_15plus': r'(?<!Wo)Men age 15 years and above who consume alcohol \(%\)',
}
BS = r'Blood sugar level - high or very high \(>140 mg/dl\) or taking medicine to control blood sugar level ?\d* ?\(%\)'
BP = r'Elevated blood pressure \(Systolic ≥ ?140 mm of Hg and/or Diastolic ≥ ?90 mm of Hg\) or taking medicine to control blood pressure \(%\)'
V = r'\s*(\(?[\d,]*\.?\d+\)?|\*)(?=\s|$)'
norm = lambda s: re.sub(r'[^a-z]', '', s.lower().replace('&', 'and'))
def read(f):
    t = subprocess.run(['pdftotext', '-layout', f, '-'], capture_output=True, text=True).stdout
    t = re.sub(r'\s+', ' ', t.replace('’', "'").replace('–', '-'))
    out = {}
    for k, p in P.items():
        m = re.search(p + V, t)
        # a wrapped label can have its numbers printed on the first line, before the last words
        if not m and k == 'full_vaccination_12_23m':
            m = re.search(r"fully vaccinated based on information from either vaccination card or\s*(\(?[\d.]+\)?|\*).{0,40}?mother's recall", t)
        if m: out[k] = m[1]
    for k, p in (('high_blood_sugar', BS), ('high_blood_pressure', BP)):
        for sex, m in zip(('women', 'men'), re.findall(p + V, t)): out[f'{k}_{sex}_15plus'] = m
    return out
def main(facts, root):
    d = C.defaultdict(dict)
    for x in csv.DictReader(open(facts, encoding='utf-8-sig')): d[(x['state'], x['district'])][x['fact_id']] = x
    pdf = {}
    for dp, _, fs in os.walk(root):
        for f in fs:
            if not f.startswith('.'): pdf[(norm(os.path.basename(dp)), norm(f))] = os.path.join(dp, f)
    with ThreadPoolExecutor(os.cpu_count()) as ex: got = dict(zip(pdf, ex.map(read, pdf.values())))
    # Match by name first; then pair leftovers inside a state by their closest set of values.
    st = {s: norm(s).replace('islands', 'island').replace('anddamananddiu', 'damandiu').replace('dadraandnagar', 'dadranagar').replace('jammuand', 'jammu').replace('nicobarisland', 'nicobarisland').replace('andamanandnicobar', 'andamannicobar') for s, _ in d}
    match = {k: (st[k[0]], norm(k[1])) for k in d if (st[k[0]], norm(k[1])) in got}
    used = set(match.values()); byname = len(match)
    num = lambda v: None if v in (None, '', '*') else float(re.sub(r'[(),]', '', v))
    def score(k, g):
        q = [(num(g.get(f)), num(x['nfhs5'])) for f, x in d[k].items() if f != 'women_literate_15_49']
        q = [(a, b) for a, b in q if a is not None and b is not None]
        return sum(abs(a - b) <= .06 or (b > 200 and abs(a - b) <= .6) for a, b in q) / max(1, len(q)) if len(q) > 15 else 0
    for k in d:
        if k in match: continue
        c = max(((score(k, got[g]), g) for g in got if g[0] == st[k[0]] and g not in used), default=(0, None))
        if c[0] > .8: match[k] = c[1]; used.add(c[1])
    ok, bad, unread, lit = 0, [], C.Counter(), []
    for k, g in match.items():
        for f, x in d[k].items():
            raw = got[g].get(f)
            if raw is None: unread[f] += 1; continue
            a, b = num(raw), num(x['nfhs5'])
            star_ok = (raw == '*') == ('withheld' in x['flag'])
            same = star_ok and ('(' in raw) == ('small_sample' in x['flag']) and (a is None or b is not None and abs(a - b) <= (.6 if b > 200 else .06))
            if same: ok += 1
            elif f == 'women_literate_15_49': lit.append((*k, b, a, x['flag']))
            else: bad.append((*k, f, x['nfhs5'], raw, x['flag']))
    print('PDFs', len(pdf), '| districts matched', len(match), 'by name', byname, '| of', len(d))
    print('values equal', ok, '| different', len(bad), '| unread', sum(unread.values()), dict(unread.most_common(5)))
    print('women-literate mismatches', len(lit), 'flagged', sum('conflict' in x[4] for x in lit))
    print('not matched', [k for k in d if k not in match]); print('unused PDFs', [g for g in got if g not in used][:20])
    for b in bad[:60]: print(b)
    print('literacy differs but is not flagged:', [b[:2] for b in lit if 'conflict' not in b[4]])
main(*sys.argv[1:])
