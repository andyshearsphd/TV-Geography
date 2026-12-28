# TV-Geography

**Where television is set**: an interactive map of the settings of 7,917 television shows, 1944 to 2026.

Live map: https://andyshearsphd.github.io/TV-Geography/

Map and database by [Andy Shears](https://andyshearsphd.github.io/Portfolio/). © 2026 Andy Shears.

## Sources
- Shows and settings: TV Geography Database, compiled by Andy Shears. Many details were checked against Wikipedia, Wikidata and TheTVDB.
- Many city coordinates: [GeoNames](https://www.geonames.org/), CC BY 4.0.
- Base map: Natural Earth 1:10m, version 5.1.2, public domain.
- Population: 2020 Census.

## Files
- `index.html`, `map.js`: the page and all of its code
- `places.json`, `shows.json`: places and shows, one record per line
- `base.json`: base map (TopoJSON), countries and US states cut from the same lines

Built with D3 and topojson-client. No build step.
