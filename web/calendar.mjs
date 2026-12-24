import { $, action, el, fmt, select } from "./ui.mjs";
import { ledger, classify, pair, result, winner } from "./model.mjs";

export const date = (m) =>
  new Date(m + "-15").toLocaleDateString("en-CA", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

const signs = { "8-track": "8", Cassette: "C", Tie: "=", null: "×" };
const tone = { "8-track": "orange", Cassette: "blue" };

export function stripes(button, row) {
  const label = [date(row[0])];
  for (const mode of ["made", "ship"]) {
    const win = winner(pair(row, mode));
    const measure = mode === "made" ? "production" : "net shipments";
    label.push(measure + " · " + (win || "confidential figure"));
    const stripe = el(
      "span",
      signs[win],
      button,
      "stripe " + (tone[win] || "neutral"),
    );
    stripe.setAttribute("aria-hidden", "true");
  }
  button.setAttribute("aria-label", label.join(", "));
  button.title = label.join("\n");
}

// The four bars share one baseline and scale within the selected month.
export function inspect(container, data, index, openRows = false) {
  const row = data.rows[index];
  const top = Math.max(1, ...row.slice(1));
  container.replaceChildren();
  el("h3", date(row[0]), container, "stamp");
  el("p", "Thousands of tapes · Canada", container, "small");
  for (const mode of ["made", "ship"]) {
    const group = el("div", null, container, "reading");
    const values = pair(row, mode);
    const win = winner(values);
    const title = mode === "made" ? "Production" : "Net shipments";
    el("h4", title, group);
    for (const [k, n] of values.entries()) {
      const line = el("div", null, group, "bar " + (k ? "blue" : "orange"));
      el("span", k ? "Cassette" : "8-track", line);
      const track = el("span", null, line, "track");
      track.setAttribute("aria-hidden", "true");
      if (n !== null) el("i", null, track).style.width = (100 * n) / top + "%";
      else track.classList.add("unknown");
      const value = el("b", n === null ? "×" : fmt(n), line);
      if (n === null) value.setAttribute("aria-label", "confidential");
    }
    const difference = Math.abs(values[0] - values[1]);
    const lead = !win
      ? "× Confidential figure. No comparison."
      : win === "Tie"
        ? "Tie at published precision."
        : win + " led by about " + fmt(difference * 1000) + ".";
    el("p", lead, group, "small");
  }
  el(
    "p",
    "Bars run from 0 to " + fmt(top) + " thousand this month.",
    container,
    "scale",
  );
  const records = data.records[index];
  const disclosure = el("details", null, container, "evidence");
  disclosure.open = openRows;
  el("summary", "Source rows · " + records.join(", "), disclosure);
  el(
    "p",
    "Statistics Canada · 16-10-0069-01 · " +
      row[0] +
      " · checked " +
      data.checked,
    disclosure,
  );
  for (const [pos, number] of records.entries()) {
    const labels =
      (pos < 2 ? "Made" : "Shipped, net") +
      (pos % 2 ? " · cassette" : " · 8-track");
    const value = row[pos + 1];
    el(
      "p",
      labels +
        " · row " +
        number +
        " · " +
        data.vectors[pos] +
        " · " +
        (value === null ? "x (confidential)" : fmt(value) + " thousand"),
      disclosure,
    );
  }
  if (row[0] === "1979-11") {
    const pdf = $("sources").querySelector("a[href$='.pdf']");
    el("a", "Exact counts · Table 1, page 1 ↗", disclosure).href = pdf.href;
  }
  el("a", "Statistics Canada ZIP ↗", container, "origin").href = data.table;
}

export function calendar(data, start, selectMonth) {
  const { rows } = data;
  const groups = classify(rows);
  $("breakdown").href = URL.createObjectURL(
    new Blob([ledger(data)], { type: "text/csv;charset=utf-8" }),
  );
  $("breakdown").download = "tape-calendar-" + data.checked + ".csv";
  const usable = rows.length - groups.gap.length;
  $("count").textContent =
    groups.split.length + " of " + usable + " months had different winners";
  $("denominator").textContent =
    usable +
    " months have all four figures. " +
    groups.gap.length +
    " more have confidential data.";
  $("totals").textContent =
    "Both measures favoured cassettes in " +
    groups.cassette.length +
    " months and 8-tracks in " +
    groups.eight.length +
    "." +
    (groups.tie.length
      ? " At least one tie in " + groups.tie.length + " months."
      : "");
  $("tieKey").hidden = !rows.some((r) =>
    ["made", "ship"].some((m) => winner(pair(r, m)) === "Tie"),
  );
  select(
    "calendarMonth",
    rows.map(([m]) => [date(m), m]),
    rows[start][0],
    (m) =>
      selectMonth(
        rows.findIndex(([key]) => key === m),
        false,
      ),
  );

  const shortcuts = groups.split.map((index) =>
    action(
      $("jumps"),
      date(rows[index][0]),
      () => selectMonth(index, false),
      index === start,
    ),
  );
  const matrix = $("matrix");
  const shortNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const buttons = [];
  const columns = el("div", null, matrix, "columns");
  columns.setAttribute("aria-hidden", "true");
  el("span", "Year", columns);
  for (const name of shortNames) el("span", name, columns);

  let strip;
  for (const [index, row] of rows.entries()) {
    const [year, month] = row[0].split("-");
    if (!strip || month === "01") {
      strip = el("div", null, matrix, "year");
      el("b", year, strip);
    }
    const cell = action(strip, null, () => selectMonth(index), index === start);
    const label = el("span", shortNames[Number(month) - 1], cell, "miniMonth");
    label.setAttribute("aria-hidden", "true");
    cell.tabIndex = -1;
    stripes(cell, row);
    if (result(row) === "split") cell.className = "duel";
    buttons.push(cell);
    cell.onkeydown = (event) => {
      const dy = window.matchMedia("(max-width:540px)").matches ? 6 : 12;
      const moves = {
        ArrowLeft: index - 1,
        ArrowRight: index + 1,
        ArrowDown: index + dy,
        ArrowUp: index - dy,
        Home: 0,
        End: rows.length - 1,
      };
      if (!Object.hasOwn(moves, event.key)) return;
      event.preventDefault();
      const next = moves[event.key];
      if (buttons[next]) {
        selectMonth(next, false);
        buttons[next].focus();
      }
    };
  }
  let current = start;
  return (index, navigate) => {
    const keepOpen = $("summary").querySelector("details")?.open;
    buttons[current].tabIndex = -1;
    buttons[current].setAttribute("aria-pressed", "false");
    current = index;
    buttons[index].tabIndex = 0;
    buttons[index].setAttribute("aria-pressed", "true");
    shortcuts.forEach((button, k) =>
      button.setAttribute("aria-pressed", String(groups.split[k] === index)),
    );
    inspect($("summary"), data, index, keepOpen);
    $("calendarMonth").value = rows[index][0];
    $("back").disabled = index === 0;
    $("forward").disabled = index === rows.length - 1;
    if (navigate && window.matchMedia("(max-width:860px)").matches) {
      $("summary").tabIndex = -1;
      $("summary").focus({ preventScroll: true });
      $("summary").scrollIntoView({ block: "start" });
    }
  };
}
