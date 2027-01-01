import * as api from "./engine.js";
api.main([]);
const $ = (id) => document.getElementById(id);
const clean = (value) =>
  String(value)
    .replace(/[\x00-\x1f]/g, " ")
    .trim();
const html = (v) =>
  String(v)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
let timer;
function notify(message) {
  $("notice").textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => ($("notice").textContent = ""), 3400);
}
function exportFile(name, rows) {
  const csv = rows
    .map((row) =>
      row
        .map(
          (v) =>
            '"' +
            String(v)
              .replace(/^([\s]*[=+@-])/, "'$1")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  a.download = name + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
}
function persist(key, init) {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      api.restore(saved);
      return;
    }
  } catch {}
  init();
}
function save(key) {
  try {
    localStorage.setItem(key, api.state());
  } catch {
    notify("Local storage unavailable. Changes last for this tab only.");
  }
}

const key = "matchboard-v1";
let players = [],
  selected;
function seed() {
  api.restore("16\n");
  for (const [n, a, s] of [
    ["Alex", 20, 840],
    ["Kai", 19, 765],
    ["Jules", 22, 765],
    ["Tara", 23, 610],
    ["Ari", 17, 580],
    ["Ash", 18, 490],
  ])
    api.register(n, String(a), String(s));
}
persist(key, seed);
function draw() {
  const [limit, ...rows] = api.state().trimEnd().split("\n");
  players = rows.map((t) => t.split("\t"));
  $("limit").value = limit;
  $("eligible").textContent = players.filter((p) => p[0] !== "0").length;
  $("top").textContent =
    players.length && players[0][0] !== "0" ? players[0][3] : "N/A";
  $("hold").textContent = players.filter((p) => p[0] === "0").length;
  $("board").innerHTML =
    players
      .map(([rank, name, age, score], i) =>
        name.toLowerCase().includes($("search").value.toLowerCase())
          ? `<div class="board listitem"><span class="rank ${rank === "1" ? "first" : ""}">${rank === "0" ? "Hold" : rank}</span><div><b>${html(name)}</b><small>Age ${age}</small></div><strong>${score}</strong><button data-edit="${i}" aria-label="Edit ${html(name)}">Edit</button></div>`
          : "",
      )
      .join("") || "<p>No players to show.</p>";
  save(key);
}
$("join").onsubmit = (e) => {
  e.preventDefault();
  const err = api.register(
    clean($("name").value),
    $("age").value,
    $("points").value,
  );
  $("problem").textContent = err;
  if (!err) {
    e.target.reset();
    $("search").value = "";
    draw();
    notify("Player registered");
  }
};
$("board").onclick = (e) => {
  const id = e.target.dataset.edit;
  if (id == null) return;
  selected = players[id][1];
  $("editing").textContent = selected;
  $("newscore").value = players[id][3];
  $("modal").showModal();
};
$("cancel").onclick = () => $("modal").close();
$("edit").onsubmit = (e) => {
  e.preventDefault();
  const err = api.score(selected, $("newscore").value);
  if (err) return notify(err);
  $("modal").close();
  draw();
};
$("remove").onclick = () => {
  if (confirm("Remove " + selected + "?")) {
    api.remove(selected);
    $("modal").close();
    draw();
  }
};
$("rule").onsubmit = (e) => {
  e.preventDefault();
  const err = api.limit($("limit").value);
  if (err) return notify(err);
  $("problem").textContent = "";
  draw();
  notify("Eligibility updated");
};
$("search").oninput = draw;
$("export").onclick = () =>
  exportFile("standings", [
    ["Rank", "Nickname", "Age", "Points"],
    ...players.map(([rank, ...rest]) => [
      rank === "0" ? "Hold" : rank,
      ...rest,
    ]),
  ]);
for (const id of ["start", "reset"])
  $(id).onclick = () => {
    if (
      confirm(
        "Replace this roster with " +
          (id === "start" ? "an empty roster?" : "sample players?"),
      )
    ) {
      if (id === "start") api.restore(api.state().split("\n")[0] + "\n");
      else seed();
      $("problem").textContent = $("search").value = "";
      $("join").reset();
      draw();
    }
  };
draw();
