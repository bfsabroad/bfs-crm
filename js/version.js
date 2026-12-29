/* ===== Version তালিকা: কোন version-এ কী বদলেছে (সব staff দেখেন, মেনুর নিচে) =====
   নতুন কিছু live করলে সবার উপরে একটা লাইন যোগ করুন। পুরো কপি থাকে "ভার্সন" ফোল্ডারে, তাই যেকোনো আগের version-এ ফেরা যায়। */
(() => {
const { esc, modal } = CRM.ui;
const VERSIONS = [
  { v: "1.21", date: "29 Dec 2026", items: [["Website", "ইউনিভার্সিটির EMGS ফি মেলানোর সময় এগিয়ে সকাল ১১:৪০-এর কাছাকাছি আনা হয়েছে (আগে দুপুর ২টা থেকে ৩টায় হতো)।"]] },
  { v: "1.20", date: "29 Dec 2026", items: [["CRM + Website", "খোলার সময় সাদা BFS লোগো, মেরুন পেছনে, চারপাশে প্লেন ঘোরে।"]] },
  { v: "1.19", date: "29 Dec 2026", items: [
    ["CRM", "Activity log-এ শেষ ৫ দিন থাকে, পুরোনোগুলো নিজে থেকে Google Sheet-এ যায়।"],
    ["CRM", "EMGS progress এখন প্রতিদিন সকাল ১১:৪০-এ নিজে থেকে আসে (আগে ৮টায়)।"],
    ["CRM", "ছবি বদলানোর option শুধু CEO-র।"],
    ["CRM", "IELTS ইনভয়েসে নতুন নাম: IELTS Centre Bangladesh।"],
    ["CRM", "মেনুর নিচে version নম্বর, চাপলে এই তালিকা।"],
    ["Website", "\"আমাদের সম্পর্কে\" পাতায় CEO-র অংশ নতুন সাজে, আর সব পাতায় IELTS Centre Bangladesh।"]] },
  { v: "1.18", date: "29 Dec 2026", items: [
    ["CRM", "আগের চেয়ে দ্রুত খোলে: সব তালিকা একসাথে আসে, Activity log আসে পরে।"],
    ["CRM", "অন্য জায়গায় login থাকা অবস্থায় নতুন জায়গায় login করলে আর খালি দেখায় না।"],
    ["Website", "\"আমাদের সম্পর্কে\" পাতায় শুধু CEO।"]] },
  { v: "1.17", date: "29 Dec 2026", items: [["CRM + Website", "খোলার সময় BFS লোগো ঘিরে প্লেন ঘোরে।"]] },
  { v: "1.16", date: "28 Dec 2026", items: [
    ["CRM", "Daily progress-এ IELTS ভর্তি আর টাকা লেখা যায়।"],
    ["Website", "লাইভ চ্যাটের দুইটা ভুল উত্তর ঠিক: work permission আর Diploma-র IELTS।"]] },
  { v: "1.14", date: "25 Dec 2026", items: [["CRM", "Visa only (not student) client আর English course admission।"]] },
  { v: "1.13", date: "25 Dec 2026", items: [["CRM", "নিজের notification, নাম দিয়ে student খোঁজা, Visa progress, follow-up বন্ধ বা চালু।"]] },
];
const KEY = "bfscrm-seen-version", seen = () => { try { return localStorage.getItem(KEY); } catch (e) { return VERSIONS[0].v; } };
CRM.versionTag = () => `<button type="button" class="ver" id="verB">Version ${esc(VERSIONS[0].v)} · ${esc(VERSIONS[0].date)}${seen() === VERSIONS[0].v ? "" : ' <i>New</i>'}</button>`;
CRM.showVersions = () => {
  try { localStorage.setItem(KEY, VERSIONS[0].v); } catch (e) {}
  const dot = document.querySelector("#verB i"); if (dot) dot.remove();
  modal("What's new", `<ol class="vers">${VERSIONS.map((x, i) => `<li><h4>Version ${esc(x.v)} <small>${esc(x.date)}</small>${i ? "" : '<span class="pill">Now</span>'}</h4><ul>${x.items.map(([w, t]) => `<li><b>${esc(w)}:</b> ${esc(t)}</li>`).join("")}</ul></li>`).join("")}</ol>
    <p class="muted mini">কোনো সমস্যা হলে Admin-কে version নম্বরটা বলুন। আগের version-এর পুরো কপি রাখা আছে, দরকার হলে ফেরা যায়।</p>`);
};
})();
