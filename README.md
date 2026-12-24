# Tape Change

[Open the interactive example](https://coolcode.ca/tapechange/#month=1979-11&mode=ship)

Race cassettes against eight-tracks over 132 months. Switch from factory output to net shipments to see the lead change.

<!-- coolcode:guide -->
Play the tape deck or choose November 1979. Production favoured cassettes, while net shipments favoured eight-tracks. Read the original bulletin for exact units. The quiz skips months with a tie or confidential value.
<!-- /coolcode:guide -->

## Sources and interpretation

[Statistics Canada](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1610006901) · 1978–1988 · checked 2026-12-24.

- [ZIP of CSV](https://www150.statcan.gc.ca/n1/tbl/csv/16100069-eng.zip) · Select 1979-11. Production vectors v135531 and v135532 give 1,536 thousand eight-tracks and 1,662 thousand cassettes. Net shipments v135540 and v135541 give 1,129 and 1,054 thousand. Never group these repeated labels without the vector.

- [Scanned PDF](https://publications.gc.ca/collections/collection_2018/statcan/47-004/CS47-004-8-11.pdf) · Choose Continue to publication if prompted. Page 1, Table 1, November production is 1,536,381 eight-tracks and 1,662,022 cassettes. Net shipments are 1,129,025 and 1,054,229. Use monthly columns and skip year-to-date totals.

The four Canadian vectors are matched by month. A blank output represents a confidential value (x). Table 1 on page 1 of the November 1979 bulletin confirms the two pairs. Choose Continue to publication if prompted.

In table 16-10-0069-01 the same tape labels occur twice. Production uses v135531 and v135532. Net shipments use v135540 and v135541. In each pair the eight-track comes first. The scanned November bulletin gives exact units. The monthly archive rounds to thousands and marks confidential values with x. Shipments do not measure retail sales. Adapted under the Statistics Canada Open Licence.

## Expand or customize

1. Add a preset to `scripts/edition.json`, for example `["Another view", "month=1980-01&mode=made"]`. The menu comes from that file. You can also copy the fragment from any valid view. All captured values remain selectable.
2. Run `python3 scripts/import_data.py` to rebuild the JSON and CSV from the dated archive. Add `--check` to compare without writing. Use `python3 scripts/import_data.py --fetch --check` for a voluntary publisher check. The regular build and tests work offline.
3. This is a fixed, reviewed edition. Freeze the archived series. Validate both pairs against Table 1 on the first page of the November 1979 bulletin. A changed download fails the hash check before writing. To publish a new edition, save new inputs under a new `archive/YYYY-MM-DD/` folder, keep the previous captures, confirm definitions and units, and review source URLs, hashes, expected fields, ranges, examples and checks before changing the edition date. Review the normalized output against independent source totals and update labels and dates in the page and guide. Earlier editions remain reproducible from Git.
4. Run the checks and inspect the built site. Playwright is only needed for browser tests.

```sh
python3 scripts/import_data.py --check
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 -m pip install -r tests/browser-requirements.txt
python3 -m playwright install chromium
python3 tests/browser_smoke.py
python3 -m http.server 8000 --directory dist
```

5. Commit reviewed source, tests and data to main. A successful Pages workflow publishes `dist/` on pushes to main. Verify the public example and CSV, then reconcile the [CoolCode lifecycle](https://github.com/jsdyer/jsdyer.github.io/blob/main/docs/tool-lifecycle.md) including the catalogue, guide and edition review. This project has no scheduled collector.

## Privacy

The initial requests load public assets and shared CoolCode navigation and aggregate counting. The page computes the charts and game locally. The copied URL includes the selected view in its fragment. Guesses are kept in the tab. Following a source link opens the publisher’s site.

By Jeffrey Dyer
