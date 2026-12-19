/* ===== ফোনে অ্যাপ (PWA): শুধু service worker চালু রাখা।
   CRM-এর ভেতরে কোনো "ইনস্টল" বার / বাটন দেখায় না (মালিকের সিদ্ধান্ত, ১৯ ডিসেম্বর ২০২৬) —
   কর্মীরা নিজে ইনস্টল করবেন: Android Chrome ⋮ → "Install app" / "Add to Home screen"; iPhone Safari Share → "Add to Home Screen"। ===== */
(() => {
if ("serviceWorker" in navigator && location.protocol !== "file:") addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
if (matchMedia("(display-mode: standalone)").matches || navigator.standalone === true) document.documentElement.classList.add("is-app");
addEventListener("beforeinstallprompt", (e) => e.preventDefault());   // Chrome-এর নিজের "Install" পপআপও দেখাবে না; ⋮ মেনু থেকে ইনস্টল চলবে
})();
