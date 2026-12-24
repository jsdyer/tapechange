import { $, el, action, param, params, put } from "./ui.mjs";
import { board, result } from "./model.mjs";
import { date, stripes, inspect } from "./calendar.mjs";

const goals = {
  split: "with different winners",
  eight: "led by 8-tracks on both stripes",
  cassette: "led by cassettes on both stripes",
};
const randomSeed = () => Math.floor(Math.random() * 4294967296);
const summaries = {
  split: "The two stripes have different leaders.",
  eight: "8-tracks led both measures.",
  cassette: "Cassettes led both measures.",
};

export function puzzle(data, selectMonth, savePuzzle) {
  const ids = Object.keys(goals);
  let goal = param("goal", ids, "split");
  const supplied = params.get("seed");
  let seed =
    /^\d{1,10}$/.test(supplied) && +supplied < 4294967296
      ? +supplied
      : randomSeed();
  let done = false;
  const found = new Set(),
    tried = new Set();
  const tiles = new Map();
  let hand;
  const evidence = (i) => {
    $("introCard").hidden = true;
    $("gameDetail").hidden = false;
    inspect($("gameDetail"), data, i);
    $("showAll").onclick = () => selectMonth(i, true);
    selectMonth(i);
    for (const b of $("hits").children)
      b.setAttribute(
        "aria-pressed",
        String(b.dataset.month === data.rows[i][0]),
      );
    for (const [index, b] of tiles)
      b.setAttribute("aria-pressed", String(index === i));
  };
  function status() {
    put("points", found.size + " / " + hand.hits.length + " found");
  }
  function badge(i, right) {
    const b = tiles.get(i);
    b.className = right ? "correct" : "missed";
    const mark = right ? " ✓" : " ✕";
    b.querySelector("b").textContent += mark;
    b.setAttribute(
      "aria-label",
      b.getAttribute("aria-label") +
        (right ? ", matching month" : ", no match"),
    );
  }
  function finish(revealed) {
    done = true;
    put("verdict", revealed ? "Solution" : "You found them all!");
    put(
      "hint",
      revealed
        ? "Tap a winning month to check the figures."
        : "Solved in " + tried.size + (tried.size === 1 ? " pick." : " picks."),
    );
    $("reveal").hidden = true;
    $("solutions").hidden = false;
    for (const i of hand.hits) {
      if (!found.has(i)) badge(i, true);
      const b = action($("hits"), date(data.rows[i][0]), () => evidence(i));
      b.dataset.month = data.rows[i][0];
    }
  }
  function choose(i) {
    if (!done && !tried.has(i)) {
      tried.add(i);
      const right = hand.hits.includes(i);
      if (right) found.add(i);
      badge(i, right);
      status();
      put("verdict", right ? "Got one!" : "Try again.");
      put(
        "hint",
        date(data.rows[i][0]) + " · " + summaries[result(data.rows[i])],
      );
      if (found.size === hand.hits.length) finish(false);
    }
    evidence(i);
    if (window.matchMedia("(max-width:860px)").matches)
      $("verdict").parentNode.scrollIntoView({ block: "nearest" });
  }
  function deal() {
    tried.clear();
    found.clear();
    tiles.clear();
    done = false;
    hand = board(data, goal, seed);
    $("tiles").replaceChildren();
    $("hits").replaceChildren();
    $("showAll").onclick = () => selectMonth(null, true);
    $("introCard").hidden = false;
    $("gameDetail").hidden = true;
    $("solutions").hidden = true;
    $("reveal").hidden = false;
    const n = hand.hits.length;
    put("task", "Tap " + n + (n === 1 ? " month " : " months ") + goals[goal]);
    put("verdict", "Pick a month.");
    put("hint", "Each tile is a real month from 1978–88.");
    status();
    for (const i of hand.months) {
      const row = data.rows[i];
      const b = action($("tiles"), null, () => choose(i));
      el("b", date(row[0]), b);
      stripes(b, row);
      tiles.set(i, b);
    }
  }
  $("another").onclick = () => {
    goal = ids[(ids.indexOf(goal) + 1) % ids.length];
    seed = randomSeed();
    deal();
    savePuzzle();
    $("task").focus({ preventScroll: true });
    $("puzzleTop").scrollIntoView({ block: "nearest" });
  };
  $("reveal").onclick = () => {
    finish(true);
    evidence(hand.hits[0]);
    $("hits").firstElementChild.focus();
  };
  deal();
  return () => ({ view: "game", goal, seed });
}
