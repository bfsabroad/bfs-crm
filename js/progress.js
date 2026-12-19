/* ===== v1.8 দৈনিক Progress: প্রত্যেকে নিজের দিনের কাজ লেখেন; সবারটা দেখেন শুধু CEO / Admin ===== */
(() => {
const CRM = window.CRM, { S } = CRM;
const { esc, $, today, fmtD, fmtDT, ic, av, toast, rerender, on } = CRM.ui;
const T = "daily_progress";
const mineOn = (d) => S.rows(T).find((r) => r.created_by === S.me.id && r.day === d);
const shift = (d, n) => { const x = new Date(d + "T12:00:00"); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };

function writeBox() {
  const r = mineOn(today());
  return `<div class="card"><h3><span>${ic("edit")} আজকের কাজ — ${fmtD(today())}</span> ${r ? '<span class="pill green">লেখা হয়েছে</span>' : '<span class="pill amber">এখনো লেখা হয়নি</span>'}</h3>
    <p class="muted mini">আজ সারাদিন কী কী করলেন লিখুন (যেমন: কতজন student-এর সাথে কথা, কোন ফাইল জমা, কোন কাজ বাকি)। আপনার লেখা শুধু আপনি আর CEO / Admin দেখবেন। আজকের লেখা আজ রাত ১২টা পর্যন্ত বদলানো যাবে।</p>
    <textarea id="pg-text" class="input" rows="7" maxlength="5000" placeholder="১. ...&#10;২. ...&#10;৩. ...">${esc(r ? r.text : "")}</textarea>
    <div class="modal-f"><button class="btn btn-primary" data-act="save">${ic("check")} ${r ? "আপডেট করুন" : "জমা দিন"}</button></div></div>`;
}
function history() {
  const rows = S.rows(T).filter((r) => r.created_by === S.me.id && r.day !== today()).sort((a, b) => b.day.localeCompare(a.day)).slice(0, 30);
  return `<div class="card" style="margin-top:16px"><h3>আমার আগের লেখা</h3>${rows.map((r) => `<div class="cmt"><small><b>${fmtD(r.day)}</b></small><div style="white-space:pre-wrap">${esc(r.text)}</div></div>`).join("") || '<p class="muted mini">এখনো কিছু নেই।</p>'}</div>`;
}
function adminView(day, who) {
  const staff = S.users().filter((u) => u.active && u.id !== S.me.id).sort((a, b) => a.name.localeCompare(b.name));
  if (who) {
    const u = S.users().find((x) => x.id === who), rows = S.rows(T).filter((r) => r.created_by === who).sort((a, b) => b.day.localeCompare(a.day));
    return `<div class="card"><h3>${av(u ? u.name : "—", "sm")} ${esc(u ? u.name : "—")} — সব দিনের লেখা <a class="btn btn-line" href="#/progress/${day}">ফিরে যান</a></h3>
      ${rows.map((r) => `<div class="cmt"><small><b>${fmtD(r.day)}</b> · ${fmtDT(r.updated_at || r.created_at)}</small><div style="white-space:pre-wrap">${esc(r.text)}</div></div>`).join("") || '<p class="muted mini">এই কর্মী এখনো কিছু লেখেননি।</p>'}</div>`;
  }
  const by = new Map(S.rows(T).filter((r) => r.day === day).map((r) => [r.created_by, r])), done = staff.filter((u) => by.has(u.id)).length;
  return `<div class="card"><h3><span>সবার কাজ — ${fmtD(day)} <span class="muted mini">${done} / ${staff.length} জন লিখেছেন</span></span>
      <span><a class="btn btn-line" href="#/progress/${shift(day, -1)}">← আগের দিন</a> <input type="date" id="pg-day" class="input" style="width:auto;display:inline-block" value="${day}" max="${today()}"> ${day < today() ? `<a class="btn btn-line" href="#/progress/${shift(day, 1)}">পরের দিন →</a>` : ""}</span></h3>
    ${staff.map((u) => { const r = by.get(u.id); return `<div class="cmt"><small>${av(u.name, "sm")} <b><a href="#/progress/${day}/${u.id}">${esc(u.name)}</a></b> · ${esc(S.ROLES[u.role] || u.role)} ${r ? "· " + fmtDT(r.updated_at || r.created_at) : '· <span class="late">লেখেননি</span>'}</small>${r ? `<div style="white-space:pre-wrap">${esc(r.text)}</div>` : ""}</div>`; }).join("") || '<p class="muted mini">কোনো কর্মী নেই।</p>'}</div>`;
}

CRM.views.progress = (root, [day, who]) => {
  const boss = S.can.progressAll();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day || "") || day > today()) day = today();
  root.innerHTML = `<div class="ph"><div><span class="kicker">Daily progress</span><h1>দৈনিক কাজের হিসাব</h1><p>${boss ? "পুরো টিমের প্রতিদিনের কাজ — শুধু আপনি (CEO / Admin) দেখতে পান।" : "প্রতিদিন নিজের কাজ লিখে জমা দিন। শুধু আপনি আর CEO / Admin দেখবেন।"}</p></div></div>
    ${boss ? adminView(day, who) + `<div style="margin-top:16px">${writeBox()}</div>` : writeBox() + history()}`;
  const d = $("#pg-day", root); if (d) d.onchange = () => (location.hash = "#/progress/" + d.value);
  on(root, { save: async (el) => {
    const text = $("#pg-text", root).value.trim(); if (!text) return toast("আগে কিছু লিখুন", "bad");
    el.disabled = true;
    try { const r = mineOn(today()); if (r) await S.set(T, r.id, { text }); else await S.add(T, { day: today(), text }); toast("জমা হয়েছে"); rerender(); }
    catch (e) { toast(/does not exist|relation|schema cache/i.test(e.message) ? "Progress এখনো চালু হয়নি — Admin-কে update-v1.8 SQL চালাতে বলুন" : e.message, "bad"); el.disabled = false; }
  } });
};
})();
