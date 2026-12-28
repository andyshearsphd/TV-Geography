# TV-Geography

**Where television is set**: an interactive map of the settings of 7,916 television shows, 1944 to 2026.

Live map: https://andyshearsphd.github.io/TV-Geography/

Map and database by [Andy Shears](https://andyshearsphd.github.io/Portfolio/). © 2026 Andy Shears.

## Sources
- Shows and settings: TV Geography Database, compiled by Andy Shears. Many details were checked against Wikipedia, Wikidata and TheTVDB.
- Many city coordinates: [GeoNames](https://www.geonames.org/), CC BY 4.0.
- Base maps: U.S. Census Bureau (via us-atlas) and Natural Earth (via world-atlas).
- Population: 2020 Census.

## Files
- `index.html`, `map.js`: the page and all of its code
- `places.json`, `shows.json`: places and shows, one record per line
- `states.json`, `world.json`: base maps (TopoJSON)

Built with D3 and topojson-client. No build step.
