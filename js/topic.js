import { getTopic, escHtml } from "./data.js";

const $ = (id) => document.getElementById(id);
const grid = $("grid"),
  q = $("q");
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const plain = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&");

function hl(html, term) {
  if (!term) return html;
  const re = new RegExp("(" + escRe(escHtml(term)) + ")", "gi");
  return html
    .split(/(<[^>]+>)/)
    .map((seg) => (seg.startsWith("<") ? seg : seg.replace(re, "<mark>$1</mark>")))
    .join("");
}

function showError(msg) {
  $("count").textContent = "";
  q.closest(".search").hidden = true;
  grid.innerHTML = `<div class="empty">${msg} <a href="index.html">Back to all topics</a></div>`;
}

async function init() {
  const id = new URLSearchParams(location.search).get("id");
  let topic;
  try {
    topic = id && (await getTopic(id));
  } catch (err) {
    return showError(escHtml(err.message) + ".");
  }
  if (!topic) return showError(`No topic called “${escHtml(id || "")}”.`);

  const items = topic.items.map((it, i) => ({ ...it, n: i + 1 }));
  const label = topic.itemLabel || "items";
  document.title = topic.heading || topic.title;
  $("title").textContent = topic.heading || topic.title;

  function render() {
    const term = q.value.trim();
    const list = items.filter(
      (p) => !term || (p.title + " " + plain(p.body)).toLowerCase().includes(term.toLowerCase()),
    );
    grid.innerHTML = list.length
      ? list
          .map(
            (p) =>
              `<article class="card" id="p${p.n}"><span class="n">${p.n}</span><h2>${hl(escHtml(p.title), term)}</h2><div class="body">${hl(p.body, term)}</div></article>`,
          )
          .join("")
      : `<div class="empty">Nothing matches “${escHtml(term)}”. <button id="clr">Show all</button></div>`;
    $("count").textContent = term
      ? `${list.length} of ${items.length} shown`
      : `${items.length} ${label}`;
    const clr = $("clr");
    if (clr)
      clr.onclick = () => {
        q.value = "";
        render();
        q.focus();
      };
  }
  q.addEventListener("input", render);

  function fromHash() {
    const m = location.hash.match(/^#p(\d+)$/);
    if (!m) return;
    q.value = "";
    render();
    const el = $("p" + m[1]);
    if (el) {
      el.scrollIntoView();
      el.classList.add("hit");
    }
  }
  render();
  fromHash();
  addEventListener("hashchange", fromHash);
}

init();
