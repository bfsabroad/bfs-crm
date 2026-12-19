/* ===== ফোনে অ্যাপ: "অ্যাপ ইনস্টল করুন" বাটন (Android সরাসরি, iPhone-এ ছবিসহ ধাপ) ===== */
(() => {
if ("serviceWorker" in navigator && location.protocol !== "file:") addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
if (standalone) { document.documentElement.classList.add("is-app"); return; }
const ua = navigator.userAgent, ios = /iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
const mobile = ios || /android|mobile/i.test(ua), KEY = "bfs-app-later";
let deferred = null;
const later = () => +(localStorage.getItem(KEY) || 0) > Date.now();
const close = () => { const b = document.getElementById("appBar"); if (b) b.remove(); };
function bar() {
  if (document.getElementById("appBar") || later() || (!deferred && !ios) || (!mobile && !deferred)) return;
  const b = document.createElement("div"); b.id = "appBar"; b.className = "appbar";
  b.innerHTML = `<img src="assets/app-192.png" alt=""><div><b>BFS CRM অ্যাপ</b><small>ফোনে অ্যাপের মতো চালান — এক চাপে খুলবে</small></div><button class="btn btn-primary" id="appGo">ইনস্টল</button><button class="appx" id="appLater" aria-label="পরে">✕</button>`;
  document.body.appendChild(b);
  b.querySelector("#appLater").onclick = () => { localStorage.setItem(KEY, Date.now() + 7 * 864e5); close(); };
  b.querySelector("#appGo").onclick = async () => {
    if (deferred) { deferred.prompt(); const r = await deferred.userChoice; deferred = null; if (r.outcome === "accepted") close(); return; }
    iosSteps();
  };
}
function iosSteps() {
  const m = document.createElement("div"); m.className = "appsheet";
  m.innerHTML = `<div class="appsheet-c"><img src="assets/app-192.png" alt=""><h3>iPhone-এ অ্যাপ বসানো — ৩ ধাপ</h3>
    <ol><li>নিচের <b>Share</b> বাটনে চাপুন <span class="appic">⬆︎</span> <small>(Safari-র নিচের লাইনে, মাঝখানে)</small></li>
    <li>একটু নিচে নেমে <b>"Add to Home Screen"</b> <span class="appic">＋</span> চাপুন</li>
    <li>উপরে ডানে <b>"Add"</b> চাপুন — হোম স্ক্রিনে BFS CRM আইকন চলে আসবে</li></ol>
    <p class="muted mini">Safari দিয়ে crm.bfsabroad.com খুললে সবচেয়ে সহজ। Chrome-এ হলে উপরে ডানের Share থেকে একই "Add to Home Screen"।</p>
    <button class="btn btn-primary wide">বুঝেছি</button></div>`;
  m.onclick = (e) => { if (e.target === m || e.target.tagName === "BUTTON") m.remove(); };
  document.body.appendChild(m);
}
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; bar(); });
addEventListener("appinstalled", () => { close(); deferred = null; });
if (ios) addEventListener("load", () => setTimeout(bar, 1500));
window.BFS_APP = { show: () => { localStorage.removeItem(KEY); if (ios || deferred) bar(); else iosSteps(); }, iosSteps };
})();
