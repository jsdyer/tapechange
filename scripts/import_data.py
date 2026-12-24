"""Reproduce this edition from verified sources. Only network checks use --fetch."""

import argparse, csv, hashlib, io, json, re, urllib.request, zipfile
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONFIG = json.loads((ROOT / "scripts/edition.json").read_text())
ARCHIVE = ROOT / "archive" / CONFIG["checked"]


def rows(blob):
    return list(csv.reader(io.StringIO(blob.decode("utf-8-sig"))))


def ensure(condition):
    if not condition:
        raise ValueError(
            "Unexpected source coverage, field or control total. Review before publication."
        )


def authenticate(blob, source):
    if hashlib.sha256(blob).hexdigest() != source["sha256"]:
        raise ValueError("Changed source " + source["file"] + " requires a new edition")
    return blob


def read_inputs(fetch):
    parts = []
    for src in CONFIG["sources"]:
        if fetch:
            with urllib.request.urlopen(
                urllib.request.Request(
                    src["url"],
                    headers={
                        "User-Agent": "Mozilla/5.0 (compatible; CoolCode.ca public data check)"
                    },
                ),
                timeout=75,
            ) as response:
                content = response.read()
        else:
            content = (ARCHIVE / src["file"]).read_bytes()
        parts.append(authenticate(content, src))
    return parts


VECTORS = ["v135531", "v135532", "v135540", "v135541"]


def transform(parts, records=None):
    ids = VECTORS
    positions = {}
    months = [f"{y}-{m:02d}" for y in range(1978, 1989) for m in range(1, 13)]
    result = {}
    with zipfile.ZipFile(io.BytesIO(parts[0])) as z:
        reader = csv.DictReader(io.StringIO(z.read("16100069.csv").decode("utf-8-sig")))
        for number, r in enumerate(reader, start=2):
            if r["VECTOR"] not in ids:
                continue
            key = r["REF_DATE"], r["VECTOR"]
            ensure(
                key not in result
                and r["SCALAR_FACTOR"] == "thousands"
                and r["GEO"] == "Canada"
            )
            ensure(
                (r["STATUS"] == "x" and r["VALUE"] == "")
                or (not r["STATUS"] and r["VALUE"])
            )
            positions[key] = number
            result[key] = int(r["VALUE"]) if r["VALUE"] else None
    ensure(len(result) == len(months) * 4)
    ensure([result["1979-11", k] for k in ids] == [1536, 1662, 1129, 1054])
    ensure([result["1980-01", k] for k in ids] == [398, 387, 246, 382])
    if records is not None:
        records.extend([[positions[m, k] for k in ids] for m in months])
    return [
        [
            "month",
            "made_8track_thousands",
            "made_cassette_thousands",
            "net_8track_thousands",
            "net_cassette_thousands",
        ],
        *[[m, *[result[m, k] for k in ids]] for m in months],
    ]


def generate(parts):
    records = []
    data = transform(parts, records)
    for key in ("slots", "targets", "speed_ms"):
        ensure(type(CONFIG[key]) is int)
    ensure(1 <= CONFIG["targets"] < CONFIG["slots"] <= len(data) - 1)
    ensure(100 <= CONFIG["speed_ms"] <= 60000)
    ensure(len(data) > 1 and all(len(r) == len(data[0]) for r in data))
    dest = io.StringIO()
    csv.writer(dest, lineterminator="\n").writerows(data)
    series = {
        "fields": data[0],
        "records": records,
        "vectors": VECTORS,
        "table": CONFIG["sources"][0]["url"],
        "slots": CONFIG["slots"],
        "targets": CONFIG["targets"],
        "speed": CONFIG["speed_ms"],
        "rows": data[1:],
        "checked": CONFIG["checked"],
        "presets": CONFIG["presets"],
    }
    return {
        "series.json": json.dumps(series, ensure_ascii=False, separators=(",", ":"))
        + "\n",
        "series.csv": dest.getvalue(),
    }


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--check", action="store_true")
    cli.add_argument("--fetch", action="store_true")
    args = cli.parse_args()
    exports = generate(read_inputs(args.fetch))
    for name, body in exports.items():
        path = ROOT / "web" / name
        if args.check:
            ensure(path.read_text() == body)
        else:
            temp = path.with_suffix(".tmp")
            temp.write_text(body)
            temp.replace(path)
    print(
        "Verified",
        CONFIG["period"],
        len(json.loads(exports["series.json"])["rows"]),
        "records",
    )


if __name__ == "__main__":
    main()
