import { pair, winner, segments } from "../web/model.mjs";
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
