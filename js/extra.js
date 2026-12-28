/* ===== Visa-only clients (আমাদের student নন, শুধু visa করাবেন) আর English course admission (সবাই যোগ করতে পারেন) ===== */
(() => {
const CRM = window.CRM, { S, K, lab, tone } = CRM;
const { esc, today, fmtD, money, ic, pill, toast, rerender, on, table, formModal, confirmBox, exportXlsx } = CRM.ui;
const month = () => today().slice(0, 7), inMonth = (d) => String(d || "").slice(0, 7) === month();
const staff = () => S.users().filter((u) => u.active && u.role !== "pending").map((u) => [u.id, u.name]);
const digits = (p) => String(p || "").replace(/\D/g, "").slice(-10);
const kpis = (list) => `<div class="pg-kpis" style="margin-bottom:16px">${list.map(([l, v]) => `<div class="pg-kpi"><small>${esc(l)}</small><b>${v}</b></div>`).join("")}</div>`;
const who = (r) => `<b>${esc(r.name)}</b><br><small class="muted">${esc(r.phone || "")}</small>`;
const newest = (a, b) => String(b.created_at).localeCompare(String(a.created_at));
const setupMsg = (ex) => new Error(/does not exist|relation|schema cache/i.test(ex.message) ? "এই অংশ এখনো চালু হয়নি — Admin-কে নতুন database update চালাতে বলুন" : ex.message);
/* একই ফোন নাম্বার আগে থাকলে জিজ্ঞেস করে */
const dupOk = async (t, d, row) => { const p = digits(d.phone), x = p.length >= 9 && S.rows(t).find((r) => digits(r.phone) === p && (!row || r.id !== row.id));
  return !x || confirmBox(`This phone number is already in the list: ${x.name} (${fmtD(x.created_at)}). Save anyway?`); };
function editor(t, title, fields, row, entity, check) {
  return formModal({ title, fields, values: row, onSave: async (d) => {
    if (digits(d.phone).length < 9) throw new Error("Give a correct phone number");
    if (check) check(d);
    if (!(await dupOk(t, d, row))) return false;
    try { if (row) await S.set(t, row.id, d); else await S.add(t, d); } catch (ex) { throw setupMsg(ex); }
    S.log(row ? "update" : "create", entity, row ? row.id : null, d.name); toast(row ? "Updated" : "Added to the list", "ok");
  } });
}

/* ---------- Visa only ---------- */
const VST = [["preparing", "Preparing", "amber"], ["applied", "Visa applied", "blue"], ["approved", "Visa done", "green"], ["rejected", "Rejected", "red"], ["cancelled", "Cancelled", "muted"]];
const VTYPE = ["Student visa", "Tourist / Visit visa", "Work visa", "Medical visa", "Business visa", "Family / Dependent visa", "Other"];
const VF = () => [{ k: "name", label: "Client name", required: true }, { k: "phone", label: "Phone", required: true, type: "tel" },
  { k: "country", label: "Country", required: true, ph: "Malaysia, Thailand, UK…" }, { k: "visa_type", label: "Visa type", type: "select", options: VTYPE, required: true, blank: false },
  { k: "status", label: "Status", type: "select", options: VST.map((x) => [x[0], x[1]]), blank: false, def: "preparing" }, { k: "owner_id", label: "Handled by", type: "select", options: staff(), blank: false, def: S.me.id },
  { k: "applied_on", label: "Applied on", type: "date" }, { k: "decision_on", label: "Visa done / decision date", type: "date" }, { k: "fee", label: "Fee (৳)", type: "number" },
  { k: "note", label: "Details (text only)", type: "textarea" }];
const fixDates = (d) => { if (["applied", "approved", "rejected"].includes(d.status) && !d.applied_on) d.applied_on = d.decision_on || today(); if (["approved", "rejected"].includes(d.status) && !d.decision_on) d.decision_on = today(); return d; };
const visaForm = (row) => { const m = editor("visa_clients", row ? "Edit visa client" : "New visa client (not our student)", VF(), row, "visa_client", (d) => {
  fixDates(d); if (d.decision_on && d.applied_on && d.decision_on < d.applied_on) throw new Error("The decision date cannot be before the applied date"); });
  if (row) delBtn(m, "visa_clients", row); return m; };
function delBtn(m, t, row) {
  if (!S.is("admin")) return;
  const b = document.createElement("button"); b.type = "button"; b.className = "btn btn-bad"; b.textContent = "Delete"; m.body.querySelector(".modal-f").prepend(b);
  b.onclick = async () => { if (!(await confirmBox(`Delete ${row.name} from the list? This cannot be undone.`, "Delete"))) return; try { await S.del(t, row.id); S.log("delete", t, row.id, row.name); m.close(); rerender(); } catch (ex) { toast(ex.message, "bad"); } };
}
const VT = { all: ["All", () => true], open: ["In process", (r) => ["preparing", "applied"].includes(r.status)], done: ["Visa done", (r) => r.status === "approved"], rejected: ["Rejected", (r) => r.status === "rejected"] };
/* Daily progress থেকে: যা লেখা হলো তা "Visa only" তালিকাতেও ওঠে; আগে থাকলে সেটাই আপডেট হয় */
CRM.VISA_ST = VST;
CRM.visaFind = (name) => { const q = String(name || "").trim().toLowerCase(), l = q ? S.rows("visa_clients").filter((r) => r.name.trim().toLowerCase() === q) : []; return l.length === 1 ? l[0] : null; };
CRM.visaSync = async (x) => {
  const same = (r) => digits(r.phone) === digits(x.phone) && r.name.trim().toLowerCase() === x.name.trim().toLowerCase();
  const old = (x.cid && S.get("visa_clients", x.cid)) || S.rows("visa_clients").find(same);
  const p = fixDates({ name: x.name.trim(), phone: x.phone.trim(), country: x.country.trim(), status: x.status || "applied", note: x.note || (old && old.note) || null, applied_on: old ? old.applied_on : null, decision_on: old ? old.decision_on : null });
  if (["preparing", "applied"].includes(p.status)) p.decision_on = null;
  try { if (old) { await S.set("visa_clients", old.id, p); return old.id; } return (await S.add("visa_clients", { ...p, visa_type: "Other", owner_id: S.me.id })).id; } catch (ex) { throw setupMsg(ex); }
};
CRM.views.visaonly = (root, [tab = "all"]) => {
  const all = S.rows("visa_clients"), k = VT[tab] ? tab : "all", rows = all.filter(VT[k][1]).sort(newest), done = all.filter(VT.done[1]);
  const by = {}; done.forEach((r) => { by[r.country || "—"] = (by[r.country || "—"] || 0) + 1; });
  root.innerHTML = `<div class="ph"><div><span class="kicker">Visa</span><h1>Visa only — not our students</h1><p>People who only do their visa through us</p></div><div class="ph-act">${S.can.exportData() ? `<button class="btn btn-line" data-act="export">${ic("down")} Excel</button>` : ""}<button class="btn btn-primary" data-act="new">${ic("plus")} New visa client</button></div></div>
    ${CRM.ui.guide("visaonly", ["যাঁরা আমাদের student নন, শুধু visa করাবেন, তাঁদের নাম এখানে দিন: <b>New visa client</b>।", "Visa হয়ে গেলে নামে ক্লিক করে Status <b>Visa done</b> করুন — উপরের সংখ্যা নিজে থেকেই বাড়ে।", "নিজের client শুধু নিজে দেখেন; সবারটা দেখেন Admin, Manager, Operation Manager আর Visa expert।"])}
    ${kpis([["Total clients", all.length], ["In process", all.filter(VT.open[1]).length], ["Visa done (total)", done.length], ["Visa done this month", done.filter((r) => inMonth(r.decision_on)).length]])}
    ${done.length ? `<p class="muted">Visa done by country: ${Object.entries(by).sort((a, b) => b[1] - a[1]).map(([c, n]) => `<b>${esc(c)}</b> ${n}`).join(" · ")}</p>` : ""}
    <div class="tabs">${Object.keys(VT).map((x) => `<a href="#/visaonly/${x}" class="${x === k ? "on" : ""}">${VT[x][0]} <em>${all.filter(VT[x][1]).length}</em></a>`).join("")}</div>
    ${table([{ label: "Client", get: who }, { label: "Country", get: (r) => esc(r.country || "—") }, { label: "Visa type", get: (r) => esc(r.visa_type || "—") }, { label: "Status", get: (r) => pill(lab(VST, r.status), tone(VST, r.status)) },
      { label: "Applied", get: (r) => fmtD(r.applied_on) }, { label: "Decision", get: (r) => fmtD(r.decision_on) }, { label: "Handled by", get: (r) => esc(S.uname(r.owner_id || r.created_by)) }, { label: "Details", get: (r) => `<span class="mini">${esc(String(r.note || "").slice(0, 90))}</span>` }], rows, { empty: "No visa client yet" })}`;
  on(root, { new: () => visaForm(), row: (el) => visaForm(S.get("visa_clients", el.dataset.id)),
    export: () => exportXlsx("visa-only-" + today(), rows.map((r) => ({ Name: r.name, Phone: r.phone, Country: r.country, "Visa type": r.visa_type, Status: lab(VST, r.status), Applied: r.applied_on, Decision: r.decision_on, Fee: r.fee, "Handled by": S.uname(r.owner_id || r.created_by), Details: r.note }))) });
};

/* ---------- English course admission ---------- */
const CST = [["interested", "Interested", "amber"], ["admitted", "Admitted", "green"], ["completed", "Completed", "blue"], ["cancelled", "Cancelled", "muted"]];
const COURSES = CRM.COURSE_LIST = () => [...K.COURSES, "TOEFL", "Other English course"];
const PST = CRM.PAY_ST = [["unpaid", "Not paid", "red"], ["partial", "Partly paid", "amber"], ["paid", "Paid", "green"]];
const payCell = (r) => r.pay_status ? pill(lab(PST, r.pay_status), tone(PST, r.pay_status)) + (+r.paid ? `<br><small class="muted">${money(r.paid)}</small>` : "") : "—";
/* Daily progress থেকে: ভর্তি আর টাকার অবস্থা "Admissions" তালিকাতেও ওঠে; আগে থাকলে সেটাই আপডেট হয় */
CRM.courseFind = (name) => { const q = String(name || "").trim().toLowerCase(), l = q ? S.rows("course_admissions").filter((r) => r.name.trim().toLowerCase() === q) : []; return l.length === 1 ? l[0] : null; };
CRM.courseSync = async (x) => {
  const same = (r) => digits(r.phone) === digits(x.phone) && r.name.trim().toLowerCase() === x.name.trim().toLowerCase() && r.course === x.course;
  const old = (x.cid && S.get("course_admissions", x.cid)) || S.rows("course_admissions").find(same);
  const p = { name: x.name.trim(), phone: x.phone.trim(), course: x.course, status: old && old.status === "completed" ? "completed" : "admitted", admitted_on: (old && old.admitted_on) || today(), note: x.note || (old && old.note) || null };
  const put = async (o) => old ? (await S.set("course_admissions", old.id, o), old.id) : (await S.add("course_admissions", o)).id;
  try { return await put({ ...p, pay_status: x.pay, paid: +x.amount || 0 }); }
  catch (ex) { if (!/column|schema cache/i.test(ex.message)) throw setupMsg(ex); try { return await put(p); } catch (e2) { throw setupMsg(e2); } }   // v1.16 SQL না বসলেও নামটা ওঠে
};
const CG = { all: ["All", () => true], spoken: ["Spoken English", (r) => /spoken/i.test(r.course)], ielts: ["IELTS", (r) => /ielts/i.test(r.course)], other: ["Other courses", (r) => !/spoken|ielts/i.test(r.course)] };
const CF = () => [{ k: "name", label: "Name", required: true }, { k: "phone", label: "Phone", required: true, type: "tel" }, { k: "course", label: "Course", type: "select", options: COURSES(), required: true },
  { k: "status", label: "Status", type: "select", options: CST.map((x) => [x[0], x[1]]), blank: false, def: "admitted" }, { k: "admitted_on", label: "Admission date", type: "date", def: today() }, { k: "class_time", label: "Preferred class time", ph: "Evening, 6 PM" },
  { k: "fee", label: "Course fee (৳)", type: "number" }, { k: "pay_status", label: "Payment", type: "select", options: PST.map((x) => [x[0], x[1]]), blank: false, def: "unpaid" }, { k: "paid", label: "Total paid so far (৳)", type: "number" }, { k: "note", label: "Note", type: "textarea" }];
const payCheck = (d) => { if (d.pay_status === "unpaid") { if (+d.paid > 0) throw new Error("Payment is “Not paid” but an amount is given"); d.paid = 0; } else if (!(+d.paid > 0)) throw new Error("Give the amount paid so far"); };
const courseForm = (row) => { const m = editor("course_admissions", row ? "Edit course admission" : "New English course admission", CF(), row, "course_admission", payCheck); if (row) delBtn(m, "course_admissions", row); return m; };
CRM.admissionsView = (root, tab) => {
  const all = S.rows("course_admissions"), k = CG[tab] ? tab : "all", live = all.filter((r) => ["admitted", "completed"].includes(r.status)), rows = all.filter(CG[k][1]).sort(newest), full = S.can.courseAll();
  root.innerHTML = `<div class="ph"><div><span class="kicker">English course</span><h1>Course admissions</h1><p>${full ? "Everyone's entries" : "Your own entries"} — Spoken English, IELTS and other courses</p></div><div class="ph-act">${S.can.exportData() ? `<button class="btn btn-line" data-act="export">${ic("down")} Excel</button>` : ""}<button class="btn btn-primary" data-act="new">${ic("plus")} New admission</button></div></div>
    ${S.can.ielts() ? CRM.ieltsTabs("c") : ""}
    ${CRM.ui.guide("admissions", ["Spoken English, IELTS বা অন্য English course-এ কেউ ভর্তি হলে <b>New admission</b> চেপে নাম, ফোন আর course দিন। যেকোনো কর্মী যোগ করতে পারেন।", "টাকা দিয়েছেন কি না <b>Payment</b>-এ বাছুন: Paid, Partly paid বা Not paid। Daily progress-এ দিলেও এখানে নিজে উঠে যায়।", "আপনি নিজের দেওয়া নামগুলো দেখেন; সব নাম দেখেন Admin, Manager, Operation Manager, Accounts আর teacher।", "ক্লাসের উপস্থিতি আর mock test-এর জন্য student-কে <b>Batches</b> থেকে batch-এ ভর্তি করতে হয়।"])}
    ${kpis([["Admitted (total)", live.length], ["Spoken English", live.filter(CG.spoken[1]).length], ["IELTS", live.filter(CG.ielts[1]).length], ["Other courses", live.filter(CG.other[1]).length], ["Payment not complete", live.filter((r) => r.pay_status && r.pay_status !== "paid").length], ["Admitted this month", live.filter((r) => inMonth(r.admitted_on)).length]])}
    <div class="tabs">${Object.keys(CG).map((x) => `<a href="#/ielts/admissions/${x}" class="${x === k ? "on" : ""}">${CG[x][0]} <em>${all.filter(CG[x][1]).length}</em></a>`).join("")}</div>
    ${table([{ label: "Name", get: who }, { label: "Course", get: (r) => esc(r.course) }, { label: "Status", get: (r) => pill(lab(CST, r.status), tone(CST, r.status)) }, { label: "Admission date", get: (r) => fmtD(r.admitted_on) }, { label: "Class time", get: (r) => esc(r.class_time || "—") },
      { label: "Fee", get: (r) => (r.fee ? money(r.fee) : "—") }, { label: "Payment", get: payCell }, { label: "Added by", get: (r) => esc(S.uname(r.created_by)) }, { label: "Note", get: (r) => `<span class="mini">${esc(String(r.note || "").slice(0, 90))}</span>` }], rows, { empty: "No admission yet" })}`;
  on(root, { new: () => courseForm(), row: (el) => courseForm(S.get("course_admissions", el.dataset.id)),
    export: () => exportXlsx("course-admissions-" + today(), rows.map((r) => ({ Name: r.name, Phone: r.phone, Course: r.course, Status: lab(CST, r.status), "Admission date": r.admitted_on, "Class time": r.class_time, Fee: r.fee, Payment: lab(PST, r.pay_status), Paid: r.paid, "Added by": S.uname(r.created_by), Note: r.note }))) });
};
})();
