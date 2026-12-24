/* ===== v1.9 দৈনিক Progress — লেখার বদলে সংখ্যা: counselling, payment, tuition fee, documents, application, পদ অনুযায়ী আরও কিছু।
   নিজেরটা নিজে দেখেন; সবারটা দেখেন CEO / Admin আর Operation Manager ===== */
(() => {
const CRM = window.CRM, { S } = CRM;
const { esc, $, today, fmtD, fmtDT, ic, av, toast, rerender, on, money, opts } = CRM.ui;
const T = "daily_progress";
const mineOn = (d) => S.rows(T).find((r) => r.created_by === S.me.id && r.day === d);
const shift = (d, n) => { const x = new Date(d + "T12:00:00"); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
const PURPOSE = ["EMGS", "IELTS", "Registration", "Application / Service", "Visa", "Other"];

/* কোন পদে কোন ঘর */
const COUNTERS = { counselling: "আজ কতজন student-কে counselling করেছেন", newleads: "New leads talked to today", classes: "কয়টা class নিয়েছেন", attended: "class-এ মোট কতজন student ছিল", homework: "কয়টা homework চেক করেছেন", mocks: "কয়টা mock test চেক করেছেন", videos: "কয়টা video edit শেষ করেছেন", designs: "কয়টা design শেষ করেছেন" };
const SHORT = { counselling: "Counselling", newleads: "New leads", classes: "Class", attended: "Present", homework: "Homework", mocks: "Mock test", videos: "Video", designs: "Design" };
const LISTS = { payments: "Payment collection", tuition: "Tuition fee collection", docs: "Documents collection", apps: "Application submission" };
function partsOf(role) {
  if (role === "teacher") return { c: ["classes", "attended", "homework", "mocks"], l: ["payments"] };
  if (role === "video_editor") return { c: ["videos"], l: [] };
  if (role === "designer") return { c: ["designs"], l: [] };
  if (role === "staff") return { c: ["videos", "designs"], l: [] };
  if (role === "accounts") return { c: [], l: ["payments", "tuition"] };
  if (role === "developer") return { c: ["counselling", "newleads", "videos", "designs"], l: ["payments", "tuition", "docs", "apps"] };   // Developer + Editor/Designer একই মানুষ: আগের অংশ + video/design
  return { c: ["counselling", "newleads"], l: ["payments", "tuition", "docs", "apps"] };
}
const blank = () => ({ counselling: 0, newleads: 0, classes: 0, attended: 0, homework: 0, mocks: 0, videos: 0, designs: 0, payments: [], tuition: [], docs: [], apps: [], extra: [] });
const fromRow = (r) => { const d = { ...blank(), ...((r && r.data) || {}) }; if (r && !r.data && r.text) d.extra = [r.text]; return JSON.parse(JSON.stringify(d)); };
const sumAmt = (a) => (a || []).reduce((t, x) => t + (+x.amount || 0), 0);
const docN = (d) => d.docs.reduce((t, x) => t + (+x.count || 0), 0);
const who = (x) => `<span class="mono">${esc(x.sid || "")}</span>${x.name ? " " + esc(x.name) : ""}`;

/* সারসংক্ষেপ লেখা (database-এর text ঘরে থাকে) */
function summary(d) {
  const out = [];
  Object.keys(COUNTERS).forEach((k) => { if (+d[k]) out.push(`${SHORT[k]}: ${d[k]}`); });
  if (d.payments.length) out.push(`Payment ${money(sumAmt(d.payments))} — ` + d.payments.map((x) => `${x.sid} ${x.purpose || ""} ${money(x.amount)}`).join(", "));
  if (d.tuition.length) out.push(`Tuition fee ${money(sumAmt(d.tuition))} — ` + d.tuition.map((x) => `${x.sid} ${money(x.amount)}`).join(", "));
  if (d.docs.length) out.push(`Documents ${docN(d)} — ` + d.docs.map((x) => `${x.sid} (${x.count})`).join(", "));
  if (d.apps.length) out.push(`Applications ${d.apps.length} — ` + d.apps.map((x) => x.sid + (x.uni ? " " + x.uni : "")).join(", "));
  d.extra.filter(Boolean).forEach((t) => out.push("• " + t));
  return out.join("\n") || "—";
}
/* ছোট সংখ্যার ঘর */
const chips = (d) => {
  const c = [];
  Object.keys(COUNTERS).forEach((k) => { if (+d[k]) c.push(`<span class="pg-chip">${SHORT[k]} <b>${+d[k]}</b></span>`); });
  if (d.payments.length) c.push(`<span class="pg-chip">Payment <b>${money(sumAmt(d.payments))}</b></span>`);
  if (d.tuition.length) c.push(`<span class="pg-chip">Tuition <b>${money(sumAmt(d.tuition))}</b></span>`);
  if (d.docs.length) c.push(`<span class="pg-chip">Documents <b>${docN(d)}</b></span>`);
  if (d.apps.length) c.push(`<span class="pg-chip">Application <b>${d.apps.length}</b></span>`);
  if (d.extra.filter(Boolean).length) c.push(`<span class="pg-chip">Extra task <b>${d.extra.filter(Boolean).length}</b></span>`);
  return c.join(" ") || '<span class="muted mini">কিছু নেই</span>';
};
function detail(d, withChips) {
  const L = (k, rows, f) => rows.length ? `<div class="pg-d"><b>${LISTS[k]}</b><ul>${rows.map((x) => `<li>${f(x)}</li>`).join("")}</ul></div>` : "";
  return `${withChips ? `<div class="pg-chips">${chips(d)}</div>` : ""}
    ${L("payments", d.payments, (x) => `${who(x)} — ${esc(x.purpose || "")}${x.note ? " (" + esc(x.note) + ")" : ""} · <b>${money(x.amount)}</b>`)}
    ${L("tuition", d.tuition, (x) => `${who(x)} · <b>${money(x.amount)}</b>`)}
    ${L("docs", d.docs, (x) => `${who(x)} · ${+x.count || 0}টা document`)}
    ${L("apps", d.apps, (x) => `${who(x)}${x.uni ? " — " + esc(x.uni) : ""}`)}
    ${d.extra.filter(Boolean).length ? `<div class="pg-d"><b>Extra tasks</b><ul>${d.extra.filter(Boolean).map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}`;
}

/* ---------- নিজের আজকের ফর্ম ---------- */
let draft = null, draftDay = "";
function writeBox() {
  const r = mineOn(today()), p = partsOf(S.me.role);
  if (!draft || draftDay !== today()) { draft = fromRow(r); draftDay = today(); }
  const counter = (k) => `<div class="pg-ctr"><span>${esc(COUNTERS[k])}</span><div class="pg-num"><button type="button" class="btn btn-line sm" data-act="dec" data-k="${k}">−</button><input type="number" min="0" max="999" inputmode="numeric" data-k="${k}" class="input pg-n" value="${+draft[k] || 0}"><button type="button" class="btn btn-line sm" data-act="inc" data-k="${k}">+</button></div></div>`;
  const idCell = (k, i, x) => `<label class="fld pg-idc"><span>Student ID</span><input class="input pg-sid" data-l="${k}" data-i="${i}" value="${esc(x.sid || "")}" placeholder="BFS1001" autocomplete="off"><em class="pg-name" id="nm-${k}-${i}">${x.name ? "✓ " + esc(x.name) : '<span class="muted mini">ID দিলে নাম আসবে</span>'}</em></label>`;
  const field = (k, i, f, label, type = "text", ph = "") => `<label class="fld"><span>${label}</span><input class="input pg-f" type="${type}" data-l="${k}" data-i="${i}" data-f="${f}" value="${esc(draft[k][i][f] ?? "")}" placeholder="${ph}" ${type === "number" ? 'min="0" inputmode="numeric"' : ""}></label>`;
  const rowHTML = {
    payments: (x, i) => `${idCell("payments", i, x)}<label class="fld"><span>কিসের টাকা</span><select class="input pg-f" data-l="payments" data-i="${i}" data-f="purpose">${opts(PURPOSE, x.purpose || "")}</select></label>${field("payments", i, "amount", "টাকা (৳)", "number")}${field("payments", i, "note", "নোট (ঐচ্ছিক)")}`,
    tuition: (x, i) => `${idCell("tuition", i, x)}${field("tuition", i, "amount", "টাকা (৳)", "number")}`,
    docs: (x, i) => `${idCell("docs", i, x)}${field("docs", i, "count", "কয়টা document", "number")}`,
    apps: (x, i) => `${idCell("apps", i, x)}${field("apps", i, "uni", "University (ঐচ্ছিক)")}${x.done ? '<em class="pg-name pg-done">✓ Application Submitted</em>' : ""}`,
  };
  const head = (k) => k === "apps" ? `${draft.apps.length}টা submit` : k === "docs" ? `মোট ${docN(draft)}টা` : `মোট ${money(sumAmt(draft[k]))}`;
  const list = (k) => `<div class="pg-list"><h4>${LISTS[k]} <span class="muted mini">${head(k)}</span></h4>
      ${draft[k].map((x, i) => `<div class="pg-row">${rowHTML[k](x, i)}<button type="button" class="btn btn-line sm pg-del" data-act="del" data-l="${k}" data-i="${i}" title="মুছুন">${ic("x")}</button></div>`).join("")}
      <button type="button" class="btn btn-line sm" data-act="addRow" data-l="${k}">${ic("plus")} যোগ করুন</button>
      ${k === "apps" ? '<p class="muted mini">জমা দিলে এই student-দের status নিজে থেকেই “Application Submitted” হয়ে যাবে।</p>' : ""}</div>`;
  return `<div class="card"><h3><span>${ic("edit")} আজকের কাজ — ${fmtD(today())}</span> ${r ? '<span class="pill green">জমা হয়েছে</span>' : '<span class="pill amber">এখনো জমা হয়নি</span>'}</h3>
    <p class="muted mini">সংখ্যা দিন আর Student ID লিখুন, নাম নিজে থেকেই আসবে। আজকের হিসাব আজ রাত ১২টা পর্যন্ত বদলানো যাবে। শুধু আপনি, CEO / Admin আর Operation Manager দেখবেন।</p>
    ${p.c.length ? `<div class="pg-ctrs">${p.c.map(counter).join("")}</div>` : ""}
    ${p.l.map(list).join("")}
    <div class="pg-list"><h4>Extra tasks <span class="muted mini">আর কী কী করেছেন</span></h4>
      ${draft.extra.map((t, i) => `<div class="pg-row pg-ex"><input class="input pg-x" data-i="${i}" value="${esc(t)}" maxlength="300" placeholder="যেমন: Facebook-এর ২০টা মেসেজের উত্তর"><button type="button" class="btn btn-line sm pg-del" data-act="delX" data-i="${i}" title="মুছুন">${ic("x")}</button></div>`).join("")}
      <button type="button" class="btn btn-line sm" data-act="addX">${ic("plus")} কাজ যোগ করুন</button></div>
    <div class="modal-f"><button class="btn btn-primary" data-act="save">${ic("check")} ${r ? "আপডেট করুন" : "জমা দিন"}</button></div></div>`;
}
function history() {
  const rows = S.rows(T).filter((r) => r.created_by === S.me.id && r.day !== today()).sort((a, b) => b.day.localeCompare(a.day)).slice(0, 30);
  return `<div class="card" style="margin-top:16px"><h3>আমার আগের দিনগুলো</h3>${rows.map((r) => `<details class="cmt"><summary><b>${fmtD(r.day)}</b> ${chips(fromRow(r))}</summary>${detail(fromRow(r))}</details>`).join("") || '<p class="muted mini">এখনো কিছু নেই।</p>'}</div>`;
}

/* ---------- CEO / Admin: সবার হিসাব ---------- */
function adminView(day, whoId) {
  const staff = S.users().filter((u) => u.active && u.id !== S.me.id).sort((a, b) => a.name.localeCompare(b.name));
  if (whoId) {
    const u = S.users().find((x) => x.id === whoId), rows = S.rows(T).filter((r) => r.created_by === whoId).sort((a, b) => b.day.localeCompare(a.day));
    return `<div class="card"><h3>${av(u ? u.name : "—", "sm")} ${esc(u ? u.name : "—")} — সব দিনের হিসাব <a class="btn btn-line" href="#/progress/${day}">ফিরে যান</a></h3>
      ${rows.map((r) => `<div class="cmt"><small><b>${fmtD(r.day)}</b> · ${fmtDT(r.updated_at || r.created_at)}</small>${detail(fromRow(r), true)}</div>`).join("") || '<p class="muted mini">এই কর্মী এখনো কিছু জমা দেননি।</p>'}</div>`;
  }
  const by = new Map(S.rows(T).filter((r) => r.day === day).map((r) => [r.created_by, fromRow(r)])), done = staff.filter((u) => by.has(u.id)).length;
  const all = [...by.values()], tot = (f) => all.reduce((t, d) => t + f(d), 0);
  const k = (l, v) => `<div class="pg-kpi"><small>${l}</small><b>${v}</b></div>`;
  return `<div class="card"><h3><span>সবার কাজ — ${fmtD(day)} <span class="muted mini">${done} / ${staff.length} জন জমা দিয়েছেন</span></span>
      <span><a class="btn btn-line" href="#/progress/${shift(day, -1)}">← আগের দিন</a> <input type="date" id="pg-day" class="input" style="width:auto;display:inline-block" value="${day}" max="${today()}"> ${day < today() ? `<a class="btn btn-line" href="#/progress/${shift(day, 1)}">পরের দিন →</a>` : ""}</span></h3>
    <div class="pg-kpis">${k("Counselling", tot((d) => +d.counselling || 0))}${k("New leads talked", tot((d) => +d.newleads || 0))}${k("Payment collection", money(tot((d) => sumAmt(d.payments))))}${k("Tuition fee", money(tot((d) => sumAmt(d.tuition))))}${k("Documents", tot(docN))}${k("Applications", tot((d) => d.apps.length))}</div>
    ${staff.map((u) => { const d = by.get(u.id); return `<details class="cmt"><summary>${av(u.name, "sm")} <b><a href="#/progress/${day}/${u.id}">${esc(u.name)}</a></b> <span class="muted mini">${esc(S.ROLES[u.role] || u.role)}</span> ${d ? chips(d) : '<span class="late">জমা দেননি</span>'}</summary>${d ? detail(d) : ""}</details>`; }).join("") || '<p class="muted mini">কোনো কর্মী নেই।</p>'}</div>`;
}

CRM.views.progress = (root, [day, whoId]) => {
  const boss = S.can.progressAll();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day || "") || day > today()) day = today();
  root.innerHTML = `<div class="ph"><div><span class="kicker">Daily progress</span><h1>দৈনিক কাজের হিসাব</h1><p>${boss ? "পুরো টিমের প্রতিদিনের হিসাব — শুধু CEO / Admin আর Operation Manager দেখতে পান।" : "প্রতিদিন নিজের কাজের হিসাব সংখ্যায় দিন। শুধু আপনি, CEO / Admin আর Operation Manager দেখবেন।"}</p></div></div>
    ${boss ? adminView(day, whoId) + `<div style="margin-top:16px">${writeBox()}</div>` : writeBox() + history()}`;
  const d = $("#pg-day", root); if (d) d.onchange = () => (location.hash = "#/progress/" + d.value);
  /* টাইপ করার সময় পেজ নতুন করে আঁকে না — শুধু draft বদলায় */
  const timers = {};
  root.addEventListener("input", (e) => {
    const t = e.target;
    if (t.classList.contains("pg-n")) draft[t.dataset.k] = Math.max(0, Math.min(999, parseInt(t.value, 10) || 0));
    else if (t.classList.contains("pg-f") && t.tagName === "INPUT") draft[t.dataset.l][+t.dataset.i][t.dataset.f] = t.type === "number" ? (t.value === "" ? "" : +t.value) : t.value;
    else if (t.classList.contains("pg-x")) draft.extra[+t.dataset.i] = t.value;
    else if (t.classList.contains("pg-sid")) {
      const row = draft[t.dataset.l][+t.dataset.i], key = t.dataset.l + "-" + t.dataset.i, box = $("#nm-" + key, root);
      row.sid = t.value.trim().toUpperCase(); row.name = ""; row.id = null;
      clearTimeout(timers[key]); box.innerHTML = '<span class="muted mini">খুঁজছি…</span>';
      timers[key] = setTimeout(async () => { const x = await S.lookupSid(row.sid).catch(() => null);
        if (x) { Object.assign(row, { id: x.id, sid: x.sid, name: x.name }); box.innerHTML = "✓ " + esc(x.name); } else box.innerHTML = row.sid ? '<span class="late mini">এই ID-র কোনো student নেই</span>' : '<span class="muted mini">ID দিলে নাম আসবে</span>'; }, 400);
    }
  });
  root.addEventListener("change", (e) => { const t = e.target; if (t.tagName === "SELECT" && t.classList.contains("pg-f")) draft[t.dataset.l][+t.dataset.i][t.dataset.f] = t.value; });
  const bump = (k, n) => { draft[k] = Math.max(0, Math.min(999, (+draft[k] || 0) + n)); const i = root.querySelector(`.pg-n[data-k="${k}"]`); if (i) i.value = draft[k]; };
  on(root, {
    inc: (el) => bump(el.dataset.k, 1), dec: (el) => bump(el.dataset.k, -1),
    addRow: (el) => { draft[el.dataset.l].push(el.dataset.l === "payments" ? { purpose: "EMGS" } : el.dataset.l === "docs" ? { count: 1 } : {}); rerender(); },
    del: (el) => { draft[el.dataset.l].splice(+el.dataset.i, 1); rerender(); },
    addX: () => { draft.extra.push(""); rerender(); }, delX: (el) => { draft.extra.splice(+el.dataset.i, 1); rerender(); },
    save: async (el) => {
      const D = JSON.parse(JSON.stringify(draft));
      D.extra = D.extra.map((t) => String(t || "").trim()).filter(Boolean);
      for (const k of Object.keys(LISTS)) {
        D[k] = D[k].filter((x) => x.sid || x.amount || x.uni);
        const bad = D[k].find((x) => !x.id); if (bad) return toast(`${LISTS[k]}: ${bad.sid ? bad.sid + " — এই ID-র কোনো student নেই" : "Student ID দিন"}`, "bad");
        if ((k === "payments" || k === "tuition") && D[k].some((x) => !(+x.amount > 0))) return toast(`${LISTS[k]}: টাকার পরিমাণ দিন`, "bad");
        if (k === "payments" && D[k].some((x) => !x.purpose)) return toast("Payment: কিসের টাকা বেছে নিন", "bad");
      }
      const text = summary(D);
      if (text === "—") return toast("আগে কিছু সংখ্যা বা কাজ দিন", "bad");
      el.disabled = true;
      try {
        let n = 0;
        for (const a of D.apps) if (!a.done) { const st = await S.progressApplied(a.id).catch((e) => { toast(a.sid + ": " + e.message, "bad"); return null; }); if (st) { a.done = true; n++; } }
        const r = mineOn(today());
        const put = (o) => (r ? S.set(T, r.id, o) : S.add(T, { day: today(), ...o }));
        let lite = false;
        try { await put({ text: text.slice(0, 5000), data: D }); }
        catch (e1) { if (!/data|column|schema cache/i.test(e1.message)) throw e1; await put({ text: text.slice(0, 5000) }); lite = true; }   // v1.9 SQL না বসলেও লেখাটা জমা হয়
        draft = D; toast("জমা হয়েছে" + (n ? ` — ${n} জনের status “Application Submitted” হয়েছে` : "") + (lite ? " (সংখ্যাগুলো লেখা হিসেবে জমা হলো — Admin update-v1.9 SQL চালালে পুরোটা থাকবে)" : "")); rerender();
      } catch (e) { toast(/does not exist|relation|schema cache|column/i.test(e.message) ? "Progress-এর নতুন অংশ এখনো চালু হয়নি — Admin-কে update-v1.9 SQL চালাতে বলুন" : e.message, "bad"); el.disabled = false; }
    },
  });
};
})();
