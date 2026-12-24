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
