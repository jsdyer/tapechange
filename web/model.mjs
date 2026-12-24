export const pair = (r, mode) =>
  mode === "made" ? r.slice(1, 3) : r.slice(3, 5);
export function winner(values) {
  if (values.some((n) => n == null)) return null;
  const [a, b] = values;
  return a === b ? "Tie" : a > b ? "8-track" : "Cassette";
}
export function segments(rows, index, x, y) {
  let path = "",
    start = true;
  for (const [i, v] of rows.entries()) {
    if (v[index] == null) {
      start = true;
      continue;
    }
    path += (start ? "M" : "L") + x(i) + "," + y(v[index]);
    start = false;
  }
  return path;
}

// Both corresponding amounts must be known before comparing either pair.
// A tie in the rounded table has no unique leader.
export function result(row) {
  const made = winner(pair(row, "made"));
  const ship = winner(pair(row, "ship"));
  if (!made || !ship) return "gap";
  if (made === "Tie" || ship === "Tie") return "tie";
  if (made !== ship) return "split";
  return made === "Cassette" ? "cassette" : "eight";
}

// Only controlled text, source fields and numeric values enter the export.
export function ledger(data) {
  const header = [
    ...data.fields,
    "production_leader",
    "net_shipments_leader",
    "comparison",
    ...data.vectors.map((v) => v + "_source_row"),
    "source_checked",
  ];
  const lines = data.rows.map((r, i) => {
    const leaders = ["made", "ship"].map(
      (mode) => winner(pair(r, mode)) || "confidential",
    );
    const comparison = {
      gap: "incomplete",
      tie: "tie",
      split: "different leaders",
      eight: "8-track led both",
      cassette: "cassette led both",
    }[result(r)];
    return [...r, ...leaders, comparison, ...data.records[i], data.checked];
  });
  return [header, ...lines].map((line) => line.join(",")).join("\r\n") + "\r\n";
}

export function classify(rows) {
  const groups = { gap: [], tie: [], split: [], eight: [], cassette: [] };
  rows.forEach((r, i) => groups[result(r)].push(i));
  return groups;
}

// A repeatable shuffle lets friends play the same puzzle without sharing guesses.
export function board(data, goal, seed) {
  const { rows, targets, slots } = data;
  const take = [],
    rest = [];
  rows.forEach((r, i) => {
    const kind = result(r);
    if (kind === "gap" || kind === "tie") return;
    (kind === goal ? take : rest).push(i);
  });
  const shuffle = (values) => {
    for (let end = values.length - 1; end > 0; end--) {
      seed = (1664525 * seed + 1013904223) >>> 0;
      const index = Math.floor((seed / 4294967296) * (end + 1));
      [values[index], values[end]] = [values[end], values[index]];
    }
    return values;
  };
  const hits = shuffle(take).slice(0, targets);
  return {
    hits,
    months: shuffle([...hits, ...shuffle(rest).slice(0, slots - hits.length)]),
  };
}
