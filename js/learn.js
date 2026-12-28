/* ===== v1.2: Course finder & learning — নতুন counsellor-ও এখান থেকে শিখতে পারবেন
   কোন university-তে কোন programme আছে, খরচ কত (টাকায়ও), কোন লেভেলে কী কাগজ আর English লাগে
   + student প্রোফাইলে "মালয়েশিয়া যাওয়ার প্রস্তুতি" চেকলিস্ট ===== */
(() => {
const CRM = window.CRM, { S } = CRM;
const { esc, $, ic, pill, toast, modal, opts, on, fmtDT } = CRM.ui;
const LVL = [["E", "English programme"], ["C", "Certificate"], ["F", "Foundation"], ["D", "Diploma"], ["B", "Bachelor"], ["M", "Masters"], ["P", "PhD"]];
const lvName = (k) => (LVL.find((l) => l[0] === k) || [k, k])[1];
const fld = (k) => (typeof FIELDS !== "undefined" && FIELDS[k] ? FIELDS[k].en : k || "");
const CFG = typeof CONFIG !== "undefined" ? CONFIG : {};
const RATE = CFG.myrToBdt || 31.5, LIVING = (CFG.livingMonthly || 1370) * 12;
const rm = (n) => (n == null || isNaN(n) ? "—" : "RM " + Math.round(n).toLocaleString("en-IN"));
const tk = (n) => (n == null || isNaN(n) ? "" : "৳ " + Math.round(n * RATE).toLocaleString("en-IN"));
const qs = (id) => (typeof QS_RANK !== "undefined" && QS_RANK[id]) || "";

/* সব programme এক তালিকায় */
function allProgs() {
  const out = [];
  S.allUnis().filter((u) => u.country === "Malaysia").forEach((u) => {
    S.uniPrograms(u.id).forEach((p, i) => {
      const [lv, field, name, y, fee, feeMax] = p; if (!name) return;
      const total = feeMax ? (fee + feeMax) / 2 : fee, years = Math.max(+y || 1, 0.5), perYear = total / Math.max(years, 1);
      const e = S.emgsOf(u.name) || {}, emgs = e.inFee ? 0 : e.rm || 0;
      out.push({ id: u.id + "-" + i, key: u.id + "-" + i, uni: u, lv, field, name, years, fee, feeMax, total, perYear, emgs, emgsIn: !!e.inFee, emgsApprox: !!e.approx,
        first: perYear + emgs + LIVING, whole: total + emgs + LIVING * years });
    });
  });
  return out;
}
const LF = { q: "", uni: "", lv: "", field: "", max: "", tab: "find" };

CRM.views.learn = (root) => {
  const progs = allProgs(), unis = S.allUnis().filter((u) => u.country === "Malaysia");
  const fields = [...new Set(progs.map((p) => p.field))].filter(Boolean).map((k) => [k, fld(k)]).sort((a, b) => a[1].localeCompare(b[1]));
  root.innerHTML = `<div class="ph"><div><span class="kicker">Learning</span><h1>Course finder & learning</h1><p>${progs.length} programmes · ${unis.length} universities in Malaysia — fees, costs and rules in one place</p></div></div>
    ${CRM.ui.guide("learn", ["<b>Course finder</b>: university বা বিষয় বাছুন, programme-এর নাম লিখুন — কোন university-তে আছে, কত বছর, টিউশন, EMGS আর প্রথম বছরের মোট খরচ (টাকায়ও) দেখাবে।",
      "কোনো লাইনে ক্লিক করলে পুরো কোর্সের খরচের হিসাব আসে — student-কে এটাই বুঝিয়ে বলুন।", "<b>Universities</b>: প্রতিটা university এক নজরে। <b>Rules & documents</b>: কোন লেভেলে কী কাগজ আর English লাগে — নতুন counsellor আগে এটা পড়ুন।",
      `খরচের হিসাবে ধরা আছে: ১ রিংগিত = ${RATE} টাকা, থাকা-খাওয়া মাসে RM ${CFG.livingMonthly || 1370}। এগুলো আনুমানিক — চূড়ান্ত ফি university-র অফার লেটারে।`])}
    <div class="tabs">${[["find", "Course finder"], ["unis", "Universities"], ["rules", "Rules & documents"]].map(([k, l]) => `<a href="#" data-act="tab" data-v="${k}" class="${LF.tab === k ? "on" : ""}">${l}</a>`).join("")}</div>
    <div id="lb"></div>`;
  const body = $("#lb", root);
  const drawFind = () => {
    body.innerHTML = `<div class="filters"><div class="searchbox">${ic("search")}<input id="lq" placeholder="Programme name, e.g. Computer Science, MBA, Nursing…" value="${esc(LF.q)}"></div>
      <select data-ch="lf" data-k="uni"><option value="">All universities</option>${opts(unis.map((u) => [u.id, u.name]), LF.uni)}</select>
      <select data-ch="lf" data-k="lv"><option value="">All levels</option>${opts(LVL, LF.lv)}</select>
      <select data-ch="lf" data-k="field"><option value="">All subjects</option>${opts(fields, LF.field)}</select>
      <select data-ch="lf" data-k="max"><option value="">Any budget (1st year)</option>${opts([["10", "Up to 10 lakh ৳"], ["15", "Up to 15 lakh ৳"], ["20", "Up to 20 lakh ৳"], ["30", "Up to 30 lakh ৳"]], LF.max)}</select></div>
      <div id="lans"></div><div id="lres"></div>`;
    $("#lq", body).oninput = (e) => { LF.q = e.target.value; list(); };
    list();
  };
  const list = () => {
    const q = LF.q.toLowerCase().trim(), words = q.split(/\s+/).filter(Boolean);
    const rows = progs.filter((p) => (!LF.uni || p.uni.id === LF.uni) && (!LF.lv || p.lv === LF.lv) && (!LF.field || p.field === LF.field)
      && (!words.length || words.every((w) => p.name.toLowerCase().includes(w))) && (!LF.max || p.first * RATE <= +LF.max * 1e5))
      .sort((a, b) => a.first - b.first);
    const ans = $("#lans", body), u = unis.find((x) => x.id === LF.uni);
    ans.innerHTML = u && q ? (rows.length ? `<div class="note ok-note">✅ <b>হ্যাঁ</b> — ${esc(u.name)}-এ “${esc(LF.q)}” মিলে এমন <b>${rows.length}</b>টা programme আছে।</div>`
      : `<div class="note bad-note">❌ ${esc(u.name)}-এ “${esc(LF.q)}” নামে কোনো programme আমাদের তালিকায় নেই। “All universities” বেছে দেখুন অন্য কোথায় আছে।</div>`) : "";
    $("#lres", body).innerHTML = CRM.ui.table([
      { label: "Programme", get: (p) => `<b>${esc(p.name)}</b><small>${esc(lvName(p.lv))} · ${esc(fld(p.field))}</small>` },
      { label: "University", get: (p) => `${esc(p.uni.name)}<small>${esc(p.uni.city || "")}${qs(p.uni.id) ? " · QS #" + esc(qs(p.uni.id)) : ""}</small>` },
      { label: "Years", get: (p) => esc(String(p.years)) },
      { label: "Total tuition", get: (p) => `${rm(p.fee)}${p.feeMax ? " – " + rm(p.feeMax).replace("RM ", "") : ""}<small>${tk(p.total)}</small>` },
      { label: "EMGS / visa", get: (p) => (p.emgsIn ? '<span class="muted">in the fee</span>' : `${rm(p.emgs)}${p.emgsApprox ? " <small>approx.</small>" : ""}`) },
      { label: "1st year total*", get: (p) => `<b>${rm(p.first)}</b><small>${tk(p.first)}</small>` },
    ], rows, { act: "prog", empty: "No programme matches. Clear a filter or type a shorter word.", max: 300 });
  };
  const PIDX = Object.fromEntries(progs.map((p) => [p.key, p]));
  const showProg = (p) => modal(p.name, `<p class="muted">${esc(p.uni.name)} · ${esc(lvName(p.lv))} · ${esc(fld(p.field))} · ${esc(String(p.years))} year${p.years > 1 ? "s" : ""}</p>
    <table class="tbl static cost-t"><tbody>
      <tr><td>Tuition — whole course</td><td>${rm(p.fee)}${p.feeMax ? " – " + rm(p.feeMax).replace("RM ", "") : ""}</td><td>${tk(p.total)}</td></tr>
      <tr><td>Tuition — per year (average)</td><td>${rm(p.perYear)}</td><td>${tk(p.perYear)}</td></tr>
      <tr><td>EMGS / visa fee (once)</td><td>${p.emgsIn ? "Included in the fee" : rm(p.emgs)}</td><td>${p.emgsIn ? "" : tk(p.emgs)}</td></tr>
      <tr><td>Living — 1 year (RM ${CFG.livingMonthly || 1370}/month)</td><td>${rm(LIVING)}</td><td>${tk(LIVING)}</td></tr>
      <tr class="sum"><td><b>First year — total</b></td><td><b>${rm(p.first)}</b></td><td><b>${tk(p.first)}</b></td></tr>
      <tr class="sum"><td><b>Whole course with living</b></td><td><b>${rm(p.whole)}</b></td><td><b>${tk(p.whole)}</b></td></tr>
    </tbody></table>
    <p class="muted mini">Approximate: 1 RM = ${RATE} ৳. The final fee is on the university's offer letter. ${p.emgsApprox ? "This university's EMGS fee is an estimate." : ""}</p>`);
  const drawUnis = () => {
    body.innerHTML = `<div class="learn-unis">${unis.map((u) => {
      const ps = progs.filter((p) => p.uni.id === u.id), lv = [...new Set(ps.map((p) => p.lv))].sort((a, b) => LVL.findIndex((l) => l[0] === a) - LVL.findIndex((l) => l[0] === b));
      const min = ps.length ? Math.min(...ps.map((p) => p.first)) : null, max = ps.length ? Math.max(...ps.map((p) => p.first)) : null, e = S.emgsOf(u.name) || {}, src = (typeof UNIVERSITIES !== "undefined" ? UNIVERSITIES : []).find((x) => x.id === u.id) || {};
      return `<div class="card lu"><h3>${esc(u.name)} ${qs(u.id) ? pill("QS #" + qs(u.id), "blue") : ""}</h3><p class="muted mini" style="margin:-4px 0 8px">${esc(u.city || "")} · ${esc(u.type || "private")}</p>
        ${src.about ? `<p class="mini">${esc(src.about.bn || src.about.en || "")}</p>` : ""}
        <div class="lu-row"><span>Programmes</span><b>${ps.length}</b></div>
        <div class="lu-row"><span>Levels</span><b>${lv.map((x) => esc(lvName(x))).join(", ") || "—"}</b></div>
        <div class="lu-row"><span>EMGS / visa</span><b>${e.inFee ? "in the fee" : rm(e.rm)}${e.approx ? " (approx.)" : ""}</b></div>
        <div class="lu-row"><span>1st year total</span><b>${min != null ? `${rm(min)} – ${rm(max).replace("RM ", "")}` : "—"}</b></div>
        ${(() => { const I = typeof UNI_INFO !== "undefined" && UNI_INFO[u.id]; if (!I) return ""; const r = (k, v) => v ? `<div class="lu-row lu-info"><span>${k}</span><b>${esc(v.bn || v.en || "")}</b></div>` : "";
          return r("English", I.english) + r("Intake", I.intakes) + r("Entry", I.entry) + r("Other costs", I.extra) + `<p class="muted mini" style="margin:6px 0 0">Checked ${esc(I.checked)}${I.live ? ` · <a href="${esc(I.live)}" target="_blank" rel="noopener">Official site (live) ↗</a>` : ""}</p>`; })()}
        ${(src.highlights || []).length ? `<div class="chips" style="margin-top:8px">${src.highlights.map((h) => `<span class="pill">${esc(h.en || h.bn || "")}</span>`).join("")}</div>` : ""}
        <p style="margin:10px 0 0"><button type="button" class="btn btn-line sm" data-act="seeUni" data-v="${esc(u.id)}">${ic("search")} See programmes</button></p></div>`; }).join("")}</div>`;
  };
  const drawRules = () => {
    const D = typeof DOCS_BY_LEVEL !== "undefined" ? DOCS_BY_LEVEL : {}, LAB = { ssc: "After SSC / O-Level → Foundation / Diploma", hsc: "After HSC / A-Level → Bachelor", diploma: "After Diploma → Bachelor", bachelor: "After Bachelor → Masters", master: "After Masters → PhD" };
    const T = typeof ENGLISH_TESTS !== "undefined" ? ENGLISH_TESTS : {};
    body.innerHTML = `<div class="learn-rules">
      <div class="card"><h3>📄 Documents by level</h3>${Object.entries(D).map(([k, list]) => `<h4 style="margin:14px 0 6px">${esc(LAB[k] || k)}</h4><ul class="lr-list">${list.map((d) => `<li>${d.req ? "✅" : "➕"} ${esc(d.t.bn)} <span class="muted mini">— ${esc(d.t.en)}</span></li>`).join("")}</ul>`).join("")}
        <p class="muted mini">✅ = must have · ➕ = if available. The student sees the same list on the website.</p></div>
      <div class="card"><h3>🗣 English — key rules</h3><ul class="lr-list">
        <li>After <b>SSC</b>: Foundation <b>without IELTS</b>; a Diploma <b>needs IELTS</b>.</li>
        <li>Work: a student visa gives <b>no permission to work</b>. Never promise part-time work.</li>
        <li>After <b>HSC</b>: an English test (IELTS / PTE / TOEFL / others) is <b>required</b> for a Bachelor's main course.</li>
        <li>After <b>Bachelor's / Master's</b>: IELTS, or an <b>MOI</b> (Medium of Instruction) letter from the previous university can work.</li>
        <li>The student visa is issued even before the English test result for many programmes — check each offer letter.</li></ul>
        <h4 style="margin:14px 0 6px">Minimum scores we use</h4><ul class="lr-list">${Object.values(T).filter((x) => x.min).map((x) => `<li><b>${esc(typeof x.label === "string" ? x.label : x.label.en)}</b>: ${esc(String(x.min))}+</li>`).join("")}</ul></div>
      <div class="card"><h3>💰 How we calculate cost</h3><ul class="lr-list">
        <li>First year = tuition for one year + EMGS / visa fee (once) + living for 12 months.</li>
        <li>Living: about RM ${CFG.livingMonthly || 1370} a month (room, food, transport).</li>
        <li>1 RM ≈ ${RATE} ৳ (change it in <code>js/data.js</code> → CONFIG → myrToBdt).</li>
        <li>Some universities include the visa fee in the programme fee — the finder shows “in the fee”.</li></ul></div>
      <div class="card"><h3>🧭 Talking to a new student</h3><ol class="lr-list">
        <li>Ask: last result (SSC / HSC / Bachelor), year of passing, English test, budget per year, subject.</li>
        <li>Use <b>Course finder</b> with the subject + budget → show 2–3 options, cheapest first.</li>
        <li>Open a programme → explain first-year and whole-course cost in taka.</li>
        <li>Tell them the document list for their level and book an office visit.</li></ol></div></div>`;
  };
  const draw = () => (LF.tab === "unis" ? drawUnis() : LF.tab === "rules" ? drawRules() : drawFind());
  draw();
  on(root, {
    tab: (el, ev) => { ev.preventDefault(); LF.tab = el.dataset.v; root.querySelectorAll(".tabs a").forEach((a) => a.classList.toggle("on", a === el)); draw(); },
    "ch:lf": (el) => { LF[el.dataset.k] = el.value; list(); },
    prog: (el) => { const p = PIDX[el.dataset.id]; if (p) showProg(p); },
    seeUni: (el) => { LF.uni = el.dataset.v; LF.tab = "find"; LF.q = ""; CRM.views.learn(root); },
  });
};

/* ---------- মালয়েশিয়া যাওয়ার প্রস্তুতি: সবাই দেখবেন, টিক দেবেন শুধু CEO/Admin আর Manager ---------- */
const ARRIVAL = [
  ["pickup_talk", "Airport pickup নিয়ে student-এর সাথে কথা হয়েছে"],
  ["pickup_ok", "Airport pickup ঠিক হয়েছে (কে আনবে, কখন)"],
  ["ticket", "Air ticket কাটা হয়েছে"],
  ["mdac", "MDAC (Malaysia Digital Arrival Card) জমা হয়েছে"],
  ["room", "থাকার রুম / বাসা ঠিক হয়েছে"],
  ["evisa", "e-Visa / VAL-এর কপি student-কে দেওয়া হয়েছে"],
  ["uni_report", "University-তে রিপোর্টিংয়ের তারিখ জানানো হয়েছে"],
  ["money_sim", "টাকা (Ringgit), SIM আর জরুরি নাম্বার বুঝিয়ে দেওয়া হয়েছে"],
  ["docs_bag", "আসল কাগজপত্র সাথে নেওয়ার তালিকা দেওয়া হয়েছে"],
  ["arrived", "Student নিরাপদে পৌঁছেছে ✈️"],
];
CRM.arrivalCard = (s) => {
  const a = s.arrival || {}, can = S.canArrival(), done = ARRIVAL.filter(([k]) => a[k] && a[k].done).length;
  return `<div class="card arrival" id="arrivalCard"><h3>✈️ মালয়েশিয়া যাওয়ার প্রস্তুতি <span class="muted mini">${done}/${ARRIVAL.length}</span></h3>
    <div class="prog" style="margin:4px 0 10px"><i style="width:${(done / ARRIVAL.length) * 100}%"></i></div>
    <p class="muted mini" style="margin:0 0 8px">${can ? "টিক দিলে আপনার নাম আর সময় সাথে সাথে লেখা হবে। পাশে ছোট নোটও লিখতে পারবেন।" : "সবাই দেখতে পারেন — টিক দিতে পারেন শুধু CEO / Admin আর Manager।"}</p>
    ${ARRIVAL.map(([k, l]) => { const x = a[k] || {}; return `<div class="ar-row ${x.done ? "done" : ""}"><label><input type="checkbox" data-ar="${k}" ${x.done ? "checked" : ""} ${can ? "" : "disabled"}><span>${esc(l)}</span></label>
      ${x.at ? `<small class="ar-meta">${x.done ? "✓" : "✗"} ${esc(x.by || "")} · ${esc(fmtDT(x.at))}${x.note ? ` · “${esc(x.note)}”` : ""}</small>` : ""}
      ${can ? `<button type="button" class="ar-note" data-arn="${k}" title="Add a note">${ic("edit")}</button>` : ""}</div>`; }).join("")}</div>`;
};
CRM.arrivalBind = (body, s) => {
  const card = $("#arrivalCard", body); if (!card || !S.canArrival()) return;
  const redraw = () => { card.outerHTML = CRM.arrivalCard(S.get("students", s.id) || s); CRM.arrivalBind(body, S.get("students", s.id) || s); };
  card.querySelectorAll("[data-ar]").forEach((c) => (c.onchange = async () => {
    c.disabled = true; const cur = (s.arrival || {})[c.dataset.ar] || {};
    try { await S.arrivalSet(s.id, c.dataset.ar, c.checked, cur.note || ""); toast("Saved", "ok"); } catch (ex) { toast(ex.message, "bad"); }
    redraw();
  }));
  card.querySelectorAll("[data-arn]").forEach((b) => (b.onclick = async () => {
    const k = b.dataset.arn, cur = (s.arrival || {})[k] || {}, note = prompt("Short note (e.g. who will pick up, flight no.)", cur.note || "");
    if (note == null) return;
    try { await S.arrivalSet(s.id, k, !!cur.done, note); toast("Saved", "ok"); } catch (ex) { toast(ex.message, "bad"); }
    redraw();
  }));
};
})();
