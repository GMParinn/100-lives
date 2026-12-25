# 100 Lives — data report (2026-12-25)

## What is delivered

- `facts.csv` — originally 21,210 rows (707 × 30); after corrections below, 20,503 rows (707 × 29). NFHS-5 only;
  `nfhs4` column present and blank throughout, as agreed.
- `sources.csv` — sources, URLs, licence terms, GODL attribution statement.
- `districts.csv` — 707 rows: Hindi names, Census 2011 code/population/area
  where boundaries unchanged, flag column (see district details section below).
- Boundaries file and NFHS-4→NFHS-5 district changes table: in progress
  2026-12-25, results appended below when complete.

Main source: official data.gov.in XLS "India Districts Factsheets of National
Family Health Survey (NFHS) - 5, 2019-2021 (Provisional)", Government Open
Data License – India (GODL). Values are kept at XLS precision (unrounded);
fact-sheet PDFs round to one decimal (sex ratio at birth to an integer).
Exact official fact wording, age groups and units are copied; sex ratio at
birth is females per 1,000 males, not a percentage.

## Markers and missing values (selected 30 facts)

The XLS preserves the fact-sheet markers: bracketed values (25–49 unweighted
cases) are stored as negative numbers, withheld values (<25 cases) as `*`.
Decoded in `facts.csv`: bracketed values shown positive with flag
`small_sample`; withheld values left blank (never 0) with flag
`withheld_star`.

- Bracketed: 395 cells (full vaccination 232, preschool attendance 155,
  sex ratio at birth 2, child anaemia 2, stunting 1, underweight 1,
  child marriage 1, teen mothers/pregnant 1).
- Withheld `*`: 16 cells (full vaccination 13 districts, preschool 3).
- Genuine zeros in XLS: 57 cells (preschool 27, teen mothers/pregnant 17,
  alcohol women 12, child marriage 1), flagged as below.
  Only zeros inside the PDF-checked districts have been verified against a
  fact sheet so far; those rows also carry `pdf_checked`.
- Men who are literate: **not published at district level** (not among the
  104 district fact-sheet indicators or XLS columns). Blank for all 707
  districts, flag `not_published_district_level`. No state figure substituted.
- No other missing values: every other selected fact has a value for all
  707 districts.

## Checks performed

1. **Bhopal full vaccination (12–23 months): NFHS-5 withheld `*`** in both the
   official PDF and the XLS (<25 unweighted cases); blank in `facts.csv`.
   The GitHub copy's 0% is wrong.
2. **Lakshadweep child marriage:** XLS = 1.32%. The official site offers no
   district fact sheet for Lakshadweep (empty district list; "File is not
   available"). The official NFHS-5 Union Territory fact sheet for
   Lakshadweep (single-district UT) gives 1.3% for women 20–24 married
   before 18 — consistent with the XLS. The 80.9% in one GitHub copy is wrong.
3. **Random sample:** 30 districts, seed 20261225, 17 states/UTs, pilot
   districts excluded (`check_sample_30.json`). Official PDFs obtained for
   29; Y.S.R. (Andhra Pradesh) PDF download failed repeatedly on the
   official site ("File Available" but Guest Download produced no file),
   so Y.S.R. is not PDF-checked. 841 selected-fact cells compared
   (29 districts × 29 published facts), including 18 bracket/`*` cells and
   3 zero cells in the sample. Pilot 5 districts were checked earlier the
   same way. Rows for the 34 PDF-checked districts carry flag `pdf_checked`.
4. **Exhaustive zero/bracket/`*` PDF check: not done.** 297 districts contain
   at least one such value among the selected facts; checking every one
   would need 297 PDFs, against the agreed "PDFs only for checking" scope.
   All such values are audited in the XLS and flagged; PDF verification
   covers the sample above. Awaiting Parin's decision on the exhaustive version.

## Conflicts found between official sources

### 1. Women who are literate — systematic XLS vs PDF conflict (phase-2 states)

In every phase-2 district checked (Bhopal, Jaipur in the pilot; Kurukshetra,
Dhar, Yamunanagar, Varanasi, Baghpat, Mahrajganj, Bargarh, Yanam,
Saraikela-Kharsawan, Mahamaya Nagar, Jalaun, Puri, Kapurthala, Agra in the
sample — 16 of 16), the XLS value is 0.9–4.3 percentage points **higher**
than the district fact sheet PDF. In every phase-1 district checked
(18 of 18), they match. No other selected fact showed any mismatch in
841 sample cells. Cause: unknown (see corrections section). 374 districts are in
phase-2 states/UTs. **Decision (Parin, 2026-12-25): keep the XLS values**,
flagged `conflict_do_not_display` on all 374
phase-2 women-literate rows. The website must not present this fact as
settled for phase-2 districts without noting the conflict.

### 2. XLS duplicates Chandel under Mizoram; Saiha missing

The XLS lists "Chandel" under both Manipur and Mizoram with identical data
(the only exact duplicate row in the file). Chandel is a Manipur district.
Mizoram's eighth NFHS-5 district, **Saiha, is missing from the XLS**.
**Decision (Parin, 2026-12-25): replaced.** `facts.csv` now has Saiha,
Mizoram with values from its official district fact sheet PDF (one-decimal
precision; e.g. full vaccination 60.3%, women literate 95.1%, child marriage
11.8%), flag `from_pdf`, source URL the IIPS
publication page with PDF page numbers. Chandel appears only under Manipur.
PDF licence remains unresolved (see below).

### 3. Minor XLS issues

- State name spelled "Maharastra" in the XLS; corrected to Maharashtra.
- District name variants vs official fact-sheet list: Mahrajganj
  (site: Maharajganj), Nicobars (site: Nicobar), Mahamaya Nagar and Punch
  (site uses these exact names). XLS names kept in `facts.csv`.

## Unresolved items

- Women-literate conflict: XLS values kept and flagged per Parin's decision; cause unresolved.
- Y.S.R. PDF check outstanding (official site download failure).
- Exhaustive PDF check of all 468 zero/bracket/`*` cells: scope decision.
- PDF licence: no licence statement found in fact-sheet PDFs; reuse terms
  for any PDF-sourced values are unresolved. XLS is GODL.
- District details stage: Census 2011 population/area/code only where
  boundaries unchanged since 2011 (blank, "no 2011 match", otherwise; no
  estimation or parent division). Research notes:
  `district_matching_research.md`, `hindi_names_research.md`. Known problems:
  no single official bulk Hindi-name list (india.gov.in Hindi directory was
  down/404 on 2026-12-25; LGD "local name" is the state language, not Hindi,
  and its download is CAPTCHA-gated; Wikidata Hindi labels are CC0 but
  non-official and must be flagged per name); Census PCA/A-01 licence not
  confirmed; `districts.csv` schema has no flag column for "no 2011 match"
  (propose adding `flag`); census_code format to confirm (state+district).
  Also decide: Hindi name of the NFHS-era district name vs current renamed
  name (e.g. Allahabad/Prayagraj).
- NFHS-4: deferred to a later run, only for unchanged-boundary districts.
- Boundaries (DataMeet) and district created/renamed/split table: pending.

## Corrections applied 2026-12-25 (Parin's instructions)

- Men literate rows removed (not published at district level): **29 facts, 20,503 rows, 707 unique districts**. No two districts have identical data across the 29 facts.
- Saiha, Mizoram rows flagged `from_pdf` with IIPS publication-page link and PDF page numbers; Chandel only under Manipur.
- Women literate: all 374 phase-2 rows flagged `conflict_do_not_display`, XLS values unchanged. Definition check: XLS header "Women (age 15-49) who are literate4 (%)"; PDF "14. Women who are literate4 (%)" under "Characteristics of Women (age 15-49 years)", footnote 4 "Refers to women who completed standard 9 or higher and women who can read a whole sentence or part of a sentence." The XLS contains no footnote text, so its footnote 4 cannot be verified from the file; age group and wording otherwise match. **Cause of the difference: unknown.**
- Bracketed values: positive, flagged `small_sample` (395 cells). **No negative numbers remain in `nfhs5`.** Withheld values blank, flagged `withheld_star` (16 cells).
- Y.S.R. PDF download failed again on the official site; substitute district Prakasam, Andhra Pradesh (random pick, same seed) checked instead: all 29 facts match the XLS, rows flagged `pdf_checked`. Y.S.R. itself remains unchecked. The 297-PDF exhaustive check will not be done, per Parin.
- Hindi names (district details stage): Wikidata labels for all districts, flagged `unofficial`.

### Zero values: 57 total

PDF-checked genuine zeros (4), flagged `genuine_zero_pdf_checked`: Punch (Jammu & Kashmir) — preschool_age5; Ernakulam (Kerala) — women_15_19_mothers_or_pregnant; Puri (Odisha) — alcohol_women_15plus; Varanasi (Uttar Pradesh) — women_15_19_mothers_or_pregnant.

`zero_xls_only` values (53), grouped by fact. None is a 0% for vaccination, electricity, literacy or institutional births — the only facts with zeros are preschool attendance, teen mothers/pregnant, alcohol use by women, and child marriage, so no implausible zero required a PDF check under Parin's rule:

- `preschool_age5` (26): Kra Daadi (Arunachal Pradesh); Longding (Arunachal Pradesh); Siang (Arunachal Pradesh); Morigaon (Assam); Kabeerdham (Chhattisgarh); Rajnandgaon (Chhattisgarh); Mungeli (Chhattisgarh); Aravali (Gujarat); Chhota Udaipur (Gujarat); Morbi (Gujarat); Surendranagar (Gujarat); Jind (Haryana); Badgam (Jammu & Kashmir); Rajouri (Jammu & Kashmir); Shupiyan (Jammu & Kashmir); Anantnag (Jammu & Kashmir); Ramban (Jammu & Kashmir); Udhampur (Jammu & Kashmir); Reasi (Jammu & Kashmir); Gumla (Jharkhand); Kargil (Ladakh); Gwalior (Madhya Pradesh); Khargone (West Nimar) (Madhya Pradesh); Singrauli (Madhya Pradesh); Alirajpur (Madhya Pradesh); Pathankot (Punjab)
- `women_15_19_mothers_or_pregnant` (15): Balod (Chhattisgarh); Diu (Dadra and Nagar Haveli & Daman and Diu); Kupwara (Jammu & Kashmir); Kathua (Jammu & Kashmir); Baramula (Jammu & Kashmir); Bandipore (Jammu & Kashmir); Pulwama (Jammu & Kashmir); Shupiyan (Jammu & Kashmir); Jammu (Jammu & Kashmir); Pathanamthitta (Kerala); Kollam (Kerala); Leh(Ladakh) (Ladakh); Kargil (Ladakh); Gondiya (Maharashtra); Ambedkar Nagar (Uttar Pradesh)
- `alcohol_women_15plus` (11): Kaithal (Haryana); Jind (Haryana); Kupwara (Jammu & Kashmir); Srinagar (Jammu & Kashmir); Pulwama (Jammu & Kashmir); Kozhikode (Kerala); Thiruvananthapuram (Kerala); Kolhapur (Maharashtra); New Delhi (NCT of Delhi); Karaikal (Puducherry); Tirunelveli (Tamil Nadu)
- `women_20_24_married_before_18` (1): Pathanamthitta (Kerala)

### Zero spot-checks (Parin's instruction, 2026-12-25)

Five preschool zeros from different states checked against official PDFs —
Gumla (Jharkhand), Morigaon (Assam), Jind (Haryana), Pathankot (Punjab),
Khargone (West Nimar) (Madhya Pradesh) — all show 0.0 in the PDF. The single
child-marriage zero, Pathanamthitta (Kerala), also shows 0.0. All six are
correct, so the remaining preschool zeros were not checked. These six rows
now flag `genuine_zero_pdf_checked` (10 PDF-checked genuine zeros in total;
47 `zero_xls_only` remain).

## District details stage (2026-12-25)

`districts.csv` delivered: 707 rows, columns
`state,district,district_hindi,census_code,population,population_year,area_km2,flag`.
State/district spelling identical to `facts.csv`; key match re-run after
assembly: **707 of 707 districts match, no non-matching names in either file**.

- Hindi names: Wikidata `hi` labels (CC0), flagged `unofficial`;
  696/707 filled. Blank (11): all NCT of Delhi districts (Central, East,
  New Delhi, North, North East, North West, Shahdara, South, South East,
  South West, West) — no Hindi label on their Wikidata items, flagged
  `unofficial_no_label_found`. Nothing transliterated. Some labels are the
  current renamed name (e.g. Allahabad → प्रयागराज), some the NFHS-era name
  (e.g. Gurgaon → गुड़गांव); per-row notes in `hindi_names.csv`,
  method in `hindi_names_report.md`.
- Census 2011: population from Primary Census Abstract (catalogue 6191),
  area from Table A-1 (catalogue 42526); population identical in both files
  for all 640 Census districts. Census code is state+district as text
  (e.g. `23-444`), leading zeros preserved. **566 districts matched**
  (boundaries unchanged since 2011, `population_year=2011`); **141 flagged
  `no_2011_match`** with code/population/area blank: 70 districts created
  after Census 2011 geography, 52 parent districts that lost territory
  (blank even where the name was kept, e.g. Thane), 8 Delhi districts
  redrawn in 2012, 11 other territory-change/uncertain cases. Method,
  per-state counts and sources: `census_match_report.md`;
  per-district reasons: `census_match.csv`.
- Notable: in Telangana only Hyderabad matches; East/West Godavari gained
  Khammam mandals (no match); both Goa districts no match (Ponda taluka
  transfer 2015); Koch Bihar no match (2015 enclave exchange).
- Uncertain, marked no match: Jalpaiguri, Nadia, Maldah, East Khasi Hills,
  Karimganj (2015 Land Boundary Agreement adverse-possession areas; legal
  transfer but de facto possession likely unchanged — unverified, exception
  not assumed; Parin's decision could flip these five to match).
- Licence: no licence statement on Census catalogue pages beyond
  "© 2026, ORGI Digital Library, All Rights Reserved" — reuse terms
  unresolved, recorded in `sources.csv`. Wikidata is CC0.
- Still pending from original brief: district boundaries file (DataMeet)
  and NFHS-4→NFHS-5 district created/renamed/split table; NFHS-4 values
  deferred to a later run for unchanged-boundary districts.
- Decision (Parin, 2026-12-25): the five LBA districts stay `no_2011_match`.

## Additional checks and deliverables (2026-12-25, Parin's list)

1. **Chandigarh menstrual hygiene:** XLS 8.72% vs official UT fact sheet
   93.4% (indicator 124, total; urban 93.3, rural `*`). No district fact
   sheet is offered for Chandigarh on the IIPS site (single-district UT).
   Value **not changed yet** — awaiting Parin's decision (replace from PDF
   flagged `from_pdf`, or keep XLS flagged `conflict_do_not_display`).
2. **Full comparisons, all 29 facts:** Chandigarh — 2 mismatches (menstrual
   hygiene; women literate PDF 78.7 vs XLS 82.96, already flagged).
   Vidisha — 1 mismatch (women literate PDF 64.8 vs XLS 68.89, already
   flagged). Lakshadweep (UT sheet) — 1 mismatch (women literate PDF 95.2
   vs XLS 96.5). All other facts match. Rows flagged `pdf_checked`.
3. **Delhi women's literacy confirmed different:** all 11 NCT of Delhi
   district PDFs are 0.9–2.1 points below the XLS (e.g. Central PDF 83.5 vs
   XLS 84.69; North PDF 80.0 vs XLS 81.86; South West PDF 87.5 vs XLS
   88.26). All 11 rows now flagged `conflict_do_not_display`, as is
   Lakshadweep's. Total `conflict_do_not_display` rows: 386
   (374 phase-2 + 11 Delhi + 1 Lakshadweep). The conflict is therefore not
   confined to phase-2 states; cause remains unknown. Other states not
   checked for this fact remain unflagged — absence of the flag is not proof
   of agreement.
4. **Delhi Hindi names:** 10/11 filled from Hindi Wikipedia titles, flagged
   `unofficial`, merged into `districts.csv` (706/707 Hindi coverage).
   South East remains blank — no Hindi Wikipedia article exists.
5. **Boundaries:** no openly licensed file exactly matches the 707 NFHS-5
   districts as of March 2017. DHS Spatial Data Repository has the exact
   707 shapefile but follows US State Department borders / excludes disputed
   areas and is not openly licensed — rejected under the official-borders
   rule, not downloaded. geoBoundaries gbOpen ADM2 (ODbL, 2021 vintage):
   706/707 name-match, only Charkhi Dadri missing, 29 extra polygons
   (28 post-frame districts + unnamed DATA NOT AVAILABLE over
   PoK/Gilgit-Baltistan); parent polygons smaller than NFHS-5 territory.
   DataMeet Census 2011 (CC BY 2.5 India): 637/707 name-match, 566
   territory-correct. Details and full unmatched lists:
   `boundaries_report.md`. No borders drawn or guessed. Boundary file
   choice for the website is Parin's decision.
6. **District changes NFHS-4→NFHS-5:** `district_changes_nfhs4_nfhs5.csv`
   (82 rows, sourced per entry): 64 created, 6 split-from, 3 abolished by
   split, 4 renames (NFHS-5 retains old names), 5 state reassignments.
   Reconciles exactly: 640 + 70 − 3 = 707. Method:
   `district_changes_report.md`.
7. This report updated; `districts.csv` delivery is recorded above.

## Final corrections (2026-12-25, Parin's decisions)

- **Chandigarh menstrual hygiene replaced:** XLS value **8.72** replaced
  with **93.4** from the official NFHS-5 Chandigarh UT fact sheet
  (indicator 124, total; page 6), flagged `from_pdf`, source IIPS
  publication page. Old XLS value 8.72 recorded here.
- **Boundaries decision:** use DataMeet Census 2011 boundaries for the 566
  districts whose territory matches; do not use geoBoundaries; do not draw
  the other 141 districts.
- **Hindi name checks:** Dhar corrected धर → **धार**, Amethi corrected
  छत्रपति शाहूजी महाराज नगर (former name) → **अमेठी**, Dima Hasao corrected
  उत्तर कछर (former name) → **डिमा हासाओ** — all from Hindi Wikipedia
  article titles (धार ज़िला, अमेठी ज़िला, डिमा हासाओ जिला), still flagged
  `unofficial`. Jayashankar Bhupalapally: Wikidata Hindi label is only
  जयशंकर (short form); no Hindi Wikipedia article or full Hindi label
  found, so जयशंकर is kept as-is, flagged `unofficial`, and noted here as
  truncated.
- Final files sent 2026-12-25: `facts.csv` (20,503 rows), `districts.csv`
  (707 rows, keys match facts.csv 707/707), `sources.csv`, this report.
  No further research for now, per Parin.
