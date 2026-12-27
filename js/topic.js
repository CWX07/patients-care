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
    .map((seg) =>
      seg.startsWith("<") ? seg : seg.replace(re, "<mark>$1</mark>"),
    )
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

  const items = topic.items.map((it, i) => ({
    ...it,
    key: i + 1,
    n: it.n || i + 1,
  }));
  const label = topic.itemLabel || "items";
  document.title = topic.heading || topic.title;
  $("title").textContent = topic.heading || topic.title;

  function card(p, term) {
    const head = p.title ? `<h2>${hl(escHtml(p.title), term)}</h2>` : "";
    const pics = (p.images || [])
      .map((im, i) => {
        const img = `<img src="${escHtml(im.src)}" alt="${escHtml(im.alt)}">`;
        if (!p.sequence) return img;
        const arrow = i
          ? '<span class="arrow" aria-hidden="true">→</span>'
          : "";
        return `<span class="frame">${arrow}${img}</span>`;
      })
      .join("");
    const body = hl(p.body, term);
    const inner = pics
      ? `<div>${body}</div><div class="pics">${pics}</div>`
      : body;
    return `<article class="card${topic.sections ? " step" : ""}" id="p${p.key}"><span class="n">${p.n}</span>${head}<div class="body${pics ? (p.sequence ? " sequence" : " with-pics") : ""}">${inner}</div></article>`;
  }

  if (topic.sections) {
    grid.classList.add("sectioned");
    $("jump").innerHTML = topic.sections
      .map(
        (s) =>
          `<button type="button" data-to="${s.id}">${escHtml(s.title.replace("Application of ", ""))}</button>`,
      )
      .join("");
    $("jump").onclick = (e) => {
      const to = e.target.dataset.to;
      if (!to) return;
      // Redraw only if a search is hiding steps, so the scroll isn't interrupted
      if (q.value) {
        q.value = "";
        render();
      }
      $(to).scrollIntoView({ block: "start" });
    };
  }

  function render() {
    const term = q.value.trim();
    const list = items.filter(
      (p) =>
        !term ||
        (p.title + " " + plain(p.body))
          .toLowerCase()
          .includes(term.toLowerCase()),
    );
    grid.innerHTML = list.length
      ? topic.sections
        ? topic.sections
            .map((sec) => {
              const steps = list.filter((p) => p.section === sec.id);
              if (!steps.length) return "";
              return `<section class="group" id="${sec.id}"><div class="group-head"><h2>${escHtml(sec.title)}</h2>${sec.video ? `<a class="video" href="${escHtml(sec.video)}" target="_blank" rel="noopener">Watch video</a>` : ""}</div>${steps.map((p) => card(p, term)).join("")}</section>`;
            })
            .join("")
        : list.map((p) => card(p, term)).join("")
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
