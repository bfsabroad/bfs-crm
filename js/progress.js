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
const LISTS = { payments: "Payment collection", tuition: "Tuition fee collection", docs: "Documents collection", apps: "Application submission", visas: "Visa applied", interviews: "English interview", visaonly: "Visa only (not student)", ielts: "IELTS / English course admission" };
const VISA = ["visas", "visaonly", "interviews"];   // v1.13: শুধু Visa expert (Team & Settings → Special access)
function partsOf(role) {
  if (role === "teacher") return { c: ["classes", "attended", "homework", "mocks"], l: ["payments"] };
  if (role === "video_editor") return { c: ["videos"], l: [] };
  if (role === "designer") return { c: ["designs"], l: [] };
  if (role === "staff") return { c: ["videos", "designs"], l: [] };
  if (role === "accounts") return { c: [], l: ["payments", "tuition"] };
  if (role === "developer") return { c: ["counselling", "newleads", "videos", "designs"], l: ["payments", "tuition", "docs", "apps"] };   // Developer + Editor/Designer একই মানুষ: আগের অংশ + video/design
  return { c: ["counselling", "newleads"], l: ["payments", "tuition", "docs", "apps"] };
}
const blank = () => ({ counselling: 0, newleads: 0, classes: 0, attended: 0, homework: 0, mocks: 0, videos: 0, designs: 0, payments: [], tuition: [], docs: [], apps: [], visas: [], interviews: [], visaonly: [], ielts: [], extra: [] });
const fromRow = (r) => { const d = { ...blank(), ...((r && r.data) || {}) }; if (r && !r.data && r.text) d.extra = [r.text]; return JSON.parse(JSON.stringify(d)); };
const sumAmt = (a) => (a || []).reduce((t, x) => t + (+x.amount || 0), 0);
const docN = (d) => d.docs.reduce((t, x) => t + (+x.count || 0), 0);
const vst = (x) => (CRM.VISA_ST.find((s) => s[0] === (x.status || "applied")) || ["", ""])[1];
const pst = (x) => (CRM.PAY_ST.find((s) => s[0] === (x.pay || "unpaid")) || ["", ""])[1] + (+x.amount ? " " + money(x.amount) : "");
const who = (x) => `<span class="mono">${esc(x.sid || "")}</span>${x.name ? " " + esc(x.name) : ""}`;

/* সারসংক্ষেপ লেখা (database-এর text ঘরে থাকে) */
function summary(d) {
  const out = [];
  Object.keys(COUNTERS).forEach((k) => { if (+d[k]) out.push(`${SHORT[k]}: ${d[k]}`); });
  if (d.payments.length) out.push(`Payment ${money(sumAmt(d.payments))} — ` + d.payments.map((x) => `${x.sid} ${x.purpose || ""} ${money(x.amount)}`).join(", "));
  if (d.tuition.length) out.push(`Tuition fee ${money(sumAmt(d.tuition))} — ` + d.tuition.map((x) => `${x.sid} ${money(x.amount)}`).join(", "));
  if (d.docs.length) out.push(`Documents ${docN(d)} — ` + d.docs.map((x) => `${x.sid} (${x.count})`).join(", "));
  if (d.apps.length) out.push(`Applications ${d.apps.length} — ` + d.apps.map((x) => x.sid + (x.uni ? " " + x.uni : "")).join(", "));
  if (d.visas.length) out.push(`Visa applied ${d.visas.length} — ` + d.visas.map((x) => [x.sid, x.name, x.country, x.note].filter(Boolean).join(" ")).join(", "));
  if (d.visaonly.length) out.push(`Visa only (not student) ${d.visaonly.length} — ` + d.visaonly.map((x) => [x.name, x.country, vst(x), x.note].filter(Boolean).join(" ")).join(", "));
  if (d.interviews.length) out.push(`English interview ${d.interviews.length} — ` + d.interviews.map((x) => [x.sid, x.name, x.note].filter(Boolean).join(" ")).join(", "));
  if (d.ielts.length) out.push(`IELTS / English course ${d.ielts.length} — ` + d.ielts.map((x) => [x.name, x.course, "(" + pst(x) + ")", x.note].filter(Boolean).join(" ")).join(", "));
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
  if (d.visas.length) c.push(`<span class="pg-chip">Visa applied <b>${d.visas.length}</b></span>`);
  if (d.visaonly.length) c.push(`<span class="pg-chip">Visa only <b>${d.visaonly.length}</b></span>`);
  if (d.interviews.length) c.push(`<span class="pg-chip">English interview <b>${d.interviews.length}</b></span>`);
  if (d.ielts.length) c.push(`<span class="pg-chip">IELTS / course <b>${d.ielts.length}</b> · paid <b>${d.ielts.filter((x) => x.pay === "paid").length}</b></span>`);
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
    ${L("visas", d.visas, (x) => `${who(x)}${x.country ? " — " + esc(x.country) : ""}${x.note ? `<div class="pg-note">${esc(x.note)}</div>` : ""}`)}
    ${L("visaonly", d.visaonly, (x) => `<b>${esc(x.name)}</b> <span class="mono">${esc(x.phone || "")}</span> — ${esc(x.country || "")} · ${esc(vst(x))}${x.note ? `<div class="pg-note">${esc(x.note)}</div>` : ""}`)}
    ${L("interviews", d.interviews, (x) => `${who(x)}${x.note ? `<div class="pg-note">${esc(x.note)}</div>` : ""}`)}
    ${L("ielts", d.ielts, (x) => `<b>${esc(x.name)}</b> <span class="mono">${esc(x.phone || "")}</span> — ${esc(x.course || "")} · <b>${esc(pst(x))}</b>${x.note ? `<div class="pg-note">${esc(x.note)}</div>` : ""}`)}
    ${d.extra.filter(Boolean).length ? `<div class="pg-d"><b>Extra tasks</b><ul>${d.extra.filter(Boolean).map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}`;
}

/* ---------- নিজের আজকের ফর্ম ---------- */
let draft = null, draftDay = "";
const HINT = '<span class="muted mini">নাম বা ID লিখুন, তালিকা থেকে বাছুন</span>';
const picked = (x) => `✓ ${esc(x.name || "")} <span class="mono">${esc(x.sid || "")}</span>`;
function writeBox() {
  const r = mineOn(today()), p = partsOf(S.me.role);
  if (!draft || draftDay !== today()) { draft = fromRow(r); draftDay = today(); }
  const counter = (k) => `<div class="pg-ctr"><span>${esc(COUNTERS[k])}</span><div class="pg-num"><button type="button" class="btn btn-line sm" data-act="dec" data-k="${k}">−</button><input type="number" min="0" max="999" inputmode="numeric" data-k="${k}" class="input pg-n" value="${+draft[k] || 0}"><button type="button" class="btn btn-line sm" data-act="inc" data-k="${k}">+</button></div></div>`;
  const idCell = (k, i, x) => `<label class="fld pg-idc"><span>Student (name or ID)</span><input class="input pg-sid" type="search" data-l="${k}" data-i="${i}" value="${esc(x.id ? x.sid + " · " + (x.name || "") : x.q || x.sid || "")}" placeholder="Search name or BFS1001" autocomplete="off"><em class="pg-name" id="nm-${k}-${i}">${x.id ? picked(x) : HINT}</em></label>`;
  const area = (k, i, label, ph) => `<label class="fld pg-area"><span>${label}</span><textarea class="input pg-f" rows="2" maxlength="1000" data-l="${k}" data-i="${i}" data-f="note" placeholder="${ph}">${esc(draft[k][i].note || "")}</textarea></label>`;
  const field = (k, i, f, label, type = "text", ph = "") => `<label class="fld"><span>${label}</span><input class="input pg-f" type="${type}" data-l="${k}" data-i="${i}" data-f="${f}" value="${esc(draft[k][i][f] ?? "")}" placeholder="${ph}" ${type === "number" ? 'min="0" inputmode="numeric"' : ""}></label>`;
  const rowHTML = {
    payments: (x, i) => `${idCell("payments", i, x)}<label class="fld"><span>কিসের টাকা</span><select class="input pg-f" data-l="payments" data-i="${i}" data-f="purpose">${opts(PURPOSE, x.purpose || "")}</select></label>${field("payments", i, "amount", "টাকা (৳)", "number")}${field("payments", i, "note", "নোট (ঐচ্ছিক)")}`,
    tuition: (x, i) => `${idCell("tuition", i, x)}${field("tuition", i, "amount", "টাকা (৳)", "number")}`,
    docs: (x, i) => `${idCell("docs", i, x)}${field("docs", i, "count", "কয়টা document", "number")}`,
    apps: (x, i) => `${idCell("apps", i, x)}${field("apps", i, "uni", "University (ঐচ্ছিক)")}${x.done ? '<em class="pg-name pg-done">✓ Application Submitted</em>' : ""}`,
    visas: (x, i) => `${idCell("visas", i, x)}${field("visas", i, "country", "Country", "text", "Malaysia")}${area("visas", i, "Visa details (text only)", "e.g. eVAL received, visa applied online, waiting for approval")}`,
    visaonly: (x, i) => `<label class="fld"><span>Client name</span><input class="input pg-f" list="vcl" data-l="visaonly" data-i="${i}" data-f="name" value="${esc(x.name || "")}" maxlength="150" autocomplete="off"></label>${field("visaonly", i, "phone", "Phone", "tel", "01…")}${field("visaonly", i, "country", "Country", "text", "Thailand")}<label class="fld"><span>Status</span><select class="input pg-f" data-l="visaonly" data-i="${i}" data-f="status">${opts(CRM.VISA_ST.map((s) => [s[0], s[1]]), x.status || "applied")}</select></label>${area("visaonly", i, "Details (text only)", "e.g. Tourist visa, applied online, waiting for approval")}`,
    interviews: (x, i) => `${idCell("interviews", i, x)}${area("interviews", i, "Interview notes (text only)", "e.g. Speaking good, needs practice on study-plan questions")}`,
    ielts: (x, i) => `<label class="fld"><span>Student name</span><input class="input pg-f" list="ccl" data-l="ielts" data-i="${i}" data-f="name" value="${esc(x.name || "")}" maxlength="150" autocomplete="off"></label>${field("ielts", i, "phone", "Phone", "tel", "01…")}<label class="fld"><span>Course</span><select class="input pg-f" data-l="ielts" data-i="${i}" data-f="course">${opts(CRM.COURSE_LIST(), x.course || "")}</select></label><label class="fld"><span>Payment</span><select class="input pg-f" data-l="ielts" data-i="${i}" data-f="pay">${opts(CRM.PAY_ST.map((s) => [s[0], s[1]]), x.pay || "unpaid")}</select></label>${x.pay && x.pay !== "unpaid" ? field("ielts", i, "amount", "Total paid so far (৳)", "number") : ""}${field("ielts", i, "note", "Note (optional)")}`,
  };
  const head = (k) => k === "ielts" ? `Total ${draft.ielts.length} · Paid ${draft.ielts.filter((x) => x.pay === "paid").length}` : VISA.includes(k) ? `Total ${draft[k].length}` : k === "apps" ? `${draft.apps.length}টা submit` : k === "docs" ? `মোট ${docN(draft)}টা` : `মোট ${money(sumAmt(draft[k]))}`;
  const list = (k) => `<div class="pg-list"><h4>${LISTS[k]} <span class="muted mini">${head(k)}</span></h4>
      ${draft[k].map((x, i) => `<div class="pg-row">${rowHTML[k](x, i)}<button type="button" class="btn btn-line sm pg-del" data-act="del" data-l="${k}" data-i="${i}" title="মুছুন">${ic("x")}</button></div>`).join("")}
      <button type="button" class="btn btn-line sm" data-act="addRow" data-l="${k}">${ic("plus")} যোগ করুন</button>
      ${k === "visaonly" ? '<p class="muted mini">যাঁরা আমাদের student নন, শুধু visa করাচ্ছেন। জমা দিলে নামগুলো <a href="#/visaonly"><b>Visa only</b></a> তালিকাতেও উঠে যাবে।</p>' : ""}
      ${k === "ielts" ? '<p class="muted mini">IELTS বা অন্য English course-এ কাকে ভর্তি করালেন, আর টাকা দিয়েছেন কি না। জমা দিলে নামটা <a href="#/ielts/admissions"><b>Admissions</b></a> তালিকাতেও উঠে যাবে।</p>' : ""}
      ${k === "apps" ? '<p class="muted mini">জমা দিলে এই student-দের status নিজে থেকেই “Application Submitted” হয়ে যাবে।</p>' : ""}</div>`;
  const visaCard = S.can.visaProgress() ? `<div class="card pg-visa"><h3><span>🛂 Visa progress — ${fmtD(today())}</span> <span class="pill">Visa expert</span></h3>
    <p class="muted mini">আজ কার কার visa apply করলেন আর কার English interview নিলেন, নাম বা ID দিয়ে খুঁজে যোগ করুন। শুধু লেখা, কোনো ছবি লাগবে না।</p>
    <div class="pg-kpis"><div class="pg-kpi"><small>Visa applied today</small><b>${draft.visas.length}</b></div><div class="pg-kpi"><small>English interviews today</small><b>${draft.interviews.length}</b></div><div class="pg-kpi"><small>Visa only (not student) today</small><b>${draft.visaonly.length}</b></div></div>
    <datalist id="vcl">${S.rows("visa_clients").filter((c) => ["preparing", "applied"].includes(c.status)).map((c) => `<option value="${esc(c.name)}">${esc(c.phone)}</option>`).join("")}</datalist>
    ${VISA.map(list).join("")}
    <div class="modal-f"><button class="btn btn-primary" data-act="save">${ic("check")} ${r ? "আপডেট করুন" : "জমা দিন"}</button></div></div>` : "";
  return visaCard + `<div class="card"><h3><span>${ic("edit")} আজকের কাজ — ${fmtD(today())}</span> ${r ? '<span class="pill green">জমা হয়েছে</span>' : '<span class="pill amber">এখনো জমা হয়নি</span>'}</h3>
    <p class="muted mini">সংখ্যা দিন, আর student-এর নাম বা ID লিখে তালিকা থেকে বেছে নিন। আজকের হিসাব আজ রাত ১২টা পর্যন্ত বদলানো যাবে। শুধু আপনি, CEO / Admin আর Operation Manager দেখবেন।</p>
    ${p.c.length ? `<div class="pg-ctrs">${p.c.map(counter).join("")}</div>` : ""}
    ${p.l.map(list).join("")}
    <datalist id="ccl">${S.rows("course_admissions").filter((c) => c.status !== "cancelled").map((c) => `<option value="${esc(c.name)}">${esc(c.phone)}</option>`).join("")}</datalist>
    ${list("ielts")}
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
    <div class="pg-kpis">${k("Counselling", tot((d) => +d.counselling || 0))}${k("New leads talked", tot((d) => +d.newleads || 0))}${k("Payment collection", money(tot((d) => sumAmt(d.payments))))}${k("Tuition fee", money(tot((d) => sumAmt(d.tuition))))}${k("Documents", tot(docN))}${k("Applications", tot((d) => d.apps.length))}${k("Visa applied", tot((d) => d.visas.length))}${k("Visa only (not student)", tot((d) => d.visaonly.length))}${k("English interviews", tot((d) => d.interviews.length))}${k("IELTS / course admission", tot((d) => d.ielts.length))}${k("IELTS / course paid", tot((d) => d.ielts.filter((x) => x.pay === "paid").length))}</div>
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
    else if (t.classList.contains("pg-f") && t.tagName !== "SELECT") draft[t.dataset.l][+t.dataset.i][t.dataset.f] = t.type === "number" ? (t.value === "" ? "" : +t.value) : t.value;
    else if (t.classList.contains("pg-x")) draft.extra[+t.dataset.i] = t.value;
    else if (t.classList.contains("pg-sid")) {
      const row = draft[t.dataset.l][+t.dataset.i], key = t.dataset.l + "-" + t.dataset.i, box = $("#nm-" + key, root);
      const q = row.q = t.value.trim(); row.sid = ""; row.name = ""; row.id = null;
      clearTimeout(timers[key]);
      if (q.length < 2) { box.innerHTML = HINT; return; }
      box.innerHTML = '<span class="muted mini">খুঁজছি…</span>';
      timers[key] = setTimeout(async () => {
        const hits = await S.searchStudents(q).catch(() => []), nid = (v) => String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
        const exact = hits.find((h) => nid(h.sid) === nid(q)) || await S.lookupSid(q).catch(() => null);
        if (row.q !== q || row.id) return;                      // এর মধ্যে আরও লিখেছেন বা বেছে নিয়েছেন
        if (exact) { Object.assign(row, { id: exact.id, sid: exact.sid, name: exact.name }); delete row.q; box.innerHTML = picked(row); return; }
        box.innerHTML = hits.length ? `<span class="pg-sug">${hits.map((h) => `<button type="button" data-act="pick" data-l="${t.dataset.l}" data-i="${t.dataset.i}" data-id="${esc(h.id)}" data-sid="${esc(h.sid)}" data-name="${esc(h.name)}"><b>${esc(h.name)}</b> <span class="mono">${esc(h.sid)}</span></button>`).join("")}</span>` : '<span class="late mini">এই নাম বা ID-র কোনো student নেই</span>';
      }, 300);
    }
  });
  root.addEventListener("change", (e) => { const t = e.target;
    if (t.dataset.l === "visaonly" && t.dataset.f === "name") { const row = draft.visaonly[+t.dataset.i], c = CRM.visaFind(t.value);      // আগের client হলে ফোন আর দেশ নিজে বসে
      if (c) { Object.assign(row, { cid: c.id, linked: true, phone: c.phone, country: c.country || row.country || "" }); rerender(); } else if (row.linked) { delete row.cid; delete row.linked; } return; }
    if (t.dataset.l === "ielts" && t.dataset.f === "name") { const row = draft.ielts[+t.dataset.i], c = CRM.courseFind(t.value);      // তালিকায় থাকলে ফোন, course আর টাকা নিজে বসে
      if (c) { Object.assign(row, { cid: c.id, linked: true, phone: c.phone, course: c.course, pay: c.pay_status || "unpaid", amount: +c.paid || "" }); rerender(); } else if (row.linked) { delete row.cid; delete row.linked; } return; }
    if (t.tagName === "SELECT" && t.classList.contains("pg-f")) { const row = draft[t.dataset.l][+t.dataset.i]; row[t.dataset.f] = t.value; if (t.dataset.l === "ielts" && t.dataset.f === "pay") { if (t.value === "unpaid") row.amount = ""; rerender(); } } });
  const bump = (k, n) => { draft[k] = Math.max(0, Math.min(999, (+draft[k] || 0) + n)); const i = root.querySelector(`.pg-n[data-k="${k}"]`); if (i) i.value = draft[k]; };
  on(root, {
    pick: (el) => { const { l, i, id, sid, name } = el.dataset, row = draft[l][+i]; Object.assign(row, { id, sid, name }); delete row.q;
      root.querySelector(`.pg-sid[data-l="${l}"][data-i="${i}"]`).value = sid + " · " + name; $("#nm-" + l + "-" + i, root).innerHTML = picked(row); },
    inc: (el) => bump(el.dataset.k, 1), dec: (el) => bump(el.dataset.k, -1),
    addRow: (el) => { draft[el.dataset.l].push(el.dataset.l === "payments" ? { purpose: "EMGS" } : el.dataset.l === "docs" ? { count: 1 } : el.dataset.l === "visaonly" ? { status: "applied" } : el.dataset.l === "ielts" ? { course: "IELTS Academic", pay: "unpaid" } : {}); rerender(); },
    del: (el) => { draft[el.dataset.l].splice(+el.dataset.i, 1); rerender(); },
    addX: () => { draft.extra.push(""); rerender(); }, delX: (el) => { draft.extra.splice(+el.dataset.i, 1); rerender(); },
    save: async (el) => {
      const D = JSON.parse(JSON.stringify(draft));
      D.extra = D.extra.map((t) => String(t || "").trim()).filter(Boolean);
      for (const k of Object.keys(LISTS)) {
        if (k === "visaonly") {
          D[k] = D[k].filter((x) => x.name || x.phone || x.country || x.note).map((x) => ({ ...x, name: String(x.name || "").trim(), phone: String(x.phone || "").trim(), country: String(x.country || "").trim() }));
          if (D[k].some((x) => !x.name || !x.country)) return toast("Visa only: client-এর নাম আর দেশ দিন", "bad");
          if (D[k].some((x) => x.phone.replace(/\D/g, "").length < 9)) return toast("Visa only: সঠিক ফোন নাম্বার দিন", "bad");
          continue;
        }
        if (k === "ielts") {
          D[k] = D[k].filter((x) => x.name || x.phone || x.amount || x.note).map((x) => ({ ...x, name: String(x.name || "").trim(), phone: String(x.phone || "").trim(), pay: x.pay || "unpaid", amount: (x.pay || "unpaid") === "unpaid" ? 0 : +x.amount || 0 }));
          if (D[k].some((x) => !x.name || !x.course)) return toast("IELTS: student-এর নাম আর course দিন", "bad");
          if (D[k].some((x) => x.phone.replace(/\D/g, "").length < 9)) return toast("IELTS: সঠিক ফোন নাম্বার দিন", "bad");
          if (D[k].some((x) => x.pay !== "unpaid" && !(x.amount > 0))) return toast("IELTS: কত টাকা দিয়েছেন লিখুন", "bad");
          continue;
        }
        D[k] = D[k].filter((x) => x.id || x.q || x.sid || x.amount || x.uni || x.note || x.country);
        const bad = D[k].find((x) => !x.id); if (bad) return toast(`${LISTS[k]}: ${bad.q || bad.sid ? "“" + (bad.q || bad.sid) + "” — তালিকা থেকে student বেছে নিন" : "student-এর নাম বা ID দিন"}`, "bad");
        if ((k === "payments" || k === "tuition") && D[k].some((x) => !(+x.amount > 0))) return toast(`${LISTS[k]}: টাকার পরিমাণ দিন`, "bad");
        if (k === "payments" && D[k].some((x) => !x.purpose)) return toast("Payment: কিসের টাকা বেছে নিন", "bad");
      }
      const text = summary(D);
      if (text === "—") return toast("আগে কিছু সংখ্যা বা কাজ দিন", "bad");
      el.disabled = true;
      try {
        let n = 0;
        for (const a of D.apps) if (!a.done) { const st = await S.progressApplied(a.id).catch((e) => { toast(a.sid + ": " + e.message, "bad"); return null; }); if (st) { a.done = true; n++; } }
        for (const x of D.visaonly) { x.cid = await CRM.visaSync(x); delete x.linked; draft = D; }      // আবার চাপলে যেন দুবার না ওঠে
        for (const x of D.ielts) { x.cid = await CRM.courseSync(x); delete x.linked; draft = D; }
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
