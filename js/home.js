import { loadTopics, escHtml } from "./data.js";

const grid = document.getElementById("topics");
const count = document.getElementById("count");

try {
  const topics = await loadTopics();
  count.textContent = `${topics.length} topic${topics.length === 1 ? "" : "s"}`;
  grid.innerHTML = topics
    .map(
      (t) => `<a class="card topic" href="topic.html?id=${encodeURIComponent(t.id)}">
  <h2>${escHtml(t.title)}</h2>
  <p>${escHtml(t.summary || "")}</p>
  <span class="meta">${t.items.length} ${escHtml(t.itemLabel || "items")} →</span>
</a>`,
    )
    .join("");
} catch (err) {
  grid.innerHTML = `<div class="empty">${escHtml(err.message)}.</div>`;
}
