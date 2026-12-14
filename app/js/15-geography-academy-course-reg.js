/* 15-geography-academy-course-reg.js — extracted from the single-file build by tools/split.py */
/* ---- Geography Academy: course registry (official textbooks, grades 7–12) ---- */
/* ------------------------------------------------------------------
   Geography Academy — course registry
   ------------------------------------------------------------------
   Real curriculum content, written from the official Iranian geography
   textbooks published by the Organisation for Educational Research and
   Planning (chap.sch.ir):
     • Grade 7  — Social Studies geography lessons 9–16 (code 707)
     • Grade 8  — Social Studies geography lessons 17–24 (code 807)
     • Grade 9  — Social Studies geography lessons 1–8 (code 907)
     • Grade 10 — «جغرافیای ایران»              (code 110218)
     • Grade 11 — «جغرافیا ۲ (جغرافیای ناحیه‌ای)» (code 111218)
     • Grade 12 — «جغرافیا ۳ (کاربردی)»         (code 112218)
   Every registry pushes a complete grade object into `grades`.
   Every string is a 2-item array: [English, Persian].
   Activity types: 'mapfind' | 'dnd' | 'hotspot'
------------------------------------------------------------------- */
window.GEO_ACADEMY_DATA = { sample: false, grades: [] };
