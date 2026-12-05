/* =========================================================
   BFS CRM — সংযোগ সেটিং
   নিচের দুটো ঘর খালি থাকলে CRM "DEMO MODE"-এ চলে (ডেটা শুধু এই ব্রাউজারে থাকে)।
   আসল অফিসে ব্যবহারের জন্য Supabase project খুলে URL আর anon key বসান।
   বিস্তারিত: SETUP-GUIDE.txt
   (anon key গোপন না — সুরক্ষা আসে supabase/schema.sql-এর Row Level Security থেকে)
   ========================================================= */
window.CRM_CONFIG = {
  supabaseUrl: "https://lndlzrbdmdmfrbrcorvi.supabase.co",      // যেমন "https://abcdxyz.supabase.co"
  supabaseKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxuZGx6cmJkbWRtZnJicmNvcnZpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY0NTkxNjgsImV4cCI6MjExMjAzNTE2OH0.VmNGLI8djdEqrSTQGs3lwu5n0WTRXFvO36FNl4uhH-g",      // Project Settings → API → "anon public" key
  loginDomain: "staff.bfscrm.app",   // Login ID-র পেছনে ভেতরে ভেতরে এটা বসে (যেমন rakib → rakib@staff.bfscrm.app)। চালুর পর বদলাবেন না
  defaultPassword: "12345678",       // নতুন কর্মীর প্রথম পাসওয়ার্ড। প্রথম login-এ CRM নিজের পাসওয়ার্ড বসাতে বাধ্য করে। খালি ("") রাখলে প্রত্যেকের আলাদা random পাসওয়ার্ড হয়
  storeKey: "bfscrm5:",              // DEMO ডেটার নাম (ব্রাউজারে) — বদলানোর দরকার নেই
  maxUploadMB: 180,                  // একটা ফাইলের সর্বোচ্চ সাইজ (MB)। Supabase Free plan-এ ৫০ MB-এর বেশি চলে না — Pro plan-এ Storage settings থেকে বাড়াতে হয়
  // ওয়েবসাইট আর CRM আলাদা ঠিকানায় থাকলে দুটো ঠিকানা এখানে বসান (শেষে / ছাড়া)। খালি থাকলে একই ফোল্ডার ধরে নেয়
  websiteUrl: "https://bfsabroad.com",                    // যেমন "https://bfsam.netlify.app"
  crmUrl: "https://crm.bfsabroad.com",                        // যেমন "https://bfs-crm.netlify.app"
  orgName: "Bright Future by Sam",
  orgAddress: "Uttara, Dhaka",
};
