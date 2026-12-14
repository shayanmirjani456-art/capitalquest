/* 26-cold-boot-deck.js — extracted from the single-file build by tools/split.py */
/* Returning visitors get the same launch deck for a beat, so opening the atlas
   feels like an arrival instead of a cold jump. First-time visitors skip it and
   land straight on the gate. Capped at 900ms, with a watchdog. */
(function () {
  try {
    var raw = localStorage.getItem('capitals-pro:session'), session = null;
    try { session = raw ? JSON.parse(raw) : null; } catch (e) { session = null; }
    if (!session) return;
    var body = document.body, loader = document.getElementById('cqGeoLoader');
    if (!loader || !body) return;
    if (body.classList.contains('cq-auth-handoff')) return;
    body.classList.remove('cq-ready');
    loader.setAttribute('aria-hidden', 'false');
    if (window.CQGeoLoader && window.CQGeoLoader.reset) window.CQGeoLoader.reset();
    var released = false;
    var release = function () {
      if (released) return;
      released = true;
      body.classList.add('cq-ready');
      loader.setAttribute('aria-hidden', 'true');
      if (window.CQGeoLoader && window.CQGeoLoader.stop) window.CQGeoLoader.stop();
    };
    setTimeout(release, 900);
    setTimeout(release, 2600);
  } catch (e) { }
})();
