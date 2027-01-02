# TV-Geography

**Where television is set**: an interactive map of the settings of 9,891 television shows, 1941 to 2026.

Live map: https://andyshearsphd.github.io/TV-Geography/

Map and database by [Andy Shears](https://andyshearsphd.github.io/Portfolio/). © 2026 Andy Shears.

## Sources
- Shows and settings: TV Geography Database, compiled by Andy Shears. Show details checked against Wikipedia, Wikidata and TheTVDB.
- Many city coordinates: [GeoNames](https://www.geonames.org/), CC BY 4.0.
- Base map: Natural Earth 1:10m, version 5.1.2, public domain. Closer city outlines (cities.json): Census Bureau 1:500,000 boundaries, public domain. Neighborhood points: Wikipedia, CC BY-SA 4.0.
- Population: 2020 Census.

## Files
- `index.html`, `map.js`: the page and all of its code
- `places.json`, `shows.json`: places and shows, one record per line
- `base.json`: base map (TopoJSON), countries and US states cut from the same lines

Built with D3 and topojson-client. No build step.
