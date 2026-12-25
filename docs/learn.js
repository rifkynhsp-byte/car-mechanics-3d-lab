/* Draws tabs 5 to 9 from data/learn.js. All text is our own static content, never user input. */
import { CarBody3D } from "./body3d.js";

const L = window.LEARN, CARS = window.VEHICLE_DATA, IDS = Object.keys(CARS);
const $ = id => document.getElementById(id);
const src = ids => ids.map(i => { const s = L.sources.find(x => x.id === i); return `<a href="${s.u}" target="_blank" rel="noopener">${s.t}</a>`; }).join(", ");
const list = (a, tag = "ul") => `<${tag}>${a.map(x => `<li>${x}</li>`).join("")}</${tag}>`;
const partBtn = p => (p ? `<button class="btn sm go3d" data-part="${p}">Show it in 3D</button>` : "");

const LIC = { "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/", "CC0": "https://creativecommons.org/publicdomain/zero/1.0/" };
let carId, open3d, body, bodyBuilt = "", tab = "lab", filter = "all", query = "";
let done = new Set();
try { done = new Set(JSON.parse(localStorage.getItem("carlab-done") || "[]")); } catch (e) { /* private mode: no saving */ }
const saveDone = () => { try { localStorage.setItem("carlab-done", JSON.stringify([...done])); } catch (e) { /* same */ } };

/* ---------- tab 5 ---------- */
function drawBody() {
  $("tab-body").innerHTML = `
    <div class="card">
      <h2 class="card-title"><span>Photos: <span id="photoCar"></span></span></h2>
      <p class="card-sub">Click a photo to make it big. Free photos from Wikimedia Commons, credit under each one. Number plates and one face are blurred.</p>
      <div class="photo-grid" id="photoGrid"></div>
    </div>
    <div class="lab-grid mt-16">
      <div>
        <div class="viewport-card body-view"><canvas id="canvasBody"></canvas>
          <div class="vp-top-left"><div class="glass-pill" id="bodyViews"><button data-v="front">Front</button><button data-v="side">Side</button><button data-v="rear">Rear</button><button data-v="top">Top</button></div></div>
          <div class="vp-bottom"><div class="hud-box" style="min-width:200px;">
            <div class="ctrl-head"><span>Take the body apart</span><span class="ctrl-val" id="valApart">0%</span></div><input type="range" id="rngApart" aria-label="Take the body apart" min="0" max="100" value="0" /></div>
            <div class="hud-box swatches" id="swatches">${["#E9ECEF", "#B9C0C7", "#1B1F26", "#B3202A", "#1F4E9E", "#D9772B"].map(c => `<button style="background:${c}" data-c="${c}" aria-label="Paint colour ${c}"></button>`).join("")}</div></div>
        </div>
        <p class="note">Turn it with the mouse or a finger. Click any part. The shape is a simple sketch from the car's main measurements, not a scan.</p>
      </div>
      <div class="side-stack">
        <div class="card part-inspector"><h2 class="card-title" id="panelTitle">Click a body part</h2><p id="panelText" style="margin:0;line-height:1.55;">You will see what it does and what to check.</p></div>
        <div class="card"><h2 class="card-title">Body kit</h2><p class="card-sub">Switch parts on and see them on the car.</p>
          <div class="kit-list">${Object.entries(L.kit).map(([k, v]) => `<label><input type="checkbox" data-kit="${k}" /> ${v[0]}</label>`).join("")}</div>
          <button class="btn sm" id="kitAll" style="margin-top:10px;">Full kit</button> <button class="btn sm" id="kitNone">Remove all</button></div>
      </div>
    </div>
    <div class="grid-2 mt-16">
      <div class="card"><h2 class="card-title">Before you buy a kit</h2>${L.kitRules.map(r => `<div class="step-card"><strong>${r[0]}</strong>${r[1]}</div>`).join("")}</div>
      <div class="card"><h2 class="card-title">Paint detailing, step by step</h2><p class="card-sub">Click a step. The paint on the 3D car changes with it.</p>
        ${L.detail.map(d => `<button class="step-card stage" data-stage="${d[0]}"><strong>${d[1]}: ${d[2]}</strong>${d[3]}</button>`).join("")}</div>
    </div>
    <div class="card mt-16"><h2 class="card-title">Inside the car and engine bay</h2><div class="grid-3">${L.interior.map(d => `<div class="step-card"><strong>${d[0]}</strong>${d[1]}</div>`).join("")}</div></div>
    <dialog id="photoBig" closedby="any"><form method="dialog"><button class="btn sm" aria-label="Close photo">Close ✕</button></form><img alt="" /><p></p></dialog>`;

  const dlg = $("photoBig");
  dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); }); // for browsers without closedby
  $("photoGrid").addEventListener("click", e => {
    const b = e.target.closest("button[data-f]"); if (!b) return;
    const p = L.photos[carId].find(x => x.f === b.dataset.f), i = dlg.querySelector("img");
    i.src = `img/${p.f}.webp`; i.alt = p.c; dlg.querySelector("p").textContent = `${p.c} Photo: ${p.a}, ${p.l}.`; dlg.showModal();
  });
  $("bodyViews").addEventListener("click", e => { if (e.target.dataset.v && body) body.view(e.target.dataset.v); });
  $("rngApart").addEventListener("input", e => { $("valApart").textContent = `${e.target.value}%`; if (body) body.setApart(e.target.value / 100); });
  $("swatches").addEventListener("click", e => { if (e.target.dataset.c && body) body.setPaint(e.target.dataset.c); });
  const kitSet = (id, on) => { document.querySelector(`[data-kit="${id}"]`).checked = on; if (body) body.setKit(id, on); };
  $("tab-body").addEventListener("change", e => { const k = e.target.dataset.kit; if (k) { kitSet(k, e.target.checked); if (e.target.checked) showPanel("kit:" + k); } });
  $("kitAll").addEventListener("click", () => Object.keys(L.kit).forEach(k => kitSet(k, true)));
  $("kitNone").addEventListener("click", () => Object.keys(L.kit).forEach(k => kitSet(k, false)));
  $("tab-body").querySelectorAll(".stage").forEach(b => b.addEventListener("click", () => {
    $("tab-body").querySelectorAll(".stage").forEach(x => x.classList.toggle("on", x === b)); if (body) body.setStage(b.dataset.stage);
  }));
}
function showPanel(id) {
  if (id.startsWith("kit:")) { const k = L.kit[id.slice(4)]; $("panelTitle").textContent = k[0]; $("panelText").innerHTML = `<b>What it does:</b> ${k[1]}<br/><br/><b>Fitting:</b> ${k[2]}`; return; }
  const p = L.panels[id]; if (p) { $("panelTitle").textContent = p[0]; $("panelText").textContent = p[1]; }
}
function drawPhotos() {
  $("photoCar").textContent = CARS[carId].name;
  $("photoGrid").innerHTML = L.photos[carId].map(p => `<figure><button data-f="${p.f}" aria-label="Open photo"><img src="img/${p.f}.webp" alt="${p.c}" loading="lazy" /></button><figcaption>${p.c}<small>Photo: <a href="${p.u}" target="_blank" rel="noopener">${p.a}</a>, ${LIC[p.l] ? `<a href="${LIC[p.l]}" target="_blank" rel="noopener">${p.l}</a>` : p.l}${p.e ? ", blurred in parts" : ""}</small></figcaption></figure>`).join("");
}
function runBody() {
  if (tab !== "body") { if (body) body.stop(); return; }
  if (!body) {
    try { body = new CarBody3D($("canvasBody"), showPanel); } catch (e) { $("panelText").textContent = "This browser cannot show 3D."; return; }
  }
  if (bodyBuilt !== carId) { body.build(carId); bodyBuilt = carId; }
  body.start();
}

/* ---------- tab 6 ---------- */
const MARK = { y: ["✓", "Yes", "green"], o: ["◐", "Some versions", "amber"], n: ["–", "Not listed", ""], "?": ["?", "Check your car", "amber"] };
function drawSafety() {
  $("tab-safety").innerHTML = `
    <div class="card tip"><strong>${L.bulbCheck.split(":")[0]}:</strong>${L.bulbCheck.slice(L.bulbCheck.indexOf(":") + 1)}</div>
    <div class="card mt-16"><h2 class="card-title">Which car has what?</h2>
      <p class="card-sub">From maker sheets where available. Your own car decides: equipment changes with version, year and country.</p>
      <div class="table-wrap"><table class="spec-table safety-table"><thead><tr><th>System</th>${IDS.map(i => `<th data-car="${i}">${CARS[i].short}</th>`).join("")}</tr></thead><tbody>
      ${L.safety.map(s => `<tr><td><b>${s.n}</b></td>${IDS.map(i => { const [k, t] = L.safetyMatrix[i][s.id], m = MARK[k]; return `<td data-car="${i}"><span class="badge ${m[2]}">${m[0]} ${m[1]}</span><small>${t}</small></td>`; }).join("")}</tr>`).join("")}</tbody></table></div></div>
    <div class="grid-3 mt-16">${L.crash.map(c => `<div class="card"><h2 class="card-title">Crash test: ${CARS[c[0]].short}</h2><p class="card-sub">${c[1]}</p><p style="margin:0 0 8px;line-height:1.5;">${c[2]}</p><small class="src">${src(c[3])}</small></div>`).join("")}</div>
    <h2 class="sec">How each system works, and how you see that it fails</h2>
    <div class="grid-3">${L.safety.map(s => `<div class="card sys"><h3>${s.n}</h3><p>${s.d}</p><p><b>When it fails:</b> ${s.f}</p><p><b>Good to know:</b> ${s.c}</p>${partBtn(s.part)}</div>`).join("")}</div>
    <div class="card mt-16"><h2 class="card-title">Sources</h2><ul class="src">${L.sources.map(s => `<li><a href="${s.u}" target="_blank" rel="noopener">${s.t}</a></li>`).join("")}</ul></div>`;
}

/* ---------- tabs 7 and 8 ---------- */
function drawLessons(key, title, intro) {
  const les = L[key], n = les.filter(x => done.has(x.id)).length, el = $("tab-" + key);
  const openIds = new Set([...el.querySelectorAll("details[open]")].map(d => d.dataset.id));
  el.innerHTML = `
    <div class="card"><h2 class="card-title"><span>${title}</span><span class="badge green">${n} of ${les.length} learned</span></h2><p class="card-sub">${intro}</p>
      <div class="wear-bar-track"><div class="wear-bar-fill" style="width:${(n / les.length) * 100}%;background:#10B981;"></div></div></div>
    <div class="lessons mt-16">${les.map((x, i) => `<details class="card lesson" data-id="${x.id}" ${openIds.has(x.id) ? "open" : ""}>
      <summary><span class="num ${done.has(x.id) ? "ok" : ""}">${done.has(x.id) ? "✓" : i + 1}</span><span class="lt">${x.t}<small>${x.time} · ${x.tools}</small></span></summary>
      ${list(x.steps, /^1\. /.test(x.steps[0]) ? "ul class='plain'" : "ol").replace("</ul class='plain'>", "</ul>")}
      ${x.car && x.car[carId] ? `<p class="carnote"><b>${CARS[carId].short}:</b> ${x.car[carId]}</p>` : ""}
      <div class="row">${partBtn(x.part)}<button class="btn sm ${done.has(x.id) ? "" : "emerald"} learned" data-id="${x.id}">${done.has(x.id) ? "Mark as not learned" : "I learned this ✓"}</button></div></details>`).join("")}</div>
    <div class="card mt-16"><h2 class="card-title">Test yourself</h2><div class="quiz">${L.quiz[key].map((q, i) => `<fieldset data-q="${i}"><legend>${i + 1}. ${q[0]}</legend>${q[1].map((a, j) => `<button class="btn ans" data-a="${j}">${a}</button>`).join("")}<p class="why" aria-live="polite"></p></fieldset>`).join("")}</div></div>`;
}
const drawM101 = () => drawLessons("m101", "Maintenance 101: the owner", "What every driver should be able to do. No special tools. Learn them in order: the first lesson keeps you safe.");
const drawM201 = () => drawLessons("m201", "Maintenance 201: the home mechanic", "Real jobs with tools. Do each one the first time with somebody who has done it. Look up the torque values for your own car.");

/* ---------- tab 9 ---------- */
const SEV = { r: ["Stop now", "red"], y: ["Drive gently to a workshop", "amber"], g: ["Plan it, not urgent", "green"] };
function drawTrouble() {
  $("tab-trouble").innerHTML = `
    <div class="card"><h2 class="card-title">What is happening?</h2><p class="card-sub">Pick a group or type a word, for example: oil, shake, smoke, flood.</p>
      <input type="search" id="tq" placeholder="Search a problem" aria-label="Search a problem" />
      <div class="chips" id="tgroups">${Object.entries(L.groups).map(([k, v]) => `<button class="bom-chip" data-g="${k}">${v}</button>`).join("")}</div>
      <div class="legend"><span class="badge red">Stop now</span><span class="badge amber">Drive gently to a workshop</span><span class="badge green">Plan it, not urgent</span></div></div>
    <div class="trouble-grid mt-16" id="tlist"></div>
    <div class="card tip mt-16"><strong>Not sure?</strong> Treat it as red. A truck is cheaper than an engine, and much cheaper than a crash.</div>`;
  $("tq").value = query;
  $("tq").addEventListener("input", e => { query = e.target.value.toLowerCase().trim(); listTrouble(); });
  $("tgroups").addEventListener("click", e => { if (e.target.dataset.g) { filter = e.target.dataset.g; listTrouble(); } });
  listTrouble();
}
function listTrouble() {
  $("tgroups").querySelectorAll("button").forEach(b => b.classList.toggle("active", b.dataset.g === filter));
  const order = { r: 0, y: 1, g: 2 };
  const hits = L.trouble.filter(t => (filter === "all" || t.g === filter) && query.split(/\s+/).every(w => (t.t + t.why + t.now.join() + t.fix).toLowerCase().includes(w))).sort((a, b) => order[a.s] - order[b.s]);
  $("tlist").innerHTML = hits.length ? hits.map(t => `<article class="card tr-${t.s}"><span class="badge ${SEV[t.s][1]}">${SEV[t.s][0]}</span><h3>${t.t}</h3><p><b>Why:</b> ${t.why}</p><b>Do this now</b>${list(t.now, "ol")}<p><b>Repair:</b> ${t.fix}</p>${partBtn(t.part)}</article>`).join("") : `<p class="note">Nothing found. Try another word, or choose All.</p>`;
}

/* ---------- wiring ---------- */
export function initLearn(o) {
  carId = o.carId; open3d = o.openPart3d;
  drawBody(); drawPhotos(); drawSafety(); drawM101(); drawM201(); drawTrouble();
  document.querySelector(".workspace").addEventListener("click", e => {
    const go = e.target.closest(".go3d"); if (go) return open3d(go.dataset.part);
    const l = e.target.closest(".learned");
    if (l) { const id = l.dataset.id; done.has(id) ? done.delete(id) : done.add(id); saveDone(); id[0] === "a" ? drawM101() : drawM201(); return; }
    const a = e.target.closest(".ans");
    if (a) {
      const f = a.closest("fieldset"), key = a.closest(".tab-panel").id.slice(4), q = L.quiz[key][+f.dataset.q], ok = +a.dataset.a === q[2];
      f.querySelectorAll(".ans").forEach((b, j) => { b.classList.toggle("right", j === q[2]); b.classList.toggle("wrong", b === a && !ok); });
      f.querySelector(".why").textContent = (ok ? "Right. " : "Not quite. ") + q[3];
    }
  });
}
export function showLearnTab(id) { tab = id; runBody(); }
export function learnCarChanged(id) { carId = id; drawPhotos(); drawM101(); drawM201(); runBody(); }
