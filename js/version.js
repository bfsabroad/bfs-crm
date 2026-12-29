/* ===== Release notes: কোন version-এ কী বদলেছে (সব staff দেখেন, মেনুর নিচে) =====
   নম্বরের নিয়ম (সবাই যেভাবে গোনে): বড়.নতুন-কিছু.ছোট-ঠিক
     2.0.0  = পুরো CRM বড় রকম বদলালে   1.23.0 = নতুন কিছু যোগ বা বাদ গেলে   1.22.1 = ছোট ভুল ঠিক হলে
   নতুন release live করলে সবার উপরে যোগ করুন। ধরন: New, Improved, Fixed, Removed। লেখা ছোট, সহজ ইংরেজিতে।
   পুরো কপি থাকে "ভার্সন" ফোল্ডারে, তাই আগের যেকোনো version-এ ফেরা যায়। */
(() => {
const { esc, modal } = CRM.ui;
const RELEASES = [
  { v: "1.23.0", date: "29 December 2026", list: [
    ["New", "Everyone gets a notification when a student's EMGS progress changes."],
    ["Improved", "EMGS progress updates three times a day: 11 AM, 4 PM and 7 PM."]] },
  { v: "1.22.0", date: "29 December 2026", list: [
    ["Improved", "Release notes now use standard version numbers and show what is new, improved, fixed or removed."],
    ["Removed", "Applications and Visa pages in the menu. Open a student's profile to see their applications and visa."]] },
  { v: "1.21.0", date: "29 December 2026", list: [
    ["Improved", "University EMGS fees are checked earlier in the day.", "Website"]] },
  { v: "1.20.0", date: "29 December 2026", list: [
    ["Improved", "New loading screen with the white BFS logo.", "CRM and website"]] },
  { v: "1.19.0", date: "29 December 2026", list: [
    ["New", "Version number and release notes at the bottom of the menu."],
    ["New", "Activity older than 5 days moves to Google Sheets automatically."],
    ["Improved", "EMGS progress updates every day at 11:40 AM."],
    ["Improved", "Student lists load faster."],
    ["Improved", "IELTS invoices show the new name, IELTS Centre Bangladesh."],
    ["Improved", "New design for the CEO section on the About page.", "Website"],
    ["Removed", "Changing your own profile photo. Only the CEO account can do this now."]] },
  { v: "1.18.0", date: "29 December 2026", list: [
    ["Improved", "The CRM opens faster."],
    ["Fixed", "Lists no longer appear empty after logging in on a second device."],
    ["Improved", "The About page shows only the CEO.", "Website"]] },
  { v: "1.17.0", date: "29 December 2026", list: [
    ["New", "Loading animation with the BFS logo.", "CRM and website"]] },
  { v: "1.16.0", date: "28 December 2026", list: [
    ["New", "IELTS admissions and payments in Daily progress."],
    ["Fixed", "Live chat answers about work permission and IELTS for Diploma.", "Website"]] },
  { v: "1.15.0", date: "27 December 2026", list: [
    ["New", "Daily progress and other CRM records are copied to Google Sheets automatically."]] },
  { v: "1.14.0", date: "25 December 2026", list: [
    ["New", "Visa-only clients and English course admissions."]] },
  { v: "1.13.0", date: "25 December 2026", list: [
    ["New", "Personal notifications, student search by name and Visa progress."],
    ["New", "Turn follow-ups on or off for each student."]] },
];
const COLOR = { New: "green", Improved: "blue", Fixed: "amber", Removed: "red" }, OPEN = 4, now = RELEASES[0];
const KEY = "bfscrm-seen-version", seen = () => { try { return localStorage.getItem(KEY); } catch (e) { return now.v; } };
const item = ([kind, text, where]) => `<li><span class="pill ${COLOR[kind]}">${kind}</span><span>${esc(text)}${where ? ` <small>${esc(where)}</small>` : ""}</span></li>`;
const rel = (r) => `<section class="rel"><h4>Version ${esc(r.v)}${r === now ? ' <span class="pill maroon">Current</span>' : ""}<time>${esc(r.date)}</time></h4><ul>${r.list.map(item).join("")}</ul></section>`;
CRM.versionTag = () => `<button type="button" class="ver" id="verB">Version ${esc(now.v)}${seen() === now.v ? "" : " <i>New</i>"}</button>`;
CRM.showVersions = () => {
  try { localStorage.setItem(KEY, now.v); } catch (e) {}
  const dot = document.querySelector("#verB i"); if (dot) dot.remove();
  modal("Release notes", `${RELEASES.slice(0, OPEN).map(rel).join("")}<details class="rel-old"><summary>Earlier versions</summary>${RELEASES.slice(OPEN).map(rel).join("")}</details>`);
};
})();
