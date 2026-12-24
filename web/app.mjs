import { $, put, fmt, modes, param, save, open, select, play } from "./ui.mjs";
import { pair, winner, segments } from "./model.mjs";
open((rows) => {
  const months = rows.map((r) => r[0]),
    last = months.length - 1;
  const date = (m) =>
    new Date(m + "-15").toLocaleDateString("en-CA", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  let mode = param("mode", ["made", "ship"], "made"),
    i = months.indexOf(param("month", months, "1979-11")),
    round;
  const slider = $("month"),
    svg = $("graph");
  slider.min = 0;
  slider.max = last;
  const go = (n) => {
    i = Math.max(0, Math.min(last, n));
    render();
  };
  const stop = play($("play"), 0, last, () => i, go, 360);
  const jump = (n) => {
    stop();
    go(n);
  };
  slider.oninput = () => jump(+slider.value);
  $("prev").onclick = () => jump(i - 1);
  $("next").onclick = () => jump(i + 1);
  select(
    "jump",
    months.map((m) => [date(m), m]),
    months[i],
    (m) => jump(months.indexOf(m)),
  );
  $("compare").onclick = () => {
    mode = "made";
    jump(months.indexOf("1979-11"));
    $("clock").scrollIntoView({ block: "center" });
  };
  function draw() {
    const data = rows.map((r) => pair(r, mode)),
      max = Math.max(...data.flat());
    const x = (n) => 5 + (n / last) * 890,
      y = (n) => 190 - (184 * n) / max;
    svg.replaceChildren();
    function mark(tag, attrs) {
      const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
      svg.append(node);
    }
    mark("path", {
      d: "M" + x(i) + " 0V195",
      stroke: "#fff7d4",
      "stroke-width": 2,
    });
    for (const [idx, c] of ["#ff9b52", "#85e5f1"].entries()) {
      mark("path", {
        d: segments(data, idx, x, y),
        stroke: c,
        fill: "none",
        "stroke-width": 3,
        "stroke-dasharray": idx ? "7 4" : "none",
      });
      if (data[i][idx] != null)
        mark("circle", { cx: x(i), cy: y(data[i][idx]), r: 5, fill: c });
    }
    put("range", "0 to " + fmt(max) + " thousand tapes");
  }
  svg.onclick = (e) => {
    const box = svg.getBoundingClientRect();
    jump(Math.round(((e.clientX - box.left) / box.width) * last));
  };
  function render() {
    const label = mode === "made" ? "Production" : "Net shipments",
      values = pair(rows[i], mode),
      win = winner(values);
    put("clock", date(months[i]));
    put("trend", label + " by month");
    put(
      "unit",
      label +
        " in thousands of tapes · bars scaled to the larger monthly figure",
    );
    values.forEach((n, k) => {
      put(k ? "cassette" : "eight", fmt(n));
      $("bar" + k).style.width =
        (100 * (n || 0)) / Math.max(...values, 1) + "%";
    });
    put(
      "lead",
      win == null
        ? "A figure is suppressed here. No winner."
        : win === "Tie"
          ? "A tie at published precision."
          : win +
            " led by about " +
            fmt(Math.abs(values[0] - values[1]) * 1000) +
            " tapes.",
    );
    slider.value = i;
    slider.setAttribute("aria-valuetext", date(months[i]));
    $("jump").value = months[i];
    modes(mode, (m) => {
      mode = m;
      render();
      quiz();
    });
    draw();
    save({ month: months[i], mode });
  }
  function quiz() {
    const items = rows
      .map((r, j) => [j, mode, winner(pair(r, mode))])
      .filter(([j, m, w]) => j !== i && w && w !== "Tie");
    round = items[Math.floor(Math.random() * items.length)];
    put(
      "question",
      "Which led " +
        (mode === "made" ? "production" : "net shipments") +
        " in " +
        date(months[round[0]]) +
        "?",
    );
    put("answer", "");
    $("pick8").disabled = $("pickC").disabled = false;
  }
  function guess(n) {
    mode = round[1];
    jump(round[0]);
    put(
      "answer",
      (n === round[2] ? "Correct! " : "It was the other side. ") +
        $("lead").textContent,
    );
    $("pick8").disabled = $("pickC").disabled = true;
  }
  $("pick8").onclick = () => guess("8-track");
  $("pickC").onclick = () => guess("Cassette");
  $("new").onclick = quiz;
  render();
  quiz();
});
