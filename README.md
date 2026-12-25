# 100 Lives
If 100 people lived in your district, what would their lives look like? 28 facts for 707 Indian districts, from the National Family Health Survey (NFHS-5, 2019 to 2021), in English and Hindi, with changes since 2015-16.

Website: https://gmparinn.github.io/100-lives/

To run it yourself, open `docs/index.html`. It is plain HTML, CSS and JavaScript, with no server or build tool. Links ending in `-hi` open in Hindi.

## Files
- `docs/text.js`: every phrase in English and Hindi. Correct wording there. Fixed English text is in `docs/index.html`.
- `docs/share.js`: draws the pictures people can save and share
- `docs/preview.png`, `docs/icon.svg`: the picture shown with shared links, and the tab icon. If the web address changes, update the `og:` lines in `docs/index.html`.
- `data/facts.csv`, `data/districts.csv`, `data/sources.csv`, `data/data_report.md`: the source figures, names, credits and notes
- `data/nfhs4.csv`: 2015-16 figures, for districts whose borders match
- `data/names_extra.csv`: Hindi corrections, and newer names for search
- `data/districts_2011.geojson`: simplified 2011 borders

## Rebuild and check
- `python3 scripts/build_data.py` makes `docs/data.js`
- `python3 scripts/build_map.py data/districts_2011.geojson` makes `docs/map.js`
- `python3 scripts/test_data.py` compares the site's data with the CSV files
- `scripts/check_pdfs.py` and `scripts/read_nfhs4.py` need a folder of the fact-sheet PDFs, which are not included

The borders file came from DataMeet's `2011_Dist.shp` through mapshaper, loaded with `snap snap-interval=0.0005`:
`-each "km2=this.area/1e6,lon=this.centroidX,lat=this.centroidY" -proj "+proj=aea +lat_1=12 +lat_2=32 +lat_0=22 +lon_0=82" -clean gap-fill-area=40km2 -simplify 3% weighted keep-shapes -filter-islands min-area=60km2 keep-shapes -o districts_2011.geojson format=geojson precision=1`

## Publish
GitHub Pages serves the `docs` folder of `main` (Settings, Pages, Deploy from a branch). Every push to `main` updates the website.

## Limits
- 141 districts whose borders changed after 2011 are in the lists, but not on the map or in the change figures.
- Reuse terms for the Census figures and the fact-sheet PDFs are unresolved. See `data/sources.csv`.
- The Hindi wording still needs a fluent reader.

## Credits
NFHS-5 district fact sheets: Government Open Data License - India. Borders: DataMeet, CC BY 2.5 IN, simplified. Hindi names: Wikidata (CC0) and Hindi Wikipedia (CC BY-SA).
