/* Shared by the guide (index.html) and presenter mode (present.html):
   language, the explainer card, slides with ? pins, the demo player, and the visual explainers. */
(function () {
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem("seh:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("seh:" + k, JSON.stringify(v)); } catch {} }
};
const EN = window.GUIDE_EN;
let lang = store.get("lang", "en");
if (!window.GUIDE_AR) lang = "en";
const G = () => (lang === "ar" && window.GUIDE_AR) ? window.GUIDE_AR : EN;
const SPK = n => EN.speakers[n] ? EN.speakers[n].color : "#232323";
const AR_NAMES = { Meera: "ميرة", Maitha: "ميثاء", Hessa: "حصة", Sara: "سارة", Maryam: "مريم", Alya: "علياء", Everyone: "الجميع" };
const spName = n => lang === "ar" && AR_NAMES[n] ? AR_NAMES[n] : n;
const pct = b => `left:${b[0] / 19.2}%;top:${b[1] / 10.8}%;width:${b[2] / 19.2}%;height:${b[3] / 10.8}%`;
const TAGC = { number: "#1F5FD1", tech: "#14275C", rule: "#B4452C", careful: "#C8312F", term: "#5A6478", evidence: "#D9822B" };
const ltr = s => `<code dir="ltr">${esc(s)}</code>`;

/* ---------- the explainer card ---------- */
function card() {
  let el = $("#xcard");
  if (!el) {
    el = document.createElement("aside");
    el.id = "xcard"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "false"); el.hidden = true;
    document.body.appendChild(el);
    el.addEventListener("click", e => { if (e.target.closest("[data-x-close]")) closeCard(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !el.hidden) { e.stopPropagation(); closeCard(); } }, true);
    /* a click anywhere outside the panel closes it, and only closes it; another ? opens its own panel */
    document.addEventListener("click", e => {
      if (el.hidden || el.contains(e.target) || e.target.closest("[data-term],[data-gloss]")) return;
      e.preventDefault(); e.stopPropagation(); closeCard(true);
    }, true);
  }
  return el;
}
function closeCard(outside) { const el = card(); el.hidden = true; el.innerHTML = ""; if (!outside && card.back) card.back.focus?.({ preventScroll: true }); }
function openTerm(id, from) {
  const t = G().terms[id] || EN.terms[id]; if (!t) return;
  openCard({ t: t.t, tag: t.tag, body: t.body, where: t.where, viz: t.viz }, from);
}
function openCard(o, from) {
  const el = card(), u = G().ui;
  card.back = from || document.activeElement;
  el.innerHTML = `<div class="xc-in">
    <button type="button" class="xc-close" data-x-close aria-label="${esc(u.close)}">×</button>
    ${o.tag ? `<span class="chip" style="--c:${TAGC[o.tag] || "#232323"}">${esc(u.tags[o.tag] || o.tag)}</span>` : ""}
    <h3>${esc(o.t)}</h3><p>${esc(o.body)}</p>
    ${o.where ? `<p class="xc-where"><span>${esc(u.where)}</span>${ltr(o.where)}</p>` : ""}
    ${o.viz ? `<div class="xc-viz"><span class="k">${esc(u.seeViz)} · ${esc(G().viz[o.viz].t)}</span><div class="vizbox" data-viz="${o.viz}"></div></div>` : ""}
  </div>`;
  el.hidden = false;
  if (o.viz) renderViz($(".vizbox", el), o.viz);
  $(".xc-close", el).focus();
}

/* ---------- glossary ? marks in running text ---------- */
/* The first time a glossary word appears in a section's text it gets a small ?, which opens the same panel. */
const SKIP = "pre,code,a,button,summary,h1,h2,h3,h4,svg,label,select,.shot,.gl,.mrz,.k,.chip,.tbar,.vizbox,.gq,.gw,#toc,#xcard";
function glossWords() {
  const g = G().glossary, ar = lang === "ar";
  return g.map((t, i) => {
    const en = EN.glossary[i][0], names = [en];
    if (ar) { const m = t[0].match(/^(.*?)\s*\(/); if (m) names.push(m[1]); }
    const v = names.flatMap(n => n.split(" / ")).map(x => x.trim()).filter(x => x.length > 2 && !/^(hub|case)$/i.test(x));
    return { i, v };
  }).filter(w => w.v.length);
}
function markGloss(root) {
  const words = glossWords(); if (!words.length) return;
  const esr = x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const B = "(?<![\\p{L}\\p{N}])", A = "(?![\\p{L}\\p{N}])";
  const rx = words.map(w => ({ i: w.i, re: new RegExp(B + "(?:" + w.v.map(esr).join("|") + ")" + A, "u" + (w.v.every(x => x.length > 5) ? "i" : "")), len: Math.max(...w.v.map(x => x.length)) })).sort((a, b) => b.len - a.len);
  root.querySelectorAll("section.sec").forEach(sec => {
    const done = new Set([...sec.querySelectorAll(".gq")].map(b => +b.dataset.gloss));
    const walk = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeValue.trim().length > 2 && !n.parentElement.closest(SKIP) ? 1 : 2 });
    const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
    for (let n of nodes) for (const { i, re } of rx) {
      if (done.has(i)) continue;
      const m = re.exec(n.nodeValue); if (!m) continue;
      const mid = n.splitText(m.index), after = mid.splitText(m[0].length);
      const w = document.createElement("span"); w.className = "gw"; mid.replaceWith(w); w.append(mid);
      const b = document.createElement("button");
      b.type = "button"; b.className = "gq"; b.dataset.gloss = i; b.textContent = "?";
      b.setAttribute("aria-label", G().glossary[i][0]);
      after.before(b); done.add(i); n = after;
    }
  });
}
function openGloss(i, from) { const t = G().glossary[i]; openCard({ t: t[0], tag: "term", body: t[1] }, from); }

/* ---------- a slide with ? pins ---------- */
function slideHtml(id, alt) {
  const H = EN.hot[id] || [], g = G();
  return `<div class="shot" data-slide="${id}"><img src="media/slides/${id}.webp" alt="${esc(alt || id)}" loading="lazy" draggable="false">
    ${H.map(h => { const t = g.terms[h[4]] || EN.terms[h[4]];
      return `<button type="button" class="pin" data-term="${h[4]}" style="${pct(h)};--c:${TAGC[t.tag]}" aria-label="${esc(t.t)}"><i>?</i></button>`; }).join("")}</div>`;
}

/* ---------- the demo player ---------- */
function demoHtml(d, i) {
  const u = G().ui;
  return `<div class="player" data-demo="${i}">
    <div class="screen"><video src="media/demo/${d.id}.mp4" muted playsinline preload="metadata"></video>
      ${d.how.map((w, k) => `<button type="button" class="hbox" data-w="${k}" style="${pct(w.slice(1, 5))}" aria-label="${esc(w[5])}"><span>${esc(w[5])}</span></button>`).join("")}
      <span class="url" dir="ltr">${esc(d.url)}</span>
      <button type="button" class="bigplay" aria-label="${esc(u.play)}">▶</button>
    </div>
    <div class="pctl"><button type="button" class="pp">${esc(u.play)}</button><div class="track" dir="ltr"><i></i>${d.how.map((w, k) => `<b data-w="${k}" style="left:${0}%"></b>`).join("")}</div></div>
    <div class="chips">${d.how.map((w, k) => `<button type="button" class="wchip" data-w="${k}"><em>${k + 1}</em>${esc(w[5])}</button>`).join("")}</div>
    <div class="how" aria-live="polite"></div>
  </div>`;
}
function wireDemo(root, d) {
  const v = $("video", root), how = $(".how", root), u = G().ui;
  let cur = -1, stopAt = null;
  const W = d.how;
  const at = t => { let k = -1; for (let j = 0; j < W.length; j++) if (t >= W[j][0] - 0.05) k = j; return k; };
  const show = k => {
    cur = k;
    root.querySelectorAll(".hbox").forEach(b => b.classList.toggle("on", +b.dataset.w === k));
    root.querySelectorAll(".wchip").forEach(b => b.classList.toggle("on", +b.dataset.w === k));
  };
  const explain = k => {
    const w = W[k];
    how.innerHTML = `<span class="k">${k + 1} / ${W.length}</span><h4>${esc(w[5])}</h4><p>${esc(w[6])}</p>${w[7] ? `<button type="button" class="ghost" data-vz="${w[7]}">${esc(u.seeViz)}: ${esc(G().viz[w[7]].t)}</button>` : ""}`;
  };
  const seek = k => { root.classList.add("started"); v.currentTime = W[k][0] + 0.02; show(k); explain(k); stopAt = null; };
  const setBtn = () => { $(".pp", root).textContent = v.paused ? u.play : u.pause; root.classList.toggle("playing", !v.paused); };
  v.addEventListener("loadedmetadata", () => { root.querySelectorAll(".track b").forEach(b => b.style.left = (100 * W[+b.dataset.w][0] / v.duration) + "%"); });
  v.addEventListener("timeupdate", () => {
    const k = at(v.currentTime); if (k !== cur) { show(k); if (k >= 0) explain(k); }
    $(".track i", root).style.width = (100 * v.currentTime / (v.duration || 1)) + "%";
    if (stopAt != null && v.currentTime >= stopAt) { v.pause(); stopAt = null; }
  });
  v.addEventListener("play", setBtn); v.addEventListener("pause", setBtn); v.addEventListener("ended", setBtn);
  root.addEventListener("click", e => {
    const t = e.target.closest("button,.track"); if (!t) return;
    if (t.classList.contains("pp") || t.classList.contains("bigplay")) { v.paused ? v.play() : v.pause(); return; }
    if (t.classList.contains("track")) { const r = t.getBoundingClientRect(); v.currentTime = (e.clientX - r.left) / r.width * (v.duration || 0); return; }
    if (t.dataset.vz) { openCard({ t: G().viz[t.dataset.vz].t, body: G().viz[t.dataset.vz].lead, viz: t.dataset.vz }, t); return; }
    if (t.dataset.w != null) { v.pause(); seek(+t.dataset.w); }
  });
  return { seek, play: (k) => { seek(k); stopAt = k + 1 < W.length ? W[k + 1][0] - 0.1 : null; v.play().catch(() => {}); }, video: v };
}

/* ---------- the visual explainers ---------- */
const VIZ = {};
function renderViz(el, id) { el.innerHTML = ""; el.dataset.viz = id; try { VIZ[id](el, G().viz[id], G().ui); } catch (err) { el.textContent = String(err); } }
const btns = (u, extra = "") => `<div class="vbtns">${extra}<button type="button" data-a="back">${esc(u.back)}</button><button type="button" class="solid" data-a="next">${esc(u.next)}</button><button type="button" data-a="reset">${esc(u.reset)}</button></div>`;
function stepper(el, n, draw, u) {
  let s = 0;
  const go = k => { s = Math.max(0, Math.min(n - 1, k)); draw(s); };
  el.addEventListener("click", e => { const a = e.target.closest("[data-a]")?.dataset.a; if (a === "next") go(s + 1); if (a === "back") go(s - 1); if (a === "reset") go(0); });
  go(0);
}

VIZ.arch = (el, V, u) => {
  const N = V.nodes;
  const box = (id, x, y, w, h, c, dark) => `<g class="an" data-n="${id}" tabindex="0" role="button"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="${c}" ${dark ? "" : 'stroke="#232323" stroke-width="2"'}/><text x="${x + w / 2}" y="${y + h / 2 + 7}" fill="${dark ? "#fff" : "#232323"}">${esc(N[id][0])}</text></g>`;
  const ar = (d, c = "#232323") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="3" marker-end="url(#ah)"/>`;
  el.innerHTML = `<p class="vlead">${esc(V.lead)}</p><svg viewBox="0 0 1000 430" class="vsvg" dir="ltr" role="img" aria-label="${esc(V.t)}">
    <defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#232323"/></marker></defs>
    ${box("symex", 20, 40, 190, 80, "#F6ECD9")}${ar("M215 80 H 268")}${box("views", 272, 40, 170, 80, "#FBE7DA")}${ar("M447 80 H 500")}
    ${box("conn", 504, 40, 160, 80, "#1F5FD1", 1)}${ar("M669 80 H 722")}${box("pg", 726, 40, 250, 80, "#E3EBF7")}
    ${box("hub", 330, 190, 340, 90, "#14275C", 1)}${ar("M720 120 L 640 188")}
    ${box("staff", 120, 340, 220, 70, "#fff")}${box("company", 390, 340, 220, 70, "#fff")}${box("worker", 660, 340, 220, 70, "#fff")}
    ${ar("M440 282 L 260 336")}${ar("M500 282 L 500 336")}${ar("M560 282 L 760 336")}
    ${box("bulk", 20, 200, 230, 70, "#fff")}<path d="M330 235 H 255" stroke="#cf4f57" stroke-width="3" stroke-dasharray="7 6" marker-end="url(#ah)" fill="none"/>
    <path d="M115 196 V 126" stroke="#cf4f57" stroke-width="3" stroke-dasharray="7 6" fill="none" marker-end="url(#ah)"/>
    <text x="132" y="165" class="sm" fill="#cf4f57" text-anchor="start">Cinque screen · staff</text>
  </svg><div class="vout"></div>`;
  const out = $(".vout", el);
  const pick = id => { el.querySelectorAll(".an").forEach(g => g.classList.toggle("on", g.dataset.n === id)); out.innerHTML = `<h4>${esc(N[id][0])}</h4><p>${esc(N[id][1])}</p>`; };
  el.addEventListener("click", e => { const g = e.target.closest(".an"); if (g) pick(g.dataset.n); });
  el.addEventListener("keydown", e => { const g = e.target.closest(".an"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); pick(g.dataset.n); } });
  pick("conn");
};

VIZ.sync = (el, V, u) => {
  /* rows: [name, version per step] */
  const names = ["Al Waha Cleaning", "Pearl Coast Laundry", "Al Reem Restaurant", "Desert Rose Trading", "Gulf Star Logistics", "Palm Grove Cafe"];
  const base = [101, 102, 103, 104, 105, 106];
  el.innerHTML = `<p class="vlead">${esc(V.lead)}</p><div class="sync" dir="ltr"><div class="src"><span class="k">SYMEX · stand-in</span><div class="rows"></div></div><div class="mid"><div class="cp"></div><div class="arrow"></div></div><div class="dst"><span class="k">Hub · PostgreSQL</span><div class="rows2"></div></div></div><p class="vstep"></p>${btns(u)}<p class="vnote">${esc(V.note)}</p>`;
  const draw = s => {
    const ver = base.slice(); if (s >= 2) { ver[1] = 107; ver[4] = 108; }
    const cp = s === 0 ? 0 : s < 3 ? 106 : 108;
    const reading = s === 1 ? ver.map(() => true) : s === 3 ? ver.map(v => v > 106) : s === 4 ? ver.map(v => v > 106) : ver.map(() => false);
    const saved = s === 0 ? [] : s === 1 || s === 2 ? names : names;
    $(".rows", el).innerHTML = names.map((n, i) => `<div class="r${reading[i] ? " rd" : ""}${s >= 2 && (i === 1 || i === 4) ? " ch" : ""}"><span>${esc(n)}</span><b>v${ver[i]}</b></div>`).join("");
    $(".cp", el).innerHTML = `<span class="k">checkpoint</span><b>${s === 4 ? 106 : cp}</b>${s === 4 ? '<em class="bad">✕ rolled back</em>' : ""}`;
    $(".rows2", el).innerHTML = (s === 0 ? [] : names).map((n, i) => `<div class="r${(s === 3 && (i === 1 || i === 4)) ? " new" : ""}"><span>${esc(n)}</span><b>v${s >= 3 && s !== 4 ? ver[i] : base[i]}</b></div>`).join("");
    $(".vstep", el).innerHTML = `<b>${s + 1}/5</b> ${esc(V.steps[s])}`;
  };
  stepper(el, 5, draw, u);
};

VIZ.race = (el, V, u) => {
  el.innerHTML = `<p class="vlead">${esc(V.lead)}</p><div class="race" dir="ltr">
    <div class="lane a"><span class="who">A · approve</span><div class="msg"></div></div>
    <div class="row"><div class="lockic"></div><span class="k">desk row · case-1</span><b class="st"></b></div>
    <div class="lane b"><span class="who">B · return</span><div class="msg"></div></div></div><p class="vstep"></p>${btns(u)}<p class="vnote">${esc(V.note)}</p>`;
  const S = [["open transaction", "open transaction", "", "review"], ["🔒 has the lock", "…", "A", "review"], ["checking rules", "waiting for the lock", "A", "review"], ["✓ approved · commit", "waiting", "", "approved"], ["done", "✕ refused: already approved", "B", "approved"]];
  const draw = s => {
    const [a, b, L, st] = S[s];
    $(".a .msg", el).textContent = a; $(".b .msg", el).textContent = b;
    $(".a", el).classList.toggle("hold", L === "A"); $(".b", el).classList.toggle("hold", L === "B"); $(".b", el).classList.toggle("wait", s === 2 || s === 3);
    $(".lockic", el).textContent = L ? "🔒 " + L : "🔓";
    $(".st", el).textContent = st;
    $(".vstep", el).innerHTML = `<b>${s + 1}/5</b> ${esc(V.steps[s])}`;
  };
  stepper(el, 5, draw, u);
};

VIZ.life = (el, V, u) => {
  const ar = lang === "ar";
  const L = ar ? { new: "جديدة", company_link: "رابط الشركة", link_expired: "انتهى الرابط", uploaded: "رُفعت المستندات", sighted: "رُئيت الأصول", signed: "وُقّعت", review: "مراجعة الامتثال", returned: "أُعيدت", approved: "اعتُمدت", countersigned: "وُقّعت من المدير" }
    : { new: "New", company_link: "Company link", link_expired: "Link expired", uploaded: "Uploaded", sighted: "Originals sighted", signed: "Signed", review: "Compliance review", returned: "Returned", approved: "Approved", countersigned: "Countersigned" };
  const A = [
    ["send", "new", "company_link", ["teller"], ar ? "إرسال رابط الشركة" : "Send company link"],
    ["expire", "company_link", "link_expired", ["teller", "compliance", "manager", "company"], ar ? "انتهاء الرابط" : "Let the link expire"],
    ["reissue", "link_expired", "company_link", ["teller"], ar ? "إصدار رابط جديد" : "Issue a new link"],
    ["upload", "company_link", "uploaded", ["company"], ar ? "رفع المستندات" : "Upload documents"],
    ["sight", "uploaded", "sighted", ["teller"], ar ? "رؤية الأصول" : "Sight the originals"],
    ["sign", "sighted", "signed", ["company"], ar ? "التوقيع" : "Sign booklet and agreement"],
    ["review", "signed", "review", ["teller"], ar ? "إرسال لمراجعة الامتثال" : "Send for compliance review"],
    ["approve", "review", "approved", ["compliance"], ar ? "اعتماد" : "Approve"],
    ["return", "review", "returned", ["compliance"], ar ? "إعادة للتصحيح" : "Return for correction"],
    ["reopen", "returned", "company_link", ["teller"], ar ? "إعادة فتح" : "Reopen"],
    ["countersign", "approved", "countersigned", ["manager"], ar ? "التوقيع المقابل" : "Countersign"]];
  const ORDER = ["new", "company_link", "uploaded", "sighted", "signed", "review", "approved", "countersigned"];
  let st = "new", me = "teller", prep = false, log = "";
  el.innerHTML = `<p class="vlead">${esc(V.lead)}</p><div class="life"><div class="track2" dir="${ar ? "rtl" : "ltr"}"></div>
    <div class="lctl"><label>${ar ? "أنا:" : "I am:"} <select class="me">${Object.entries(V.who).map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join("")}</select></label>
    <label class="tg"><input type="checkbox" class="prep"> ${ar ? "شاركتُ في تحضير هذه الحالة" : "I helped prepare this case"}</label></div>
    <div class="acts"></div><p class="lres" aria-live="polite"></p></div><div class="vbtns"><button type="button" data-a="reset">${esc(u.reset)}</button></div>`;
  const draw = () => {
    const side = st === "link_expired" ? "company_link" : st === "returned" ? "review" : st;
    const idx = ORDER.indexOf(side);
    $(".track2", el).innerHTML = ORDER.map((k, i) => `<span class="${i < idx ? "done" : i === idx ? "now" : ""}">${esc(L[k])}${i === idx && st !== side ? ` · <b>${esc(L[st])}</b>` : ""}</span>`).join("");
    $(".acts", el).innerHTML = A.filter(a => a[1] === st).map(a => `<button type="button" data-act="${a[0]}">${esc(a[4])}</button>`).join("") || `<em>${ar ? "اكتملت الحالة." : "The case is complete."}</em>`;
    $(".lres", el).innerHTML = log;
  };
  el.addEventListener("change", e => { if (e.target.matches(".me")) me = e.target.value; if (e.target.matches(".prep")) prep = e.target.checked; log = ""; draw(); });
  el.addEventListener("click", e => {
    const b = e.target.closest("[data-act]"), r = e.target.closest("[data-a=reset]");
    if (r) { st = "new"; log = ""; draw(); return; }
    if (!b) return;
    const a = A.find(x => x[0] === b.dataset.act);
    if (!a[3].includes(me)) { log = `<span class="bad">✕ ${ar ? "مرفوض: هذا الدور لا يملك هذا الإجراء." : "Refused: your role can't do this."}</span>`; }
    else if ((a[0] === "approve" || a[0] === "countersign") && (prep || me === "teller")) { log = `<span class="bad">✕ ${ar ? "مرفوض: فصل المهام. من حضّر الحالة لا يعتمدها ولا يوقّعها." : "Refused: separation of duties. Whoever prepared the case can't approve or countersign it."}</span>`; }
    else { st = a[2]; log = `<span class="ok">✓ ${esc(a[4])} → ${esc(L[st])}</span>`; }
    draw();
  });
  draw();
};

VIZ.mrz = (el, V, u) => {
  const val = ch => ch === "<" ? 0 : /\d/.test(ch) ? +ch : /[A-Z]/.test(ch) ? ch.charCodeAt(0) - 55 : 0;
  el.innerHTML = `<p class="vlead">${esc(V.lead)}</p><label class="mrzin" dir="ltr"><input type="text" maxlength="15" spellcheck="false" value="${esc(V.sample)}" aria-label="MRZ field"></label><div class="mrzt" dir="ltr"></div><p class="vnote">${esc(V.note)}</p>`;
  const inp = $("input", el), orig = V.sample;
  const W = [7, 3, 1];
  const draw = () => {
    const s = inp.value.toUpperCase().replace(/[^A-Z0-9<]/g, "<");
    let sum = 0; const cells = [...s].map((c, i) => { const p = val(c) * W[i % 3]; sum += p; return `<div class="${orig[i] !== c ? "chg" : ""}"><b>${esc(c)}</b><span>${val(c)}</span><span>×${W[i % 3]}</span><em>${p}</em></div>`; });
    let o = 0; [...orig].forEach((c, i) => o += val(c) * W[i % 3]);
    $(".mrzt", el).innerHTML = `<div class="cells">${cells.join("")}</div><p class="sum">Σ = ${sum} → <b>${sum % 10}</b> ${sum % 10 === o % 10 ? '<span class="ok">✓ matches ' + (o % 10) + "</span>" : '<span class="bad">✕ printed digit is ' + (o % 10) + " · field left blank</span>"}</p>`;
  };
  inp.addEventListener("input", draw); draw();
};

VIZ.hash = (el, V, u) => {
  el.innerHTML = `<p class="vlead">${esc(V.lead)}</p><textarea class="hin" rows="2" spellcheck="false">${esc(V.sample)}</textarea><div class="hout" dir="ltr"><span class="k">SHA-256</span><code class="h1"></code><span class="k">${lang === "ar" ? "البصمة الأصلية" : "original"}</span><code class="h0"></code><p class="hd"></p></div><p class="vnote">${esc(V.note)}</p>`;
  const sha = async t => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map(b => b.toString(16).padStart(2, "0")).join("");
  let h0 = "";
  const draw = async () => {
    const h = await sha($(".hin", el).value);
    if (!h0) { h0 = await sha(V.sample); $(".h0", el).textContent = h0; }
    $(".h1", el).innerHTML = [...h].map((c, i) => c === h0[i] ? c : `<mark>${c}</mark>`).join("");
    const d = [...h].filter((c, i) => c !== h0[i]).length;
    $(".hd", el).innerHTML = d ? `<span class="bad">${d} / 64 ${lang === "ar" ? "خانة تغيّرت" : "characters changed"}</span>` : `<span class="ok">✓ ${lang === "ar" ? "مطابقة" : "matches"}</span>`;
  };
  if (!crypto.subtle) { $(".hout", el).textContent = "SHA-256 needs a secure page (https)."; return; }
  $(".hin", el).addEventListener("input", draw); draw();
};

/* hover tooltip shared by the charts */
function tip(el) {
  let t = $(".vtip", el); if (!t) { t = document.createElement("div"); t.className = "vtip"; t.hidden = true; el.appendChild(t); el.style.position = "relative"; }
  return { show(html, e) { t.innerHTML = html; t.hidden = false; const r = el.getBoundingClientRect(); t.style.left = Math.min(r.width - 180, e.clientX - r.left + 12) + "px"; t.style.top = (e.clientY - r.top + 12) + "px"; }, hide() { t.hidden = true; } };
}

VIZ.tests = (el, V, u) => {
  const ar = lang === "ar";
  const D = [[ar ? "متصفح" : "Browser", 152, "#3d8fd1", ar ? "يضغط في التطبيق مثل شخص، عبر Playwright" : "Clicks through the app like a person, in Playwright"], [ar ? "وحدة" : "Unit", 101, "#e07a2e", ar ? "دالة واحدة، بلا قاعدة بيانات" : "One function, no database"], [ar ? "تكامل" : "Integration", 71, "#c39a1f", ar ? "على PostgreSQL و SQL Server الحقيقيين في Docker" : "Against real PostgreSQL and SQL Server in Docker"]];
  const tot = 324, R = 120, r = 74, cx = 160, cy = 160; let a0 = -Math.PI / 2;
  const arcs = D.map(d => { const a1 = a0 + 2 * Math.PI * d[1] / tot, g = 0.012; const p = (a, rr) => [cx + rr * Math.cos(a), cy + rr * Math.sin(a)];
    const [x1, y1] = p(a0 + g, R), [x2, y2] = p(a1 - g, R), [x3, y3] = p(a1 - g, r), [x4, y4] = p(a0 + g, r), big = a1 - a0 > Math.PI ? 1 : 0;
    const s = `<path d="M${x1} ${y1}A${R} ${R} 0 ${big} 1 ${x2} ${y2}L${x3} ${y3}A${r} ${r} 0 ${big} 0 ${x4} ${y4}Z" fill="${d[2]}" data-k="${D.indexOf(d)}"/>`; a0 = a1; return s; });
  el.innerHTML = `<p class="vlead">${esc(V.lead)}</p><div class="donut"><svg viewBox="0 0 320 320" role="img" aria-label="${esc(V.t)}">${arcs.join("")}<text x="160" y="160" text-anchor="middle" class="big">324</text><text x="160" y="190" text-anchor="middle" class="sm">0 failed</text></svg>
    <table class="legend2">${D.map(d => `<tr><td><span class="sw" style="background:${d[2]}"></span>${esc(d[0])}</td><td class="n">${d[1]}</td><td>${esc(d[3])}</td></tr>`).join("")}</table></div>`;
  const T = tip(el);
  el.querySelectorAll("path[data-k]").forEach(p => { const d = D[+p.dataset.k]; p.addEventListener("mousemove", e => T.show(`<b>${esc(d[0])}</b> ${d[1]} · ${Math.round(100 * d[1] / tot)}%`, e)); p.addEventListener("mouseleave", T.hide); });
};

VIZ.ocr = (el, V, u) => {
  const ar = lang === "ar";
  const rows = [["eid-1", "EID", ["ok", "ok"]], ["eid-2", "EID", ["mrz", "ok"]], ["eid-3", "EID", ["mrz", "ok"]], ["eid-4", "EID", ["mrz", "ok"]], ["eid-5", "EID", ["mrz", "ok"]],
    ["licence-1", "QR", ["ok", "ok", "ok", "ok"]], ["licence-2", "QR", ["ok", "ok", "ok", "ok"]], ["licence-3", "QR", ["ok", "ok", "ok", "ok"]], ["licence-4", "QR", ["qr", "qr", "qr", "qr"]], ["licence-5", "QR", ["ok", "ok", "ok", "ok"]]];
  const F = { EID: ["ID number", "expiry"], QR: ["licence no.", "expiry", "legal type", "activity"] };
  const C = { ok: "#3d8fd1", mrz: "#d9d5cc", qr: "#d9d5cc" };
  el.innerHTML = `<p class="vlead">${esc(V.lead)}</p><div class="ocr" dir="ltr">${rows.map(r => `<div class="orow"><span class="ph">${r[0]}.png</span>${r[2].map((k, i) => `<button type="button" class="sq ${k}" data-k="${k}" data-f="${r[0]} · ${F[r[1]][i]}" style="background:${C[k]}" aria-label="${r[0]} ${F[r[1]][i]}: ${esc(V.kinds[k])}">${k === "ok" ? "✓" : k === "mrz" ? "#" : "▦"}</button>`).join("")}</div>`).join("")}</div>
    <div class="olegend"><span><i style="background:#3d8fd1"></i>${esc(V.kinds.ok)} · 22</span><span><i class="hat">#</i>${esc(V.kinds.mrz)} · 4</span><span><i class="hat">▦</i>${esc(V.kinds.qr)} · 4</span><span>${ar ? "قيم خاطئة: 0" : "Wrong values: 0"}</span></div><div class="vout"></div>`;
  const T = G().terms.blank8;
  el.addEventListener("click", e => { const b = e.target.closest(".sq"); if (!b) return;
    el.querySelectorAll(".sq").forEach(x => x.classList.toggle("on", x === b));
    $(".vout", el).innerHTML = `<h4 dir="ltr">${esc(b.dataset.f)}</h4><p>${esc(V.kinds[b.dataset.k])}.</p>${b.dataset.k !== "ok" ? `<p>${esc(T.body)}</p>` : ""}`; });
};

VIZ.xmr = (el, V, u) => {
  const runs = [["15 Nov 16:14", 19.8, 0], ["15 Nov 16:58", 19.1, 0], ["15 Nov 17:52", 13.2, 0], ["15 Nov 18:31", 17.8, 0], ["15 Nov 19:34", 17.8, 0], ["15 Nov 20:01", 13.3, 0], ["15 Nov 20:18", 8.5, 1], ["21 Nov 12:33", 9.6, 1], ["21 Nov 12:43", 8.2, 1], ["21 Nov 12:51", 7.6, 1], ["21 Nov 18:56", 9.0, 1], ["21 Nov 19:05", 8.0, 1]];
  const W = 640, H = 300, L = 46, B = 40, T = 16, y = v => T + (H - T - B) * (1 - v / 22), x = i => L + i * (W - L - 20) / 11;
  const ar = lang === "ar";
  el.innerHTML = `<p class="vlead">${esc(V.lead)}</p><svg viewBox="0 0 ${W} ${H}" class="vsvg xmr" dir="ltr" role="img" aria-label="${esc(V.t)}">
    ${[0, 5, 10, 15, 20].map(v => `<line x1="${L}" x2="${W - 10}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end" class="ax">${v}</text>`).join("")}
    <rect x="${x(5.5)}" y="${T}" width="${x(11) - x(5.5) + 10}" height="${H - T - B}" fill="#3d8fd1" opacity=".07"/>
    <text x="${x(5.5) + 6}" y="${T + 14}" class="ax" text-anchor="start">${ar ? "بعد التقسيم (ae4960c)" : "after sharding (ae4960c)"}</text>
    <line x1="${L}" x2="${W - 10}" y1="${y(18.9)}" y2="${y(18.9)}" class="lim"/><text x="${W - 12}" y="${y(18.9) - 5}" text-anchor="end" class="ax">UCL 18.9</text>
    <line x1="${L}" x2="${W - 10}" y1="${y(12.6)}" y2="${y(12.6)}" class="ctr"/><text x="${W - 12}" y="${y(12.6) - 5}" text-anchor="end" class="ax">${ar ? "المركز" : "centre"} 12.6</text>
    <line x1="${L}" x2="${W - 10}" y1="${y(6.4)}" y2="${y(6.4)}" class="lim"/><text x="${W - 12}" y="${y(6.4) + 14}" text-anchor="end" class="ax">LCL 6.4</text>
    <polyline points="${runs.map((r, i) => x(i) + "," + y(r[1])).join(" ")}" fill="none" stroke="#232323" stroke-width="2"/>
    ${runs.map((r, i) => `<circle cx="${x(i)}" cy="${y(r[1])}" r="${r[1] > 18.9 ? 7 : 5}" fill="${r[1] > 18.9 ? "#cf4f57" : "#232323"}" stroke="#fff" stroke-width="2" data-i="${i}"/>`).join("")}
    <text x="${L}" y="${H - 8}" class="ax" text-anchor="start">${ar ? "دقائق لكل تشغيل · 12 تشغيلًا" : "minutes per run · 12 runs"}</text></svg>`;
  const Tt = tip(el);
  el.querySelectorAll("circle").forEach(c => { const r = runs[+c.dataset.i]; c.addEventListener("mousemove", e => Tt.show(`<b>${r[1]} min</b> · ${r[0]}${r[1] > 18.9 ? (ar ? " · فوق الحد" : " · above the limit") : ""}`, e)); c.addEventListener("mouseleave", Tt.hide); });
};

VIZ.linear = (el, V, u) => {
  const ar = lang === "ar";
  const wk = [["11 May", 21, 2], ["18 May", 2, 2], ["25 May", 0, 0], ["1 Jun", 0, 19], ["24 Aug", 15, 0], ["7 Sep", 1, 16], ["28 Sep", 9, 0], ["5 Oct", 1, 1], ["19 Oct", 37, 0], ["26 Oct", 29, 9], ["2 Nov", 40, 72], ["9 Nov", 1, 0], ["16 Nov", 22, 0], ["23 Nov", 3, 1]];
  const W = 680, H = 280, L = 34, B = 52, T = 14, mx = 75, bw = (W - L - 10) / wk.length, y = v => T + (H - T - B) * (1 - v / mx);
  el.innerHTML = `<p class="vlead">${esc(V.lead)}</p><div class="olegend"><span><i style="background:#3d8fd1"></i>${ar ? "فُتحت" : "Opened"}</span><span><i style="background:#e07a2e"></i>${ar ? "أُغلقت" : "Done"}</span></div>
  <svg viewBox="0 0 ${W} ${H}" class="vsvg" dir="ltr" role="img" aria-label="${esc(V.t)}">
    ${[0, 25, 50, 75].map(v => `<line x1="${L}" x2="${W - 6}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" class="ax">${v}</text>`).join("")}
    ${wk.map((w, i) => { const x0 = L + i * bw + 3, b = (bw - 8) / 2;
      return `<g data-i="${i}"><rect x="${x0}" y="${T}" width="${bw - 4}" height="${H - T - B}" fill="transparent"/>
      <rect x="${x0}" y="${y(w[1])}" width="${b}" height="${Math.max(0, y(0) - y(w[1]))}" rx="2" fill="#3d8fd1"/><rect x="${x0 + b + 2}" y="${y(w[2])}" width="${b}" height="${Math.max(0, y(0) - y(w[2]))}" rx="2" fill="#e07a2e"/>
      <text x="${x0 + bw / 2 - 2}" y="${H - B + 16}" text-anchor="middle" class="ax">${w[0]}</text></g>`; }).join("")}
    <text x="${L + bw * 0.5}" y="${H - 8}" class="ax" text-anchor="start">Capstone I · A4</text><text x="${L + bw * 4}" y="${H - 8}" class="ax" text-anchor="start">A1 ${ar ? "مراجعة" : "reflection"}</text><text x="${L + bw * 8}" y="${H - 8}" class="ax" text-anchor="start">${ar ? "A2 البناء" : "A2 build"}</text><text x="${L + bw * 12}" y="${H - 8}" class="ax" text-anchor="start">A3</text>
  </svg>`;
  const Tt = tip(el);
  el.querySelectorAll("g[data-i]").forEach(g => { const w = wk[+g.dataset.i]; g.addEventListener("mousemove", e => Tt.show(`<b>${ar ? "أسبوع" : "Week of"} ${w[0]}</b><br>${ar ? "فُتحت" : "opened"} ${w[1]} · ${ar ? "أُغلقت" : "done"} ${w[2]}`, e)); g.addEventListener("mouseleave", Tt.hide); });
};

VIZ.lock = (el, V, u) => {
  const ar = lang === "ar";
  let tries = 0, done = false;
  el.innerHTML = `<p class="vlead">${esc(V.lead)}</p><div class="lockv"><input type="text" inputmode="numeric" maxlength="6" placeholder="••••••" aria-label="code" dir="ltr"><button type="button" class="solid" data-try>${ar ? "تحقق" : "Check"}</button><div class="dots">${"<i></i>".repeat(5)}</div><p class="lres" aria-live="polite"></p></div><div class="vbtns"><button type="button" data-a="reset">${esc(u.reset)}</button></div><p class="vnote">${esc(V.note)}</p>`;
  const draw = msg => { el.querySelectorAll(".dots i").forEach((d, i) => d.classList.toggle("on", i < tries)); $(".lres", el).innerHTML = msg || ""; $("input", el).disabled = done || tries >= 5; $("[data-try]", el).disabled = done || tries >= 5; };
  el.addEventListener("click", e => {
    if (e.target.closest("[data-a=reset]")) { tries = 0; done = false; $("input", el).value = ""; draw(); return; }
    if (!e.target.closest("[data-try]")) return;
    const v = $("input", el).value.trim();
    if (v === "482913") { done = true; draw(`<span class="ok">✓ ${ar ? "صحيح. فُتح الرابط." : "Right. The link opens."}</span>`); return; }
    tries++; draw(tries >= 5 ? `<span class="bad">🔒 ${ar ? "خمس محاولات خاطئة في 15 دقيقة. الرابط مقفل؛ يجب أن يصدر الفرع رابطًا جديدًا." : "Five wrong codes in 15 minutes. The link is locked; the branch must issue a new one."}</span>` : `<span class="bad">✕ ${ar ? "رمز خاطئ" : "Wrong code"} · ${tries}/5</span>`);
  });
  el.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.matches("input")) $("[data-try]", el).click(); });
  draw();
};

window.SEH = { $, esc, store, G, EN, SPK, spName, pct, TAGC, ltr, openTerm, openCard, closeCard, markGloss, openGloss, slideHtml, demoHtml, wireDemo, renderViz, VIZ,
  get lang() { return lang; }, setLang(l) { lang = (l === "ar" && window.GUIDE_AR) ? "ar" : "en"; store.set("lang", lang); } };
})();
