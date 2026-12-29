/* ===== Team work (Admin/CEO/Manager), missed follow-up alerts, website live chat, salary & commission ===== */
(() => {
const CRM = window.CRM, { S, K, lab } = CRM;
const { esc, $, today, addDays, daysTo, fmtD, fmtDT, money, sum, countBy, ic, pill, av, toast, go, rerender, modal, confirmBox, opts, formModal, table, on, exportXlsx, bars } = CRM.ui;
const active = (s) => !["lost", "departed"].includes(s.status);
const overdue = (s) => active(s) && !s.followup_off && s.next_followup && s.next_followup < today();
const inRange = (d, a, b) => { const x = String(d || "").slice(0, 10); return (!a || x >= a) && (!b || x <= b); };
const CONTACT = ["call", "whatsapp", "email", "meeting", "counselling"];

/* ---------- missed follow-ups: নিজের, আর (Admin/CEO/Manager হলে) পুরো টিমের ---------- */
CRM.missed = () => {
  const all = S.rows("students").filter(overdue), mine = all.filter((s) => s.counsellor_id === S.me.id || (s.team_ids || []).includes(S.me.id));
  const team = S.can.teamWatch() ? all : [], by = {};
  team.forEach((s) => { const k = s.counsellor_id || "none"; (by[k] = by[k] || []).push(s); });
  return { mine, team, by };
};
const whoList = (by) => Object.entries(by).sort((a, b) => b[1].length - a[1].length).map(([k, l]) => `${k === "none" ? "Unassigned" : esc(S.uname(k))} ${l.length}`).join(", ");
/* প্রতিটা পেজের উপরে লাল দাগ — বন্ধ করা যায় না; follow-up শেষ হলে নিজে থেকে চলে যায় */
CRM.alertBar = () => {
  const m = CRM.missed(), out = [];
  if (m.mine.length) out.push(`<a class="alertbar" href="#/students/followup">⚠️ <b>You missed ${m.mine.length} follow-up${m.mine.length > 1 ? "s" : ""}.</b> Call them now and write a note — this alert stays until they are done.</a>`);
  if (S.can.teamWatch() && m.team.length) out.push(`<a class="alertbar team" href="#/team">👥 <b>Team missed ${m.team.length} follow-up${m.team.length > 1 ? "s" : ""}</b> — ${whoList(m.by)} · Open Team work →</a>`);
  return out.join("");
};
/* লগইনের পর একবার পপআপ + ব্রাউজার নোটিফিকেশন */
CRM.missedPopup = () => {
  const m = CRM.missed(), key = "bfs-missed-" + S.me.id + today();
  if ((!m.mine.length && !m.team.length) || sessionStorage.getItem(key)) return;
  sessionStorage.setItem(key, "1");
  const row = (s) => `<a class="rem red" href="#/student/${s.id}" data-close><span class="dot"></span><span><b>${esc(s.name)}</b> <span class="muted">${esc(s.sid)} · ${esc(S.uname(s.counsellor_id))}</span></span><small>${-daysTo(s.next_followup)}d late</small></a>`;
  const md = modal("⚠️ Missed follow-ups", `${m.mine.length ? `<h4>Yours (${m.mine.length})</h4>${m.mine.slice(0, 8).map(row).join("")}` : ""}
    ${m.team.length ? `<h4 style="margin-top:12px">Whole team (${m.team.length})</h4><p class="muted mini">${whoList(m.by)}</p>${m.team.filter((s) => !m.mine.includes(s)).slice(0, 8).map(row).join("")}` : ""}
    <div class="modal-f">${S.can.teamWatch() ? `<a class="btn btn-line" href="#/team" data-close>Team work</a>` : ""}<a class="btn btn-primary" href="#/students/followup" data-close>Open follow-ups</a></div>`, { wide: true });
  md.body.onclick = (e) => { if (e.target.closest("[data-close]")) md.close(); };
  if ("Notification" in window && Notification.permission === "granted") new Notification("BFS CRM — missed follow-ups", { body: [m.mine.length && `You: ${m.mine.length}`, m.team.length && `Team: ${m.team.length}`].filter(Boolean).join(" · "), icon: "assets/bfs-logo.png" });
};

/* ---------- Team work: কে কী করল, কে follow-up মিস করল, কী অর্জন হলো ---------- */
const TF = { range: "30", from: "", to: "" };
const span = () => (TF.range === "custom" ? [TF.from, TF.to] : TF.range === "today" ? [today(), today()] : TF.range === "all" ? ["", ""] : [addDays(-(+TF.range)), ""]);
function workOf(u, from, to) {
  const notes = S.rows("notes").filter((n) => n.created_by === u.id && inRange(n.created_at, from, to)), studs = S.rows("students");
  const mine = studs.filter((s) => s.counsellor_id === u.id), moves = notes.filter((n) => n.type === "status");
  const reach = (re) => S.rows("notes").filter((n) => n.type === "status" && re.test(n.text) && inRange(n.created_at, from, to) && (studs.find((s) => s.id === n.student_id) || {}).counsellor_id === u.id).length;
  const tasks = S.rows("tasks").filter((t) => (t.assignees || []).includes(u.id));
  return {
    id: u.id, u, students: mine.filter(active).length, missed: mine.filter(overdue),
    contacts: notes.filter((n) => CONTACT.includes(n.type)).length, notes: notes.filter((n) => n.type !== "status").length, moves: moves.length,
    leads: studs.filter((s) => s.created_by === u.id && inRange(s.created_at, from, to)).length,
    apps: S.rows("applications").filter((a) => a.created_by === u.id && inRange(a.created_at, from, to)).length,
    offers: reach(/→ Offer Received/), visas: reach(/→ Visa Approved/), departed: reach(/→ Departed/),
    tasksDone: tasks.filter((t) => t.status === "done" && inRange(t.done_at || t.created_at, from, to)).length, tasksLate: tasks.filter((t) => CRM.taskLate && CRM.taskLate(t)).length,
    money: S.can.finance() ? sum(S.rows("payments").filter((p) => p.created_by === u.id && inRange(p.date, from, to)), (p) => (p.refund ? -p.amount : p.amount)) : null,
    chats: S.rows("chats").filter((c) => (c.claimed || []).includes(u.id) && inRange(c.created_at, from, to)).length,
  };
}
CRM.views.team = (root, [uid]) => {
  if (!S.can.teamWatch()) { root.innerHTML = '<div class="empty">Team work is for the Admin / CEO and Managers.</div>'; return; }
  const [from, to] = span(), staff = S.users().filter((u) => u.active && u.role !== "admin" && u.role !== "pending"), rows = staff.map((u) => workOf(u, from, to));
  const m = CRM.missed(), top = (k) => rows.filter((r) => r[k] > 0).sort((a, b) => b[k] - a[k])[0];
  const best = [["visas", "Most visas approved"], ["contacts", "Most calls / meetings"], ["leads", "Most leads added"], ["tasksDone", "Most tasks done"]].map(([k, l]) => { const r = top(k); return r ? `<div class="stat ok">${av(r.u.name, "sm", r.u.photo)}<b>${r[k]}</b><span>${l}<br><small>${esc(r.u.name)}</small></span></div>` : ""; }).join("");
  root.innerHTML = `<div class="ph"><div><span class="kicker">Admin · CEO · Manager</span><h1>Team work</h1><p>What everyone did, what they achieved, and who missed follow-ups.</p></div>
    <div class="ph-act"><button class="btn btn-line" data-act="x">${ic("down")} Excel</button></div></div>
    ${CRM.ui.guide("team", ["প্রতিটা কর্মীর কাজ: কতজনকে ফোন/মিটিং করেছে, কত lead তুলেছে, কত application, কত ভিসা অনুমোদন, কত task শেষ।", "<b>Missed follow-ups</b> লাল দেখায় — নামে চাপলে কোন কোন student মিস হয়েছে আর তার সব কাজের ইতিহাস দেখা যায়।", "কেউ follow-up মিস করলে CRM-এর প্রতিটা পেজের উপরে লাল সতর্কবার্তা থাকে, যতক্ষণ না কাজটা হয়।"])}
    <div class="filters"><select data-ch="tf" data-k="range">${opts([["today", "Today"], ["7", "Last 7 days"], ["30", "Last 30 days"], ["90", "Last 90 days"], ["365", "Last 12 months"], ["all", "All time"], ["custom", "Pick dates…"]], TF.range)}</select>
      ${TF.range === "custom" ? `<label class="mini muted">From <input type="date" data-ch="tf" data-k="from" value="${TF.from}"></label><label class="mini muted">To <input type="date" data-ch="tf" data-k="to" value="${TF.to}"></label>` : ""}</div>
    <div class="stats"><div class="stat ${m.team.length ? "bad" : "ok"}">${ic("clock")}<b>${m.team.length}</b><span>Missed follow-ups now</span></div><div class="stat">${ic("users")}<b>${sum(rows, (r) => r.contacts)}</b><span>Calls / meetings logged</span></div><div class="stat">${ic("plus")}<b>${sum(rows, (r) => r.leads)}</b><span>Leads added</span></div><div class="stat">${ic("file")}<b>${sum(rows, (r) => r.apps)}</b><span>Applications</span></div><div class="stat ok">${ic("plane")}<b>${sum(rows, (r) => r.visas)}</b><span>Visas approved</span></div></div>
    ${best ? `<h3 style="margin:6px 0 8px">🏆 Achievements</h3><div class="stats">${best}</div>` : ""}
    <div class="card"><h3>Everyone's work</h3>${table([
      { label: "Employee", get: (r) => `<div class="cell-u">${av(r.u.name, "", r.u.photo)}<div><b>${esc(r.u.name)}</b><small>${esc(S.ROLES[r.u.role] || r.u.role)}${r.u.staff_code ? " · " + esc(r.u.staff_code) : ""}</small></div></div>` },
      { label: "Missed follow-ups", cls: "right", get: (r) => (r.missed.length ? `<b class="late">⚠ ${r.missed.length}</b>` : '<span class="muted">0</span>') },
      { label: "Active students", cls: "right", get: (r) => r.students }, { label: "Calls / meetings", cls: "right", get: (r) => r.contacts }, { label: "Notes", cls: "right", get: (r) => r.notes },
      { label: "Leads added", cls: "right", get: (r) => r.leads }, { label: "Applications", cls: "right", get: (r) => r.apps }, { label: "Offers", cls: "right", get: (r) => r.offers },
      { label: "Visa approved", cls: "right", get: (r) => (r.visas ? `<b style="color:var(--ok)">${r.visas}</b>` : 0) }, { label: "Tasks done", cls: "right", get: (r) => r.tasksDone + (r.tasksLate ? ` <small class="late">${r.tasksLate} late</small>` : "") },
      { label: "Chats taken", cls: "right", get: (r) => r.chats }, ...(S.can.finance() ? [{ label: "Money received", cls: "right", get: (r) => (r.money ? money(r.money) : "—") }] : []),
    ], rows.sort((a, b) => b.missed.length - a.missed.length || b.contacts - a.contacts), { act: "who" })}</div>
    <div id="who"></div>`;
  const who = (id) => {
    const r = rows.find((x) => x.id === id); if (!r) return;
    const acts = [...S.rows("notes").filter((n) => n.created_by === id && inRange(n.created_at, from, to)).map((n) => ({ at: n.created_at, t: `${n.type === "status" ? "Status" : lab(K.NOTE_TYPES, n.type)} — ${(S.get("students", n.student_id) || {}).name || ""}: ${String(n.text || "").slice(0, 120)}`, link: "#/student/" + n.student_id })),
      ...S.rows("tasks").filter((t) => (t.assignees || []).includes(id) && t.status === "done" && inRange(t.done_at, from, to)).map((t) => ({ at: t.done_at, t: "Task done — " + t.title, link: "#/tasks" })),
      ...S.rows("activity").filter((a) => a.created_by === id && inRange(a.created_at, from, to) && !["login", "logout"].includes(a.action)).map((a) => ({ at: a.created_at, t: `${a.action} ${a.entity || ""} ${a.detail || ""}`, link: "" }))].sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 60);
    $("#who", root).innerHTML = `<div class="card" style="margin-top:16px"><h3>${av(r.u.name, "sm", r.u.photo)} ${esc(r.u.name)} <span class="muted mini">${esc(S.ROLES[r.u.role] || "")}</span></h3>
      <div class="grid2"><div><h4>⚠ Missed follow-ups (${r.missed.length})</h4>${r.missed.map((s) => `<a class="rem red" href="#/student/${s.id}"><span class="dot"></span><span><b>${esc(s.name)}</b> <span class="muted">${esc(s.sid)} · ${lab(K.STATUS, s.status)}</span></span><small>${-daysTo(s.next_followup)}d late</small></a>`).join("") || '<p class="muted">None 🎉</p>'}</div>
      <div><h4>What they did (${acts.length})</h4>${S.can.logs() ? `<p class="muted mini">Activity log entries: last ${S.LOG_DAYS} days. Notes and tasks: the full period.</p>` : ""}${acts.map((a) => `<p class="mini" style="margin:4px 0"><span class="muted">${fmtDT(a.at)}</span> · ${a.link ? `<a href="${a.link}">${esc(a.t)}</a>` : esc(a.t)}</p>`).join("") || '<p class="muted">Nothing logged in this period.</p>'}</div></div></div>`;
    $("#who", root).scrollIntoView({ behavior: "smooth", block: "start" });
  };
  on(root, { "ch:tf": (el) => { TF[el.dataset.k] = el.value; rerender(); }, who: (el) => who(el.dataset.id),
    x: () => exportXlsx("team-work-" + today(), rows.map((r) => ({ Employee: r.u.name, Role: S.ROLES[r.u.role], "Missed follow-ups": r.missed.length, "Active students": r.students, "Calls / meetings": r.contacts, Notes: r.notes, "Leads added": r.leads, Applications: r.apps, Offers: r.offers, "Visa approved": r.visas, "Tasks done": r.tasksDone, "Chats taken": r.chats }))) });
  if (uid) who(uid);
};

/* ---------- Website live chat ---------- */
const seenKey = () => "bfs-chat-seen-" + (S.me ? S.me.id : "");
const seen = () => { try { return JSON.parse(localStorage.getItem(seenKey()) || "{}"); } catch (e) { return {}; } };
const markSeen = (c) => { const x = seen(); x[c.id] = c.last_at; try { localStorage.setItem(seenKey(), JSON.stringify(x)); } catch (e) {} };
const lastV = (c) => [...(c.msgs || [])].reverse().find((m) => m.w === "v");
CRM.chatUnread = () => S.rows("chats").filter((c) => (S.can.liveChat() || (c.claimed || []).includes(S.me.id)) && c.last_at && (seen()[c.id] || "") < c.last_at && lastV(c)).length;
const who2 = (m) => (m.w === "v" ? "Student" : m.w === "b" ? "Auto-reply" : m.w === "sys" ? "" : m.name || S.uname(m.by));
CRM.views.chat = (root, [id]) => {
  if (!S.can.liveChat()) { root.innerHTML = '<div class="empty">Live chat is for counsellors.</div>'; return; }
  const list = S.rows("chats").sort((a, b) => String(b.last_at).localeCompare(String(a.last_at))), c = id ? S.get("chats", id) : null, sn = seen();
  if (c) markSeen(c);
  const s = c && c.student_id ? S.get("students", c.student_id) : null, mine = c && (c.claimed || []).includes(S.me.id);
  root.innerHTML = `<div class="ph"><div><span class="kicker">Website</span><h1>Live chat</h1><p>Each new website chat is given to one counsellor at random (a returning student goes to their own counsellor). Others can see it and press <b>Join</b>. Whoever joins and convinces the student is added as a second counsellor; the chat counsellor stays on the student even if someone else becomes the main counsellor.</p></div></div>
    <div class="chatwrap"><div class="card chatlist">${list.map((x) => { const v = lastV(x), un = x.last_at && (sn[x.id] || "") < x.last_at && v; return `<a href="#/chat/${x.id}" class="chat-it ${x.id === id ? "on" : ""} ${un ? "un" : ""}">${av(x.name || "?", "sm")}<span><b>${esc(x.name || "Visitor")}</b><small>${esc(String(v ? v.t : "").slice(0, 60))}</small></span><span class="chat-r"><small>${fmtDT(x.last_at)}</small>${(x.claimed || []).length ? pill((x.claimed || []).map((u) => S.uname(u).split(" ")[0]).join(", "), "green") : pill("New — not taken", "red")}</span></a>`; }).join("") || '<div class="empty">No website chat yet.</div>'}</div>
    <div class="card chatbox">${c ? `<div class="chat-h"><div><b>${esc(c.name || "Visitor")}</b> ${s ? `<a class="mini" href="#/student/${s.id}">${esc(s.sid)} — open profile</a>` : ""}<br><small class="muted">${esc(c.page || "")} · started ${fmtDT(c.created_at)}</small></div>
        <span class="chat-act">${mine ? pill("You are on this chat", "green") : `<button class="btn btn-primary" data-act="claim">${(c.claimed || []).length ? "Join (become 2nd counsellor)" : "Assign to me"}</button>`}${S.canChatDelete() ? ` <button class="btn btn-line sm chat-del" data-act="delChat" title="Delete this chat (Admin / Manager / Operation Manager only)">${ic("trash")} Delete chat</button>` : ""}</span></div>
      <div class="chat-msgs" id="cm">${(c.msgs || []).map((m) => m.w === "sys" ? `<p class="chat-sys">${esc(m.t)} · ${fmtDT(m.at)}</p>` : `<div class="cmsg ${m.w}"><small>${esc(who2(m))} · ${fmtDT(m.at)}</small><p>${esc(m.t)}</p></div>`).join("")}</div>
      ${mine ? `<form class="chat-f" id="cf"><input id="ci" placeholder="Write a reply — the student sees it on the website" autocomplete="off" maxlength="2000"><button class="btn btn-primary">Send</button></form>` : '<p class="muted mini">Assign the chat to yourself to reply.</p>'}`
      : '<div class="empty">Choose a chat on the left.</div>'}</div></div>`;
  const cm = $("#cm", root); if (cm) cm.scrollTop = cm.scrollHeight;
  const cf = $("#cf", root); if (cf) cf.onsubmit = async (e) => { e.preventDefault(); const v = $("#ci", root).value; if (!v.trim()) return; try { await S.chatReply(c.id, v); rerender(); setTimeout(() => $("#ci") && $("#ci").focus(), 50); } catch (ex) { toast(ex.message, "bad"); } };
  on(root, { delChat: async () => { if (!(await confirmBox(`Delete the whole chat with ${c.name || "this visitor"} (${(c.msgs || []).length} messages)? This cannot be undone.`, "Yes, delete"))) return; try { await S.chatDelete(c.id); toast("Chat deleted", "ok"); go("#/chat"); } catch (ex) { toast(ex.message, "bad"); } },
    claim: async () => { try { await S.chatClaim(c.id); toast("This student is now yours" + ((c.claimed || []).length > 1 ? " (shared)" : ""), "ok"); rerender(); } catch (ex) { toast(ex.message, "bad"); } } });
};
/* নতুন চ্যাট এলে: শব্দ + ব্রাউজার নোটিফিকেশন (CRM খোলা থাকলে প্রতি ১৫ সেকেন্ডে দেখে) */
let lastCount = -1;
CRM.chatPoll = async () => {
  if (!S.me || !S.can.liveChat()) return;
  try { await S.refreshChats(); } catch (e) { return; }
  const n = CRM.chatUnread();
  if (lastCount >= 0 && n > lastCount) {
    try { const a = new (window.AudioContext || window.webkitAudioContext)(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.value = 0.08; o.connect(g); g.connect(a.destination); o.start(); setTimeout(() => { o.stop(); a.close(); }, 220); } catch (e) {}
    if ("Notification" in window && Notification.permission === "granted") new Notification("BFS CRM — website chat", { body: "A student is chatting on the website. Open Live chat to take them.", icon: "assets/bfs-logo.png" });
    toast("💬 New website chat message", "ok");
  }
  lastCount = n;
  const b = document.querySelector('#nav a[href="#/chat"] .cnt'), navA = document.querySelector('#nav a[href="#/chat"]');
  if (navA) { if (b) b.remove(); if (n) navA.insertAdjacentHTML("beforeend", `<span class="cnt">${n}</span>`); }
  if (/^#\/chat/.test(location.hash) && !document.querySelector("#ci:focus") && !document.querySelector(".modal-bg")) window.dispatchEvent(new Event("crm:render"));
};

/* ---------- বেতন ও কমিশন ---------- */
const payOf = (uid) => S.rows("payroll").find((p) => p.id === uid) || {};
const recs = (uid, kind) => S.rows("pay_records").filter((r) => r.staff_id === uid && r.kind === kind);
const months = (from) => { const out = [], d = new Date(); d.setDate(1); for (let i = 0; i < 12; i++) { const m = CRM.ui.ymd(d).slice(0, 7); if (from && m < String(from).slice(0, 7)) break; out.push(m); d.setMonth(d.getMonth() - 1); } return out; };
/* কর্মীর নিজের পাতা (এবং Admin/Accounts-এর দেখার জন্য একই কার্ড) */
CRM.payCard = (u, { admin } = {}) => {
  const p = payOf(u.id), sal = recs(u.id, "salary"), com = recs(u.id, "commission"), cs = S.commissionStudents(u.id);
  return `<div class="card"><h3>${admin ? esc(u.name) + " — " : ""}Salary &amp; commission <span class="muted mini">only you${admin ? " (the employee)" : ""}, the Admin / CEO and Accounts can see this</span></h3>
    <div class="stats"><div class="stat"><b>${fmtD(u.joined)}</b><span>Joined</span></div><div class="stat"><b>${p.salary != null ? money(p.salary) : "—"}</b><span>Monthly salary</span></div><div class="stat"><b>${p.commission != null ? money(p.commission) : "—"}</b><span>Commission per student</span></div>
      <div class="stat ok"><b>${money(sum(com, (r) => r.amount))}</b><span>Commission paid (${com.length})</span></div><div class="stat ${cs.filter((s) => !com.some((r) => r.student_id === s.id)).length ? "bad" : ""}"><b>${cs.filter((s) => !com.some((r) => r.student_id === s.id)).length}</b><span>Commission not paid yet</span></div></div>
    <div class="grid2"><div><h4>Salary by month</h4>${table([{ label: "Month", get: (m) => esc(m.m) }, { label: "Status", get: (m) => (m.r ? pill("Paid " + money(m.r.amount), "green") : m.m === today().slice(0, 7) ? pill("This month", "amber") : pill("Not paid", "red")) }, { label: "", cls: "right", get: (m) => (m.r ? `<small>${fmtD(m.r.paid_on)}${m.r.method ? " · " + esc(m.r.method) : ""}</small>` : admin && S.can.payroll() ? `<button class="btn btn-primary sm" data-act="paySal" data-u="${u.id}" data-m="${m.m}">Mark paid</button>` : "") }],
      months(u.joined).map((m) => ({ id: m, m, r: sal.find((r) => r.month === m) })), { stat: true, empty: "No months yet." })}</div>
    <div><h4>Commission by student</h4><p class="muted mini" style="margin:0 0 6px">Earned when your student's visa is approved or the student has gone abroad.</p>${table([{ label: "Student", get: (s) => `<b>${esc(s.name)}</b><small class="mono">${esc(s.sid)} · ${lab(K.STATUS, s.status)}</small>` }, { label: "Status", get: (s) => { const r = com.find((x) => x.student_id === s.id); return r ? pill("Paid " + money(r.amount), "green") : pill("Not paid", "red"); } },
      { label: "", cls: "right", get: (s) => { const r = com.find((x) => x.student_id === s.id); return r ? `<small>${fmtD(r.paid_on)}</small>` : admin && S.can.payroll() ? `<button class="btn btn-primary sm" data-act="payCom" data-u="${u.id}" data-s="${s.id}">Mark paid</button>` : ""; } }], cs, { stat: true, empty: "No student has reached visa approval yet." })}</div></div></div>`;
};
CRM.payActs = () => ({
  paySal: (el) => { const u = S.users().find((x) => x.id === el.dataset.u), p = payOf(u.id); formModal({ title: `Salary ${el.dataset.m} — ${u.name}`, fields: [{ k: "amount", label: "Amount paid", type: "number", required: true, def: p.salary || "" }, { k: "paid_on", label: "Paid on", type: "date", def: today(), required: true }, { k: "method", label: "Method", type: "select", options: K.METHODS }, { k: "note", label: "Note", full: true }],
    onSave: async (d) => { if (!(d.amount > 0)) throw new Error("Amount must be more than 0"); await S.payStaff({ ...d, staff_id: u.id, kind: "salary", month: el.dataset.m }); toast("Salary marked paid", "ok"); } }); },
  payCom: (el) => { const u = S.users().find((x) => x.id === el.dataset.u), p = payOf(u.id), s = S.get("students", el.dataset.s); formModal({ title: `Commission — ${s.name} (${u.name})`, fields: [{ k: "amount", label: "Amount paid", type: "number", required: true, def: p.commission || "" }, { k: "paid_on", label: "Paid on", type: "date", def: today(), required: true }, { k: "method", label: "Method", type: "select", options: K.METHODS }, { k: "note", label: "Note", full: true }],
    onSave: async (d) => { if (!(d.amount > 0)) throw new Error("Amount must be more than 0"); await S.payStaff({ ...d, staff_id: u.id, kind: "commission", student_id: s.id }); toast("Commission marked paid", "ok"); } }); },
  setPay: (el) => { const u = S.users().find((x) => x.id === el.dataset.u), p = payOf(u.id); formModal({ title: "Salary & commission — " + u.name, values: p, fields: [{ k: "salary", label: "Monthly salary (৳)", type: "number" }, { k: "commission", label: "Commission per student (৳)", type: "number", hint: "Paid when the student's visa is approved / the student goes abroad" }],
    onSave: async (d) => { await S.setPay(u.id, d); toast("Saved", "ok"); } }); },
});
/* Admin/CEO + Accounts: সবার বেতন-কমিশন এক জায়গায় */
CRM.payrollTab = (root, pick) => {
  const staff = S.users().filter((u) => u.active && u.role !== "pending"), m = today().slice(0, 7);
  const list = staff.map((u) => { const p = payOf(u.id), cs = S.commissionStudents(u.id), com = recs(u.id, "commission"); return { id: u.id, u, p, paid: recs(u.id, "salary").find((r) => r.month === m), due: cs.filter((s) => !com.some((r) => r.student_id === s.id)).length }; });
  return `<div class="card"><p class="muted">Only the Admin / CEO, Accounts and the employee themselves can see these numbers. Click a person to see month-by-month salary and commission per student.</p>${table([
    { label: "Employee", get: (r) => `<div class="cell-u">${av(r.u.name, "", r.u.photo)}<div><b>${esc(r.u.name)}</b><small>${esc(S.ROLES[r.u.role] || "")} · joined ${fmtD(r.u.joined)}</small></div></div>` },
    { label: "Salary", cls: "right", get: (r) => (r.p.salary != null ? money(r.p.salary) : "—") }, { label: "Commission / student", cls: "right", get: (r) => (r.p.commission != null ? money(r.p.commission) : "—") },
    { label: `Salary ${m}`, get: (r) => (r.paid ? pill("Paid", "green") : pill("Not paid", "red")) }, { label: "Commission due", cls: "right", get: (r) => (r.due ? `<b class="late">${r.due} students</b>` : "0") },
    { label: "", cls: "right", get: (r) => `<button class="btn btn-line sm" data-act="setPay" data-u="${r.id}">${ic("edit")} Set</button>` }], list, { act: "payWho" })}</div><div id="payWho">${pick ? CRM.payCard(S.users().find((u) => u.id === pick), { admin: true }) : ""}</div>`;
};
})();
