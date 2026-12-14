/* 25-neo-atlas-behaviour.js — extracted from the single-file build by tools/split.py */
/* ==========================================================================
   NEO ATLAS — experimental behaviour layer
   1) Fixes a real navigation bug: while the visual hand-off deck is running
      (~1.35s after any section switch) a request to open the Game Room was
      silently dropped. Requests are now queued and replayed once it finishes.
   2) Small visual niceties that need script (staggered card entrance).
   ========================================================================== */
(function () {
  var doc = document;
  doc.documentElement.setAttribute('data-skin', 'neo-atlas');

  function patchRoomOpener() {
    var api = window.CQGame;
    if (!api || !api.openRoom || api.__neoPatched) return;
    var original = api.openRoom;
    var pending = null;

    function run(skip) {
      try { return original.call(api, skip); }
      catch (e) { if (window.console && console.warn) console.warn('[neo] room open failed', e); }
    }

    function open(skip) {
      if (skip || !window.__cqLoaderFinalizing) return run(skip);
      if (pending) return;                       // already queued once
      var tries = 0;
      pending = window.setInterval(function () {
        tries++;
        if (!window.__cqLoaderFinalizing || tries > 40) {
          window.clearInterval(pending); pending = null;
          run(true);                             // deck done: open immediately
        }
      }, 100);
    }

    api.openRoom = open;
    api.open = open;
    api.__neoPatched = true;
  }

  var tries = 0;
  var timer = window.setInterval(function () {
    patchRoomOpener();
    if ((window.CQGame && window.CQGame.__neoPatched) || ++tries > 60) window.clearInterval(timer);
  }, 250);

  /* restore the saved room session after a refresh once the account store is bound */
  var synced = 0;
  var syncTimer = window.setInterval(function () {
    synced++;
    try {
      if (window.CQGame && window.CQGame.syncRoom && window.Store && window.Store.state && window.Store.state.capitalQuestWorld) {
        if (window.CQGame.syncRoom()) window.clearInterval(syncTimer);
      }
    } catch (e) {}
    if (synced > 80) window.clearInterval(syncTimer);
  }, 300);

  /* staggered entrance for game-room cards */
  function stagger(root) {
    if (!root || root.getAttribute('data-neo-stagger') === '1') return;
    var cards = root.querySelectorAll('.cq-room-game-card, .cq-adventure-card');
    if (!cards.length) return;
    root.setAttribute('data-neo-stagger', '1');
    for (var i = 0; i < cards.length && i < 18; i++) {
      cards[i].style.setProperty('--neo-i', i);
    }
  }
  function watch() {
    var root = doc.getElementById('capitalquestWorld');
    if (!root) return;
    stagger(root);
    if (root.__neoObserver) return;
    root.__neoObserver = new MutationObserver(function () { stagger(root); });
    root.__neoObserver.observe(root, { childList: true, subtree: false });
  }
  window.setInterval(watch, 1200);
  if (doc.readyState !== 'loading') watch();
})();
