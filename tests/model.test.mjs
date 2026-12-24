import { readFileSync } from "node:fs";
import {
  pair,
  winner,
  segments,
  result,
  classify,
  board,
} from "../web/model.mjs";
import test from "node:test";
import assert from "node:assert/strict";
test("The November bulletin reverses the result by measure", () => {
  const r = ["1979-11", 1536, 1662, 1129, 1054];
  assert.equal(winner(pair(r, "made")), "Cassette");
  assert.equal(winner(pair(r, "ship")), "8-track");
  assert.equal(winner([null, 123]), null);
  assert.equal(
    segments(
      [[1], [null], [0], [2]],
      0,
      (n) => n,
      (n) => n,
    ),
    "M0,1M2,0L3,2",
  );
});

const data = JSON.parse(
  readFileSync(new URL("../web/series.json", import.meta.url)),
);
test("Complete-month denominator and reversed winners use all four vectors", () => {
  const { gap, tie, split, eight, cassette } = classify(data.rows);
  assert.equal(data.rows.length - gap.length, 93);
  assert.equal(gap.length, 39);
  assert.deepEqual(tie, []);
  assert.deepEqual(
    split.map((i) => data.rows[i][0]),
    ["1979-11", "1980-01"],
  );
  assert.deepEqual(
    split.map((i) => data.records[i]),
    [
      [711, 712, 719, 720],
      [775, 776, 783, 784],
    ],
  );
  assert.deepEqual([eight.length, cassette.length], [20, 71]);
  assert.equal(winner(pair(data.rows[split[1]], "made")), "8-track");
  assert.equal(winner(pair(data.rows[split[1]], "ship")), "Cassette");
});
test("A suppressed value does not erase a known pair or turn into a zero", () => {
  const sample = ["test", 0, 6, null, 1];
  assert.equal(winner(pair(sample, "made")), "Cassette");
  assert.equal(winner(pair(sample, "ship")), null);
  assert.equal(result(sample), "gap");
  assert.equal(result(["test", 0, 0, 1, 2]), "tie");
  assert.equal(result(["test", 0, 1, 1, 0]), "split");
});
test("Replaying a shared puzzle reproduces both positions and solutions without gaps", () => {
  for (let seed = 0; seed < 50; seed++) {
    for (const goal of ["split", "eight", "cassette"]) {
      const puzzle = board(data, goal, seed);
      assert.deepEqual(puzzle, board(data, goal, seed));
      assert.equal(puzzle.months.length, data.slots);
      assert.equal(new Set(puzzle.months).size, data.slots);
      assert.equal(puzzle.hits.length, data.targets);
      for (const i of puzzle.months) {
        const kind = result(data.rows[i]);
        assert.ok(!["gap", "tie"].includes(kind));
        assert.equal(kind === goal, puzzle.hits.includes(i));
      }
    }
  }
});
test("Custom puzzles expand with reviewed records and ignore ties", () => {
  const extra = {
    slots: 11,
    targets: 3,
    rows: [...data.rows, ["test", 1, 0, 0, 1], ["tie", 1, 1, 2, 1]],
  };
  const puzzle = board(extra, "split", 123);
  assert.equal(puzzle.months.length, 11);
  assert.equal(puzzle.hits.length, 3);
  assert.ok(puzzle.hits.includes(data.rows.length));
  assert.ok(!puzzle.months.includes(data.rows.length + 1));
});
