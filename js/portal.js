/* ===== Student portal — ওয়েবসাইটের মতো মেনু, বাংলা / English, student নিজের ID + PIN দিয়ে নিজের ফাইলের অবস্থা দেখে। প্রতি ১ মিনিটে নিজে আপডেট হয় ===== */
(() => {
const CRM = window.CRM, { S, K, tone } = CRM;
const { esc, $, money, pill, daysTo } = CRM.ui;
const root = document.getElementById("sp"), C = window.CRM_CONFIG || {}, KEY = "bfs-portal";
/* v1.2: ওয়েবসাইটের "Student portal" পাতার (dashboard.html) ভেতরে বসানো অবস্থা — মেনু/লগইন ছাড়া, এক পাতায় */
const EMBED = new URLSearchParams(location.search).get("embed") === "1";
const okOrigin = (o) => o === location.origin || (C.websiteUrl && (() => { try { return new URL(C.websiteUrl).origin === o; } catch (e) { return false; } })());
const tell = (msg) => { if (EMBED && window.parent !== window) window.parent.postMessage(Object.assign({ bfs: "portal" }, msg), "*"); };
if (EMBED) {
  document.body.classList.add("embed");
  const sendH = () => tell({ h: Math.ceil(document.documentElement.scrollHeight) });
  if ("ResizeObserver" in window) new ResizeObserver(sendH).observe(document.body); setInterval(sendH, 1500);
}
let LANG = (() => { const q = new URLSearchParams(location.search).get("lang"); if (q === "en" || q === "bn") return q; try { return JSON.parse(localStorage.getItem("bfs_lang") || '"bn"'); } catch (e) { return "bn"; } })();
const bn = () => LANG === "bn";
/* [বাংলা, English] */
const T = {
  title: ["আপনার ফাইলের অবস্থা দেখুন", "See the status of your file"], sub: ["আবেদন, ভিসা, কাগজপত্র ও পেমেন্ট — সব এক জায়গায়।", "Applications, visa, documents and payments — all in one place."],
  idLabel: ["মোবাইল নাম্বার বা Student ID", "Mobile number or Student ID"], pinLabel: ["PIN (৬ সংখ্যা)", "PIN (6 digits)"], see: ["দেখুন", "Open"],
  forgot: ["PIN ভুলে গেছেন?", "Forgot your PIN?"], forgotS: ["নিজের মোবাইলে কোড নিয়ে নতুন PIN নিন", "get a code on your own mobile and a new PIN"],
  locked: ["অনেকবার ভুল PIN দেওয়া হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।", "Too many wrong PINs. Try again in 15 minutes."], conn: ["সংযোগে সমস্যা হচ্ছে। একটু পরে আবার চেষ্টা করুন।", "Connection problem. Please try again shortly."],
  wrong: ["নাম্বার/ID বা PIN মিলছে না।", "The number/ID or PIN does not match."],
  phone: ["আপনার মোবাইল নাম্বার (যেটা অফিসে দিয়েছেন)", "Your mobile number (the one you gave the office)"], send: ["কোড পাঠান", "Send code"], code: ["৬ সংখ্যার কোড", "6-digit code"], newPin: ["নতুন PIN নিন", "Get a new PIN"],
  sent: ["নাম্বারটা আমাদের কাছে থাকলে SMS-এ কোড গেছে (১০ মিনিট চলবে)।", "If we have this number, a code has been sent by SMS (valid for 10 minutes)."], demo: ["DEMO — SMS যায় না। কোড:", "DEMO — no SMS is sent. Code:"],
  yourPin: ["আপনার নতুন PIN", "Your new PIN"], keep: ["PIN কাউকে দেবেন না।", "Do not share your PIN."], back: ["← ফিরে যান", "← Back"],
  logout: ["Log out", "Log out"], menu: ["মেনু", "Menu"],
  nHome: ["হোম", "Home"], nUnis: ["ইউনিভার্সিটি", "Universities"], nElig: ["Eligibility", "Eligibility"], nAbout: ["আমাদের সম্পর্কে", "About us"], nBook: ["ফ্রি অফিস ভিজিট", "Book free visit"],
  tOver: ["আমার ফাইল", "My file"], tDocs: ["কাগজপত্র", "Documents"], tApps: ["আবেদন", "Applications"], tVisa: ["ভিসা / EMGS", "Visa / EMGS"], tPay: ["পেমেন্ট", "Payments"], tClass: ["ক্লাস", "Classes"],
  now: ["বর্তমান অবস্থা", "Current status"], journey: ["আপনার যাত্রাপথ", "Your journey"], todo: ["এখন আপনার করণীয়", "What you need to do now"], todoOk: ["✓ আপাতত আপনার কিছু করার নেই — আমরা আপনার ফাইল নিয়ে কাজ করছি।", "✓ Nothing to do right now — we are working on your file."],
  yourC: ["আপনার counsellor", "Your counsellor"], noC: ["শীঘ্রই একজন counsellor আপনার দায়িত্ব নেবেন", "A counsellor will be assigned to you soon"], staffId: ["Staff ID", "Staff ID"],
  docsGot: ["কাগজ জমা", "Documents in"], due: ["বাকি টাকা", "Amount due"], allPaid: ["সব টাকা পরিশোধ", "All paid"], appsN: ["বিশ্ববিদ্যালয়ে আবেদন", "University applications"], visa: ["ভিসা", "Visa"],
  missDocs: ["{n}টা কাগজ এখনো দেননি", "{n} documents still missing"], giveFile: ["ফাইল দিন", "Upload"], payDue: ["বাকি টাকা {m}", "Amount due {m}"], payHow: ["অফিসে বা counsellor-এর দেওয়া মাধ্যমে জমা দিন", "Pay at the office or the way your counsellor tells you"], view: ["দেখুন", "View"],
  passTodo: ["পাসপোর্ট নাম্বার দিন", "Add your passport number"], passWhy: ["EMGS-এর অগ্রগতি দেখতে লাগবে", "Needed to see your EMGS progress"], give: ["দিন", "Add"], daysLeft: ["{n} দিন বাকি", "{n} days left"], today: ["আজ!", "Today!"],
  hwDue: ["জমা {d}", "due {d}"],
  docsT: ["কাগজপত্র", "Documents"], docsN: ["{a} / {b} জমা হয়েছে", "{a} / {b} submitted"], docsHelp: ["নিজেই ফাইল দিতে পারবেন — PDF, JPG বা PNG, সর্বোচ্চ {m} MB। মোবাইলে কাগজের ছবি তুলেও দেওয়া যায়।", "You can upload yourself — PDF, JPG or PNG, up to {m} MB. A phone photo of the paper is fine."],
  dPend: ["এখনো দেননি", "Not given yet"], dUp: ["জমা হয়েছে · যাচাই চলছে", "Submitted · being checked"], dOk: ["যাচাই সম্পন্ন ✓", "Verified ✓"], dBad: ["আবার দিন", "Please upload again"], again: ["আবার দিন", "Upload again"],
  uploading: ["তোলা হচ্ছে…", "Uploading…"], upOk: ["ফাইল জমা হয়েছে ✓ আমাদের অফিস যাচাই করবে", "File received ✓ our office will check it"], lockedUp: ["অনেকবার ভুল PIN — ১৫ মিনিট পরে চেষ্টা করুন", "Too many wrong PINs — try again in 15 minutes"],
  appsT: ["বিশ্ববিদ্যালয়ে আবেদন", "University applications"], noApps: ["এখনো কোনো আবেদন জমা হয়নি — আপনার counsellor জানাবেন।", "No application yet — your counsellor will let you know."],
  visaT: ["ভিসা", "Visa"], vDates: ["তারিখ ঠিক হলে এখানে দেখা যাবে।", "Dates will appear here once they are set."], vSub: ["জমার তারিখ", "Submitted"], vDec: ["সিদ্ধান্ত", "Decision"],
  payT: ["পেমেন্ট", "Payments"], total: ["মোট", "Total"], paid: ["পরিশোধ করা হয়েছে", "Paid"], left: ["বাকি", "Due"], noneLeft: ["কিছু বাকি নেই ✓", "Nothing due ✓"], noPay: ["এখনো কোনো invoice হয়নি।", "No invoice yet."],
  tProf: ["আমার তথ্য", "My details"], profT: ["আমার তথ্য", "My details"], profHelp: ["নিজের তথ্য এখানে দিন বা ঠিক করুন — সেভ করলে সাথে সাথে আপনার counsellor CRM-এ দেখতে পাবেন। নাম বা মোবাইল নাম্বার ভুল হলে counsellor-কে বলুন।", "Fill in or correct your details here — when you save, your counsellor sees them in the CRM at once. If your name or mobile number is wrong, tell your counsellor."],
  sPers: ["ব্যক্তিগত", "Personal"], sPass: ["পাসপোর্ট", "Passport"], sEdu: ["পড়াশোনা", "Education"], sPref: ["পছন্দ", "Preference"],
  fName: ["পুরো নাম", "Full name"], fPhone: ["মোবাইল", "Mobile"], fEmail: ["ইমেইল", "Email"], fWa: ["WhatsApp নাম্বার", "WhatsApp number"], fDob: ["জন্ম তারিখ", "Date of birth"], fGen: ["লিঙ্গ", "Gender"], fNat: ["জাতীয়তা", "Nationality"],
  fPre: ["বর্তমান ঠিকানা", "Present address"], fPer: ["স্থায়ী ঠিকানা", "Permanent address"], fPno: ["পাসপোর্ট নাম্বার", "Passport number"], fPex: ["পাসপোর্টের মেয়াদ শেষ", "Passport expiry"],
  fSsc: ["SSC ফলাফল (GPA)", "SSC result (GPA)"], fHsc: ["HSC ফলাফল (GPA)", "HSC result (GPA)"], fBach: ["Bachelor ফলাফল (CGPA)", "Bachelor result (CGPA)"], fMas: ["Masters ফলাফল (CGPA)", "Masters result (CGPA)"], fGap: ["পড়াশোনায় বিরতি (Study gap)", "Study gap"],
  fTest: ["ইংরেজি টেস্ট", "English test"], fScore: ["টেস্ট স্কোর", "Test score"], fCty: ["দেশ", "Country"], fLvl: ["কোন লেভেলে পড়বেন", "Study level"], fSub: ["বিষয়", "Subject"], fInt: ["কবে শুরু (Intake)", "Intake"], fBud: ["বাজেট (প্রথম বছর)", "Budget (first year)"],
  pick: ["বাছাই করুন", "Choose"], profSaved: ["আপনার তথ্য সেভ হয়েছে ✓ counsellor দেখতে পাবেন", "Your details are saved ✓ your counsellor can see them"], profErr: ["সেভ হয়নি: {m}", "Not saved: {m}"],
  eEmail: ["ইমেইল ঠিক নেই", "The email is not valid"], ePass: ["পাসপোর্ট নাম্বার ঠিক নেই (যেমন A01234567)", "Passport number is not valid (e.g. A01234567)"], eDob: ["জন্ম তারিখ ঠিক নেই", "Date of birth is not valid"],
  profMiss: ["আপনার তথ্য অসম্পূর্ণ ({n}টা ঘর খালি)", "Your details are incomplete ({n} empty)"], profMissS: ["পাসপোর্ট, পড়াশোনা আর ঠিকানা দিন", "Add passport, education and address"], fill: ["পূরণ করুন", "Fill in"],
  invT: ["Invoice", "Invoice"], rmNote: ["সব টাকার হিসাব রিংগিতে (RM)।", "All amounts are in Malaysian Ringgit (RM)."],
  tripT: ["যাত্রা", "Travel"], date: ["তারিখ", "Date"], flight: ["ফ্লাইট", "Flight"],
  emgsT: ["EMGS (মালয়েশিয়ার ভিসা)", "EMGS (Malaysia visa)"], emgsProg: ["EMGS অগ্রগতি", "EMGS progress"], tAssets: ["IELTS materials", "IELTS materials"], assetHelp: ["Free গুলো এখনই নামাতে পারবেন। 🔒 গুলো paid — counsellor বা অফিসে টাকা দিলে এখানে খুলে যাবে।", "Free ones can be downloaded now. 🔒 ones are paid — pay your counsellor or the office and they unlock here."], assetGet: ["নামান / দেখুন", "Open"], assetPay: ["টাকা দিলে খুলবে", "Unlocks after payment"], yday: ["গতকাল", "Yesterday"], tday: ["আজ", "Today"], feePaid: ["ফি জমা হয়েছে ✓", "Fee paid ✓"], emgsFee: ["EMGS / ভিসা ফি", "EMGS / visa fee"],
  emgsWait: ["EMGS ফি জমা হলে এখানে আপনার EMGS অগ্রগতি দেখা যাবে।", "Your EMGS progress will show here once the EMGS fee is paid."], emgsPass: ["EMGS-এ আপনার অগ্রগতি দেখতে পাসপোর্ট নাম্বার দিন:", "Add your passport number to see your EMGS progress:"],
  save: ["সেভ করুন", "Save"], emgsHidden: ["আপনার EMGS প্রসেসিং চলছে। কোনো আপডেট এলে আপনার counsellor সরাসরি জানাবেন।", "Your EMGS processing is going on. Your counsellor will tell you about any update."],
  emgsNotYet: ["EMGS-এ এখনো আপনার আবেদন দেখা যাচ্ছে না — university আবেদন জমা দিলে এখানে % আসবে।", "Your application is not on EMGS yet — the % appears once the university submits it."], emgsSoon: ["আপনার counsellor EMGS-এ আবেদন জমা দিলে অগ্রগতি এখানে আসবে।", "Progress appears here once your counsellor submits to EMGS."],
  lastSeen: ["EMGS থেকে শেষ দেখা: {d}", "Last checked on EMGS: {d}"], passNo: ["পাসপোর্ট নাম্বার", "Passport number"], emgsSub: ["EMGS-এ জমা", "Submitted to EMGS"],
  emgsGo: ["EMGS-এ নিজে দেখুন ↗", "Check on EMGS yourself ↗"], emgsHow: ["বোতাম চাপলে পাসপোর্ট নাম্বার কপি হয়ে EMGS-এর পেজ খুলবে। সেখানে Passport number ঘরে paste করুন, Nationality-তে Bangladesh বাছুন, শর্তে টিক দিয়ে Search চাপুন।", "The button copies your passport number and opens the EMGS page. Paste it in Passport number, choose Bangladesh as Nationality, tick the terms and press Search."],
  copied: ["পাসপোর্ট নাম্বার কপি হয়েছে — EMGS পেজে paste করুন", "Passport number copied — paste it on the EMGS page"], passSaved: ["পাসপোর্ট নাম্বার সেভ হয়েছে ✓", "Passport number saved ✓"],
  classDays: ["ক্লাসের দিন", "Class days"], time: ["সময়", "Time"], room: ["রুম", "Room"], teacher: ["টিচার", "Teacher"], course: ["কোর্স", "Course"], joinClass: ["🎥 অনলাইন ক্লাসে যোগ দিন", "🎥 Join the online class"],
  attend: ["উপস্থিতি", "Attendance"], attendS: ["{c}টা ক্লাসের মধ্যে {p}টায় উপস্থিত ({x}%)", "Present in {p} of {c} classes ({x}%)"], absent: ["অনুপস্থিত", "Absent"], results: ["টেস্টের ফলাফল", "Test results"], hw: ["Homework ও নোটিশ", "Homework & notices"], openLink: ["লিংক খুলুন ↗", "Open link ↗"],
  foot: ["প্রতি মিনিটে নিজে থেকে আপডেট হয় · সর্বশেষ {t}", "Updates by itself every minute · last {t}"],
  guide: [["উপরের মেনুতে <b>আমার ফাইল, কাগজপত্র, আবেদন, ভিসা/EMGS, পেমেন্ট</b> — যেটা দেখতে চান সেটায় চাপুন। ওয়েবসাইটের পেজগুলোও একই মেনুতে আছে।", "<b>কাগজপত্র</b>-এ যেটা বাকি তার পাশে <b>ফাইল দিন</b> চাপুন। অফিস যাচাই করলে “যাচাই সম্পন্ন ✓” দেখাবে।", "কোনো প্রশ্ন থাকলে আপনার counsellor-কে Call বা WhatsApp করুন।"],
          ["Use the menu at the top — <b>My file, Documents, Applications, Visa/EMGS, Payments</b>. The website pages are in the same menu.", "In <b>Documents</b>, press <b>Upload</b> next to anything missing. When the office checks it you will see “Verified ✓”.", "Any question? Call or WhatsApp your counsellor."]],
};
const t = (k, v = {}) => { const x = T[k]; let s = x ? x[bn() ? 0 : 1] : k; Object.entries(v).forEach(([a, b]) => (s = s.split("{" + a + "}").join(b))); return s; };
const BNDIG = "০১২৩৪৫৬৭৮৯", n = (x) => (bn() ? String(x).replace(/\d/g, (d) => BNDIG[d]) : String(x));
const fmtD = (d) => (d ? new Date(String(d).length <= 10 ? d + "T00:00" : d).toLocaleDateString(bn() ? "bn-BD" : "en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—");
const STEPS = [["new", "যোগাযোগ শুরু", "First contact"], ["counselled", "কাউন্সেলিং সম্পন্ন", "Counselling done"], ["docs_pending", "কাগজপত্র জমা", "Documents"], ["applied", "বিশ্ববিদ্যালয়ে আবেদন জমা", "Applied to university"], ["offer", "Offer Letter পাওয়া গেছে", "Offer letter received"], ["visa", "ভিসা প্রসেসিং", "Visa processing"], ["visa_approved", "ভিসা অনুমোদিত", "Visa approved"], ["departed", "বিদেশে যাত্রা", "Travelled abroad"]];
const NOW = { new: ["👋", "আমরা আপনার তথ্য পেয়েছি", "শীঘ্রই আপনার counsellor যোগাযোগ করবেন।", "We have your details", "Your counsellor will contact you soon."], contacted: ["📞", "আপনার সাথে যোগাযোগ হয়েছে", "পরের ধাপ: অফিসে এসে বা ফোনে কাউন্সেলিং।", "We have talked to you", "Next: counselling at the office or by phone."],
  counselled: ["🎓", "কাউন্সেলিং সম্পন্ন", "পরের ধাপ: প্রয়োজনীয় কাগজপত্র জমা দিন।", "Counselling done", "Next: submit the documents we need."], docs_pending: ["📄", "কাগজপত্র জমা চলছে", "নিচের তালিকায় যেগুলো বাকি সেগুলো দ্রুত দিন।", "Collecting documents", "Please give the missing ones in the list below."],
  applied: ["📨", "বিশ্ববিদ্যালয়ে আবেদন জমা হয়েছে", "এখন বিশ্ববিদ্যালয়ের উত্তরের অপেক্ষা।", "Applied to the university", "Now waiting for the university's answer."], offer: ["🎉", "Offer Letter পাওয়া গেছে", "পরের ধাপ: tuition deposit ও ভিসার কাগজ।", "Offer letter received", "Next: tuition deposit and visa papers."],
  visa: ["🛂", "ভিসা প্রসেসিং চলছে", "নিচে আপনার ভিসার তারিখগুলো দেখুন।", "Visa processing", "See your visa dates below."], visa_approved: ["✅", "অভিনন্দন! ভিসা অনুমোদিত", "পরের ধাপ: টিকিট ও যাত্রার প্রস্তুতি।", "Congratulations! Visa approved", "Next: ticket and travel preparation."],
  visa_rejected: ["⚠️", "ভিসা অনুমোদন হয়নি", "চিন্তা করবেন না — পরবর্তী করণীয় জানতে counsellor-এর সাথে কথা বলুন।", "Visa not approved", "Don't worry — talk to your counsellor about the next step."], departed: ["✈️", "আপনি বিদেশে পৌঁছেছেন", "শুভকামনা! যেকোনো প্রয়োজনে আমাদের জানান।", "You have arrived abroad", "Best wishes! Tell us if you need anything."],
  lost: ["📁", "আপনার ফাইলটি বন্ধ আছে", "আবার শুরু করতে চাইলে অফিসে যোগাযোগ করুন।", "Your file is closed", "Contact the office to start again."] };
const APP = { draft: ["প্রস্তুতি চলছে", "Being prepared"], submitted: ["জমা হয়েছে", "Submitted"], conditional: ["Conditional Offer", "Conditional offer"], unconditional: ["Unconditional Offer", "Unconditional offer"], deposit: ["Deposit দেওয়া হয়েছে", "Deposit paid"], cas: ["চূড়ান্ত কাগজ এসেছে", "Final papers issued"], rejected: ["গৃহীত হয়নি", "Not accepted"], withdrawn: ["প্রত্যাহার", "Withdrawn"] };
const VISA = { preparing: ["ফাইল প্রস্তুত হচ্ছে", "File being prepared"], submitted: ["জমা হয়েছে", "Submitted"], biometrics: ["Biometrics সম্পন্ন", "Biometrics done"], awaiting: ["সিদ্ধান্তের অপেক্ষায়", "Waiting for decision"], approved: ["অনুমোদিত", "Approved"], rejected: ["অনুমোদন হয়নি", "Not approved"], reapplying: ["আবার আবেদন চলছে", "Re-applying"] };
const L2 = (o, k) => (o[k] ? o[k][bn() ? 0 : 1] : k);
const site = (p) => (C.websiteUrl ? C.websiteUrl.replace(/\/+$/, "") + "/" + p : "../" + p) + (p.includes("?") ? "&" : "?") + "lang=" + LANG;
const setLang = (l) => { LANG = l; try { localStorage.setItem("bfs_lang", JSON.stringify(l)); } catch (e) {} document.documentElement.lang = l; if (last) show(last); else login(); };

/* ওয়েবসাইটের মতো উপরের মেনু: ওয়েবসাইটের পেজ + Student Portal */
function head(inner, inside) {
  if (EMBED) return "";
  const NAV = [["index.html", "nHome"], ["universities.html", "nUnis"], ["eligibility.html", "nElig"], ["about.html", "nAbout"]];
  return `<header class="sp-nav"><div class="sp-nav-in"><a class="sp-logo" href="${esc(site("index.html"))}"><img src="assets/bfs-logo.png" alt=""><span><b>Bright Future</b><small>by Sam</small></span></a>
      <nav class="sp-links" id="spLinks">${NAV.map(([h, k]) => `<a href="${esc(site(h))}">${t(k)}</a>`).join("")}<a class="on" href="student.html">Student Portal</a><a class="sp-book-m" href="${esc(site("visit.html"))}">${t("nBook")}</a></nav>
      <span class="sp-right"><button class="sp-lang" id="spLang" type="button">${bn() ? "EN" : "বাংলা"}</button><a class="btn btn-primary sm sp-book" href="${esc(site("visit.html"))}">${t("nBook")}</a>${inside ? `<button class="btn btn-line sm" id="spOut" type="button">${t("logout")}</button>` : ""}<button class="sp-burger" id="spBurger" type="button" aria-label="${t("menu")}">☰</button></span></div></header>
    <div class="sp-top"><div class="sp-in">${inner}</div></div>`;
}
const bindHead = () => { if (EMBED) return; $("#spLang").onclick = () => setLang(bn() ? "en" : "bn"); $("#spBurger").onclick = () => $("#spLinks").classList.toggle("open"); };
let timer, last = null;

function login(msg = "") {
  clearInterval(timer); last = null;
  if (EMBED) { root.innerHTML = ""; tell({ state: "none" }); return; }
  root.innerHTML = `${head(`<div class="sp-hello"><h1>${t("title")}</h1><p>${t("sub")}</p></div>`)}
    <div class="sp-login"><div class="card"><form id="spf"><label class="fld"><span>${t("idLabel")}</span><input id="spi" required placeholder="017XXXXXXXX / BFS1001" autocomplete="username"></label>
    <label class="fld"><span>${t("pinLabel")}</span><input id="spp" required inputmode="numeric" maxlength="6" type="password" autocomplete="current-password"></label><p class="err">${esc(msg)}</p><button class="btn btn-primary">${t("see")}</button>
    <p class="muted mini" style="margin:0;text-align:center"><a href="#" id="spForgot">${t("forgot")}</a> — ${t("forgotS")}</p></form></div></div>`;
  bindHead();
  $("#spf").onsubmit = async (e) => { e.preventDefault(); const b = e.target.querySelector("button"); b.disabled = true; await load($("#spi").value, $("#spp").value, true); b.disabled = false; };
  $("#spForgot").onclick = (e) => { e.preventDefault(); forgot(); };
}
/* PIN ভুলে গেলে: নিজের মোবাইলে OTP → নতুন PIN */
function forgot() {
  const box = $(".sp-login .card");
  box.innerHTML = `<form id="o1" class="sp-form"><label class="fld"><span>${t("phone")}</span><input id="oph" type="tel" required placeholder="01XXXXXXXXX" autocomplete="tel"></label><p class="err"></p><button class="btn btn-primary">${t("send")}</button></form>
    <form id="o2" class="sp-form" hidden><p class="muted" id="omsg"></p><label class="fld"><span>${t("code")}</span><input id="ocode" inputmode="numeric" maxlength="6" required autocomplete="one-time-code"></label><p class="err"></p><button class="btn btn-primary">${t("newPin")}</button></form>
    <p class="mini" style="text-align:center;margin:10px 0 0"><a href="#" id="oback">${t("back")}</a></p>`;
  $("#oback").onclick = (e) => { e.preventDefault(); login(); };
  $("#o1").onsubmit = async (e) => { e.preventDefault(); const b = e.target.querySelector("button"); b.disabled = true;
    try { const r = await S.otpRequest($("#oph").value, "student"); $("#o1").hidden = true; $("#o2").hidden = false; $("#omsg").innerHTML = r.demo ? `${t("demo")} <b class="mono">${r.demo}</b>` : t("sent"); $("#ocode").focus(); }
    catch (ex) { $("#o1 .err").textContent = ex.message; } b.disabled = false; };
  $("#o2").onsubmit = async (e) => { e.preventDefault(); const b = e.target.querySelector("button"); b.disabled = true;
    try { const r = await S.otpStudentReset($("#oph").value, $("#ocode").value);
      box.innerHTML = `<div style="text-align:center"><p class="muted" style="margin:0">${t("yourPin")}</p><p class="mono" style="font-size:2rem;font-weight:800;color:var(--primary);margin:6px 0">${esc(r.pin)}</p><p class="mini muted">Student ID: <b>${esc(r.sid)}</b> · ${t("keep")}</p><button class="btn btn-primary" id="ogo">${t("see")}</button></div>`;
      $("#ogo").onclick = () => load(r.sid, r.pin, true); }
    catch (ex) { $("#o2 .err").textContent = ex.message; b.disabled = false; } };
}
const DKEY = "bfs-portal-last";   /* v1.3.1: শেষ দেখা তথ্য এই ট্যাবে রাখা — পরের বার সাথে সাথে দেখায়, পেছনে টাটকা তথ্য আনে */
async function load(sid, pin, first) {
  let d;
  if (first && !last) { try { const c = JSON.parse(sessionStorage.getItem(DKEY) || "null"); if (c && c.k === sid + "|" + pin && c.d) { show(c.d); tell({ state: "ok" }); } } catch (e) {} }
  try { await READY; d = await S.portal(sid, pin); }
  catch (ex) { if (first || /locked/.test(ex.message)) login(/locked/.test(ex.message) ? t("locked") : t("conn")); return; }
  if (!d) return login(t("wrong"));
  sessionStorage.setItem(KEY, JSON.stringify([sid, pin]));
  try { sessionStorage.setItem(DKEY, JSON.stringify({ k: sid + "|" + pin, d })); } catch (e) {}
  show(d); tell({ state: "ok" });
  clearInterval(timer); timer = setInterval(() => { if (!document.hidden && !root.querySelector("label.busy")) load(sid, pin); }, 60000);
}
const POST = { homework: ["📝", "Homework", "amber"], notice: ["📢", ["নোটিশ", "Notice"], "blue"], material: ["📚", ["পড়ার জিনিস", "Reading"], "green"] };
const safeUrl = (u) => (/^https?:\/\//i.test(String(u || "")) ? String(u) : "");
function classCard(c) {
  const sc = CRM.scheme(c.course), pct = c.classes ? Math.round((c.present / c.classes) * 100) : null, link = safeUrl(c.link);
  const hw = c.posts.filter((p) => p.kind === "homework" && p.due && daysTo(p.due) >= 0), row = (k, v) => (v ? `<div class="sp-row"><span>${t(k)}</span><b>${esc(v)}</b></div>` : "");
  return `<div class="card sp-class"><span class="kicker">${esc(c.course || "Course")}</span><h3 style="margin-top:2px">${esc(c.batch || "")}</h3>
    ${row("classDays", c.schedule || "—")}${row("time", c.time || "—")}${row("room", c.room)}${row("teacher", c.teacher)}${c.start ? `<div class="sp-row"><span>${t("course")}</span><b>${fmtD(c.start)} → ${fmtD(c.end)}</b></div>` : ""}
    ${link ? `<p style="margin:12px 0 0"><a class="btn btn-primary" target="_blank" rel="noopener" href="${esc(link)}">${t("joinClass")}</a></p>` : ""}
    ${hw.length ? `<div class="note sp-due">⏰ ${hw.map((p) => `<b>${esc(p.title)}</b> — ${t("hwDue", { d: fmtD(p.due) })}`).join("<br>")}</div>` : ""}
    ${pct != null ? `<h4 style="margin:16px 0 6px">${t("attend")}</h4><div class="prog"><i style="width:${pct}%"></i></div><p class="mini muted" style="margin:6px 0 0">${t("attendS", { c: n(c.classes), p: n(c.present), x: n(pct) })}${c.absent.length ? ` · ${t("absent")}: ${c.absent.map(fmtD).join(", ")}` : ""}</p>` : ""}
    ${c.results.length ? `<h4 style="margin:16px 0 6px">${t("results")}</h4>${c.results.map((r) => `<div class="sp-row"><div><b>${esc(r.kind)}</b><small>${fmtD(r.date)} · ${sc.parts.map((p, i) => `${p} ${r[["l", "r", "w", "s"][i]]}`).join(" · ")}</small></div><b class="sp-band">${r.overall}</b></div>`).join("")}` : ""}
    ${c.posts.length ? `<h4 style="margin:16px 0 6px">${t("hw")}</h4>${c.posts.map((p) => { const k = POST[p.kind] || POST.notice, u = safeUrl(p.link), lab = Array.isArray(k[1]) ? k[1][bn() ? 0 : 1] : k[1]; return `<div class="sp-post"><div>${k[0]} <b>${esc(p.title)}</b> ${pill(lab, k[2])}${p.due ? ` <span class="mini">${t("hwDue", { d: fmtD(p.due) })}</span>` : ""}</div>${p.body ? `<p>${esc(p.body)}</p>` : ""}${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${t("openLink")}</a>` : ""}<small>${fmtD(p.at)}</small></div>`; }).join("")}` : ""}
  </div>`;
}
const EMGS_URL = "https://visa.educationmalaysia.gov.my/emgs/application/searchForm/";
function emgsCard(e, hist) {
  if (!e) return "";
  const fee = (e.uni && S.emgsOf(e.uni)) || null, rm = fee && fee.rm ? fee.rm : e.custom_rm;
  const feeRow = rm ? `<div class="sp-row"><span>${t("emgsFee")}${e.uni ? `<small>${esc(e.uni)}</small>` : ""}</span><b>RM ${Math.round(rm).toLocaleString("en-IN")}</b></div>` : "";
  if (!e.paid) return `<div class="card" id="sp-emgs"><h3>${t("emgsT")}</h3>${feeRow}<p class="muted" style="margin:8px 0 0">${t("emgsWait")}</p></div>`;
  if (!e.passport) return `<div class="card" id="sp-emgs"><h3>${t("emgsT")} ${pill(t("feePaid"), "green")}</h3><p style="margin:0 0 8px">${t("emgsPass")}</p>
    <form id="ppf" class="sp-pp"><input id="ppn" required placeholder="A01234567" maxlength="12" autocomplete="off" style="text-transform:uppercase"><button class="btn btn-primary sm">${t("save")}</button></form></div>`;
  if (e.show === false) return `<div class="card" id="sp-emgs"><h3>${t("emgsT")} ${pill(t("feePaid"), "green")}</h3><p style="margin:0">${t("emgsHidden")}</p></div>`;
  const pct = e.found === false ? null : e.percent == null ? null : Math.max(0, Math.min(100, +e.percent));
  return `<div class="card sp-emgs" id="sp-emgs"><h3>${t("emgsProg")} ${pill(t("feePaid"), "green")}</h3>
    ${pct != null ? `<div class="emgs-bar"><i style="width:${pct}%"></i></div><p style="margin:0 0 8px"><b style="font-size:20px">${n(pct)}%</b> ${e.note ? `· ${esc(e.note)}` : ""}</p>` : `<p class="muted" style="margin:0 0 8px">${e.found === false ? t("emgsNotYet") : e.note ? esc(e.note) : t("emgsSoon")}</p>`}
    ${pct != null ? ytBox(hist, pct) : ""}
    ${e.checked ? `<p class="mini muted" style="margin:-4px 0 8px">${t("lastSeen", { d: fmtD(e.checked) })}</p>` : ""}${feeRow}
    <div class="sp-row"><span>${t("passNo")}</span><b class="mono">${esc(e.passport)}</b></div><div class="sp-row"><span>Nationality</span><b>Bangladesh</b></div>
    ${e.submitted_on ? `<div class="sp-row"><span>${t("emgsSub")}</span><b>${fmtD(e.submitted_on)}</b></div>` : ""}
    <p style="margin:12px 0 0"><button class="btn btn-gold" id="emgsGo">${t("emgsGo")}</button></p><p class="muted mini" style="margin:6px 0 0">${t("emgsHow")}</p></div>`;
}
/* v1.9: গতকাল কত % ছিল আর আজ কত % (বাংলাদেশ সময়ে দিন ধরে) */
function ytBox(hist, pct) {
  const day = (off) => new Date(Date.now() + 6 * 3600e3 + off * 864e5).toISOString().slice(0, 10), y = day(-1);
  const keys = Object.keys(hist || {}).sort(), before = keys.filter((k) => k <= y), yd = before.length ? hist[before[before.length - 1]] : keys.length ? null : pct;
  return `<div class="emgs-yt sp-yt"><span>${t("yday")}<b>${yd == null ? "—" : n(yd) + "%"}</b></span><span>${t("tday")}<b>${n(pct)}%</b></span></div>`;
}
/* v1.3: টাকা RM-এ — প্রতিটা invoice-এর নিজের রেট (১ RM = ? BDT); রেট না থাকলে js/data.js → CONFIG.myrToBdt */
const DEFRATE = () => (typeof CONFIG !== "undefined" && +CONFIG.myrToBdt) || 31.5;
const rmTxt = (v) => "RM " + (Math.round((Number(v) || 0) * 100) / 100).toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
function payRM(d) {
  const inv = (d.invoices || []).map((i) => { const r = +i.rate > 0 ? +i.rate : DEFRATE(); return { ...i, netRm: (+i.net || 0) / r, paidRm: (+i.paid || 0) / r }; });
  if (!inv.length) return { inv, total: (d.pay.total || 0) / DEFRATE(), paid: (d.pay.paid || 0) / DEFRATE() };
  return { inv, total: inv.reduce((a, i) => a + i.netRm, 0), paid: inv.reduce((a, i) => a + i.paidRm, 0) };
}
/* v1.3: "আমার তথ্য" — CRM-এর Edit ফর্মের মতো ঘর; student নিজে দেয়/বদলায়, counsellor-ও CRM থেকে বদলাতে পারেন */
const PFIELDS = () => [["sPers", [["name", "fName", "ro"], ["phone", "fPhone", "ro"], ["email", "fEmail", "email"], ["whatsapp", "fWa", "tel"], ["dob", "fDob", "date"], ["gender", "fGen", ["Male", "Female", "Other"]], ["nationality", "fNat"], ["present_address", "fPre", "full"], ["permanent_address", "fPer", "full"]]],
  ["sPass", [["passport_no", "fPno", "pass"], ["passport_expiry", "fPex", "date"]]],
  ["sEdu", [["ssc", "fSsc"], ["hsc", "fHsc"], ["bachelor", "fBach"], ["masters", "fMas"], ["study_gap", "fGap"], ["test_type", "fTest", ["IELTS", "PTE", "Duolingo", "MOI", "None"]], ["test_score", "fScore"]]],
  ["sPref", [["pref_country", "fCty", K.COUNTRIES || []], ["pref_level", "fLvl", K.LEVELS || []], ["pref_subject", "fSub", K.SUBJECTS || []], ["pref_intake", "fInt"], ["budget", "fBud", (K.BUDGETS || []).map((b) => b[0])]]]];
const profMissing = (p) => (p ? ["email", "dob", "present_address", "passport_no", "ssc", "hsc"].filter((k) => !p[k]).length : 0);
function profCard(p) {
  if (!p) return `<div class="card"><p class="muted" style="margin:0">${t("conn")}</p></div>`;
  const fld = ([k, lab, ty]) => { const v = p[k] == null ? "" : String(p[k]).slice(0, ty === "date" ? 10 : 400), full = ty === "full" ? " full" : "";
    if (ty === "ro") return `<label class="fld"><span>${t(lab)}</span><input value="${esc(v)}" disabled></label>`;
    if (Array.isArray(ty)) return `<label class="fld"><span>${t(lab)}</span><select name="${k}"><option value="">${t("pick")}</option>${[...ty, ...(v && !ty.includes(v) ? [v] : [])].map((o) => `<option ${o === v ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></label>`;
    return `<label class="fld${full}"><span>${t(lab)}</span><input name="${k}" value="${esc(v)}" type="${ty === "date" ? "date" : ty === "email" ? "email" : ty === "tel" ? "tel" : "text"}" ${ty === "pass" ? 'style="text-transform:uppercase" placeholder="A01234567" maxlength="12"' : 'maxlength="' + (full ? 300 : 120) + '"'}></label>`; };
  return `<div class="card" id="sp-prof"><h3>${t("profT")}</h3><p class="muted mini" style="margin:0 0 10px">${t("profHelp")}</p>
    <form id="profF">${PFIELDS().map(([sec, fs]) => `<h4 class="sp-sec">${t(sec)}</h4><div class="fgrid">${fs.map(fld).join("")}</div>`).join("")}
    <p class="err" id="profE"></p><button class="btn btn-primary">${t("save")}</button></form></div>`;
}
/* আপনার counsellor — ছবি, পুরো নাম, Staff ID, ফোন; এক চাপে Call বা WhatsApp */
function coun(d) {
  const c = d.counsellor;
  if (!c) return `<div class="card sp-coun"><span class="sp-av">?</span><div><small>${t("yourC")}</small><b>${t("noC")}</b></div></div>`;
  const ini = String(c.name || "?").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase(), wa = String(c.phone || "").replace(/\D/g, "").replace(/^0/, "880");
  return `<div class="card sp-coun">${c.photo ? `<img class="sp-av sp-photo" src="${esc(c.photo)}" alt="">` : `<span class="sp-av">${esc(ini)}</span>`}<div><small>${t("yourC")}</small><b>${esc(c.name)}</b>
      <small>${c.code ? `${t("staffId")}: <b>${esc(c.code)}</b>` : ""}${c.code && c.phone ? " · " : ""}${c.phone ? `<a href="tel:${esc(c.phone)}">${esc(c.phone)}</a>` : ""}</small></div>
    ${c.phone ? `<span class="sp-coun-act"><a class="btn btn-line sm" href="tel:${esc(c.phone)}">📞 Call</a><a class="btn btn-primary sm" target="_blank" rel="noopener" href="https://wa.me/${esc(wa)}">WhatsApp</a></span>` : ""}</div>`;
}
function todo(d, miss, due, v) {
  const L = [];
  const pm = profMissing(d.profile); if (pm) L.push(["🪪", t("profMiss", { n: n(pm) }), t("profMissS"), "prof", t("fill")]);
  if (miss.length) L.push(["📄", t("missDocs", { n: n(miss.length) }), miss.slice(0, 3).join(", ") + (miss.length > 3 ? " …" : ""), "docs", t("giveFile")]);
  if (due > 0) L.push(["💳", t("payDue", { m: rmTxt(payRM(d).total - payRM(d).paid) }), t("payHow"), "pay", t("view")]);
  if (d.emgs && d.emgs.paid && !d.emgs.passport) L.push(["🛂", t("passTodo"), t("passWhy"), "visa", t("give")]);
  if (v) [["Appointment", v.appointment_date], ["Biometrics", v.biometrics_date], ["Interview", v.interview_date]].forEach(([l, dt]) => { const x = daysTo(dt); if (dt && x >= 0 && x <= 30) L.push(["📅", `${l} — ${fmtD(dt)}`, x === 0 ? t("today") : t("daysLeft", { n: n(x) }), "visa", t("view")]); });
  (d.classes || []).forEach((c) => c.posts.filter((p) => p.kind === "homework" && p.due && daysTo(p.due) >= 0).forEach((p) => L.push(["📝", `Homework: ${p.title}`, t("hwDue", { d: fmtD(p.due) }), "class", t("view")])));
  return `<div class="card sp-todo ${L.length ? "" : "ok"}"><h3>${t("todo")}</h3>${L.length ? L.map(([e, a, sub, tab, btn]) => `<div class="sp-todo-row"><span class="e">${e}</span><div><b>${esc(a)}</b><small>${esc(sub)}</small></div><button class="btn btn-line sm" data-tab="${tab}">${btn}</button></div>`).join("") : `<p style="margin:0">${t("todoOk")}</p>`}</div>`;
}
let TAB = "over";
function show(d) {
  last = d;
  const rank = STEPS.findIndex((x) => x[0] === (d.status === "contacted" ? "new" : d.status === "visa_rejected" ? "visa" : d.status)), now = NOW[d.status] || NOW.new;
  const base = CRM.docTypes({ status: d.status, test_type: d.test_type }), need = [...base, ...d.docs.map((x) => x.type).filter((x) => !base.includes(x))], st = (x) => (d.docs.find((y) => y.type === x) || {}).status || "pending";
  const got = need.filter((x) => ["uploaded", "verified"].includes(st(x))), miss = need.filter((x) => !["uploaded", "verified"].includes(st(x))), due = d.pay.total - d.pay.paid, v = d.visa;
  const vd = v ? [[t("vSub"), v.submitted_on], ["Appointment", v.appointment_date], ["Biometrics", v.biometrics_date], ["Interview", v.interview_date], [t("vDec"), v.decision_date]].filter((x) => x[1]) : [];
  const tabs = [["over", t("tOver")], ["docs", t("tDocs") + (miss.length ? ` <em>${n(miss.length)}</em>` : "")], ["apps", t("tApps")], ...(d.profile ? [["prof", t("tProf") + (profMissing(d.profile) ? " <em>!</em>" : "")]] : []), ...(v || d.emgs ? [["visa", t("tVisa")]] : []), ["pay", t("tPay")], ...((d.classes || []).length ? [["class", t("tClass")]] : []), ...((d.assets || []).length ? [["assets", t("tAssets")]] : [])];
  if (!tabs.some((x) => x[0] === TAB)) TAB = "over";
  const P = {
    over: `${CRM.ui.guide("portal2", T.guide[bn() ? 0 : 1], bn() ? "ব্যবহার নির্দেশিকা" : "How to use")}
      <div class="card sp-now"><span class="dot">${now[0]}</span><div><span class="kicker">${t("now")}</span><div class="big">${bn() ? now[1] : now[3]}</div><span class="muted">${bn() ? now[2] : now[4]}</span></div></div>${coun(d)}
      <div class="sp-tiles"><button type="button" data-tab="docs" class="${miss.length ? "warn" : "ok"}"><b>${n(got.length)}/${n(need.length)}</b><span>${t("docsGot")}</span></button>
        ${d.pay.total > 0 ? `<button type="button" data-tab="pay" class="${due > 0 ? "warn" : "ok"}"><b>${due > 0 ? rmTxt(payRM(d).total - payRM(d).paid) : "✓"}</b><span>${due > 0 ? t("due") : t("allPaid")}</span></button>` : ""}
        <button type="button" data-tab="apps"><b>${n(d.apps.length)}</b><span>${t("appsN")}</span></button>
        ${d.emgs && d.emgs.paid && d.emgs.show !== false && d.emgs.percent != null ? `<button type="button" data-tab="visa" class="ok"><b>${n(Math.round(d.emgs.percent))}%</b><span>EMGS</span></button>` : v ? `<button type="button" data-tab="visa"><b>${esc(L2(VISA, v.status))}</b><span>${t("visa")}</span></button>` : ""}</div>
      ${todo(d, miss, due, v)}
      ${d.status === "lost" ? "" : `<div class="card"><h3>${t("journey")}</h3><ol class="steps">${STEPS.map(([k, b, e], i) => `<li class="${i < rank ? "done" : i === rank ? (d.status === "visa_rejected" ? "bad" : rank === STEPS.length - 1 ? "done" : "now") : ""}"><i>${i < rank || (i === rank && rank === STEPS.length - 1) ? "✓" : n(i + 1)}</i>${bn() ? b : e}</li>`).join("")}</ol></div>`}
      ${d.departure_date ? `<div class="card"><h3>${t("tripT")}</h3><div class="sp-row"><span>${t("date")}</span><b>${fmtD(d.departure_date)}</b></div>${d.flight ? `<div class="sp-row"><span>${t("flight")}</span><b>${esc(d.flight)}</b></div>` : ""}</div>` : ""}`,
    docs: `<div class="card" id="sp-docs"><h3>${t("docsT")} <span class="muted mini">${t("docsN", { a: n(got.length), b: n(need.length) })}</span></h3><div class="prog" style="margin-bottom:6px"><i style="width:${(got.length / need.length) * 100}%"></i></div>
      <p class="muted mini" style="margin:0 0 6px">${t("docsHelp", { m: n(CRM.MAXMB) })}</p>
      ${need.map((x) => { const s = st(x), lab = { pending: [t("dPend"), "amber"], uploaded: [t("dUp"), "blue"], verified: [t("dOk"), "green"], rejected: [t("dBad"), "red"] }[s] || [t("dPend"), "amber"];
        return `<div class="sp-row"><div><b>${esc(x)}</b><small>${pill(lab[0], lab[1])}</small></div>${s === "verified" ? "" : `<label class="btn ${s === "uploaded" ? "btn-line" : "btn-primary"} sm">${s === "uploaded" ? t("again") : t("giveFile")}<input type="file" hidden accept=".pdf,.jpg,.jpeg,.png,image/*,application/pdf" data-up="${esc(x)}"></label>`}</div>`; }).join("")}</div>`,
    apps: `<div class="card" id="sp-apps"><h3>${t("appsT")}</h3>${d.apps.map((a) => `<div class="sp-row"><div><b>${esc(a.university || "")}</b><small>${esc([a.course, a.intake, a.country].filter(Boolean).join(" · "))}</small></div>${pill(L2(APP, a.status), tone(K.APP_STATUS, a.status))}</div>`).join("") || `<p class="muted" style="margin:0">${t("noApps")}</p>`}</div>`,
    visa: `${v ? `<div class="card" id="sp-visa"><h3>${t("visaT")} ${pill(L2(VISA, v.status), tone(K.VISA_STATUS, v.status))}</h3>${vd.map(([l, dt]) => { const x = daysTo(dt); return `<div class="sp-row"><span>${l}</span><b>${fmtD(dt)}${x > 0 && x <= 30 ? ` ${pill(t("daysLeft", { n: n(x) }), "amber")}` : x === 0 ? ` ${pill(t("today"), "red")}` : ""}</b></div>`; }).join("") || `<p class="muted">${t("vDates")}</p>`}</div>` : ""}${emgsCard(d.emgs, d.emgs_hist)}`,
    pay: (() => { const R = payRM(d), left = R.total - R.paid; return `<div class="card" id="sp-pay"><h3>${t("payT")} <span class="muted mini">${t("rmNote")}</span></h3>${d.pay.total > 0 ? `<div class="sp-row"><span>${t("total")}</span><b>${rmTxt(R.total)}</b></div><div class="sp-row"><span>${t("paid")}</span><b style="color:var(--ok)">${rmTxt(R.paid)}</b></div><div class="sp-row"><span>${t("left")}</span><b style="color:${left > 0.009 ? "var(--bad)" : "var(--ok)"}">${left > 0.009 ? rmTxt(left) : t("noneLeft")}</b></div>
      ${R.inv.map((i) => `<div class="sp-inv"><div class="sp-row"><div><b>${t("invT")} ${esc(i.no || "")}</b><small>${esc(i.category || "")} · ${fmtD(i.date)}</small></div><b>${rmTxt(i.netRm)}</b></div>${Array.isArray(i.items) && i.items.length > 1 ? i.items.map((it) => `<div class="sp-row sp-sub"><span>${esc(it.desc || "")}</span><span>${rmTxt(it.rm != null ? it.rm : (+it.amount || 0) / (+i.rate || DEFRATE()))}</span></div>`).join("") : ""}<div class="sp-row sp-sub"><span>${t("paid")}</span><span>${rmTxt(i.paidRm)}${i.netRm - i.paidRm > 0.009 ? ` · <b style="color:var(--bad)">${t("left")} ${rmTxt(i.netRm - i.paidRm)}</b>` : " ✓"}</span></div></div>`).join("")}` : `<p class="muted" style="margin:0">${t("noPay")}</p>`}</div>`; })(),
    prof: profCard(d.profile),
    class: (d.classes || []).map(classCard).join(""),
    assets: `<div class="card" id="sp-assets"><h3>${t("tAssets")}</h3><p class="muted mini" style="margin:0 0 8px">${t("assetHelp")}</p>${(d.assets || []).map((a) => `<div class="sp-row sp-asset ${a.open ? "" : "locked"}"><div><b>${a.open ? "📘" : "🔒"} ${esc(a.title)}</b><small>${esc([a.course, a.note].filter(Boolean).join(" · "))}</small></div>${a.open ? `<button type="button" class="btn btn-primary sm" data-asset="${esc(a.url || "")}">${t("assetGet")}</button>` : `<span class="sp-lock">${pill("৳" + n(Math.round(a.price || 0)), "amber")}<small>${t("assetPay")}</small></span>`}</div>`).join("")}</div>`,
  };
  root.innerHTML = `${head(`<div class="sp-hello"><h1>${esc(d.name)}</h1><p>Student ID: ${esc(d.sid)}${d.country ? " · " + esc(d.country) : ""}</p></div>`, true)}
    <nav class="sp-tabs"><div>${tabs.map(([k, l]) => `<button type="button" data-tab="${k}" class="${k === TAB ? "on" : ""}">${l}</button>`).join("")}</div></nav>
    <div class="sp-body">${P[TAB]}</div><p class="sp-foot">${t("foot", { t: new Date().toLocaleTimeString(bn() ? "bn-BD" : "en-GB", { hour: "2-digit", minute: "2-digit" }) })}</p>`;
  bindHead();
  root.querySelectorAll("[data-asset]").forEach((b) => (b.onclick = async () => { try { const u = await S.assetOpen(b.dataset.asset); window.open(u, "_blank", "noopener"); } catch (ex) { alert(ex.message); } }));
  root.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { TAB = b.dataset.tab; show(last); if (EMBED) tell({ top: true }); else window.scrollTo({ top: 0, behavior: "smooth" }); }));
  const cred = () => JSON.parse(sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || "[]");
  root.querySelectorAll("[data-up]").forEach((inp) => (inp.onchange = async () => {
    const f = inp.files[0], lab = inp.closest("label"); if (!f) return;
    const [sid, pin] = cred(); lab.classList.add("busy"); lab.firstChild.textContent = t("uploading");
    try { await S.portalUpload(sid, pin, inp.dataset.up, f); CRM.ui.toast(t("upOk"), "ok"); load(sid, pin); }
    catch (ex) { CRM.ui.toast(ex.message === "locked" ? t("lockedUp") : ex.message, "bad"); lab.classList.remove("busy"); lab.firstChild.textContent = t("giveFile"); inp.value = ""; }
  }));
  const eg = $("#emgsGo"); if (eg) eg.onclick = async () => { try { await navigator.clipboard.writeText(d.emgs.passport); CRM.ui.toast(t("copied"), "ok"); } catch (x) {} window.open(EMGS_URL, "_blank", "noopener"); };
  const pf = $("#ppf"); if (pf) pf.onsubmit = async (ev) => { ev.preventDefault(); const [sid, pin] = cred();
    try { await S.portalPassport(sid, pin, $("#ppn").value); CRM.ui.toast(t("passSaved"), "ok"); load(sid, pin); } catch (ex) { CRM.ui.toast(ex.message, "bad"); } };
  const prf = $("#profF"); if (prf) prf.onsubmit = async (ev) => { ev.preventDefault(); const [sid, pin] = cred(), b = prf.querySelector("button"), data = {};
    prf.querySelectorAll("[name]").forEach((el) => (data[el.name] = el.value)); b.disabled = true; $("#profE").textContent = "";
    try { await S.portalProfile(sid, pin, data); CRM.ui.toast(t("profSaved"), "ok"); await load(sid, pin); }
    catch (ex) { const m = { email: t("eEmail"), passport: t("ePass"), dob: t("eDob"), date: t("eDob"), locked: t("lockedUp") }[(ex.message.match(/email|passport|dob|date|locked/) || [])[0]] || ex.message; $("#profE").textContent = m; CRM.ui.toast(t("profErr", { m }), "bad"); b.disabled = false; } };
  if ($("#spOut")) $("#spOut").onclick = () => { sessionStorage.removeItem(KEY); sessionStorage.removeItem(DKEY); localStorage.removeItem(KEY); login(); };
}
document.documentElement.lang = LANG;
const READY = (S.initPortal || S.init)().catch((e) => console.warn(e));   /* v1.3.1: পেজ খোলার সাথে সাথেই শুরু, ID/PIN আসার অপেক্ষা না করে */
if (EMBED) {   // dashboard থেকে ID + PIN আর ভাষা আসে
  window.addEventListener("message", (e) => {
    const m = e.data || {}; if (!okOrigin(e.origin) || m.bfs !== "dash") return;
    if (m.lang && m.lang !== LANG) { LANG = m.lang; document.documentElement.lang = LANG; if (last) show(last); }
    if (m.sid && m.pin) load(m.sid, m.pin, true);
  });
  tell({ ready: true });
} else READY.then(() => { const saved = JSON.parse(sessionStorage.getItem(KEY) || localStorage.getItem(KEY) || "null"); if (saved) load(saved[0], saved[1], true); else login(); });
})();
