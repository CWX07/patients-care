// Shared data access. Every page gets its content from data/topics.json.
let cache;

export async function loadTopics() {
  if (!cache) {
    cache = fetch("data/topics.json").then((r) => {
      if (!r.ok) throw new Error(`Could not load topics.json (${r.status})`);
      return r.json();
    });
  }
  return (await cache).topics;
}

export async function getTopic(id) {
  const topics = await loadTopics();
  return topics.find((t) => t.id === id);
}

export const escHtml = (s) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
