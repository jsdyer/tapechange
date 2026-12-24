# Tape Change

[Play Spot it](https://coolcode.ca/tapechange/) · [Open the calendar](https://coolcode.ca/tapechange/#month=1979-11&mode=ship&view=calendar) · [Play the original tape deck](https://coolcode.ca/tapechange/#month=1979-11&mode=ship)

Which format led in Canadian factories? The answer can depend on whether you count production or net shipments.

<!-- coolcode:guide -->
Tap the two months with different winners. Read the top stripe for production and the bottom one for net shipments. Open Calendar to check November 1979 and January 1980 against all 93 months with complete figures. The 39 other months have confidential values.
<!-- /coolcode:guide -->

## Try it

- **Spot it** starts with two months in which production and net shipments had different leaders. Each tile represents a real month. Orange 8 means eight-track, blue C means cassette. Tap to check both pairs. Each distinct correct month earns one point. A repeated choice never increases the score. Show answer marks the solution without awarding points. New puzzle rotates through different leaders, 8-tracks leading both measures and cassettes leading both. The board deliberately samples the target months, so its proportions do not describe all months.
- **Calendar** has 132 months from 1978 to 1988. On a phone each year fills two rows, January through June and July through December. Tap a month or move with the arrow keys. Home and End jump to the first and last months. Open Source rows under the bars for the four records. Calendar CSV includes both winners, a comparison, source row numbers and the date checked. All data CSV retains the original five-column export. A blank number represents a confidential value.
- **Tape deck** races the two formats on the selected measure. Choose a month on the graph, use Play, or take the original Pick a side quiz. Each quiz skips ties and incomplete pairs on the selected measure. Earlier month links still open this player.

## Check the two answers

Both pairs have data for 93 months. In 71 of them cassettes led both measures and in 20 eight-tracks led both. The remaining two had opposite leaders. Production counts what factories made during the month. What they shipped can include items made earlier. A difference between the measures does not establish the reason.

| Month | Production in thousands, 8-track / cassette | Net shipments in thousands, 8-track / cassette | Rows in 16100069.csv, counting the header as 1 |
| --- | --- | --- | --- |
| November 1979 | 1,536 / 1,662 | 1,129 / 1,054 | 711, 712, 719, 720 |
| January 1980 | 398 / 387 | 246 / 382 | 775, 776, 783, 784 |

The calendar counts a split only when two unique winners differ. A confidential value leaves its own stripe unscored and excludes the month from the complete-month comparison. A tie at reported precision would still count as a complete month if all four figures are available. No complete month in this edition has a tie.

## Sources and interpretation

[Statistics Canada](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1610006901) · 1978–1988 · checked 2026-12-24.

- [ZIP of CSV](https://www150.statcan.gc.ca/n1/tbl/csv/16100069-eng.zip) · Select 1979-11. Production vectors v135531 and v135532 give 1,536 thousand eight-tracks and 1,662 thousand cassettes. Net shipments v135540 and v135541 give 1,129 and 1,054 thousand. Never group these repeated labels without the vector.

- [Scanned PDF](https://publications.gc.ca/collections/collection_2018/statcan/47-004/CS47-004-8-11.pdf) · Choose Continue to publication if prompted. Page 1, Table 1, November production is 1,536,381 eight-tracks and 1,662,022 cassettes. Net shipments are 1,129,025 and 1,054,229. Use monthly columns and skip year-to-date totals.

The four Canadian vectors are matched by month. A blank output represents a confidential value (x). Table 1 on page 1 of the November 1979 bulletin confirms the two pairs. Choose Continue to publication if prompted.

In table 16-10-0069-01 the same tape labels occur twice. Production uses v135531 and v135532. Net shipments use v135540 and v135541. In each pair the eight-track comes first. The scanned November bulletin gives exact units. The monthly archive rounds to thousands and marks confidential values with x. Shipments do not measure retail sales. Adapted under the Statistics Canada Open Licence.

## Expand or customize

1. Add a preset to `scripts/edition.json`, for example `["Another view", "month=1980-01&mode=made"]`. The menu comes from that file. You can also copy the fragment from any valid view. All captured values remain selectable. Append `&view=calendar` to a month preset for the two-measure calendar. For a repeatable Spot it puzzle, use `view=game&goal=split&seed=1979`. Valid goals are `split`, `eight` and `cassette`. The seed is a whole number from 0 through 4294967295. Change `slots` and `targets` in the same file to resize a puzzle. Both are positive integers, with fewer targets than slots and no more slots than months. If fewer eligible examples exist, the game uses the available examples and shows the actual target count. Set `speed_ms` from 100 to 60000 for the tape deck interval in milliseconds.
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

The initial requests load public assets and shared CoolCode navigation and aggregate counting. The page computes the charts and game locally. A copied month link includes the selected view, month and measure in its fragment. A puzzle link carries only the view, goal and shuffle seed. It opens a fresh game using the same tiles for this edition. Guesses stay in page memory and clear on reload. Calendar CSV is generated in the browser. Following a source link opens the publisher’s site.

By Jeffrey Dyer
