// Topic sidebar, built from data/topics.json so new topics appear by themselves.
// Give a topic a "category" in topics.json to list it under that heading.
import { loadTopics, escHtml } from "./data.js";

const current = document.getElementById("title")
  ? new URLSearchParams(location.search).get("id")
  : "home";

document.body.classList.add("has-nav");
document.body.insertAdjacentHTML(
  "beforeend",
  `<button type="button" class="nav-toggle" aria-controls="sidebar" aria-expanded="false">☰ Topics</button>
<div class="scrim"></div>
<nav class="sidebar" id="sidebar" aria-label="Topics">
  <div class="sidebar-top">
    <a class="side-link" href="index.html"${current === "home" ? ' aria-current="page"' : ""}>All topics</a>
    <input type="search" id="navq" placeholder="Find a topic" aria-label="Find a topic" autocomplete="off">
  </div>
  <div id="navlist"></div>
</nav>`,
);

const toggle = document.querySelector(".nav-toggle");
const list = document.getElementById("navlist");
const find = document.getElementById("navq");

function setOpen(open) {
  document.body.classList.toggle("nav-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.textContent = open ? "✕ Close" : "☰ Topics";
}
toggle.onclick = () => setOpen(!document.body.classList.contains("nav-open"));
document.querySelector(".scrim").onclick = () => setOpen(false);
addEventListener("keydown", (e) => {
  if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
    setOpen(false);
    toggle.focus();
  }
});

function render(topics) {
  const term = find.value.trim().toLowerCase();
  const groups = new Map();
  for (const t of topics.filter((t) => t.title.toLowerCase().includes(term))) {
    const key = t.category || "";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(t);
  }
  list.innerHTML =
    [...groups]
      .map(
        ([name, items]) =>
          (name ? `<h2>${escHtml(name)}</h2>` : "") +
          items
            .map(
              (t) =>
                `<a class="side-link" href="topic.html?id=${encodeURIComponent(t.id)}"${t.id === current ? ' aria-current="page"' : ""}>${escHtml(t.title)}</a>`,
            )
            .join(""),
      )
      .join("") || "<p>No topic matches.</p>";
}

try {
  const topics = await loadTopics();
  find.addEventListener("input", () => render(topics));
  render(topics);
  list.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
} catch {
  list.innerHTML = "<p>Topics could not be loaded.</p>";
}