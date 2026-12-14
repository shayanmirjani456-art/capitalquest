/* 01-language-preboot.js — extracted from the single-file build by tools/split.py */
/* Apply the saved language before first paint so a Persian session never flashes English. */
(function () {
  try {
    function read(key) { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; }
    var session = read('capitals-pro:session'), account = session && session.uid ? read('capitals-pro:v1:u:' + session.uid) : null;
    var fallback = read('capitals-pro:gate-prefs'), language = (account && account.languageChosen && account.lang) || (fallback && fallback.languageChosen && fallback.lang) || 'en', root = document.documentElement;
    if (language === 'en') { root.lang = 'en'; root.dir = 'ltr'; root.dataset.dir = 'ltr'; }
    else { root.lang = 'fa'; root.dir = 'rtl'; root.dataset.dir = 'rtl'; }
    var theme = (account && account.theme) || (fallback && fallback.theme) || 'light';
    root.dataset.theme = theme === 'dark' ? 'dark' : 'light';
  } catch (e) { /* Storage can be unavailable; the main app will apply its default safely. */ }
})();
