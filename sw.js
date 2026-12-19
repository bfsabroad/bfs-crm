/* BFS CRM অ্যাপ (PWA): আগে সবসময় অনলাইন থেকে নতুনটা নেয় — তাই আপডেট সাথে সাথে আসে।
   নেট না থাকলে শেষবার খোলা পাতা দেখায়। student-এর তথ্য (Supabase) কখনো জমা রাখে না। */
const CACHE = "bfs-crm-app-v1";
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["./", "./index.html", "./assets/app-192.png"]).catch(() => {}))); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;          // Supabase, Google ইত্যাদি সরাসরি — জমা রাখা হয় না
  e.respondWith(fetch(r).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r, copy)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: r.mode === "navigate" }).then((m) => m || (r.mode === "navigate" ? caches.match("./index.html") : undefined))
    .then((m) => m || new Response("<meta name=viewport content='width=device-width'><p style='font:16px sans-serif;padding:30px;text-align:center'>ইন্টারনেট নেই — নেট চালু করে আবার খুলুন।</p>", { headers: { "Content-Type": "text/html; charset=utf-8" } }))));
});
