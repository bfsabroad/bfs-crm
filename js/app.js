/* ===== App shell: login, sidebar, router ===== */
(() => {
const CRM = window.CRM, { S, K } = CRM;
const { esc, $, ic, av, toast } = CRM.ui;
const app = document.getElementById("app"), C = window.CRM_CONFIG || {};

const NAV = [
  ["dashboard", "Dashboard", "home", () => true],
  ["team", "Team work", "chart", () => S.can.teamWatch()],
  ["students", "Students & Leads", "users", () => S.can.students() || S.perm("students_view")],
  ["chat", "Live chat (website)", "phone", () => S.can.liveChat()],
  ["unis", "Universities & EMGS", "globe", () => S.can.students() || S.can.admission()],
  ["learn", "Course finder & learning", "book", () => S.can.students() || S.can.admission()],
  ["emgs", "EMGS progress", "chart", () => S.can.admission() || S.can.emgsCtl()],
  /* v1.22.0: "Applications" আর "Visa" মেনু বাদ। প্রতিটা student-এর আবেদন আর visa থাকে প্রোফাইলের Applications & Visa ট্যাবে।
     ফেরাতে: ["applications", "Applications", "file", () => S.can.admission()], ["visa", "Visa", "plane", () => S.can.admission()], */
  ["visaonly", "Visa only (not student)", "plane", () => S.can.visaClients()],
  ["documents", "Documents", "folder", () => S.can.admission()],
  ["ielts", "English course & IELTS", "book", () => true],
  ["tasks", "Tasks", "check", () => true],
  ["progress", "Daily progress", "edit", () => true],
  ["finance", "Finance", "coin", () => S.can.finance()],
  ["reports", "Reports", "chart", () => S.can.reports()],
  ["reminders", "Notifications", "bell", () => true],
  ["settings", "Team & Settings", "gear", () => true],
  ["help", "My Guide (বাংলা)", "book", () => true],
];
const PARENT = { student: "students", batch: "ielts" };

function loginView(msg = "") {
  document.body.classList.remove("nav-open", "has-bnav"); const bn = document.getElementById("bnav"); if (bn) bn.remove();
  app.innerHTML = `<div class="login"><div class="card"><img src="assets/bfs-logo.png" alt=""><span class="kicker">Staff only</span><h1>${esc(C.orgName || "BFS")} CRM</h1>
    <p class="muted">Log in with the ID and password given to you by the office.</p><form id="lf"><label class="fld"><span>Login ID</span><input id="le" required autocomplete="username" autocapitalize="none" placeholder="your ID or email"></label><label class="fld"><span>Password</span><input type="password" id="lp" required autocomplete="current-password"></label><label class="fld" id="lcw" hidden><span>6-digit code from your authenticator app</span><input id="lc" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></label><p class="err">${esc(msg)}</p><button class="btn btn-primary">Log in</button><p class="muted mini" style="text-align:center;margin:0"><a href="#" id="forgot">Forgot your password?</a> — get a reset email or an SMS code.</p></form>
    ${S.LIVE ? "" : '<p class="muted mini" style="margin-top:12px">Demo mode — sample data saved only in this browser.</p>'}
  </div></div>`;
  const fg = $("#forgot", app); if (fg) fg.onclick = (e) => { e.preventDefault(); forgotPw(); };
  const f = $("#lf", app);
  if (f) f.onsubmit = async (e) => { e.preventDefault(); const b = f.querySelector("button"); b.disabled = true; try { if (!$("#lcw", app).hidden) await S.mfaLogin($("#lc", app).value.trim()); else await S.login($("#le", app).value.trim(), $("#lp", app).value); if (!location.hash || location.hash === "#/") location.hash = "#/dashboard"; start(); } catch (ex) { if (ex.verify) return verifyView(ex.verify); if (ex.mfa) { $("#lcw", app).hidden = false; $("#lc", app).focus(); } $(".err", app).textContent = ex.message; b.disabled = false; } };
}

/* নতুন ডিভাইস: ইমেইলে কোড + লিংক — যাচাই না হলে CRM-এ কিছুই করা যায় না */
let vPoll = null;
function verifyView(v, msg = "") {
  clearInterval(vPoll);
  app.innerHTML = `<div class="login"><div class="card"><img src="assets/bfs-logo.png" alt=""><span class="kicker">Security check</span><h1>Verify this device</h1>
    <p class="muted">You are logging in on a new device. We sent a <b>6-digit code</b> and an <b>approve link</b> to <b>${esc(v.email || "your email")}</b>.<br>Type the code here, or press the button in the email (on any device).</p>
    <form id="vf"><label class="fld"><span>Code from the email</span><input id="vc" inputmode="numeric" maxlength="6" autocomplete="one-time-code" required placeholder="______"></label>
      <p class="muted mini" id="vInfo"></p><p class="err">${esc(msg)}</p><button class="btn btn-primary wide">Verify</button></form>
    <p class="mini" style="margin-top:12px;display:flex;justify-content:space-between;gap:10px"><a href="#" id="vAgain">Send the code again</a><a href="#" id="vOut">Log out</a></p>
    <p class="muted mini">Didn't get it? Check Spam. The code works for 15 minutes. Once this device is verified, it won't ask again.</p></div></div>`;
  const info = $("#vInfo", app), send = async () => { try { const r = await S.deviceSend(); info.innerHTML = r.demo ? `DEMO mode — no email is sent. Your code is <b class="mono">${r.demo}</b>.` : "Code sent ✓ — it can take a minute to arrive."; if (r.state === "ok") start(); } catch (ex) { $(".err", app).textContent = ex.message; } };
  send();
  $("#vAgain", app).onclick = (e) => { e.preventDefault(); $(".err", app).textContent = ""; send(); };
  $("#vOut", app).onclick = async (e) => { e.preventDefault(); clearInterval(vPoll); await S.deviceCancel(); loginView(); };
  $("#vf", app).onsubmit = async (e) => { e.preventDefault(); const b = e.target.querySelector("button"); b.disabled = true;
    try { await S.deviceVerify($("#vc", app).value); clearInterval(vPoll); if (!location.hash || location.hash === "#/") location.hash = "#/dashboard"; start(); toast("This device is verified ✓", "ok"); }
    catch (ex) { $(".err", app).textContent = ex.message; b.disabled = false; } };
  if (S.LIVE) vPoll = setInterval(async () => { if (document.hidden) return; try { if (await S.devicePoll()) { clearInterval(vPoll); start(); toast("Approved from your email ✓", "ok"); } } catch (e) {} }, 4000);
}

/* পাসওয়ার্ড ভুলে গেলে: CRM-এ দেওয়া নিজের মোবাইল নাম্বারে ৬ সংখ্যার কোড (SMS) → নতুন পাসওয়ার্ড */
function forgotPw() {
  /* দুইভাবে: ইমেইলে কোড (যার Login-এ আসল ইমেইল আছে), অথবা নিজের মোবাইলে SMS কোড */
  const m = CRM.ui.modal("Forgot password", `<div class="chips fp-tabs" style="margin-bottom:12px"><button type="button" class="on" data-fp="mail">📧 By email</button><button type="button" data-fp="sms">📱 By mobile (SMS)</button></div>
    <div id="fpMail"><form id="fe1"><p class="muted">Type the email you log in with. We will email you a password-reset link (or code). Open the link — the CRM will ask for your new password.</p>
      <div class="fgrid"><label class="fld full"><span>Your email</span><input id="feEm" type="email" required placeholder="name@gmail.com" autocomplete="email"></label></div><p class="err"></p><div class="modal-f"><button class="btn btn-primary">Send reset email</button></div></form>
    <form id="fe2" hidden><p class="muted" id="feMsg"></p><div class="fgrid"><label class="fld"><span>6-digit code from the email</span><input id="feCode" inputmode="numeric" maxlength="8" required autocomplete="one-time-code"></label><label class="fld"><span>New password (min 8)</span><input id="fePw" type="password" minlength="8" required autocomplete="new-password"></label></div><p class="err"></p><div class="modal-f"><button class="btn btn-primary">Save new password</button></div></form></div>
    <div id="fpSms" hidden><form id="fp1"><p class="muted">Type the mobile number saved on your staff profile. We will send a 6-digit code to that number by SMS.</p>
    <div class="fgrid"><label class="fld full"><span>Your mobile number</span><input id="fpPh" type="tel" required placeholder="01XXXXXXXXX" autocomplete="tel"></label></div><p class="err"></p><div class="modal-f"><button class="btn btn-primary">Send code</button></div></form>
    <form id="fp2" hidden><p class="muted" id="fpMsg"></p><div class="fgrid"><label class="fld"><span>6-digit code</span><input id="fpCode" inputmode="numeric" maxlength="6" required autocomplete="one-time-code"></label><label class="fld"><span>New password (min 8)</span><input id="fpPw" type="password" minlength="8" required autocomplete="new-password"></label></div><p class="err"></p><div class="modal-f"><button class="btn btn-primary">Save new password</button></div></form></div>`);
  m.body.querySelectorAll("[data-fp]").forEach((b) => (b.onclick = () => { m.body.querySelectorAll("[data-fp]").forEach((x) => x.classList.toggle("on", x === b)); $("#fpMail", m.body).hidden = b.dataset.fp !== "mail"; $("#fpSms", m.body).hidden = b.dataset.fp !== "sms"; }));
  const e1 = $("#fe1", m.body), e2 = $("#fe2", m.body);
  e1.onsubmit = async (e) => { e.preventDefault(); const b = e1.querySelector("button"); b.disabled = true;
    try { const r = await S.emailResetSend($("#feEm", m.body).value); e1.hidden = true; e2.hidden = false; $("#feMsg", m.body).innerHTML = r.demo ? "DEMO mode — no email is sent." : "If this email belongs to a staff account, a reset email has been sent — check Spam too. <b>Press the link in the email</b> (best on this same device). If the email shows a 6-digit code instead, type it below."; $("#feCode", m.body).focus(); }
    catch (ex) { $(".err", e1).textContent = ex.message; } b.disabled = false; };
  e2.onsubmit = async (e) => { e.preventDefault(); const b = e2.querySelector("button"); b.disabled = true;
    try { const r = await S.emailResetFinish($("#feEm", m.body).value, $("#feCode", m.body).value, $("#fePw", m.body).value); m.close(); loginView(""); $("#le").value = r.login || ""; toast("Password changed — log in with your new password", "ok"); $("#lp").focus(); }
    catch (ex) { $(".err", e2).textContent = ex.message; } b.disabled = false; };
  const f1 = $("#fp1", m.body), f2 = $("#fp2", m.body);
  f1.onsubmit = async (e) => { e.preventDefault(); const b = f1.querySelector("button"); b.disabled = true;
    try { const r = await S.otpRequest($("#fpPh", m.body).value, "staff"); f1.hidden = true; f2.hidden = false; $("#fpMsg", m.body).innerHTML = r.demo ? `DEMO mode — no SMS is sent. Your code is <b class="mono">${r.demo}</b>.` : "If this number belongs to a staff account, a code has been sent by SMS. It works for 10 minutes."; $("#fpCode", m.body).focus(); }
    catch (ex) { $(".err", f1).textContent = /sms not set up/i.test(ex.message) ? "SMS is not set up yet — use the email option, or ask the Admin." : ex.message; } b.disabled = false; };
  f2.onsubmit = async (e) => { e.preventDefault(); const b = f2.querySelector("button"); b.disabled = true;
    try { const r = await S.otpStaffReset($("#fpPh", m.body).value, $("#fpCode", m.body).value, $("#fpPw", m.body).value); m.close(); loginView(""); $("#le").value = r.login || ""; toast("Password changed — log in with your new password", "ok"); $("#lp").focus(); }
    catch (ex) { $(".err", f2).textContent = ex.message; } b.disabled = false; };
}

function shell() {
  const me = S.me;
  app.innerHTML = `<div class="shell"><aside class="side"><div class="brand"><img src="assets/bfs-logo-white.png" alt=""><div><b>${esc(C.orgName || "BFS")}</b><small>CRM</small></div></div>
      <nav id="nav"></nav><div class="foot">${S.LIVE ? "Live · secured by role" : "Demo mode"}<br>${CRM.versionTag ? CRM.versionTag() : ""}</div></aside>
    <div class="main">${S.LIVE ? "" : '<div class="demo-bar">DEMO MODE — sample data saved only in this browser. See SETUP-GUIDE.txt to connect the real database.</div>'}
      <header class="top"><button class="burger" id="burger" aria-label="Menu">${ic("menu")}</button>
        ${S.can.students() || S.perm("students_view") || S.can.finance() ? `<div class="gsearch">${ic("search")}<input id="gs" placeholder="Search student by name, phone, ID…" autocomplete="off"><div class="gres" id="gres" hidden></div></div>` : ""}
        <div class="top-r">${S.LIVE ? `<button class="btn btn-line sm" id="sync" title="Load the latest data">↻ Refresh</button>` : ""}<a class="bell" href="#/reminders" aria-label="Reminders">${ic("bell")}<i id="bellN" hidden></i></a>
          <a class="who" href="#/settings/account">${av(me.name, "", me.photo)}<span><b>${esc(me.name)}</b><small>${esc(S.ROLES[me.role] || me.role)}</small></span></a><button class="btn btn-line sm" id="out" title="Log out">${ic("out")}</button></div></header>
      <div id="alerts"></div><main class="page" id="page"></main></div></div>`;
  if ($("#verB")) $("#verB").onclick = () => { document.body.classList.remove("nav-open"); CRM.showVersions(); };
  $("#burger").onclick = () => document.body.classList.toggle("nav-open");
  $("#out").onclick = async () => { S.log("logout", "user", me.id, ""); await S.logout(); loginView(); };
  const sync = $("#sync"); if (sync) sync.onclick = async () => { sync.disabled = true; try { await S.reload(); render(); toast("Up to date", "ok"); } catch (ex) { toast(ex.message, "bad"); } sync.disabled = false; };
  const gs = $("#gs"), gres = $("#gres");
  if (gs) {
    gs.oninput = () => { const q = gs.value.toLowerCase().trim(); if (q.length < 2) return (gres.hidden = true);
      const hit = S.rows("students").filter((s) => [s.name, s.phone, s.whatsapp, s.sid, s.passport_no].some((v) => String(v || "").toLowerCase().includes(q))).slice(0, 8);
      gres.innerHTML = hit.map((s) => `<a href="#/student/${s.id}">${av(s.name, "sm")}<span><b>${esc(s.name)}</b> <span class="muted mini">${esc(s.sid)} · ${esc(s.phone || "")}</span></span><span style="margin-left:auto">${CRM.stPill(s.status)}</span></a>`).join("") || '<a class="muted">No student found</a>'; gres.hidden = false; };
    gres.onclick = () => { gres.hidden = true; gs.value = ""; };
    document.addEventListener("click", (e) => { if (!e.target.closest(".gsearch")) gres.hidden = true; });
  }
}

/* প্রতিটা পেজের উপরে "ব্যবহার নির্দেশিকা" (যে পেজ নিজে বানায় না, তাদের জন্য এখানে) */
const GUIDES = {
  dashboard: ["আজকের কাজ এক নজরে: follow-up, নতুন lead, বাকি টাকা, সামনের ভিসার তারিখ।", "যেকোনো সংখ্যা/তালিকায় ক্লিক করলে সেই পেজ খোলে।", "উপরের সার্চ বক্সে নাম, ফোন বা Student ID লিখে যেকোনো student খুঁজুন।"],
  student: ["নামের পাশের <b>Status</b> বদলালে student-এর যাত্রাপথ বদলায়; Application/Visa আপডেট করলে নিজে থেকেও এগোয়।", "কথা হলে <b>Timeline</b>-এ লিখুন (Call, WhatsApp, Counselling…) আর পরের follow-up তারিখ দিন।", "<b>Edit</b>-এ “Also assigned to” দিয়ে একাধিক কর্মীকে এই student-এ কাজ করতে দিন।", "<b>Student portal → Give portal access</b> দিলে student নিজের অবস্থা অনলাইনে দেখে; <b>Print access slip</b> দিয়ে ID আর PIN দিন।"],
  ielts: ["প্রতিটা কার্ড একটা batch — ক্লিক করলে student, ক্লাস লিংক ও homework, উপস্থিতি আর টেস্টের ফলাফল পাবেন।", "নতুন batch: <b>New batch</b> (Manager)।"],
  batch: ["<b>Students</b>: এই batch-এর student আর টাকা। <b>Class link &amp; homework</b>: Zoom লিংক আর homework/নোটিশ।", "<b>Attendance</b>: তারিখ বেছে P / L / A দিয়ে Save। <b>Mock tests</b>: ফলাফল দিন — student portal-এ সাথে সাথে দেখা যায়।"],
  tasks: ["<b>New task</b> দিয়ে এক বা একাধিক জনকে কাজ দিন, deadline আর priority সহ।", "কার্ডে ক্লিক করে অবস্থা বদলান (To Do → In Progress → Review → Completed) আর মন্তব্য লিখুন।"],
  finance: ["প্রথমে <b>Invoice</b> (কিসের টাকা, কত), তারপর টাকা পেলে সেই invoice-এ <b>Payment</b> — রসিদ প্রিন্ট হয়।", "মালয়েশিয়ার student-এর EMGS ফি নিলে Fee type-এ <b>EMGS Fee</b> দিন; পুরো টাকা জমা হলে student portal-এ EMGS কার্ড চালু হয়।", "bKash/Nagad/Bank হলে Transaction ID লাগবে।"],
  reports: ["রিপোর্ট বেছে তারিখ/দেশ/counsellor দিয়ে ছোট করুন; Excel বা PDF নামাতে পারবেন (অনুমতি থাকলে)।"],
  progress: ["প্রতিদিন সংখ্যা দিন: কতজনকে counselling করলেন (− / + বোতাম), আর Payment, Tuition fee, Documents, Application-এ <b>+ যোগ করুন</b> চেপে Student ID দিন — নাম নিজে থেকেই আসে।", "Payment-এ <b>কিসের টাকা</b> (EMGS, IELTS, …) বেছে নিন। Application জমা দিলে ওই student-এর status নিজে থেকে “Application Submitted” হয়।", "<b>Extra tasks</b>-এ বাকি কাজ লিখুন, তারপর <b>জমা দিন</b>। আজ রাত ১২টা পর্যন্ত বদলানো যায়।"],
  reminders: ["<b>নতুন খবর</b> ট্যাবে সব notification: নতুন lead, payment, document, application, visa, EMGS, task, IELTS। লাল = এখনো দেখেননি।", "আজ যা করতে হবে: follow-up, ভিসার তারিখ, পাসপোর্টের মেয়াদ, বাকি টাকা, যাচাইয়ের অপেক্ষায় কাগজ।", "লাইনে ক্লিক করলে সংশ্লিষ্ট student খোলে।"],
  settings: ["<b>Team</b>: কর্মী যোগ করা, Login ID আর পাসওয়ার্ড (Admin)। <b>Role permissions</b>: কোন পদ কী পারবে (Admin, পাসওয়ার্ড দিয়ে)।", "<b>My account</b>: নিজের ছবি, পাসওয়ার্ড বদল আর 2-step login।"],
};
function addGuide(page, route, args) {
  if (!GUIDES[route] || page.querySelector("details.guide") || (route === "batch" && args[1] === "class")) return;
  const box = document.createElement("div"); box.innerHTML = CRM.ui.guide(route, GUIDES[route]);
  const ph = page.querySelector(".ph"); if (ph) ph.after(box.firstElementChild); else page.prepend(box.firstElementChild);
}
/* ফোনে অ্যাপের মতো নিচের মেনু: Home, Students, Progress, Reminders, সব মেনু (শুধু ছোট পর্দায় দেখা যায়) */
function bottomNav(cur, n) {
  let b = $("#bnav"); if (!b) { b = document.createElement("nav"); b.id = "bnav"; b.className = "bnav"; document.body.appendChild(b); document.body.classList.add("has-bnav"); }
  const ok = (k) => { const it = NAV.find((x) => x[0] === k); return it && it[3](); };
  const items = [["dashboard", "Home", "home"], ok("students") ? ["students", "Students", "users"] : ["tasks", "Tasks", "check"], ["progress", "Progress", "edit"], ["reminders", "Alerts", "bell"]];
  b.innerHTML = items.map(([k, l, i]) => `<a href="#/${k}" class="${k === cur ? "on" : ""}">${ic(i)}<span>${l}</span>${k === "reminders" && n ? `<em>${n > 99 ? "99+" : n}</em>` : ""}</a>`).join("")
    + `<button type="button" id="bnMore" class="${items.some((x) => x[0] === cur) ? "" : "on"}">${ic("menu")}<span>সব মেনু</span></button>`;
  $("#bnMore").onclick = () => document.body.classList.toggle("nav-open");
}
let autoEmgs = false;
const KICKED = "আপনি অন্য জায়গায় (অন্য ফোন / কম্পিউটার / ব্রাউজারে) login করেছেন, তাই এখান থেকে logout হয়ে গেছে। You logged in somewhere else.";
function render() {
  if (!S.me) return S.pendingVerify ? verifyView(S.pendingVerify) : loginView(S.kicked ? KICKED : "");
  if (!$("#page")) shell();
  document.body.classList.remove("nav-open");
  let [route = "dashboard", ...args] = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
  if (!route) route = "dashboard";
  const navKey = PARENT[route] || route, item = NAV.find((n) => n[0] === navKey);
  if (!CRM.views[route] || !item || !item[3]()) { route = "dashboard"; args = []; }
  const rems = CRM.reminders(), n = rems.length + CRM.unseen().length, bell = $("#bellN");
  bell.hidden = !n; bell.textContent = n > 99 ? "99+" : n;
  $("#nav").innerHTML = NAV.filter((x) => x[3]()).map(([k, l, i]) => `<a class="nav ${k === (PARENT[route] || route) ? "on" : ""}" href="#/${k}">${ic(i)} ${l}${k === "reminders" && n ? `<span class="cnt">${n}</span>` : ""}${k === "chat" && CRM.chatUnread && CRM.chatUnread() ? `<span class="cnt">${CRM.chatUnread()}</span>` : ""}</a>`).join("");
  bottomNav(PARENT[route] || route, n);
  const al = $("#alerts"); if (al && CRM.alertBar) al.innerHTML = CRM.alertBar();
  const old = $("#page"), page = old.cloneNode(false);   // নতুন element → আগের পেজের click handler থাকে না
  old.replaceWith(page);
  try { CRM.views[route](page, args); addGuide(page, route, args); }
  catch (ex) { console.error(ex); page.innerHTML = `<div class="empty">Something went wrong on this page: ${esc(ex.message)}</div>`; }
  /* v1.3: CRM খোলার সময় আর EMGS চেক হয় না (CRM ধীর হতো) — Supabase দিনে ৩ বার (১১টা, ৪টা, ৭টা) নিজেই আনে; EMGS পেজের ↻ চাপলে এখনই */

}
/* v1.9: নতুন খবর এলে ঘণ্টার সংখ্যা বদলায়, আর browser alert চালু থাকলে phone/computer-এ notification যায় */
function bellCount() { if (!S.me || !$("#bellN")) return; const n = CRM.reminders().length + CRM.unseen().length, b = $("#bellN"); b.hidden = !n; b.textContent = n > 99 ? "99+" : n; }
window.addEventListener("crm:bell", () => { bellCount(); const nv = document.querySelector('#nav a[href="#/reminders"] .cnt'); if (nv) { const n = CRM.reminders().length + CRM.unseen().length; nv.textContent = n; nv.hidden = !n; } });
function pushAlerts() {
  if (!S.me || !("Notification" in window) || Notification.permission !== "granted") return;
  const K2 = "bfscrm-alerted:" + S.me.id, last = localStorage.getItem(K2) || new Date(Date.now() - 600e3).toISOString();
  const fresh = CRM.unseen().filter((u) => u.at > last);
  if (!fresh.length) return;
  localStorage.setItem(K2, fresh[0].at);
  const body = fresh.slice(0, 3).map((u) => u.icon + " " + u.text).join("\n") + (fresh.length > 3 ? `\n+${fresh.length - 3} more` : "");
  try { const x = new Notification(`BFS CRM — ${fresh.length} new`, { body, icon: "assets/bfs-logo.png", tag: "bfs-upd" }); x.onclick = () => { window.focus(); location.hash = "#/reminders/updates"; }; } catch (e) {}
}
let lastKey = "";
function start() {
  if (!S.me) return loginView();
  $("#page") && $("#page").closest(".shell").remove(); app.innerHTML = "";
  render();
  if (S.recovery && !document.querySelector("#recPw")) {      // ইমেইলের "reset password" লিংক থেকে এসেছেন
    const m = CRM.ui.modal("Set a new password", `<form id="recPw"><p class="muted">You opened the password-reset link from your email. Type your new password.</p>
      <div class="fgrid"><label class="fld full"><span>New password (at least 8 characters)</span><input type="password" id="rp1" required minlength="8" autocomplete="new-password"></label><label class="fld full"><span>Type it again</span><input type="password" id="rp2" required minlength="8" autocomplete="new-password"></label></div>
      <p class="err"></p><div class="modal-f"><button class="btn btn-primary">Save new password</button></div></form>`, { locked: true });
    m.body.querySelector("form").onsubmit = async (e) => { e.preventDefault(); const a = $("#rp1", m.body).value, b = $("#rp2", m.body).value, err = $(".err", m.body);
      if (a !== b) return (err.textContent = "The two passwords are not the same");
      try { await S.changePassword(a); S.recovery = false; S.log("password-reset", "user", S.me.id, "by email link"); m.close(); toast("New password saved", "ok"); } catch (ex) { err.textContent = ex.message; } };
  } else if (S.me.must_change && !document.querySelector("#mustPw")) {
    const m = CRM.ui.modal("Set your own password", `<form id="mustPw"><p class="muted">You logged in with the password given by the office. Choose your own password now — nobody else should know it.</p>
      <div class="fgrid"><label class="fld full"><span>New password (at least 8 characters)</span><input type="password" id="np1" required minlength="8" autocomplete="new-password"></label><label class="fld full"><span>Type it again</span><input type="password" id="np2" required minlength="8" autocomplete="new-password"></label></div>
      <p class="err"></p><div class="modal-f"><button class="btn btn-primary">Save password</button></div></form>`, { locked: true });
    m.body.querySelector("form").onsubmit = async (e) => { e.preventDefault(); const a = $("#np1", m.body).value, b = $("#np2", m.body).value, err = $(".err", m.body);
      if (a !== b) return (err.textContent = "The two passwords are not the same");
      try { await S.changePassword(a); S.log("password-change", "user", S.me.id, "first login"); m.close(); toast("Password saved", "ok"); } catch (ex) { err.textContent = ex.message; } };
  }
  S.kicked = false; pushAlerts();
  if (CRM.missedPopup && !S.me.must_change) setTimeout(() => { if (S.me) CRM.missedPopup(); }, 700);
  if (CRM.chatPoll) { clearInterval(window.__chatT); CRM.chatPoll(); window.__chatT = setInterval(() => { if (!document.hidden) CRM.chatPoll(); }, 15000); }
  if ("Notification" in window && Notification.permission === "granted") {
    const n = CRM.reminders().filter((r) => r.tone === "red").length, key = S.me.id + CRM.ui.today();
    if (n && sessionStorage.getItem("bfscrm:notified") !== key) { new Notification("BFS CRM", { body: `${n} urgent reminders need your attention today.`, icon: "assets/bfs-logo.png" }); sessionStorage.setItem("bfscrm:notified", key); }
  }
}
window.addEventListener("hashchange", () => { if (location.hash !== lastKey) window.scrollTo(0, 0); lastKey = location.hash; render(); });
window.addEventListener("crm:render", render);
/* LIVE: প্রতি ৫ মিনিটে নতুন ডেটা নিজে থেকে আসে — হালকা রিলোড (activity লগ বাদ), ট্যাব লুকানো থাকলে নয়।
   ট্যাবে ফিরে এলে ৫ মিনিটের বেশি পুরোনো হলে সাথে সাথে আসে। সব কিছু এখনই চাইলে উপরের ↻ Refresh। (v1.2: Supabase-এর ডেটা খরচ কমাতে) */
let lastSync = Date.now();
async function autoSync() {
  const typing = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  /* অন্য ট্যাবে কাজ করার সময়: শুধু EMGS-এর খবরটুকু দেখে (খুব ছোট), যাতে browser alert সাথে সাথে আসে */
  if (S.me && document.hidden && "Notification" in window && Notification.permission === "granted") { try { await S.loadEmgsNews(); bellCount(); pushAlerts(); } catch (ex) {} return; }
  if (!S.me || document.hidden || document.querySelector(".modal-bg") || typing) return;
  try { await S.reload(true); lastSync = Date.now(); render(); pushAlerts(); } catch (ex) { console.warn("sync failed", ex); }
}
/* v1.9: এক জায়গায় login — প্রতি ২০ সেকেন্ডে দেখে, অন্য কোথাও login হলে এখানে logout */
async function kickWatch() { if (!S.me) return; try { if (await S.kickCheck()) { document.querySelectorAll(".modal-bg").forEach((m) => m.remove()); app.innerHTML = ""; loginView(KICKED); } } catch (e) {} }
setInterval(kickWatch, 20000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) kickWatch(); });
if (!S.LIVE) window.addEventListener("storage", (e) => { if (e.key && e.key.endsWith("sess")) kickWatch(); });
if (S.LIVE) {
  setInterval(autoSync, 300000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && Date.now() - lastSync > 300000) autoSync(); });
}

app.innerHTML = '<div class="login"><div class="bfs-ld w" role="status" aria-label="Loading"><img src="assets/bfs-logo-white-sm.png" alt=""><span class="bfs-ld-o"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 12c0-1.2-1.6-1.8-3-1.8h-5.2L9.5 1.5H7.2l2.6 8.7H5.2L3.2 7.6H1.5L2.7 12 1.5 16.4h1.7l2-2.6h4.6l-2.6 8.7h2.3l5.3-8.7H20c1.4 0 3-.6 3-1.8z"/></svg></span></div></div>';
S.init().then(() => { if (!S.me && S.pendingVerify) verifyView(S.pendingVerify); else if (!S.me && S.authError) loginView(S.authError); else start(); }).catch((ex) => { console.error(ex); loginView(ex.message); });
})();
