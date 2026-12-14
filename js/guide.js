/* The scrolling guide (index.html). Renders every section from the data files. */
(function () {
const S = window.SEH, { $, esc, G, EN, SPK, spName, TAGC, ltr } = S;
const CEN = window.COACH_EN, XEN = window.EXTRA_EN;
const SECS = [["start", "--or"], ["talk", "--bl"], ["demo", "--ro"], ["poster", "--mu"], ["how", "--nv"], ["stack", "--or"], ["code", "--co"], ["features", "--bl"], ["repo", "--nv"], ["ready", "--mu"], ["qa", "--ro"], ["evidence", "--nv"], ["glossary", "--co"]];
const STATES = ["implemented", "simulated", "soon", "planned", "out"];
const STC = { implemented: "#232323", simulated: "#e07a2e", soon: "#3d8fd1", planned: "#8a867b", out: "#c4c1b8" };
let D, X, g, u;
let curSlide = 1, curDemo = 0, curCode = 0, curPerson = S.store.get("me", "Everyone"), demoCtl = null;

function data() {
  const ar = S.lang === "ar";
  D = ar ? window.COACH_AR : CEN; g = G(); u = g.ui;
  if (!ar) X = XEN;
  else { const A = window.EXTRA_AR;
    X = { ui: A.ui, howto: A.howto, stack: XEN.stack.map((s, i) => ({ ...s, ...A.stack[i], name: s.name })),
      code: XEN.code.map((c, i) => ({ ...c, title: A.code[i].title, q: A.code[i].q, a: A.code[i].a, steps: c.steps.map((st, j) => [st[0], A.code[i].steps[j]]) })) }; }
}
const slides = () => D.slides.map((s, i) => ({ ...s, en: CEN.slides[i] })).filter(s => s.en.kind !== "demo");
const head = (id, n) => `<header class="sh"><h2><span>${esc(u.sections[id])}</span></h2><p>${esc(u.sectionLeads[id])}</p></header>`;

/* the hero strip: a real TD1 zone, with check digits computed like the hub's reader */
function mrz() {
  const v = c => c === "<" ? 0 : /\d/.test(c) ? +c : c.charCodeAt(0) - 55, cd = t => [...t].reduce((a, c, i) => a + v(c) * [7, 3, 1][i % 3], 0) % 10;
  const pad = t => (t + "<".repeat(30)).slice(0, 30);
  const doc = "SEHGUIDE2", l1 = pad(`IDARE${doc}${cd(doc)}CITY<EXCHANGE`), d = "261214", e = "270615";
  const l2 = pad(`${d}${cd(d)}X${e}${cd(e)}ARE<<<<<<<<<<<`).slice(0, 29), l2f = l2 + cd(l1.slice(5) + l2.slice(0, 7) + l2.slice(8, 15) + l2.slice(18, 29));
  const l3 = pad("SMART<EXCHANGE<HUB<<GUIDE");
  const ar = S.lang === "ar";
  return `<figure class="mrz" dir="ltr" aria-label="${ar ? "منطقة مقروءة آليًا" : "Machine-readable zone"}">${[l1, l2f, l3].map((l, r) => `<div>${[...l].map((c, i) => `<span style="--i:${r * 30 + i}"${(r === 0 && i === 14) ? ' class="cd"' : ""}>${c}</span>`).join("")}</div>`).join("")}
    <figcaption><a href="#viz-mrz">${ar ? "الرقم المميّز تحققٌ حقيقي. جرّبوه" : "The marked digit is a real check digit. Try it"}</a></figcaption></figure>`;
}

/* ---------- sections ---------- */
function start() {
  const sp = Object.keys(EN.speakers);
  return `<div class="hero" id="hero">
    <h1>${esc(u.brand)}</h1>
    <p class="tag">${esc(u.tagline)}</p>
    ${mrz()}
    <p class="lead">${esc(u.intro)}</p>
    <div class="ctas"><a class="btn solid" href="present.html">${esc(u.present)}</a><a class="btn" href="#talk">${esc(u.sections.talk)}</a><a class="btn" href="#demo">${esc(u.sections.demo)}</a><a class="btn" href="#qa">${esc(u.sections.qa)}</a></div>
    <ol class="speakers">${sp.map(n => `<li style="--c:${SPK(n)}"><b>${esc(spName(n))}</b><span>${esc(g.speakers[n].part)}</span></li>`).join("")}</ol>
  </div>
  <div class="grid2 rv">
    <div class="cardx"><span class="k">${esc(u.sections.start)}</span>${g.start.what.map(p => `<p>${esc(p)}</p>`).join("")}</div>
    <div class="cardx"><div class="states">${STATES.map(k => `<span class="chip" style="--c:${STC[k]};${k === "out" || k === "planned" ? "color:#232323" : ""}">${esc(u.stateLabels[k])}</span>`).join("")}</div><div class="rule">${esc(g.start.rule)}</div></div>
  </div>`;
}

function talk() {
  const L = slides();
  let t = 0; const per = {};
  CEN.slides.forEach(s => { const m = /^(\d+):(\d+)$/.exec(s.time); const sec = m ? +m[1] * 60 + +m[2] : 0; per[s.sp] = (per[s.sp] || 0) + sec; t += sec; });
  const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  let acc = 0;
  return `${head("talk", 2)}<div class="tbar rv">${Object.keys(EN.speakers).map(n => { const a = acc; acc += per[n]; const first = L.findIndex(s => s.en.sp === n);
      return `<button type="button" data-goslide="${first}" style="flex:${per[n]};background:${SPK(n)}">${esc(spName(n))}<small>${clock(a)}–${clock(acc)}</small></button>`; }).join("")}</div>
    <div class="thumbs rv" id="thumbs">${L.map((s, i) => `<button type="button" data-goslide="${i}" style="--c:${SPK(s.en.sp)}" aria-label="${esc(s.title)}">${s.en.img ? `<img src="media/slides/${s.en.img}.webp" alt="" loading="lazy">` : `<em>${esc(s.title)}</em>`}<span></span></button>`).join("")}</div>
    <div class="talk rv" id="talkv"></div>`;
}
function drawSlide() {
  const L = slides(), s = L[curSlide], e = s.en, el = $("#talkv");
  let media;
  if (e.img) media = S.slideHtml(e.img, s.title);
  else if (e.kind === "design") media = `<div class="vcard"><div class="vizbox" id="designviz"></div></div>`;
  else media = `<div class="shot" style="display:grid;place-items:center;color:#fff;text-align:center;background:#232323"><div><b style="font-size:40px">${esc(s.title)}</b><br><span class="k" style="color:#bbb">${esc(spName(e.sp))}</span></div></div>`;
  const demoNote = e.id === "slide-10" ? `<p><a class="ghost solid" href="#demo">${esc(u.sections.demo)}</a></p>` : "";
  el.innerHTML = `<div>${media}<div class="tnav"><button type="button" class="ghost" data-step="-1">${esc(u.back)}</button><button type="button" class="ghost solid" data-step="1">${esc(u.next)}</button></div></div>
    <div class="tside cardx" style="--sc:${SPK(e.sp)}"><div class="meta"><span class="chip" style="--c:${SPK(e.sp)}">${esc(spName(e.sp))}</span><span>${esc(u.target)} ${esc(e.time)}</span><span>${curSlide + 1}/${L.length}</span></div>
      <h3>${esc(s.title)}</h3>
      <div><div class="say"><span class="k">${esc(u.say)}</span><ol>${s.say.map(l => `<li>${esc(l)}</li>`).join("")}</ol></div>
      ${s.do ? `<p style="font-size:16px;color:var(--mute)"><b>${esc(D.ui.do)}:</b> ${esc(s.do)}</p>` : ""}${demoNote}</div>
      <div>${(s.learn || []).map(([a, b]) => `<details class="acc"><summary>${esc(a)}</summary><p>${esc(b)}</p></details>`).join("")}
      ${s.qs.map(q => `<details class="acc"><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p><p class="k">${esc(u.answers)}: ${esc(spName(q[2]))}</p></details>`).join("")}</div>
    </div>`;
  if (e.kind === "design") S.renderViz($("#designviz"), "arch");
  document.querySelectorAll("#thumbs button").forEach((b, i) => b.classList.toggle("on", i === curSlide));
  pins();
}

function demo() {
  return `${head("demo", 3)}<div class="dtabs rv" id="dtabs">${g.demo.map((d, i) => `<button type="button" data-godemo="${i}"><b>${i + 1}</b>${esc(d.title)}</button>`).join("")}</div><div id="demov" class="rv"></div>`;
}
function drawDemo() {
  const d = g.demo[curDemo];
  $("#demov").innerHTML = `<p style="font-size:19px;margin:0 0 12px"><span class="chip" style="--c:var(--bl)">${esc(spName("Sara"))}</span> ${esc(d.say)}</p>` + S.demoHtml(d, curDemo);
  demoCtl = S.wireDemo($("#demov .player"), d);
  document.querySelectorAll("#dtabs button").forEach((b, i) => b.classList.toggle("on", i === curDemo));
}

function poster() {
  const P = g.poster;
  return `${head("poster", 4)}<div class="grid2 rv" style="grid-template-columns:minmax(0,2fr) minmax(280px,1fr)">
    <div><div class="poster" id="poster"><div class="pin-wrap"><img src="media/poster/poster.webp" alt="Smart Exchange Hub A0 poster" loading="lazy">
      ${P.pins.map((p, i) => `<button type="button" class="ppin" data-pp="${i}" style="left:${p[0]}%;top:${p[1]}%" aria-label="${esc(p[2])}">${i + 1}</button>`).join("")}</div></div>
      <div class="tnav"><button type="button" class="ghost" id="zoomBtn">${S.lang === "ar" ? "تكبير / تصغير" : "Zoom in / out"}</button><a class="ghost" href="media/poster/poster.webp" target="_blank" rel="noopener">${S.lang === "ar" ? "فتح بالحجم الكامل" : "Open full size"} ↗</a></div></div>
    <div class="cardx"><div class="pinfo" id="pinfo"><span class="k">${S.lang === "ar" ? "اضغطوا على رقم" : "Click a number"}</span></div>
      <h3 style="margin-top:22px">${S.lang === "ar" ? "متى نعرض الملصق" : "When to show the poster"}</h3>${P.when.map(w => `<p>${esc(w)}</p>`).join("")}</div></div>`;
}

function how() {
  const order = ["arch", "sync", "race", "life", "mrz", "hash", "lock", "tests", "ocr", "xmr", "linear"];
  const col = ["#3a62a8", "#e07a2e", "#cf4f57", "#3d8fd1", "#c39a1f", "#b0703a", "#cf4f57", "#3d8fd1", "#e07a2e", "#3a62a8", "#c39a1f"];
  return `${head("how", 5)}<div class="vizgrid">${order.map((id, i) => `<div class="vcard rv" id="viz-${id}" style="--c:${col[i]}"><h3><i></i>${esc(g.viz[id].t)}</h3><div class="vizbox" data-vz="${id}"></div></div>`).join("")}</div>`;
}

function stack() {
  const col = ["#3d8fd1", "#3a62a8", "#c39a1f", "#b0703a", "#cf4f57", "#e07a2e", "#3d8fd1", "#c39a1f", "#3a62a8", "#cf4f57"];
  return `${head("stack", 6)}<div class="grid3">${X.stack.map((s, i) => `<div class="stk rv" style="--c:${col[i % col.length]}"><span class="k">${esc(s.layer)}</span><h3 dir="ltr" style="text-align:start">${esc(s.name)}</h3>
    <p>${esc(s.what)}</p><p class="k">${esc(X.ui.whoAnswers)}: ${esc(s.who)}</p>
    <details class="acc"><summary>${esc(X.ui.why)}</summary><p>${esc(s.why)}</p></details>
    <details class="acc"><summary>${esc(X.ui.rejected)}</summary><p>${esc(s.rejected)}</p></details>
    <details class="acc"><summary>${esc(X.ui.ask)}: ${esc(s.q)}</summary><p>${esc(s.a)}</p></details></div>`).join("")}</div>`;
}

function code() {
  return `${head("code", 7)}<div class="ctabs rv" id="ctabs">${X.code.map((c, i) => `<button type="button" data-gocode="${i}">${esc(c.title)}</button>`).join("")}</div><div id="codev" class="rv"></div>`;
}
function drawCode(step = 0) {
  const c = X.code[curCode], on = c.lines.map(() => []);
  c.steps.forEach((st, j) => st[0].forEach(l => on[l].push(j)));
  $("#codev").innerHTML = `<div class="codev"><div class="code has"><div class="hd"><span>${esc(c.file)}</span><span>line ${c.start}</span></div>${c.lines.map((l, i) => `<div class="cl${on[i].includes(step) ? " on" : ""}"><i>${c.start + i}</i>${esc(l) || " "}</div>`).join("")}</div>
    <div><p class="k">${esc(X.ui.whoAnswers)}: ${esc(spName(c.who))}</p><div class="csteps">${c.steps.map((st, j) => `<button type="button" data-cstep="${j}" class="${j === step ? "on" : ""}"><b>${j + 1}</b>${esc(st[1])}</button>`).join("")}</div>
    <details class="acc" style="--sc:var(--co)"><summary>${esc(X.ui.ask)}: ${esc(c.q)}</summary><p>${esc(c.a)}</p></details></div></div>`;
  document.querySelectorAll("#ctabs button").forEach((b, i) => b.classList.toggle("on", i === curCode));
}

function features() {
  const cnt = Object.fromEntries(STATES.map(k => [k, D.features.filter(f => f[0] === k).length])), tot = D.features.length;
  return `${head("features", 8)}<div class="fbar rv">${STATES.map(k => `<div style="flex:${cnt[k]};background:${STC[k]};${k === "out" || k === "planned" ? "color:#232323" : ""}" title="${esc(u.stateLabels[k])}">${cnt[k]}</div>`).join("")}</div>
    <div class="grid3">${STATES.map(k => `<div class="fcol cardx rv"><h3><span class="sw" style="background:${STC[k]}"></span>${esc(u.stateLabels[k])} · ${cnt[k]}</h3><p style="font-size:15px;color:var(--mute);margin:0 0 6px">${esc(D.ui.stateNotes[k])}</p><ul>${D.features.filter(f => f[0] === k).map(f => `<li><b>${esc(f[1])}</b>${esc(f[2])}${f[3] ? `<br>${ltr(f[3])}` : ""}</li>`).join("")}</ul></div>`).join("")}</div>
    <h3 class="rv" style="font-size:28px;margin:40px 0 12px">${esc(D.ui.quirks)}</h3><div class="qk rv">${D.quirks.map(q => `<div><b>${esc(q[0])}</b>${esc(q[1])}</div>`).join("")}</div>`;
}

function repo() {
  const ar = S.lang === "ar";
  return `${head("repo", 9)}<div class="grid2">
    <div class="cardx rv"><h3 style="margin-top:0">${ar ? "المجلدات" : "The folders"}</h3><div class="tree">${g.tree.map(t => `<div><b style="padding-inline-start:${t[2] * 18}px">${esc(t[0])}</b><span>${esc(t[1])}</span></div>`).join("")}</div></div>
    <div class="rv">${g.cmds.map(([h, L]) => `<div class="cardx cmdg" style="margin-bottom:16px"><h3>${esc(h)}</h3>${L.map(c => `<div class="cmd"><pre>${esc(c[0])}</pre><button type="button" class="cp" data-copy="${esc(c[0])}">${esc(u.copy)}</button><p>${esc(c[1])}</p></div>`).join("")}</div>`).join("")}
      <div class="cardx cmdg dont"><h3>${ar ? "لا تشغّلوا" : "Don't run"}</h3>${g.dont.map(c => `<div class="cmd"><pre>${esc(c[0])}</pre><span></span><p>${esc(c[1])}</p></div>`).join("")}</div></div></div>`;
}

function ready() {
  const ar = S.lang === "ar";
  return `${head("ready", 10)}<div class="grid2">
    <div class="cardx rv"><h3 style="margin-top:0">${ar ? "افتحوها قبل البداية" : "Open before you start"}</h3><div class="keep">${g.keep.map(k => `<div><b>${esc(k[0])}</b><br>${esc(k[1])}</div>`).join("")}</div></div>
    <div class="cardx rv"><h3 style="margin-top:0">${ar ? "عندما يُطرح سؤال، افتحوا" : "When they ask, open"}</h3><table class="asked"><thead><tr><th>${ar ? "السؤال" : "They ask"}</th><th>${ar ? "افتحوا" : "Open"}</th><th>${ar ? "من يجيب" : "Who"}</th></tr></thead>
      <tbody>${g.asked.map(a => `<tr><td>${esc(a[0])}</td><td>${esc(a[1])}</td><td>${esc(a[2])}</td></tr>`).join("")}</tbody></table></div></div>`;
}

/* every question, grouped by who answers first */
function qpool() {
  const out = [];
  g.qa.forEach((q, i) => out.push({ q: q.q, a: q.a, who: EN.qa[i].who, star: q.star, src: q.id }));
  D.slides.forEach((s, i) => s.qs.forEach((q, j) => out.push({ q: q[0], a: q[1], who: [CEN.slides[i].qs[j][2]], src: s.title })));
  X.stack.forEach((s, i) => out.push({ q: s.q, a: s.a, who: XEN.stack[i].who.split(/,\s*/), src: XEN.stack[i].name }));
  X.code.forEach(c => out.push({ q: c.q, a: c.a, who: [c.who], src: c.title }));
  return out;
}
function qa() {
  const P = qpool(), names = [...Object.keys(EN.speakers), "Everyone"];
  const count = n => n === "Everyone" ? P.filter(q => q.star || q.who.includes("Everyone")).length : P.filter(q => q.who.includes(n)).length;
  return `${head("qa", 11)}<div class="ptabs rv" id="ptabs">${names.map(n => `<button type="button" data-person="${n}" style="--c:${n === "Everyone" ? "#232323" : SPK(n)}"><i></i>${esc(spName(n))} <sup>${count(n)}</sup></button>`).join("")}</div><div id="qav" class="rv"></div>`;
}
function drawQa() {
  const P = qpool(), n = curPerson;
  const item = q => `<details class="q"><summary>${q.star ? '<span class="st">★</span>' : ""}<span>${esc(q.q)}</span><em>${esc(q.who.map(spName).join(" · "))}</em></summary><p>${esc(q.a)}</p><div class="from">${esc(q.src)}</div></details>`;
  let h;
  if (n === "Everyone") h = `<div class="qgrp"><h3>★ ${esc(u.starred)}</h3>${P.filter(q => q.star || q.who.includes("Everyone")).map(item).join("")}</div>`;
  else {
    const mine = P.filter(q => q.who.includes(n)), first = mine.filter(q => q.who[0] === n), backup = mine.filter(q => q.who[0] !== n);
    const stars = P.filter(q => q.star && !q.who.includes(n));
    h = `<div class="qgrp"><h3><span class="sw" style="background:${SPK(n)}"></span>${esc(spName(n))} · ${esc(u.answers)} · ${first.length}</h3>${first.map(item).join("")}</div>`
      + (backup.length ? `<div class="qgrp"><h3>${S.lang === "ar" ? "تشاركون في الإجابة" : "You share these"} · ${backup.length}</h3>${backup.map(item).join("")}</div>` : "")
      + `<div class="qgrp"><h3>★ ${esc(u.starred)} · ${stars.length}</h3>${stars.map(item).join("")}</div>`;
  }
  $("#qav").innerHTML = h;
  document.querySelectorAll("#ptabs button").forEach(b => b.classList.toggle("on", b.dataset.person === n));
}

function evidence() {
  const E = g.evidence, ar = S.lang === "ar", ppl = EN.evidence.linear.people, tot = Object.values(ppl).reduce((a, b) => a + b, 0);
  return `${head("evidence", 12)}
  <div class="cardx rv" style="--sc:var(--nv)"><h3 style="margin-top:0;font-size:28px">${esc(E.miaad.t)}</h3><div class="mail"><img src="${E.miaad.img}" alt="${esc(E.miaad.t)}" loading="lazy">
    <div><blockquote>${esc(E.miaad.quote)}</blockquote><p class="k" style="margin-top:12px">${esc(E.miaad.who)}</p><p>${esc(E.miaad.use)}</p></div></div></div>
  <div class="grid2" style="margin-top:18px">
    <div class="cardx rv"><h3 style="margin-top:0">${esc(E.linear.t)}</h3><div class="stats">${E.linear.stats.map((s, i) => `<div style="--c:${["#3a62a8", "#e07a2e", "#8a867b", "#cf4f57"][i]}"><b>${s[0]}</b><span>${esc(s[1])}</span></div>`).join("")}</div>
      <span class="k">${ar ? "المهام لكل شخص" : "Issues per person"}</span><div class="pbar">${Object.entries(ppl).map(([n, c]) => `<div style="flex:${c};background:${SPK(n)}" title="${esc(spName(n))} ${c}">${esc(spName(n))} ${c}</div>`).join("")}</div>
      <p>${esc(E.linear.note)}</p><div class="vizbox" data-vz="linear"></div></div>
    <div class="cardx rv"><h3 style="margin-top:0">${esc(E.github.t)}</h3><div class="stats">${E.github.stats.map((s, i) => `<div style="--c:${["#232323", "#3d8fd1", "#b0703a", "#c39a1f"][i]}"><b>${s[0]}</b><span>${esc(s[1])}</span></div>`).join("")}</div><p>${esc(E.github.note)}</p>
      <h3>${esc(E.counts.t)}</h3><table class="counts"><tbody>${E.counts.rows.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join("")}</tbody></table></div>
  </div>`;
}

function glossary() {
  return `${head("glossary", 13)}<div class="gl rv">${g.glossary.map(t => `<div><b>${esc(t[0])}</b>${esc(t[1])}</div>`).join("")}</div><footer>${esc(u.madeWith)}</footer>`;
}

/* ---------- page ---------- */
let pinsAll = false;
function pins() { document.querySelectorAll(".shot").forEach(s => s.classList.toggle("all", pinsAll)); $("#pinsBtn").textContent = pinsAll ? u.pinsOff : u.pins; }
function render() {
  data();
  const ar = S.lang === "ar";
  document.documentElement.lang = S.lang; document.documentElement.dir = ar ? "rtl" : "ltr";
  document.title = `${u.brand} · ${ar ? "الدليل" : "the definitive guide"}`;
  $("#brand").textContent = u.brand; $("#presentBtn").textContent = u.present; $("#langBtn").textContent = ar ? "English" : u.lang;
  $("#langBtn").hidden = !window.GUIDE_AR;
  const body = { start, talk, demo, poster, how, stack, code, features, repo, ready, qa, evidence, glossary };
  $("#main").innerHTML = SECS.map(([id, c]) => `<section class="sec" id="${id}" style="--sc:var(${c})">${body[id]()}</section>`).join("");
  const BIND = ["#14275C", "#1D2433", "#1F5FD1", "#14275C", "#B4452C", "#1D2433", "#14275C", "#1F5FD1", "#1D2433", "#B4452C", "#14275C", "#1D2433", "#1F5FD1"];
  $("#toc").innerHTML = `<p class="shelf">${esc(u.contents)}</p>` + SECS.map(([id], i) => `<a href="#${id}" style="--b:${BIND[i]};--w:${[92, 86, 96, 88, 94, 84, 90, 97, 87, 93, 89, 95, 85][i]}%"><span>${esc(u.sections[id])}</span><i></i></a>`).join("");
  drawSlide(); drawDemo(); drawCode(); drawQa();
  document.querySelectorAll(".vizbox[data-vz]").forEach(el => S.renderViz(el, el.dataset.vz));
  reveal(); spy();
  S.markGloss($("#main"));
}
/* parts of the page redraw on click (slide notes, demo, code, Q&A): mark their new text too */
new MutationObserver(() => { clearTimeout(mo); mo = setTimeout(() => S.markGloss($("#main")), 30); }).observe(document.querySelector("#main"), { childList: true, subtree: true });
var mo;

/* reveal once when a block enters the view, then stop */
let io;
function reveal() {
  io?.disconnect();
  const els = document.querySelectorAll(".rv,#hero");
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) { els.forEach(e => e.classList.add("in")); return; }
  io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  els.forEach(e => io.observe(e));
}
let so;
function spy() {
  so?.disconnect();
  so = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) document.querySelectorAll("#toc a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-40% 0px -55% 0px" });
  document.querySelectorAll("section.sec").forEach(s => so.observe(s));
}

document.addEventListener("click", e => {
  const t = e.target.closest("button,a"); if (!t) return;
  if (t.dataset.term) return S.openTerm(t.dataset.term, t);
  if (t.dataset.gloss) return S.openGloss(+t.dataset.gloss, t);
  if (t.dataset.goslide != null) { curSlide = +t.dataset.goslide; drawSlide(); $("#talkv").scrollIntoView({ block: "nearest" }); return; }
  if (t.dataset.step) { curSlide = (curSlide + +t.dataset.step + slides().length) % slides().length; drawSlide(); document.querySelector("#thumbs button.on")?.scrollIntoView({ block: "nearest", inline: "center" }); return; }
  if (t.dataset.godemo != null) { curDemo = +t.dataset.godemo; drawDemo(); return; }
  if (t.dataset.gocode != null) { curCode = +t.dataset.gocode; drawCode(); return; }
  if (t.dataset.cstep != null) { drawCode(+t.dataset.cstep); return; }
  if (t.dataset.person) { curPerson = t.dataset.person; S.store.set("me", curPerson); drawQa(); return; }
  if (t.dataset.pp != null) { const p = g.poster.pins[+t.dataset.pp]; document.querySelectorAll(".ppin").forEach(b => b.classList.toggle("on", b === t)); $("#pinfo").innerHTML = `<span class="k">${+t.dataset.pp + 1} / ${g.poster.pins.length}</span><h3 style="margin:4px 0">${esc(p[2])}</h3><p>${esc(p[3])}</p>`; return; }
  if (t.id === "zoomBtn") { $("#poster").classList.toggle("zoom"); return; }
  if (t.dataset.copy) { navigator.clipboard?.writeText(t.dataset.copy).then(() => { t.textContent = u.copied; setTimeout(() => t.textContent = u.copy, 1400); }); return; }
  if (t.id === "pinsBtn") { pinsAll = !pinsAll; pins(); return; }
  if (t.id === "langBtn") { S.setLang(S.lang === "ar" ? "en" : "ar"); const y = scrollY; render(); scrollTo(0, y); return; }
});
document.addEventListener("keydown", e => {
  if (e.target.closest("input,textarea,select")) return;
  if (e.key === "?") { pinsAll = !pinsAll; pins(); }
});
render();
if (location.hash) setTimeout(() => document.querySelector(location.hash)?.scrollIntoView(), 50);
})();
