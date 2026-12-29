/* ===== Invoice / Money receipt — অফিসের নিজের invoice ডিজাইন (Student Copy + Office Copy, A4)
   item কম হলে নিচের সই/Issued By অংশ উপরে উঠে আসে; item বেশি হলে নিজে থেকে নিচে নামে (দরকারে পরের পাতায়) ===== */
(() => {
const CRM = window.CRM, { S, K } = CRM;
const { esc, $, today, fmtD, money, sum, modal, toast, opts, rerender, stuLabel } = CRM.ui;
const C = window.CRM_CONFIG || {};
const ENT = {
  BFS: { name: "BRIGHT FUTURE BY SAM", tag: "Study Abroad & Career Consultancy", logo: "assets/inv-bfs.png" },
  ICB: { name: "IELTS CENTRE BANGLADESH", tag: "IELTS Preparation & Test Support", logo: "assets/inv-icb.png" },
};
const ADDR = C.invoiceAddress || "House: 56, Gareeb-E-Newaz Avenue, Sector: 13, Uttara, Dhaka-1230, Bangladesh";
const tk = (n) => "BDT " + (Number(n) || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
/* টাকা ↔ রিংগিত: প্রতিটা invoice-এ নিজের রেট (inv.rate = ১ RM কত টাকা)। না থাকলে js/data.js → CONFIG.myrToBdt
   Student Copy-তে শুধু RM, Office Copy-তে RM আর BDT দুটোই */
const DEF_RATE = () => (typeof CONFIG !== "undefined" && +CONFIG.myrToBdt) || 31.5;
const rateOf = (inv) => +inv.rate > 0 ? +inv.rate : DEF_RATE();
const rmv = (n) => "RM " + (Number(n) || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const itemsOf = (inv) => (Array.isArray(inv.items) && inv.items.length ? inv.items : [{ desc: inv.category || "Fee", amount: inv.total || 0 }]).map((it) => ({ ...it, rm: it.rm != null ? +it.rm : (+it.amount || 0) / rateOf(inv) }));
const entityOf = (inv) => (/ielts|spoken|pte|duolingo|english/i.test(inv.category || "") ? "ICB" : "BFS");

const CSS = `
@font-face{font-family:"Li Ador Noirrit";src:url("assets/fonts/LiAdorNoirrit-Regular.ttf")}
@font-face{font-family:"Li Ador Noirrit";src:url("assets/fonts/LiAdorNoirrit-Bold.ttf");font-weight:700}
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
html,body{margin:0;background:#fff}
body{font-family:"Plus Jakarta Sans","Li Ador Noirrit",system-ui,sans-serif;color:#4a3236;-webkit-font-smoothing:antialiased}
@page{size:A4 portrait;margin:0}
.page{--brand:#7a1420;--p-ink:#2a0f14;--p-text:#4a3236;--p-muted:#86696d;--p-faint:#a8838a;--p-line:rgba(122,20,32,.10);
  position:relative;width:210mm;min-height:296.8mm;margin:0 auto;padding:13mm 14mm 10mm;display:flex;flex-direction:column;gap:4mm;
  font-size:13.5px;font-feature-settings:"tnum";break-after:page;page-break-after:always;
  background:radial-gradient(55% 38% at 100% 0%,rgba(122,20,32,.16),transparent 72%),radial-gradient(60% 45% at 0% 100%,rgba(122,20,32,.13),transparent 72%),
    radial-gradient(50% 40% at 0% 25%,rgba(226,190,176,.45),transparent 70%),radial-gradient(45% 35% at 100% 65%,rgba(240,220,212,.70),transparent 70%),linear-gradient(160deg,#fcf8f6 0%,#f3e6e2 100%)}
.page:last-child{break-after:auto;page-break-after:auto}
.glass{background:linear-gradient(180deg,rgba(255,255,255,.78),rgba(255,255,255,.52));border:1px solid rgba(255,255,255,.95);border-radius:14px;box-shadow:0 1px 2px rgba(90,20,30,.05),0 8px 24px rgba(90,20,30,.08),inset 0 1px 0 #fff}
.p-head{display:grid;grid-template-columns:auto 1fr auto;align-items:center;column-gap:16px;padding:16px 22px 0}
.p-addr{grid-column:1/-1;margin-top:12px;padding:8px 0 10px;border-top:1px solid var(--p-line);font-size:11.5px;color:var(--p-muted)}
.p-addr b{color:var(--p-text);font-weight:600;margin-right:6px}
.p-logos{display:flex;gap:8px;align-items:center}.p-logos img{display:block;height:46px;width:auto}.p-logos .sep{width:1px;height:36px;background:var(--p-line)}
.p-entity .name{font-size:25px;font-weight:800;color:var(--brand);letter-spacing:.01em;line-height:1.1}.p-entity .tag{font-size:12.5px;color:var(--p-muted);margin-top:3px;font-weight:500}
.p-right{text-align:right}
.p-title{font-family:"Playfair Display",Georgia,serif;font-size:32px;font-weight:600;letter-spacing:.12em;color:var(--brand);line-height:1;margin-right:-.12em}
.p-copy{display:inline-block;margin-top:6px;padding:2px 9px;border-radius:999px;border:1px solid rgba(122,20,32,.35);background:rgba(122,20,32,.06);font-size:9px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--brand)}
.p-no{font-size:12px;color:var(--p-muted);margin-top:6px;line-height:1.55}.p-no b{color:var(--p-ink);font-weight:600}
.p-meta{display:grid;grid-template-columns:1fr 1fr 2fr;gap:3mm}.p-meta .cell{padding:10px 16px;min-width:0}.p-meta .wide{grid-column:1/-1}
.k{display:block;color:var(--p-faint);font-weight:600;font-size:10px;text-transform:uppercase;letter-spacing:.09em;margin-bottom:4px}
.v{font-weight:600;font-size:14px;color:var(--p-ink)}.wide .v{font-size:19px}
.p-table{padding:6px 10px}
/* আগে এখানে flex:1 ছিল — তাই item কম হলেও সই-এর অংশ পাতার একদম নিচে চলে যেত। এখন টেবিল যতটুকু দরকার ততটুকুই */
.p-table.fees{flex:none}
.p-table h4{margin:8px 10px 2px;font-size:10px;text-transform:uppercase;letter-spacing:.09em;color:var(--brand);font-weight:700}
table.items{width:100%;border-collapse:separate;border-spacing:0 5px;margin-top:-3px}
table.items th{text-align:left;color:var(--p-faint);font-weight:600;font-size:10px;text-transform:uppercase;letter-spacing:.08em;padding:9px 12px 3px}
table.items tr{break-inside:avoid;page-break-inside:avoid}
table.items td{padding:9px 12px;color:var(--p-text);background:#fdfaf9;border-top:1px solid rgba(122,20,32,.10);border-bottom:1px solid rgba(122,20,32,.10)}
table.items td:first-child{border-left:1px solid rgba(122,20,32,.10);border-radius:10px 0 0 10px}
table.items td:last-child{border-right:1px solid rgba(122,20,32,.10);border-radius:0 10px 10px 0}
table.items td.num{color:var(--p-faint);width:28px}table.items td.ref{color:var(--p-muted);font-size:11.5px}
table.items .amt-c{text-align:right;white-space:nowrap}table.items td.amt-c{font-weight:600;color:var(--p-ink)}
table.items tr.now td{background:#fff4e6;border-color:rgba(201,151,63,.55)}
table.items tr.minus td.amt-c{color:#a3172d}
table.items td.bdt{color:var(--p-muted);font-weight:500}
.p-rate{margin:6px 4px 0;font-size:11px;color:var(--p-muted);text-align:right}
.p-totals .line small.bdt2{display:block;font-size:11px;font-weight:500;opacity:.75;text-align:right}
.p-totals .line span:last-child{text-align:right}
.p-bottom{display:grid;grid-template-columns:1fr 92mm;gap:4mm;align-items:start}.p-bottom .p-pay{grid-column:1/-1}.p-bottom .p-totals{grid-column:2}
.p-totals{padding:12px 16px}
.p-totals .line{white-space:nowrap;display:flex;justify-content:space-between;gap:16px;padding:4px 2px;font-size:13.5px;color:var(--p-text)}
.p-totals .line.due.owing{color:#a3172d;font-weight:600}
.p-totals .grand{margin-top:8px;padding:12px 14px;border-radius:10px;background:linear-gradient(135deg,#8f1a2a,#6a111c);color:#fff;font-weight:700;font-size:15px}
.p-foot{margin-top:2mm;break-inside:avoid;page-break-inside:avoid}
.p-sign{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;margin-bottom:3mm}
.sig{font-size:12px;color:var(--p-muted)}.sig .ln{border-top:1px solid rgba(122,20,32,.35);width:60mm;margin-top:10mm;margin-bottom:5px}.sig b{color:var(--p-ink);font-weight:600}
.stamp{font-size:11px;font-weight:700;letter-spacing:.16em;color:#166534;border:1.5px solid rgba(22,101,52,.6);border-radius:6px;padding:5px 12px;transform:rotate(-4deg)}
.p-note{padding:11px 16px;font-size:12px;color:var(--p-text);margin-bottom:3mm}
.p-fine{display:flex;justify-content:space-between;gap:10px;font-size:10px;color:var(--p-faint);border-top:1px solid var(--p-line);padding-top:3mm}
/* item অনেক বেশি হলে একটু ঘন করে দেখায় */
.page.dense{gap:3mm;padding-top:11mm;padding-bottom:9mm}.page.dense table.items td{padding:6px 12px}.page.dense table.items{border-spacing:0 4px}.page.dense .p-meta .cell{padding:8px 14px}.page.dense .sig .ln{margin-top:7mm}
.page.xdense{font-size:12px;gap:2mm}.page.xdense table.items td{padding:4px 12px}.page.xdense table.items{border-spacing:0 2px}.page.xdense .wide .v{font-size:16px}.page.xdense .p-totals .line{padding:2px 2px;font-size:12.5px}
@media screen{body{background:#e9dfdc;padding:16px 0}.page{margin:0 auto 16px;box-shadow:0 2px 6px rgba(90,20,30,.07),0 24px 60px rgba(90,20,30,.14);border-radius:6px}}`;

function copy(inv, s, kind, focus) {
  const e = ENT[entityOf(inv)], student = kind === "student", its = itemsOf(inv), pays = S.rows("payments").filter((p) => p.invoice_id === inv.id).sort((a, b) => String(a.date).localeCompare(String(b.date)) || String(a.created_at).localeCompare(String(b.created_at)));
  const net = (inv.total || 0) - (inv.discount || 0), got = sum(pays, (p) => (p.refund ? -p.amount : p.amount)), due = Math.max(0, net - got);
  const modes = [...new Set(pays.map((p) => p.method).filter(Boolean))].join(", ") || "—";
  const rows = its.length + pays.length + (inv.discount ? 1 : 0) + (inv.note ? 1 : 0), dens = rows > 14 ? " dense xdense" : rows > 9 ? " dense" : "";
  const issuer = S.uname((focus && focus.created_by) || inv.created_by);
  const rate = rateOf(inv), R = (bdt) => (Number(bdt) || 0) / rate, R2 = (n) => (+n).toLocaleString("en-IN", { maximumFractionDigits: 4 });
  const both = (bdt) => (student ? rmv(R(bdt)) : `${rmv(R(bdt))}<small class="bdt2">${tk(bdt)}</small>`);
  return `<div class="page${dens}">
    <div class="p-head glass"><div class="p-logos"><img src="${ENT.BFS.logo}" alt=""><span class="sep"></span><img src="${ENT.ICB.logo}" alt=""></div>
      <div class="p-entity"><div class="name">${esc(e.name)}</div><div class="tag">${esc(e.tag)}</div></div>
      <div class="p-right"><div class="p-title">${focus && focus.refund ? "REFUND" : "INVOICE"}</div><div class="p-copy">${student ? "Student Copy" : "Office Copy"}</div>
        <div class="p-no">No. <b>${esc(inv.no)}</b>${focus ? `<br>Receipt: <b>${esc(focus.receipt_no)}</b>` : ""}<br>Date: <b>${fmtD(focus ? focus.date : inv.created_at)}</b></div></div>
      <div class="p-addr"><b>Office</b>${esc(ADDR)}</div></div>
    <div class="p-meta"><div class="cell wide glass"><span class="k">Received From</span><span class="v">${esc(s.name)} <small style="font-weight:500;color:var(--p-muted)">(${esc(s.sid || "")})</small></span></div>
      <div class="cell glass"><span class="k">Payment Mode</span><span class="v">${esc(modes)}</span></div><div class="cell glass"><span class="k">Program</span><span class="v">${esc(s.pref_level || "—")}</span></div>
      <div class="cell glass"><span class="k">University</span><span class="v">${esc(s.pref_university || "—")}</span></div></div>
    <div class="p-table fees glass"><h4>Fees</h4><table class="items"><thead><tr><th>#</th><th>Being Payment For</th><th class="ref">Reference</th><th class="amt-c">Amount (RM)</th>${student ? "" : '<th class="amt-c">Amount (BDT)</th>'}</tr></thead><tbody>
      ${its.map((it, i) => `<tr><td class="num">${i + 1}</td><td>${esc(it.desc)}</td><td class="ref">${esc(inv.no)}-${i + 1}</td><td class="amt-c">${rmv(it.rm)}</td>${student ? "" : `<td class="amt-c bdt">${tk(it.amount)}</td>`}</tr>`).join("")}
      ${inv.discount ? `<tr class="minus"><td class="num"></td><td>Discount</td><td class="ref"></td><td class="amt-c">− ${rmv(R(inv.discount))}</td>${student ? "" : `<td class="amt-c bdt">− ${tk(inv.discount)}</td>`}</tr>` : ""}</tbody></table>
      ${student ? "" : `<p class="p-rate">Exchange rate used: <b>1 RM = ${R2(rate)} BDT</b></p>`}</div>
    <div class="p-bottom"><div class="p-table p-pay glass"><h4>Payment History</h4><table class="items"><thead><tr><th>#</th><th>Date</th><th>Mode</th>${student ? "" : '<th class="ref">Receipt / Trx</th>'}<th class="amt-c">Amount (RM)</th>${student ? "" : '<th class="amt-c">Amount (BDT)</th>'}</tr></thead><tbody>
      ${pays.map((p, i) => `<tr class="${focus && p.id === focus.id ? "now" : ""} ${p.refund ? "minus" : ""}"><td class="num">${i + 1}</td><td>${fmtD(p.date)}</td><td>${esc(p.method || "")}${p.refund ? " (refund)" : ""}</td>${student ? "" : `<td class="ref">${esc(p.receipt_no)}${p.trx_id ? " · " + esc(p.trx_id) : ""}</td>`}<td class="amt-c">${p.refund ? "− " : ""}${rmv(R(p.amount))}</td>${student ? "" : `<td class="amt-c bdt">${p.refund ? "− " : ""}${tk(p.amount)}</td>`}</tr>`).join("") || `<tr><td class="num"></td><td colspan="${student ? 3 : 5}">No payment yet</td></tr>`}</tbody></table></div>
      <div class="p-totals glass"><div class="line"><span>Total Payment</span><span>${both(net)}</span></div><div class="line due ${due > 0 ? "owing" : ""}"><span>Due</span><span>${both(due)}</span></div><div class="line grand"><span>Total Received</span><span>${both(got)}</span></div></div></div>
    <div class="p-foot">${inv.note ? `<div class="p-note glass"><span class="k" style="display:inline;margin-right:6px">Note</span>${esc(inv.note)}</div>` : ""}
      <div class="p-sign"><div class="sig"><div class="ln"></div>Issued By: <b>${esc(issuer)}</b></div>${due <= 0 && net > 0 ? '<div class="stamp">PAID IN FULL</div>' : ""}</div>
      <div class="p-fine"><span>This is a computer-generated receipt and no signature is required.</span><span>${esc(inv.no)} · ${student ? "Student Copy" : "Office Copy"}</span></div></div>
  </div>`;
}
/* Student Copy + Office Copy একসাথে প্রিন্ট (ব্রাউজারের Print → Save as PDF) */
CRM.printInvoice = (inv, focus) => {
  const s = S.get("students", inv.student_id) || { name: "—", sid: "" }, base = new URL(".", location.href).href;
  let fr = $("#invFrame"); if (fr) fr.remove();
  fr = document.createElement("iframe"); fr.id = "invFrame"; fr.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0"; document.body.appendChild(fr);
  const d = fr.contentWindow.document;
  d.open(); d.write(`<!doctype html><html><head><meta charset="utf-8"><base href="${base}"><title>${esc(inv.no)} — ${esc(s.name)}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <style>${CSS}</style></head><body>${copy(inv, s, "student", focus)}${copy(inv, s, "office", focus)}</body></html>`); d.close();
  let done = false; const go = () => { if (done) return; done = true; fr.contentWindow.focus(); fr.contentWindow.print(); };
  fr.onload = () => setTimeout(go, 350);        // লোগো আর ফন্ট এলে প্রিন্ট
  setTimeout(go, 2500);
  S.log("print", "invoice", inv.id, inv.no + (focus ? " · " + focus.receipt_no : ""));
};

/* নতুন invoice: একাধিক fee লাইন (EMGS Fee, Tuition, Service charge…) */
CRM.newInvoice = (student_id) => {
  const list = S.rows("students"), types = [...K.INCOME, "Tuition Fee", "Accommodation Fee", "Air Ticket Fee", "Service Charge"].filter((x, i, a) => a.indexOf(x) === i);
  const m = modal("New invoice", `<form id="nif"><div class="fgrid">
      ${student_id ? `<p class="full" style="margin:0"><b>${esc(stuLabel(S.get("students", student_id)))}</b></p>` : `<label class="fld full"><span>Student *</span><input id="niS" list="niSL" required placeholder="Type name or ID…" autocomplete="off"><datalist id="niSL">${list.map((s) => `<option value="${esc(stuLabel(s))}">`).join("")}</datalist></label>`}
      <div class="full"><span class="mini muted">Fee lines (amount in RM) — add as many as needed. Student copy shows RM only; office copy shows RM + BDT.</span><div id="niRows"></div><button type="button" class="btn btn-line sm" id="niAdd">+ Add fee line</button></div>
      <label class="fld"><span>Exchange rate — 1 RM = ? BDT</span><input id="niRate" type="number" min="1" step="any" required></label>
      <label class="fld"><span>Discount (RM)</span><input id="niDisc" type="number" min="0" step="any" value="0"></label><label class="fld"><span>Due date</span><input id="niDue" type="date"></label>
      <label class="fld full"><span>Note</span><input id="niNote"></label></div><p class="mini" id="niSum"></p><p class="err"></p>
    <div class="modal-f"><button type="button" class="btn btn-line" data-x2>Cancel</button><button class="btn btn-primary">Create invoice</button></div></form>`, { wide: true });
  const rows = $("#niRows", m.body), f = $("#nif", m.body);
  const total = () => sum([...rows.querySelectorAll(".ni-row")], (r) => +r.querySelector("input").value || 0);
  const rateIn = () => +$("#niRate", m.body).value || 0;
  const upd = () => { const t = total(), dsc = +$("#niDisc", m.body).value || 0, r = rateIn(), n = t - dsc; $("#niSum", m.body).innerHTML = `Total <b>${rmv(n)}</b>${dsc ? ` (after RM ${dsc} discount)` : ""} = <b>${tk(n * r)}</b> at 1 RM = ${r || "?"} BDT`; };
  const add = () => { const r = document.createElement("div"); r.className = "ni-row"; r.innerHTML = `<select>${opts(types)}</select><input type="number" min="0" step="any" placeholder="Amount (RM)" required><button type="button" class="btn btn-line sm" title="Remove">×</button>`;
    r.querySelector("button").onclick = () => { if (rows.children.length > 1) { r.remove(); upd(); } }; r.querySelector("input").oninput = upd; rows.appendChild(r); r.querySelector("select").focus(); };
  $("#niRate", m.body).value = DEF_RATE(); $("#niRate", m.body).oninput = upd;
  add(); $("#niAdd", m.body).onclick = add; $("#niDisc", m.body).oninput = upd; m.body.querySelector("[data-x2]").onclick = m.close;
  f.onsubmit = async (e) => {
    e.preventDefault(); const err = $(".err", m.body); err.textContent = "";
    try {
      let sid = student_id; if (!sid) { const v = $("#niS", m.body).value.split(" — ")[0].trim(), s = list.find((x) => x.sid === v); if (!s) throw new Error("Pick a student from the list"); sid = s.id; }
      const rate = rateIn(); if (!(rate > 0)) throw new Error("Give the exchange rate (1 RM = ? BDT)");
      const r2 = (n) => Math.round(n * 100) / 100;
      const items = [...rows.querySelectorAll(".ni-row")].map((r) => { const rm = +r.querySelector("input").value || 0; return { desc: r.querySelector("select").value, rm, amount: r2(rm * rate) }; }).filter((x) => x.rm > 0);
      if (!items.length) throw new Error("Give at least one fee with an amount");
      const t = sum(items, (x) => x.amount), dscRm = +$("#niDisc", m.body).value || 0, dsc = r2(dscRm * rate); if (dsc > t) throw new Error("Discount cannot be more than the total");
      /* হিসাব আগের মতোই টাকায় (Finance, রিপোর্ট ঠিক থাকে); সাথে RM আর রেট রাখা হয় */
      const row = { student_id: sid, category: [...new Set(items.map((x) => x.desc))].join(" + "), total: t, discount: dsc, rate, items, due_date: $("#niDue", m.body).value || null, note: $("#niNote", m.body).value.trim() || null };
      const i = await S.add("invoices", row); S.log("create", "invoice", i.id, `${i.no} ${rmv((t - dsc) / rate)} = ${money(t - dsc)}`); m.close(); toast("Invoice " + i.no + " created", "ok"); rerender();
    } catch (ex) { err.textContent = ex.message; }
  };
};
})();
