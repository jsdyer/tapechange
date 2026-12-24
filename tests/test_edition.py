import json, sys, unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import import_data as archive


class Editions(unittest.TestCase):
    def test_reproduce(self):
        blobs = archive.read_inputs(False)
        for name, data in archive.generate(blobs).items():
            self.assertEqual((archive.ROOT / "web" / name).read_text(), data)
        with self.assertRaises(ValueError):
            archive.authenticate(blobs[0][:-1], archive.CONFIG["sources"][0])

    def test_more_presets(self):
        values = archive.CONFIG["presets"]
        values.append(["One more", values[-1][1]])
        self.addCleanup(values.pop)
        data = archive.generate(archive.read_inputs(False))
        self.assertEqual(json.loads(data["series.json"])["presets"][-1][0], "One more")

    def test_evidence(self):
        sources = archive.read_inputs(False)
        data = json.loads(archive.generate(sources)["series.json"])
        self.assertEqual(len(data["records"]), len(data["rows"]))
        self.assertEqual(data["vectors"], ["v135531", "v135532", "v135540", "v135541"])
        import csv, io, zipfile

        with zipfile.ZipFile(io.BytesIO(sources[0])) as zf:
            raw = list(
                csv.DictReader(io.StringIO(zf.read("16100069.csv").decode("utf-8-sig")))
            )
        for positions, row in zip(data["records"], data["rows"]):
            for number, vector, amount in zip(positions, data["vectors"], row[1:]):
                record = raw[number - 2]
                self.assertEqual(record["VECTOR"], vector)
                self.assertEqual(record["REF_DATE"], row[0])
                if amount is None:
                    self.assertEqual(record["STATUS"], "x")
                else:
                    self.assertEqual(int(record["VALUE"]), amount)

    def test_puzzle_sizes(self):
        from unittest.mock import patch

        with patch.dict(archive.CONFIG, slots=12, targets=3):
            data = json.loads(
                archive.generate(archive.read_inputs(False))["series.json"]
            )
            self.assertEqual((data["slots"], data["targets"]), (12, 3))
        for slots, targets in [(8, 8), (0, 1), (6, 2.3), (5, 0), (500, 1)]:
            with patch.dict(
                archive.CONFIG, slots=slots, targets=targets
            ), self.assertRaises(ValueError):
                archive.generate(archive.read_inputs(False))
