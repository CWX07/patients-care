{
  const P = [
    {
      n: 1,
      t: "Fast-track systems",
      b: "<p>Create a separate, rapid pathway for patients with minor ailments. This prevents them from bottlenecking the main ED and allows critical cases to be seen more quickly.</p>",
    },
    {
      n: 2,
      t: "Patient communication",
      b: "<p>Communicate proactively with patients and families to provide updates on wait times, investigative procedures, and possible outcomes. Setting realistic expectations can significantly reduce frustration</p>",
    },
    {
      n: 3,
      t: "Feedback analysis",
      b: "<p>Actively collect and analyze patient feedback to identify areas for service improvement. An effective complaint management system is also vital.</p>",
    },
    {
      n: 4,
      t: "Resource and Time Management",
      b: "<p>Practice: Balance workload by recognizing bottlenecks using protocols for common presentations, and delegating appropriately. Efficient use of resources reduces waiting times and overcrowding without compromising care quality.</p>",
    },
    {
      n: 5,
      t: "Safe Handover and Disposition",
      b: "<p>Ensure thorough and structured handover during shift changes or patient transfers (to ICU, ward). Incomplete handovers are a common source of medical errors, structured approaches maintain continuity and safety.</p>",
    },
    {
      n: 6,
      t: "Teamwork and Leadership Practice",
      b: "<p>Promote a culture of mutual respect, defined roles, and effective team leadership, especially during resuscitations. Efficient teamwork improves coordination and response times, reducing clinical errors in high-stress situations.</p>",
    },
    {
      n: 7,
      t: "Staff Education and Training",
      b: "<ul><li><strong>Simulation Training:</strong> Regular simulation-based training on both technical skills and communication skills can improve team cohesion and response time, especially in critical situations.</li><li><strong>Burnout Prevention:</strong> Emergency department workers are often at risk for burnout. Offering stress-management programs, adequate rest periods, and debriefings after high-stress cases can improve staff morale, which directly influences patient care.</li></ul>",
    },
    {
      n: 8,
      t: "Overcoming language barrier issue",
      b: "<p>Our A&amp;E often receives foreigners from multiple nationalities as our patients. These foreign patients tend to have difficulty explaining their medical condition(s) due to language barrier. Hence, A&amp;E staff should take proactive steps in making sure that all medical information required for the purpose of treatment and management of the patient can be obtained. Firstly, A&amp;E staff can approach the International Patient Centre and request for a translator. Besides that, A&amp;E staff can also use translation apps such as Google Translate if no translator is available at that point of time.</p>",
    },
    {
      n: 9,
      t: "Providing emotional support",
      b: "<p>A&amp;E staff should be able to provide some sort of emotional support as an assurance to patients.</p><p>Patients who came to A&amp;E are either in pain or might be receiving unexpected news on their medical conditions. Showing some sympathy or empathy to patients will make them feel safer and reassured.</p>",
    },
    {
      n: 10,
      t: "Building trust between staff and patient",
      b: "<p>Introduce yourself and maintain eye contact when talking to patients. Listen actively to their concerns and communicate with respect and proper tone.</p>",
    },
  ];

  const $ = (id) => document.getElementById(id);
  const grid = $("grid"),
    q = $("q");
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const escHtml = (s) =>
    s.replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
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

  function render() {
    const term = q.value.trim();
    const list = P.filter(
      (p) =>
        !term ||
        (p.t + " " + plain(p.b)).toLowerCase().includes(term.toLowerCase()),
    );
    grid.innerHTML = list.length
      ? list
          .map(
            (p) =>
              `<article class="card" id="p${p.n}"><span class="n">${p.n}</span><h2>${hl(p.t, term)}</h2><div class="body">${hl(p.b, term)}</div></article>`,
          )
          .join("")
      : `<div class="empty">Nothing matches “${escHtml(term)}”. <button id="clr">Show all</button></div>`;
    $("count").textContent = term
      ? `${list.length} of ${P.length} shown`
      : `${P.length} practices`;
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
