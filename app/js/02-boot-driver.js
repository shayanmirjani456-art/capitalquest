/* 02-boot-driver.js — extracted from the single-file build by tools/split.py */
/* Local launch feedback only: nothing here pretends to reach an external service. */
(function () {
  var loader = document.getElementById('cqGeoLoader');
  if (!loader) return;
  var progress = document.getElementById('cqLoaderProgress'),
      percent  = document.getElementById('cqLoaderPercent'),
      stage    = document.getElementById('cqLoaderStage'),
      status   = document.getElementById('cqLoaderStatus'),
      step     = document.getElementById('cqLoaderStep'),
      mode     = document.getElementById('cqLoaderMode'),
      countries= document.getElementById('cqLoaderCountries'),
      geometry = document.getElementById('cqLoaderGeometry'),
      sub      = document.getElementById('cqLoaderSub'),
      total    = document.getElementById('cqLoaderTotal'),
      academy  = document.getElementById('cqLoaderAcademy'),
      atlas    = document.getElementById('cqLoaderAtlas'),
      offline  = document.getElementById('cqLoaderOffline'),
      readyTxt = document.getElementById('cqLoaderReady');
  if (!progress || !percent || !mode) return;

  var COPY = {
    en: { mode: 'ATLAS BOOT', initial: 'INITIALIZING', prepare: 'Preparing your local world atlas',
          atlas: 'Synchronising routes and map data', ready: 'World ready for exploration',
          countries: '197 COUNTRY RECORDS', geometry: 'OFFLINE MAP GEOMETRY', label: 'Loading CapitalQuest',
          sub: 'World exploration system — Geography Academy', ready: 'READY FOR DISCOVERY' },
    fa: { mode: 'راه‌اندازی اطلس', initial: 'شروع سامانه', prepare: 'در حال آماده‌سازی اطلس محلی شما',
          atlas: 'هماهنگ‌سازی مسیرها و داده‌های نقشه', ready: 'جهان آمادهٔ کاوش است',
          countries: '۱۹۷ پروندهٔ کشور', geometry: 'هندسهٔ نقشهٔ آفلاین', label: 'در حال آماده‌سازی کپیتال کوئست',
          sub: 'سامانهٔ کاوش جهان — آکادمی جغرافیا', ready: 'آماده برای کاوش' }
  };
  var FA_DIGITS = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
  var value = 7, timer = null;

  function isFa() { return document.documentElement.lang === 'fa'; }
  function copy() { return isFa() ? COPY.fa : COPY.en; }
  function num(n) {
    var s = String(n);
    if (!isFa()) return s;
    return s.replace(/[0-9]/g, function (d) { return FA_DIGITS[+d]; });
  }
  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function localise() {
    var fa = isFa(), c = copy();
    loader.lang = fa ? 'fa' : 'en';
    loader.dir = fa ? 'rtl' : 'ltr';
    loader.setAttribute('aria-label', c.label);
    mode.textContent = c.mode;
    if (countries) countries.textContent = c.countries;
    if (geometry) geometry.textContent = c.geometry;
    if (sub) sub.textContent = c.sub;
    if (total) total.textContent = num('03');
    if (readyTxt) readyTxt.textContent = c.ready;
    if (academy) academy.textContent = fa ? 'آکادمی جغرافیا' : 'GEOGRAPHY ACADEMY';
    if (atlas) atlas.textContent = fa ? '۱۹۷ کشور · ۲۴۵ پایتخت' : '197 COUNTRIES · 245 CAPITALS';
    if (offline) offline.textContent = fa ? 'کاملاً آفلاین' : 'OFFLINE BY DESIGN';
    update(value, value >= 100 ? 'ready' : value >= 34 ? 'atlas' : 'prepare');
  }

  function update(next, phase) {
    var c = copy();
    value = Math.max(value, Math.min(100, Math.round(next)));
    progress.style.width = value + '%';
    percent.textContent = num(pad2(value)) + (isFa() ? '٪' : '%');
    if (step) step.textContent = num(value < 34 ? '01' : value < 76 ? '02' : '03');
    if (phase === 'atlas') { if (stage) stage.textContent = isFa() ? 'داده‌های محلی' : 'LOCAL ATLAS'; if (status) status.textContent = c.atlas; }
    else if (phase === 'ready') { if (stage) stage.textContent = isFa() ? 'آماده' : 'READY'; if (status) status.textContent = c.ready; loader.classList.add('cq-loader-complete'); }
    else { if (stage) stage.textContent = c.initial; if (status) status.textContent = c.prepare; loader.classList.remove('cq-loader-complete'); }
  }

  function ensureTimer() {
    if (timer) return;
    timer = setInterval(function () { if (value < 76) update(value + Math.max(2, Math.round((78 - value) * .14)), 'prepare'); }, 115);
  }

  function reset() {
    value = 7;
    loader.classList.remove('cq-loader-complete');
    localise();
    ensureTimer();
  }

  /* The deck is built at parse time, but the learner can flip language or theme
     later. Re-localise (and re-mirror) whenever <html lang/dir> changes, so an
     RTL session never inherits a left-aligned, half-translated deck. */
  if (window.MutationObserver) {
    new MutationObserver(function () { localise(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'dir'] });
  }

  localise();
  ensureTimer();
  window.__cqLoaderStarted = Date.now();
  window.CQGeoLoader = { update: update, reset: reset, localise: localise,
    stop: function () { if (timer) { clearInterval(timer); timer = null; } } };
})();
