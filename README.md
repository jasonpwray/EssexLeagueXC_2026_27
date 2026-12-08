# Essex XC League 26/27 – Results & Standings

An unofficial static site showing team and individual standings, race results and charts for the Essex Cross Country League 2026/27, built from the published results on Roster Athletics.

## Files
- `index.html` – the page and the small loader that reads the data files
- `app.js` – the charts and tables
- `d3.min.js` – the D3 charting library (bundled, so the page needs no other sites)
- `data/*.json` – the results and standings

## Publishing on GitHub Pages
Settings → Pages → Build and deployment → Source: "Deploy from a branch", Branch: `main`, folder `/ (root)`.

## Updating after a race
Replace the files in `data/` with the new versions and commit. The page picks them up automatically.
