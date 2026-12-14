/* 21-capitals-data.js — extracted from the single-file build by tools/split.py */
/* ==================================================================
   CapitalQuest — application layer
   ================================================================== */
(function () {
  'use strict';

  var DATA = window.CAPITALS_DATA;
  var ITEMS = DATA.items;
  var GROUPS = DATA.groups;
  var S = Store.state;
  var T = function (k, v) { return I18n.t(k, v); };

  /* ------------------------------ helpers ------------------------------ */

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function ico(n, size, cls) { return Icons.svg(n, size, cls); }

  var PERSIAN_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  function fmt(n) {
    var s = String(n);
    if (I18n.getLang() !== 'fa') return s;
    return s.replace(/[0-9]/g, function (d) { return PERSIAN_DIGITS[+d]; });
  }

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  var COARSE = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  var quietRender = false;   // true while re-rendering because of a settings/group change (no entrance animations, no scroll)
  function softFocus(el) { if (el && !COARSE) { try { el.focus({ preventScroll: quietRender }); } catch (e) { el.focus(); } } }
  function li() { return I18n.getLang() === 'fa' ? 1 : 0; }
  function cname(it) { return it.c[li()]; }
  function kname(it) { return it.k[li()]; }
  function flagPath(it) {
    var code = it.id.toLowerCase();
    if (window.CW_FLAGS && window.CW_FLAGS[code]) return window.CW_FLAGS[code];
    return 'assets/flags/' + code + '.png';
  }

  function groupById(id) {
    for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].id === id) return GROUPS[i];
    return GROUPS[0];
  }
  function gname(id) { var g = groupById(id); return g[li() === 1 ? 'fa' : 'en']; }
  function itemsOf(gid) { return gid === 'world' ? ITEMS : ITEMS.filter(function (i) { return i.g === gid; }); }
  /* Typed questions that show a flag use only the independent-country set.
     Some territories share their administering country's official flag (for
     example Saint Martin and France), which makes a correct territory label
     look like an incorrect France label. Keep those territories in the full
     catalogue/review, but never put that ambiguous pairing in a typed round. */
  function typedQuestionItems() {
    var base = group === 'territories' ? ITEMS : itemsOf(group);
    return base.filter(function (item) { return item.g !== 'territories'; });
  }
  function itemById(id) {
    for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i];
    return null;
  }

  /* ------------------------------ app state ------------------------------ */

  var mode = S.mode || 'classic';
  var group = S.group || 'world';
  var lang = S.lang || 'en';
  var dir = S.direction || 'c2k';
  var flagsOn = S.flags !== false;
  var strictOn = !!S.strict;
  var theme = S.theme || 'light';

  var session = { correct: 0, wrong: 0, streak: 0, best: 0, answered: 0 };
  var queue = [];
  var qi = 0;
  var cycle = 1;
  var current = null;
  var recorded = false;           // has the current question already counted?
  var revealed = false;
  var lastAnswerHtml = '';

  var mapObj = null, mapLayer = null, mapState = null;

  var user = null;                 // public account object from Auth
  var booted = false;              // data actions bound once
  /* User-initiated switches are kept; otherwise Persian remains the default. */
  function persistLanguageChoice() {
    Store.set('lang', lang);
    Store.set('languageChosen', true);
    Auth.setGatePrefs({ lang: lang, theme: theme, languageChosen: true });
  }
  var prof = { editing: false, pw: false };
  var gate = { view: 'login', prefill: '' };

  /* ------------------------------ toasts ------------------------------ */

  function toast(msg, kind) {
    var host = $('#toastHost');
    var el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.innerHTML = ico(kind === 'bad' ? 'circleX' : (kind === 'ok' ? 'circleCheck' : 'sparkles'), 17) + '<span>' + esc(msg) + '</span>';
    host.appendChild(el);
    setTimeout(function () {
      el.classList.add('out');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 260);
    }, 2400);
  }

  /* ------------------------------ sounds (synthesised, offline) ------------------------------ */
  var soundOn = S.sound !== false;
  var actx = null;
  function ac() {
    if (!soundOn) return null;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      return actx;
    } catch (e) { return null; }
  }
  /* unlock on the first user gesture so timer-driven sounds can play later */
  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) { window.addEventListener(ev, function () { ac(); }, { passive: true, once: false }); });
  function tone(ctx, t, freq, dur, type, gain, slideTo) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain || .18, t + .012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur + .02);
  }
  var SFX = {
    ok: function (c, t) { tone(c, t, 660, .09, 'sine', .14); tone(c, t + .08, 990, .16, 'sine', .14); },
    wrong: function (c, t) { tone(c, t, 220, .18, 'square', .06, 160); tone(c, t + .05, 165, .22, 'triangle', .08, 110); },
    tick: function (c, t) { tone(c, t, 1400, .04, 'square', .035); },
    timeout: function (c, t) { [0, .19, .38].forEach(function (d) { tone(c, t + d, 196, .16, 'sawtooth', .07, 150); }); tone(c, t + .6, 130, .55, 'square', .06, 70); },
    fail: function (c, t) { tone(c, t, 330, .16, 'triangle', .1); tone(c, t + .16, 262, .18, 'triangle', .1); tone(c, t + .34, 196, .36, 'triangle', .11, 150); },
    win: function (c, t) { [523, 659, 784, 1047].forEach(function (f, i) { tone(c, t + i * .09, f, .22, 'sine', .13); }); tone(c, t + .42, 1319, .5, 'sine', .12); },
    fanfare: function (c, t) { [523, 523, 523, 659, 784, 1047].forEach(function (f, i) { tone(c, t + i * .1, f, i === 5 ? .7 : .14, 'triangle', .14); }); [659, 784].forEach(function (f, i) { tone(c, t + .5 + i * .1, f, .6, 'sine', .07); }); }
  };
  function sfx(name) {
    var c = ac(); if (!c || !SFX[name]) return;
    try { SFX[name](c, c.currentTime + .005); } catch (e) { /* ignore */ }
    if (name === 'wrong' || name === 'timeout') { try { navigator.vibrate && navigator.vibrate(name === 'timeout' ? [60, 40, 60] : 35); } catch (e2) { /* ignore */ } }
  }

  /* ------------------------------ confetti ------------------------------ */

  var confettiOn = false;
  function confetti() {
    var cvs = $('#confetti');
    var ctx = cvs.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);   /* soft dots: 1.5x is plenty, 44% fewer pixels than 2x */
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var W = cvs.width = innerWidth * dpr, H = cvs.height = innerHeight * dpr;
    cvs.style.width = innerWidth + 'px'; cvs.style.height = innerHeight + 'px';
    var colors = ['#6366f1', '#a78bfa', '#34d399', '#fbbf24', '#fb7185', '#818cf8'];
    var parts = [];
    for (var i = 0; i < 140; i++) {
      parts.push({
        x: Math.random() * W, y: -20 * dpr - Math.random() * H * 0.4,
        w: (5 + Math.random() * 7) * dpr, h: (8 + Math.random() * 10) * dpr,
        vy: (1.6 + Math.random() * 3.2) * dpr, vx: (Math.random() - 0.5) * 2.4 * dpr,
        rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.22,
        c: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    confettiOn = true;
    var start = Date.now();
    (function frame() {
      if (!confettiOn) return;
      var t = (Date.now() - start) / 1000;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vy += 0.03 * dpr;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, 1 - t / 3.4);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
      if (t < 3.4) requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, W, H); confettiOn = false; }
    })();
  }

  /* ------------------------------ modes registry ------------------------------ */

  var MODES = [
    { id: 'classic', icon: 'keyboard' },
    { id: 'mc', icon: 'listChecks' },
    { id: 'flag', icon: 'flag' },
    { id: 'weak', icon: 'target' },
    { id: 'sprint', icon: 'timer' },
    { id: 'flash', icon: 'layers' },
    { id: 'review', icon: 'table' },
    { id: 'map', icon: 'map' }
  ];

  var MODE_ICONS = {
    classic: 'keyboard', mc: 'listChecks', flag: 'flag', weak: 'target',
    sprint: 'timer', flash: 'layers', review: 'table', map: 'map', profile: 'userCog', academy: 'bookOpen'
  };

  /* ------------------------------ Geography Academy bridge ------------------------------ */
  var Academy = window.GeoAcademy || null;
  function academyOn() { return mode === 'academy'; }
  if (Academy) Academy.init({
    open: function () { setMode('academy'); },
    mode: function () { return mode; },
    head: function () { renderHead(); },
    panel: function () { renderPanel(); renderAcademyNav(); if (academyOn()) renderHead(); checkAchievements(); },
    toast: toast, sfx: function (n) { sfx(n); }, confetti: function () { confetti(); }
  });
  function renderAcademyNav() { if (Academy) Academy.renderNav(academyOn()); }

  /* ------------------------------ achievements ------------------------------ */

  var ACH_CATS = ['profile', 'start', 'streak', 'mastery', 'regions', 'modes', 'habit', 'academy'];
  var ACH = [
    /* getting started */
    { id: 'first',       cat: 'start',   icon: 'zap',        test: function (m) { return m.answered >= 1; } },
    { id: 'ten',         cat: 'start',   icon: 'check',      test: function (m) { return m.correct >= 10; } },
    { id: 'fifty',       cat: 'start',   icon: 'circleCheck', test: function (m) { return m.correct >= 50; } },
    { id: 'hundred',     cat: 'start',   icon: 'trophy',     test: function (m) { return m.correct >= 100; } },
    { id: 'fivehundred', cat: 'start',   icon: 'medal',      test: function (m) { return m.correct >= 500; } },
    { id: 'thousand',    cat: 'start',   icon: 'sparkles',   test: function (m) { return m.correct >= 1000; } },
    /* streaks */
    { id: 'streak5',     cat: 'streak',  icon: 'flame',      test: function (m) { return m.best >= 5; } },
    { id: 'streak10',    cat: 'streak',  icon: 'flame',      test: function (m) { return m.best >= 10; } },
    { id: 'streak15',    cat: 'streak',  icon: 'sparkles',   test: function (m) { return m.best >= 15; } },
    { id: 'streak25',    cat: 'streak',  icon: 'zap',        test: function (m) { return m.best >= 25; } },
    { id: 'streak50',    cat: 'streak',  icon: 'trophy',     test: function (m) { return m.best >= 50; } },
    /* mastery */
    { id: 'mastered1',   cat: 'mastery', icon: 'star',       test: function (m) { return m.mastered >= 1; } },
    { id: 'mastered10',  cat: 'mastery', icon: 'star',       test: function (m) { return m.mastered >= 10; } },
    { id: 'mastered25',  cat: 'mastery', icon: 'award',      test: function (m) { return m.mastered >= 25; } },
    { id: 'mastered50',  cat: 'mastery', icon: 'award',      test: function (m) { return m.mastered >= 50; } },
    { id: 'mastered100', cat: 'mastery', icon: 'medal',      test: function (m) { return m.mastered >= 100; } },
    { id: 'masteredAll', cat: 'mastery', icon: 'trophy',     test: function (m) { return m.mastered >= m.total; } },
    { id: 'seen50',      cat: 'mastery', icon: 'eye',        test: function (m) { return m.seen >= 50; } },
    { id: 'seenAll',     cat: 'mastery', icon: 'globe',      test: function (m) { return m.seen >= m.total; } },
    /* regions */
    { id: 'europe',      cat: 'regions', icon: 'compass',    test: function (m) { return m.seenGroup('europe'); } },
    { id: 'africa',      cat: 'regions', icon: 'globe',      test: function (m) { return m.seenGroup('africa'); } },
    { id: 'asia',        cat: 'regions', icon: 'compass',    test: function (m) { return m.seenGroup('asia'); } },
    { id: 'americas',    cat: 'regions', icon: 'mapPin',     test: function (m) { return m.seenGroup('americas'); } },
    { id: 'caribbean',   cat: 'regions', icon: 'sun',        test: function (m) { return m.seenGroup('caribbean'); } },
    { id: 'oceania',     cat: 'regions', icon: 'mapPin',     test: function (m) { return m.seenGroup('oceania'); } },
    { id: 'territories', cat: 'regions', icon: 'flag',       test: function (m) { return m.seenGroup('territories'); } },
    { id: 'worldTour',   cat: 'regions', icon: 'globe',      test: function (m) { return m.groupsSeen >= m.groupsTotal; } },
    /* modes */
    { id: 'classic50',   cat: 'modes',   icon: 'keyboard',   test: function (m) { return m.modeCorrect('classic') >= 50; } },
    { id: 'mc50',        cat: 'modes',   icon: 'listChecks', test: function (m) { return m.modeCorrect('mc') >= 50; } },
    { id: 'flag50',      cat: 'modes',   icon: 'flag',       test: function (m) { return m.modeCorrect('flag') >= 50; } },
    { id: 'weak20',      cat: 'modes',   icon: 'target',     test: function (m) { return m.modeCorrect('weak') >= 20; } },
    { id: 'flash30',     cat: 'modes',   icon: 'layers',     test: function (m) { return m.modeCorrect('flash') >= 30; } },
    { id: 'sprint15',    cat: 'modes',   icon: 'timer',      test: function (m) { return m.sprintBest >= 15; } },
    { id: 'sprint25',    cat: 'modes',   icon: 'timer',      test: function (m) { return m.sprintBest >= 25; } },
    { id: 'sprint40',    cat: 'modes',   icon: 'zap',        test: function (m) { return m.sprintBest >= 40; } },
    { id: 'map20',       cat: 'modes',   icon: 'map',        test: function (m) { return m.modeCorrect('map') >= 20; } },
    { id: 'map100',      cat: 'modes',   icon: 'crosshair',  test: function (m) { return m.modeCorrect('map') >= 100; } },
    { id: 'allModes',    cat: 'modes',   icon: 'grid',       test: function (m) { return m.modesPlayed >= 7; } },
    /* habit & skill */
    { id: 'days3',       cat: 'habit',   icon: 'calendar',   test: function (m) { return m.days >= 3; } },
    { id: 'days7',       cat: 'habit',   icon: 'calendar',   test: function (m) { return m.days >= 7; } },
    { id: 'days30',      cat: 'habit',   icon: 'hourglass',  test: function (m) { return m.days >= 30; } },
    { id: 'days100',     cat: 'habit',   icon: 'medal',      test: function (m) { return m.days >= 100; } },
    { id: 'accuracy90',  cat: 'habit',   icon: 'gauge',      test: function (m) { return m.answered >= 50 && m.accuracy >= 90; } },
    { id: 'level5',      cat: 'habit',   icon: 'trendingUp', test: function (m) { return m.level >= 5; } },
    { id: 'level10',     cat: 'habit',   icon: 'trendingUp', test: function (m) { return m.level >= 10; } },
    { id: 'level20',     cat: 'habit',   icon: 'shield',     test: function (m) { return m.level >= 20; } },
    /* geography academy */
    { id: 'acadFirst',   cat: 'academy', icon: 'bookOpen',   test: function (m) { return m.acad.done >= 1; } },
    { id: 'acadFive',    cat: 'academy', icon: 'bookOpen',   test: function (m) { return m.acad.done >= 5; } },
    { id: 'acadGrade',   cat: 'academy', icon: 'award',      test: function (m) { return m.acad.gradesDone >= 1; } },
    { id: 'acadAll',     cat: 'academy', icon: 'trophy',     test: function (m) { return m.acad.total > 0 && m.acad.done >= m.acad.total; } },
    { id: 'acadPerfect', cat: 'academy', icon: 'star',       test: function (m) { return m.acad.quizPerfect >= 1; } },
    { id: 'acadPerfect10', cat: 'academy', icon: 'sparkles', test: function (m) { return m.acad.quizPerfect >= 10; } },
    /* profile */
    { id: 'bio',         cat: 'profile', icon: 'pencil',     test: function (m) { return m.hasBio; } },
    { id: 'photo',       cat: 'profile', icon: 'user',       test: function (m) { return m.hasPhoto; } }
  ];

  function metrics() {
    var st = Store.statsFor(ITEMS);
    var tot = S.totals;
    var days = Object.keys(S.days || {}).length;
    var acad = { done: 0, total: 0, gradesDone: 0, quizPerfect: 0 };
    if (Academy && Academy.summary) { try { acad = Academy.summary(); } catch (e) {} }
    var modesPlayed = 0; Object.keys(S.modes || {}).forEach(function (k) { if (k !== 'review' && S.modes[k].s > 0) modesPlayed++; });
    var m = {
      answered: tot.correct + tot.wrong, correct: tot.correct, wrong: tot.wrong,
      accuracy: (tot.correct + tot.wrong) ? Math.round(tot.correct / (tot.correct + tot.wrong) * 100) : 0,
      best: tot.best, sprintBest: S.sprintBest || 0,
      mastered: st.mastered, seen: st.seen, total: ITEMS.length, days: days,
      modesPlayed: modesPlayed, acad: acad,
      hasBio: !!(user && user.bio && user.bio.trim()), hasPhoto: !!(user && user.photo),
      seenGroup: function (g) {
        var items = itemsOf(g);
        return items.length > 0 && items.every(function (it) { var p = S.progress[it.id]; return p && p.s > 0; });
      },
      modeCorrect: function (id) { var x = (S.modes || {})[id]; return x ? x.c : 0; }
    };
    var regionIds = GROUPS.filter(function (g) { return g.id !== 'world'; }).map(function (g) { return g.id; });
    m.groupsTotal = regionIds.length;
    m.groupsSeen = regionIds.filter(function (g) { return m.seenGroup(g); }).length;
    /* Academy game points are part of the same player progression, so Game Room rewards
       visibly advance the existing CapitalQuest profile rather than a duplicate profile. */
    m.xp = m.correct * 10 + m.mastered * 50 + m.days * 20 + m.best * 5 + (acad.points || 0);
    m.level = Math.floor(Math.sqrt(m.xp / 100)) + 1;
    m.levelFloor = 100 * Math.pow(m.level - 1, 2);
    m.levelNext = 100 * Math.pow(m.level, 2);
    return m;
  }

  /* Read-only bridge for integrated sections such as Game Room. It deliberately
     reports the existing profile calculation and never creates a second account. */
  window.CapitalQuestProgress = {
    summary: function () {
      var m = metrics();
      return { xp: m.xp || 0, level: m.level || 1, levelFloor: m.levelFloor || 0, levelNext: m.levelNext || 100, academyPoints: (m.acad && m.acad.points) || 0 };
    }
  };

  function checkAchievements() {
    if (!user || !S || !S.achievements) return;
    var m = metrics();
    var unlocked = [];
    ACH.forEach(function (a) {
      if (!S.achievements[a.id] && a.test(m)) { S.achievements[a.id] = Date.now(); unlocked.push(a); }
    });
    if (unlocked.length) {
      Store.save();
      unlocked.slice(0, 3).forEach(function (a, i) {
        setTimeout(function () { toast(T('ach.' + a.id + '.n') + ' — ' + T('ach.' + a.id + '.d'), 'ok'); }, 350 * i);
      });
      if (unlocked.length > 3) setTimeout(function () { toast(T('profile.achMore', { n: fmt(unlocked.length - 3) }), 'ok'); }, 350 * 3);
      renderAccountCard();
      if (mode === 'profile' && !prof.editing && !prof.pw) renderProfile();
    }
  }

  /* ------------------------------ queue engine ------------------------------ */

  /* First stop: the first card after sign-up on this device is Japan.
     The marker is burned the moment that card is actually shown — not at page
     load and not when it is answered — so the next visit (answered, skipped or
     ignored) already draws the normal random queue. One device, one card. */
  var FIRST_STOP_ID = 'JP';
  var FIRST_STOP_KEY = 'capitals-pro:firstStop:v2';
  var FIRST_STOP_LEGACY = 'capitals-pro:firstStop';
  var firstStopMarked = false;

  function firstStopDone() {
    try { return localStorage.getItem(FIRST_STOP_KEY) === 'done'; } catch (e) { return true; }
  }
  function burnFirstStop() {
    try {
      localStorage.setItem(FIRST_STOP_KEY, 'done');
      localStorage.removeItem(FIRST_STOP_LEGACY);   /* drop the old marker from earlier builds */
    } catch (e) {}
  }
  /* Only a signed-in learner gets the hand-off card; the gate must not burn it. */
  function signedIn() {
    try {
      var raw = localStorage.getItem('capitals-pro:session');
      return !!raw && raw !== 'null' && raw !== '""';
    } catch (e) { return false; }
  }
  function firstStopEligible() {
    return !firstStopMarked && !firstStopDone() && signedIn();
  }

  function hoistFirstStop() {
    firstStopMarked = false;
    if (!firstStopEligible()) return;
    for (var i = 0; i < queue.length; i++) {
      if (queue[i] && queue[i].id === FIRST_STOP_ID) {
        if (i) queue.unshift(queue.splice(i, 1)[0]);
        burnFirstStop();
        firstStopMarked = true;
        return;
      }
    }
  }

  /* Fallback for boot order: if the queue was built before the session was
     stored, put Japan in the slot that is about to be painted instead. */
  function claimFirstStopOnRender(it) {
    if (firstStopMarked || firstStopDone() || !signedIn()) return it;
    if (!it || it.id === FIRST_STOP_ID) return it;
    var jp = itemById(FIRST_STOP_ID);
    if (!jp) return it;
    for (var d = qi + 1; d < queue.length; d++) {
      if (queue[d] && queue[d].id === FIRST_STOP_ID) { queue.splice(d, 1); break; }
    }
    queue[qi] = jp;
    current = jp;
    burnFirstStop();
    firstStopMarked = true;
    return jp;
  }

  function buildQueue() {
    /* Classic/Flag/Weak are the typed study formats; every visible flag and
       country label now comes from the unambiguous country-only study pool. */
    var items = (mode === 'classic' || mode === 'flag' || mode === 'weak') ? typedQuestionItems() : itemsOf(group);
    if (mode === 'weak') {
      var weak = items.filter(function (it) {
        var p = S.progress[it.id];
        return p && p.s > 0 && Store.masteryOf(it.id) < 88;
      }).sort(function (a, b) {
        var d = Store.masteryOf(a.id) - Store.masteryOf(b.id);
        if (d !== 0) return d;
        var pa = S.progress[a.id], pb = S.progress[b.id];
        return (pb.w / pb.s) - (pa.w / pa.s);
      });
      queue = weak.length >= 5 ? weak.slice(0, Math.max(20, Math.ceil(weak.length * 0.7))) : shuffle(items);
    } else if (mode === 'map') {
      queue = shuffle(items.filter(mapHas));
    } else {
      queue = shuffle(items);
      if (mode === 'classic' || mode === 'flag' || mode === 'multiple') hoistFirstStop();
    }
    qi = 0; cycle = 1;
    current = queue[0] || null;
    recorded = false; revealed = false;
  }

  function advance() {
    qi++;
    if (qi >= queue.length) {
      cycle++;
      queue = shuffle(queue);
      qi = 0;
    }
    current = queue[qi];
    recorded = false; revealed = false;
  }

  var advanceTimer = 0;
  function clearAdvance() { if (advanceTimer) { clearTimeout(advanceTimer); advanceTimer = 0; } }
  function resetSession() {
    clearAdvance();
    session = { correct: 0, wrong: 0, streak: 0, best: 0, answered: 0 };
    buildQueue();
  }

  function record(item, ok) {
    if (recorded) {
      /* A Classic Type retry must still acknowledge every tap. The score and
         mastery remain one-answer-only, but the correct/wrong sound is not. */
      if (mode === 'classic') sfx(ok ? 'ok' : 'wrong');
      return false;
    }
    recorded = true;
    Store.record(item.id, ok, mode);
    session.answered++;
    sfx(ok ? 'ok' : 'wrong');
    if (ok) {
      session.correct++; session.streak++;
      if (session.streak > session.best) session.best = session.streak;
    } else {
      session.wrong++; session.streak = 0;
    }
    renderPanel();
    checkAchievements();
    setTimeout(function () { $$('.counter-val').forEach(function (el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }); }, 0);
    return true;
  }

  /* ------------------------------ render: chrome ------------------------------ */

  function applyLang() {
    I18n.setLang(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    document.documentElement.dataset.dir = lang === 'fa' ? 'rtl' : 'ltr';
    document.title = T('app.name');
  }

  function applyTheme() {
    document.documentElement.dataset.theme = theme;
  }

  /* live spinning globe (canvas) with static-image / icon fallbacks */
  function mountGlobe(host, size) {
    if (!host) return;
    if (window.CW_Globe && window.COUNTRIES_GEO) {
      host.classList.add('is-globe');
      if (!host._globe) window.CW_Globe.mount(host, { size: size });
      return;
    }
    host.classList.toggle('is-globe', !!window.CW_GLOBE);
    host.innerHTML = window.CW_GLOBE ? '<img class="globe" src="' + window.CW_GLOBE + '" alt="" width="' + size + '" height="' + size + '" draggable="false">' : ico('globe', 24);
  }

  /* language menu: globe badge button + animated dropdown */
  var LANGS = [
    { id: 'en', name: 'English', native: 'English', dir: 'LTR', flag: function () { return FLAG_GB; } },
    { id: 'fa', name: 'Persian', native: 'پارسی', dir: 'RTL', flag: function () { return FLAG_IR; } }
  ];
  function langSwitchHtml(id) {
    var cur = LANGS.filter(function (l) { return l.id === lang; })[0] || LANGS[0];
    return '<div class="lang-menu" id="' + id + '">' +
      '<button type="button" class="lm-btn" aria-haspopup="listbox" aria-expanded="false" title="' + esc(T('set.language')) + '">' +
      '<span class="lm-orb">' + ico('globe', 13) + '</span>' +
      '<span class="lm-cur"><span class="lang-flag">' + cur.flag() + '</span><span class="lm-cur-name' + (cur.id === 'fa' ? ' fa-code' : '') + '">' + (cur.id === 'fa' ? 'پارسی' : 'English') + '</span></span>' +
      '<span class="lm-chev">' + ico('chevronDown', 14) + '</span>' +
      '</button>' +
      '<div class="lm-panel" role="listbox">' +
      '<div class="lm-head">' + ico('languages', 12) + '<span>' + esc(T('set.language')) + '</span></div>' +
      LANGS.map(function (l) {
        return '<button type="button" class="lm-item' + (l.id === lang ? ' on' : '') + '" role="option" aria-selected="' + (l.id === lang) + '" data-lang="' + l.id + '">' +
          '<span class="lang-flag">' + l.flag() + '</span>' +
          '<span><span class="lm-name' + (l.id === 'en' ? ' lm-name-ltr' : '') + '"' + (l.id === 'en' ? ' dir="ltr"' : '') + '>' +
            (l.id === 'en'
              ? '<span class="lm-dir">' + l.dir + '</span><span class="lm-label">' + l.native + '</span>'
              : '<span class="lm-label">' + l.native + '</span><span class="lm-dir">' + l.dir + '</span>') +
          '</span><span class="lm-native" style="display:block">' + l.name + '</span></span>' +
          '<span class="lm-check">' + ico('check', 12) + '</span>' +
          '</button>';
      }).join('') +
      '</div></div>';
  }
  function closeLangMenus() { $$('.lang-menu.open').forEach(function (m) { m.classList.remove('open'); var b = $('.lm-btn', m); if (b) b.setAttribute('aria-expanded', 'false'); }); }
  function bindLangSwitch(id, onChange) {
    var m = $('#' + id); if (!m) return;
    var btn = $('.lm-btn', m);
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !m.classList.contains('open');
      closeLangMenus();
      m.classList.toggle('open', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('.lm-item', m).forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        closeLangMenus();
        if (b.dataset.lang === lang || langBusy) return;
        onChange(b.dataset.lang);
      });
    });
  }
  document.addEventListener('click', function () { closeLangMenus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLangMenus(); });

  var FLAG_GB = '<svg viewBox="0 0 60 30" width="18" height="9" aria-hidden="true"><clipPath id="cwgb"><path d="M0 0v30h60V0z"/></clipPath><path d="M0 0v30h60V0z" fill="#012169"/><path d="M0 0l60 30m0-30L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30m0-30L0 30" clip-path="url(#cwgb)" stroke="#C8102E" stroke-width="4"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></svg>';
  var FLAG_IR = '<svg viewBox="0 0 60 30" width="18" height="9" aria-hidden="true"><rect width="60" height="30" fill="#fff"/><rect width="60" height="10" fill="#239F40"/><rect y="20" width="60" height="10" fill="#DA0000"/><circle cx="30" cy="15" r="4.2" fill="none" stroke="#DA0000" stroke-width="1.6"/><path d="M30 10.2v9.6" stroke="#DA0000" stroke-width="1.4"/></svg>';

  /* ------------------------------ language transition ------------------------------
     A cinematic curtain: a gradient veil sweeps in from the side the new language
     reads from, shows the language name + flag, the UI is rebuilt underneath in the
     new direction, then the veil wipes away and the content settles in. */
  var langBusy = false;
  function switchLanguage(next, rebuild, opts) {
    if (langBusy || next === lang) return;
    var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var inApp = !document.body.classList.contains('gated');
    if (rm || inApp || (opts && opts.instant)) {
      /* inside the app: switch immediately - just a soft staggered re-entrance of the UI, no curtain */
      lang = next; rebuild();
      if (!rm) {
        var sh = $('.shell');
        if (sh) { sh.classList.remove('lang-flip'); void sh.offsetWidth; sh.classList.add('lang-flip'); setTimeout(function () { sh.classList.remove('lang-flip'); }, 700); }
      }
      return;
    }
    langBusy = true;
    var veil = document.createElement('div');
    veil.className = 'lang-veil to-' + next;
    veil.innerHTML =
      '<div class="lv-bg"></div>' +
      '<div class="lv-edge"></div>' +
      '<div class="lv-grid"></div>' +
      '<div class="lv-content">' +
      '<span class="lv-flag">' + (next === 'fa' ? FLAG_IR_BIG : FLAG_GB_BIG) + '</span>' +
      '<span class="lv-name">' + (next === 'fa' ? 'پارسی' : 'English') + '</span>' +
      '<span class="lv-sub">' + (next === 'fa' ? 'در حال تغییر زبان' : 'Switching language') + '</span>' +
      '<span class="lv-bar"><i></i></span>' +
      '</div>';
    document.body.appendChild(veil);
    document.body.classList.add('lang-switching');
    // 1) sweep in
    requestAnimationFrame(function () { requestAnimationFrame(function () { veil.classList.add('in'); }); });
    // 2) rebuild under the curtain
    setTimeout(function () {
      lang = next; rebuild();
      var root = document.querySelector('body.gated') ? $('#gate') : $('.shell');
      if (root) { root.classList.remove('lang-enter'); void root.offsetWidth; root.classList.add('lang-enter'); }
    }, 520);
    // 3) wipe out
    setTimeout(function () { veil.classList.add('out'); }, 900);
    setTimeout(function () {
      if (veil.parentNode) veil.parentNode.removeChild(veil);
      document.body.classList.remove('lang-switching');
      var root = $('.shell'); if (root) root.classList.remove('lang-enter');
      var g = $('#gate'); if (g) g.classList.remove('lang-enter');
      langBusy = false;
    }, 1600);
  }
  /* Game Room asks through this event so its language control changes the
     hidden Academy shell as well as the visible room. */
  document.addEventListener('capitalquest:language', function (event) {
    var next = event && event.detail && event.detail.lang;
    if ((next !== 'fa' && next !== 'en') || next === lang) return;
    switchLanguage(next, function () { persistLanguageChoice(); applyLang(); renderAll(); }, { instant: true });
  });

  var FLAG_GB_BIG = '<svg viewBox="0 0 60 30" width="84" height="42" aria-hidden="true"><clipPath id="cwgbB"><path d="M0 0v30h60V0z"/></clipPath><path d="M0 0v30h60V0z" fill="#012169"/><path d="M0 0l60 30m0-30L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30m0-30L0 30" clip-path="url(#cwgbB)" stroke="#C8102E" stroke-width="4"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></svg>';
  var FLAG_IR_BIG = '<svg viewBox="0 0 60 30" width="84" height="42" aria-hidden="true"><rect width="60" height="30" fill="#fff"/><rect width="60" height="10" fill="#239F40"/><rect y="20" width="60" height="10" fill="#DA0000"/><circle cx="30" cy="15" r="4.2" fill="none" stroke="#DA0000" stroke-width="1.6"/><path d="M30 10.2v9.6" stroke="#DA0000" stroke-width="1.4"/></svg>';

  function wordmark() {
    return '<span class="wm"><span class="wm-a">' + esc(T('app.nameA')) + '</span><span class="wm-b">' + esc(T('app.nameB')) + '</span></span>';
  }

  function renderBrand() {
    mountGlobe($('#brandMark'), 42);
    mountGlobe($('#topMark'), 40);
    $('#brandTitle').innerHTML = wordmark();
    $('#topTitle').innerHTML = wordmark();
    $('#brandSub').innerHTML = ico('database', 13) + '<span>' + T('app.items', { n: fmt(ITEMS.length) }) + '</span>';
    $('#topSub').innerHTML = '<span>' + T('app.items', { n: fmt(ITEMS.length) }) + '</span>';
    $('#topTheme').innerHTML = ico(theme === 'dark' ? 'sun' : 'moon', 18);
    var tl = $('#topLang'); if (tl) { tl.outerHTML = langSwitchHtml('topLang'); }
    bindLangSwitch('topLang', function (l) { switchLanguage(l, function () { persistLanguageChoice(); applyLang(); renderAll(); }); });
    $('#modesTitle').innerHTML = ico('grid', 13) + '<span>' + T('nav.study') + '</span>';
    $('#shortcutsTitle').innerHTML = ico('keyboard', 13) + '<span>' + T('nav.shortcuts') + '</span>';
    $('#groupsTitle').innerHTML = ico('compass', 13) + '<span>' + T('panel.groups') + '</span>';
    $('#recentTitle').innerHTML = ico('activity', 13) + '<span>' + T('panel.recent') + '</span>';
    $('#dataTitle').innerHTML = ico('shield', 13) + '<span>' + T('nav.data') + '</span>';
    $('#btnExport').innerHTML = ico('download', 16) + '<span>' + T('panel.export') + '</span>';
    $('#btnImport').innerHTML = ico('upload', 16) + '<span>' + T('panel.import') + '</span>';
    $('#btnClear').innerHTML = ico('trash', 16) + '<span>' + T('panel.clear') + '</span>';
    renderAccountCard();
  }

  /* ---- illustrated avatar presets: 10 painted portraits bundled as WebP data URIs (window.CW_AVATARS) ---- */
  var PRESET_COUNT = 10;
  function presetSrc(i) {
    var key = 'a' + ((i % PRESET_COUNT) + 1 < 10 ? '0' : '') + ((i % PRESET_COUNT) + 1);
    if (window.CW_AVATARS && window.CW_AVATARS[key]) return window.CW_AVATARS[key];
    return 'assets/avatars/' + key + '.webp';
  }

  function avatarHtml(u, size) {
    var cls = 'avatar ' + esc(u.avatar || 'indigo') + (size ? ' ' + size : '');
    var px = size === 'lg' ? 96 : (size === 'sm' ? 30 : 38);
    if (u.photo) return '<span class="' + cls + ' has-img" aria-hidden="true"><img src="' + u.photo + '" alt="" /></span>';
    if (u.preset != null && u.preset >= 0) return '<span class="' + cls + ' has-img" aria-hidden="true"><img src="' + presetSrc(u.preset) + '" alt="" /></span>';
    var initial = (u.displayName || u.username || '?').trim().charAt(0);
    return '<span class="' + cls + '" aria-hidden="true">' + esc(initial) + '</span>';
  }

  /* client-side square crop + resize to 192px JPEG data URI */
  function readPhoto(file, cb) {
    if (!file || !/^image\//.test(file.type)) { cb(null); return; }
    var fr = new FileReader();
    fr.onload = function () {
      var img = new Image();
      img.onload = function () {
        var S = 192, side = Math.min(img.width, img.height);
        var sx = (img.width - side) / 2, sy = (img.height - side) / 2;
        var cvs = document.createElement('canvas'); cvs.width = S; cvs.height = S;
        var ctx = cvs.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, sx, sy, side, side, 0, 0, S, S);
        cb(cvs.toDataURL('image/jpeg', .86));
      };
      img.onerror = function () { cb(null); };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }

  function renderAccountCard() {
    var slot = $('#accountSlot');
    if (!slot) return;
    if (!user) { slot.innerHTML = ''; return; }
    var m = metrics();
    slot.innerHTML =
      '<button type="button" class="account-card' + (mode === 'profile' ? ' active' : '') + '" id="accountCard" data-accent="' + esc(user.avatar || 'indigo') + '" title="' + esc(T('mode.profile')) + '">' +
      avatarHtml(user) +
      '<span class="acc-meta"><span class="acc-name">' + esc(user.displayName) + '</span>' +
      '<span class="acc-sub">' + ico('award', 12) + '<span>' + esc(T('profile.level')) + ' ' + fmt(m.level) + ' · ' + fmt(m.xp) + ' ' + esc(T('profile.xp')) + '</span></span></span>' +
      '<span class="acc-chev">' + ico('chevronRight', 16) + '</span>' +
      '</button>';
    $('#accountCard').addEventListener('click', function () { setMode('profile'); });
    var ta = $('#topAcc');
    if (ta) {
      ta.innerHTML = avatarHtml(user, 'sm');
      ta.setAttribute('data-accent', user.avatar || 'indigo');
      ta.onclick = function () { setMode('profile'); };
    }
  }

  function renderModes() {
    var host = $('#modeList');
    host.innerHTML = MODES.map(function (m) {
      return '<button type="button" class="mode-btn' + (m.id === mode ? ' active' : '') + '" data-mode="' + m.id + '">' +
        '<span class="mode-ico">' + ico(m.icon, 18) + '</span>' +
        '<span class="mode-meta"><span class="mode-name">' + esc(T('mode.' + m.id)) + '</span>' +
        '<span class="mode-desc">' + esc(T('mode.' + m.id + '.desc')) + '</span></span>' +
        '</button>';
    }).join('');
    $$('.mode-btn', host).forEach(function (b) {
      b.addEventListener('click', function () { setMode(b.dataset.mode); });
    });
    var tabs = $('#modeTabs');
    if (tabs) {
      tabs.innerHTML = MODES.map(function (m) {
        return '<button type="button" class="mode-tab' + (m.id === mode ? ' active' : '') + '" data-mode="' + m.id + '">' +
          ico(m.icon, 15) + '<span>' + esc(T('mode.' + m.id)) + '</span></button>';
      }).join('') + (Academy ? Academy.tabHtml(academyOn()) : '');
      $$('.mode-tab', tabs).forEach(function (b) {
        b.addEventListener('click', function () { setMode(b.dataset.mode); });
      });
      var act = $('.mode-tab.active', tabs);
      if (act) {
        var tl = tabs.getBoundingClientRect(), al = act.getBoundingClientRect();
        var target = tabs.scrollLeft + (al.left - tl.left) - (tl.width - al.width) / 2;
        try { tabs.scrollTo({ left: target, behavior: 'smooth' }); } catch (e) { tabs.scrollLeft = target; }
      }
    }
  }

  function switchRow(name, hint, on, onToggle) {
    return '<div class="switch-row"><div class="switch-meta">' +
      '<div class="switch-name">' + esc(name) + '</div>' +
      (hint ? '<div class="switch-hint">' + esc(hint) + '</div>' : '') +
      '</div><button type="button" class="switch' + (on ? ' on' : '') + '" role="switch" aria-checked="' + (on ? 'true' : 'false') + '" aria-label="' + esc(name) + '"></button></div>';
  }

  function renderSettings() {
    var opts = GROUPS.map(function (g) {
      var n = itemsOf(g.id).length;
      return '<option value="' + g.id + '"' + (g.id === group ? ' selected' : '') + '>' +
        esc(li() === 1 ? g.fa : g.en) + ' (' + n + ')</option>';
    }).join('');

    $('#settingsCard').innerHTML =
      '<div class="sec-title">' + ico('sliders', 13) + '<span>' + T('nav.settings') + '</span></div>' +

      '<div class="field"><label class="field-label">' + ico('compass', 13) + T('set.group') + '</label>' +
      '<div class="select-wrap"><select class="input" id="selGroup">' + opts + '</select>' + ico('chevronDown', 16) + '</div></div>' +

      '<div class="field"><label class="field-label">' + ico('shuffle', 13) + T('set.direction') + '</label>' +
      '<div class="seg" id="segDir">' +
      '<button type="button" class="seg-btn' + (dir === 'c2k' ? ' active' : '') + '" data-dir="c2k">' + esc(T('set.dir.c2k')) + '</button>' +
      '<button type="button" class="seg-btn' + (dir === 'k2c' ? ' active' : '') + '" data-dir="k2c">' + esc(T('set.dir.k2c')) + '</button>' +
      '</div></div>' +

      '<div class="field"><label class="field-label">' + ico('palette', 13) + T('set.theme') + '</label>' +
      '<div class="seg" id="segTheme">' +
      '<button type="button" class="seg-btn' + (theme === 'dark' ? ' active' : '') + '" data-theme="dark">' + ico('moon', 15) + esc(T('set.theme.dark')) + '</button>' +
      '<button type="button" class="seg-btn' + (theme === 'light' ? ' active' : '') + '" data-theme="light">' + ico('sun', 15) + esc(T('set.theme.light')) + '</button>' +
      '</div></div>' +

      '<div class="field"><label class="field-label">' + ico('languages', 13) + T('set.language') + '</label>' +
      '<div class="seg" id="segLang">' +
      '<button type="button" class="seg-btn' + (lang === 'en' ? ' active' : '') + '" data-lang="en">English</button>' +
      '<button type="button" class="seg-btn' + (lang === 'fa' ? ' active' : '') + '" data-lang="fa">پارسی</button>' +
      '</div></div>' +

      '<div>' +
      switchRow(T('set.flags'), T('set.flags.hint'), flagsOn) +
      switchRow(T('set.strict'), T('set.strict.hint'), strictOn) +
      switchRow(T('set.sound'), T('set.sound.hint'), soundOn) +
      '</div>';

    $('#selGroup').addEventListener('change', function (e) {
      group = e.target.value; Store.set('group', group);
      quietRender = true;
      try { resetSession(); renderHead(); renderMode(); renderPanel(); } finally { quietRender = false; }
    });
    $$('#segDir .seg-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        dir = b.dataset.dir; Store.set('direction', dir);
        resetSession(); renderSettings(); renderHead(); renderMode();
      });
    });
    $$('#segTheme .seg-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        theme = b.dataset.theme; Store.set('theme', theme); applyTheme(); renderSettings(); renderBrand();
        if (mode === 'map' || mode === 'academy') renderMode();
        renderPanel();
      });
    });
    $$('#segLang .seg-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        switchLanguage(b.dataset.lang, function () { persistLanguageChoice(); applyLang(); renderAll(); });
      });
    });
    var sw = $$('#settingsCard .switch');
    sw[0].addEventListener('click', function () {
      flagsOn = !flagsOn; Store.set('flags', flagsOn); renderSettings(); renderMode();
    });
    sw[1].addEventListener('click', function () {
      strictOn = !strictOn; Store.set('strict', strictOn); renderSettings();
      toast(strictOn ? T('set.strict') : T('toast.saved'), 'indigo');
    });
    sw[2].addEventListener('click', function () {
      soundOn = !soundOn; Store.set('sound', soundOn); renderSettings();
      if (soundOn) sfx('ok');
      toast(T('toast.saved'), 'indigo');
    });
  }

  function renderShortcuts() {
    var rows = [
      ['shortcut.enter', ['Enter']],
      ['shortcut.next', ['Enter']],
      ['shortcut.reveal', ['R']],
      ['shortcut.flip', ['Space']],
      ['shortcut.mode', ['1', '8']]
    ];
    $('#shortcutList').innerHTML = rows.map(function (r) {
      return '<div class="shortcut-row"><span>' + esc(T(r[0])) + '</span><span class="keys">' +
        r[1].map(function (k) { return '<span class="kbd">' + k + '</span>'; }).join('') + '</span></div>';
    }).join('');
  }

  function renderMobileStageAction() {
    var slot = $('#mobileStageAction');
    if (!slot) return;
    slot.innerHTML = '';
    /* Academy and Map own their controls. Profile keeps its full account tools in its page.
       Every typed-study mode keeps the displaced restart action here on phones. */
    if (academyOn() || mode === 'profile' || mode === 'map') return;
    var extra = mode === 'flash'
      ? '<button type="button" class="btn btn-ghost mobile-stage-action-btn" id="mobileShuffleDeck">' + ico('shuffle', 15) + '<span>' + esc(T('flash.shuffle')) + '</span></button>'
      : '';
    slot.innerHTML = extra + '<button type="button" class="btn btn-ghost mobile-stage-action-btn" id="mobileRestart">' + ico('rotateCcw', 15) + '<span>' + esc(T('stage.restart')) + '</span></button>';
    var restart = $('#mobileRestart');
    if (restart) restart.addEventListener('click', function () { resetSession(); renderMode(); renderPanel(); });
    var shuffle = $('#mobileShuffleDeck');
    if (shuffle) shuffle.addEventListener('click', function () { buildQueue(); renderMode(); });
  }

  function renderHead() {
    var items = itemsOf(group);
    var head = $('#stageHead');
    head.innerHTML =
      '<div class="stage-head-left">' +
      (mode === 'profile' && Auth.current()
        ? '<span class="stage-head-ico stage-head-avatar" data-accent="' + esc(Auth.current().avatar || 'indigo') + '">' + avatarHtml(Auth.current(), 'md') + '</span>'
        : '<span class="stage-head-ico">' + ico(MODE_ICONS[mode], 20) + '</span>') +
      '<div><div class="stage-title">' + esc(T('mode.' + mode)) + '</div>' +
      '<div class="stage-sub">' + esc(T('mode.' + mode + '.desc')) + '</div></div>' +
      '</div>' +
      '<div class="stage-head-right">' +
      (academyOn() && Academy ? Academy.headRight() + '</div>' :
      '<span class="pill pill-indigo">' + ico('compass', 13) + esc(gname(group)) + '</span>' +
      '<span class="pill">' + ico('database', 13) + fmt(items.length) + ' ' + T('app.items', { n: '' }).trim() + '</span>' +
      (mode === 'map' || mode === 'profile' ? '' : '<span class="pill">' + ico('shuffle', 13) + esc(dir === 'c2k' ? T('set.dir.c2k') : T('set.dir.k2c')) + '</span>') +
      (mode === 'flash' ? '<button type="button" class="btn btn-ghost" id="btnShuffleDeck">' + ico('shuffle', 16) + esc(T('flash.shuffle')) + '</button>' : '') +
      (mode === 'profile'
        ? '<button type="button" class="btn btn-ghost" id="btnLogoutHead">' + ico('logOut', 16) + esc(T('profile.logout')) + '</button>'
        : '<button type="button" class="btn btn-ghost" id="btnRestart">' + ico('rotateCcw', 16) + esc(T('stage.restart')) + '</button>') +
      '</div>');

    if (academyOn() && Academy) Academy.bindHead(head);
    var br = $('#btnRestart');
    if (br) br.addEventListener('click', function () { resetSession(); renderMode(); renderPanel(); });
    var bs = $('#btnShuffleDeck');
    if (bs) bs.addEventListener('click', function () { buildQueue(); renderMode(); });
    var bl = $('#btnLogoutHead');
    if (bl) bl.addEventListener('click', logout);
    renderMobileStageAction();
  }

  /* ------------------------------ render: panel ------------------------------ */

  function ringSVG(pct) {
    var r = 72, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
    return '<svg width="168" height="168" viewBox="0 0 168 168" aria-hidden="true">' +
      '<defs><linearGradient id="cwRing" x1="0%" y1="0%" x2="100%" y2="100%">' +
      '<stop offset="0%" stop-color="' + cssVar('--indigo') + '"/>' +
      '<stop offset="100%" stop-color="' + cssVar('--violet') + '"/></linearGradient></defs>' +
      '<circle cx="84" cy="84" r="' + r + '" fill="none" stroke="' + cssVar('--surface-3') + '" stroke-width="13"/>' +
      '<circle cx="84" cy="84" r="' + r + '" fill="none" stroke="url(#cwRing)" stroke-width="13" stroke-linecap="round" ' +
      'stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg>';
  }

  function renderPanel() {
    if (academyOn() && Academy) { Academy.renderPanel(); return; }
    var items = itemsOf(group);
    var st = Store.statsFor(items);
    var tot = S.totals;

    $('#groupsTitle').innerHTML = ico('compass', 13) + '<span>' + T('panel.groups') + '</span>';
    $('#recentTitle').innerHTML = ico('activity', 13) + '<span>' + T('panel.recent') + '</span>';
    var wrap = $('#ringWrap');
    if (!wrap.dataset.built) {
      // build at 0 and animate to the real value on the next frame (the ring
      // used to be built at 0 and only updated on later renders, so after a
      // page refresh the arc stayed empty while the number was right)
      wrap.innerHTML = ringSVG(0) +
        '<div class="ring-center"><div class="ring-num"><span id="ringNum">0</span><small>%</small></div>' +
        '<div class="ring-lab">' + esc(T('panel.mastery')) + '</div></div>';
      wrap.dataset.built = '1';
      (function (target) {
        var circ0 = wrap.querySelectorAll('circle')[1];
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          if (circ0 && circ0.isConnected) circ0.setAttribute('stroke-dashoffset', (2 * Math.PI * 72 * (1 - target / 100)).toFixed(1));
        }); });
      })(st.mastery);
    } else {
      var svg = wrap.querySelector('svg');
      var r = 72, c = 2 * Math.PI * r;
      var circ = svg.querySelectorAll('circle')[1];
      var stops = svg.querySelectorAll('stop');
      if (stops[0]) stops[0].setAttribute('stop-color', cssVar('--indigo'));
      if (stops[1]) stops[1].setAttribute('stop-color', cssVar('--violet'));
      if (svg.querySelectorAll('circle')[0]) {
        svg.querySelectorAll('circle')[0].setAttribute('stroke', cssVar('--surface-3'));
      }
      circ.setAttribute('stroke-dashoffset', (c * (1 - st.mastery / 100)).toFixed(1));
      circ.setAttribute('stroke', 'url(#cwRing)');
    }
    $('#ringNum').textContent = fmt(st.mastery);
    $('#ringSub').innerHTML = '<span class="pill">' + ico('trophy', 13) +
      fmt(st.mastered) + ' ' + esc(T('panel.masteredCount')) + '</span>';

    var acc = (session.correct + session.wrong)
      ? Math.round(session.correct / (session.correct + session.wrong) * 100) : st.accuracy;

    $('#statGrid').innerHTML =
      stat(st.seen + '/' + fmt(items.length), T('panel.seen'), 'indigo') +
      stat(fmt(acc) + '%', T('panel.avgAccuracy'), 'ok') +
      stat(fmt(st.weak), T('panel.weakCount'), 'bad') +
      stat(fmt(session.streak), T('panel.streak'), 'warn');

    $('#groupBars').innerHTML = GROUPS.map(function (g) {
      var gi = itemsOf(g.id);
      var s = Store.statsFor(gi);
      var band = s.mastery === 0 ? 'weak' : Store.band(s.mastery);
      return '<button type="button" class="bar-row" data-group="' + g.id + '">' +
        '<span class="bar-name">' + ico(g.id === 'world' ? 'globe' : (g.id === 'territories' ? 'mapPin' : 'compass'), 14) +
        esc(li() === 1 ? g.fa : g.en) + '</span>' +
        '<span class="bar-val">' + fmt(s.mastery) + '% · ' + fmt(gi.length) + '</span>' +
        '<span class="bar-track ' + band + '"><i style="width:' + (gi.length ? s.mastery : 0) + '%"></i></span>' +
        '</button>';
    }).join('');
    // entrance animations of the ring number / stat tiles should play once, not
    // on every re-render (clicking a group row rebuilds the panel and made the
    // tiles "jump"); mark the panel settled after the first paint
    var panelEl = document.querySelector('.panel');
    if (panelEl && !panelEl.dataset.settleTimer) {
      panelEl.dataset.settleTimer = '1';
      setTimeout(function () { panelEl.classList.add('settled'); }, 1400);
    }
    $$('#groupBars .bar-row').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.group === group) return;   // same group: nothing to do, don't re-render anything
        group = b.dataset.group; Store.set('group', group);
        quietRender = true;
        try { resetSession(); renderSettings(); renderHead(); renderMode(); renderPanel(); } finally { quietRender = false; }
      });
    });

    var ids = items.reduce(function (m, i) { m[i.id] = 1; return m; }, {});
    var recents = S.recent.filter(function (r) { return ids[r.id]; }).slice(0, 7);
    $('#recentList').innerHTML = recents.length ? recents.map(function (r) {
      var it = itemById(r.id);
      if (!it) return '';
      return '<div class="recent-row"><span class="recent-ico ' + (r.ok ? 'ok' : 'no') + '">' +
        ico(r.ok ? 'check' : 'x', 13) + '</span>' +
        '<img class="flag-sm" src="' + flagPath(it) + '" alt="" />' +
        '<span class="recent-name">' + esc(cname(it)) + '</span>' +
        '<span class="recent-cap">' + esc(kname(it)) + '</span></div>';
    }).join('') : '<div class="recent-row" style="color:var(--text-mute);justify-content:center;">' +
      ico('info', 14) + '<span>' + esc(T('panel.recentEmpty')) + '</span></div>';
  }

  function stat(val, lab, kind) {
    return '<div class="stat ' + (kind || '') + '"><div class="stat-val num">' + fmt(val) + '</div>' +
      '<div class="stat-lab">' + esc(lab) + '</div></div>';
  }

  /* ------------------------------ shared quiz bits ------------------------------ */

  function progressBar() {
    var pct = queue.length ? ((qi) / queue.length) * 100 : 0;
    return '<div class="q-progress"><i style="width:' + pct.toFixed(1) + '%"></i></div>';
  }

  function counters() {
    return '<div class="counters">' +
      '<div class="counter ok"><div class="counter-val">' + fmt(session.correct) + '</div><div class="counter-lab">' + esc(T('stage.counter.correct')) + '</div></div>' +
      '<div class="counter bad"><div class="counter-val">' + fmt(session.wrong) + '</div><div class="counter-lab">' + esc(T('stage.counter.wrong')) + '</div></div>' +
      '<div class="counter warn"><div class="counter-val">' + fmt(session.streak) + '</div><div class="counter-lab">' + esc(T('stage.counter.streak')) + '</div></div>' +
      '<div class="counter indigo"><div class="counter-val">' + fmt(session.best) + '</div><div class="counter-lab">' + esc(T('stage.counter.best')) + '</div></div>' +
      '</div>';
  }

  function promptHtml(label, value, sub) {
    return '<div class="prompt">' + (label ? '<div class="prompt-label">' + ico('help', 13) + esc(label) + '</div>' : '') +
      '<div class="prompt-value">' + esc(value) + '</div>' +
      (sub ? '<div class="prompt-sub">' + sub + '</div>' : '') + '</div>';
  }

  function flagHtml(it, cls) {
    return '<img class="' + (cls || 'flag-lg') + '" src="' + flagPath(it) + '" alt="" onerror="this.style.visibility=\'hidden\'" />';
  }

  /* Flag Challenge has one fixed mechanic: flag → country. It must never
     inherit the global Country/Capital direction preference. */
  function questionText() {
    if (mode === 'flag') return T('stage.question.flag.c2k');
    return dir === 'c2k' ? T('stage.question.c2k') : T('stage.question.k2c');
  }

  function promptValueFor(it) { return dir === 'c2k' ? cname(it) : kname(it); }
  function answerValueFor(it) { return mode === 'flag' ? cname(it) : (dir === 'c2k' ? kname(it) : cname(it)); }

  function feedbackHtml(ok, fuzzy, extra) {
    var title = ok ? (fuzzy ? T('stage.close') : T('stage.correct')) : T('stage.incorrect');
    return '<div class="feedback ' + (ok ? 'ok' : 'no') + '">' +
      '<div class="fb-head">' + ico(ok ? 'circleCheck' : 'circleX', 18) + esc(title) + '</div>' +
      (extra || '') + '</div>';
  }

  function answerFeedbackLine(it, showFlag) {
    return '<div class="fb-body">' + esc(T('stage.answerWas')) + ' <span class="fb-answer-pair">' +
      (showFlag ? flagHtml(it, 'flag-inline') : '') +
      '<span class="fb-answer">' + esc(answerValueFor(it)) + '</span></span></div>';
  }

  function answerRevealHtml(it) {
    var alts = (it.a || []).map(function (p) { return p[li()]; }).filter(Boolean).slice(0, 4);
    return answerFeedbackLine(it, mode === 'flag' || flagsOn) +
      (alts.length ? '<div class="fb-alt">' + esc(T('stage.alsoAccepted')) + ' ' + esc(alts.join(' · ')) + '</div>' : '');
  }

  function emptyState() {
    return '<div class="empty"><div class="empty-ico">' + ico('search', 26) + '</div>' +
      '<h3 style="font-size:16px;margin-bottom:6px;">' + esc(T('empty.title')) + '</h3>' +
      '<p style="font-size:13.5px;">' + esc(T('empty.body')) + '</p></div>';
  }

  /* ------------------------------ mode: typed (classic / flag / weak) ------------------------------ */

  function flagQuestionHtml() {
    return '<div class="prompt"><div class="prompt-value flag-q">' + esc(questionText()) + '</div></div>';   /* no "Flag challenge" label above the question */
  }

  function firstStopBar() {
    var fa = lang === 'fa';
    return '<div class="cq-firststop" role="status">' +
      '<span class="cq-fs-dot" aria-hidden="true"></span>' +
      ico('sparkles', 13) +
      '<span>' + (fa ? 'ایست اول' : 'First stop') + '</span>' +
      '<span class="cq-fs-sep" aria-hidden="true">/</span>' +
      '<b>' + (fa ? 'ژاپن' : 'Japan') + '</b>' +
      '<span class="cq-fs-note">' + (fa ? 'سفرت از اینجا شروع می‌شود' : 'your journey starts here') + '</span>' +
      '</div>';
  }

  function renderTyped() {
    var quiz = $('#quiz');
    if (!current) { quiz.innerHTML = emptyState(); return; }
    var it = claimFirstStopOnRender(current);
    var showFlag = (mode === 'flag') || (flagsOn && dir === 'c2k');

    quiz.innerHTML = progressBar() +
      (firstStopMarked && it.id === FIRST_STOP_ID ? firstStopBar() : '') +
      (showFlag ? '<div class="flag-stage">' + flagHtml(it) + '</div>' : '') +
      (mode === 'flag' ? flagQuestionHtml() : promptHtml(dir === 'c2k' ? '' : questionText(), promptValueFor(it))) +   /* country→capital: just the country name under the flag, no question label */
      '<div class="answer-row">' +
      '<input class="answer-input" id="answerInput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(T('stage.typePlaceholder')) + '" />' +
      '<button class="btn btn-primary btn-lg" id="btnCheck" type="button">' + ico('check', 18) + esc(T('stage.enter')) + '</button>' +
      '</div>' +
      '<div class="answer-actions">' +
      '<button class="btn" id="btnReveal" type="button">' + ico('eye', 16) + esc(T('stage.reveal')) + ' <span class="kbd">R</span></button>' +
      '<button class="btn btn-ghost" id="btnSkip" type="button">' + ico('arrowRight', 16) + esc(T('stage.skip')) + '</button>' +
      '</div>' +
      '<div id="fbHost"></div>' + counters();

    var answeredOk = false;
    var input = $('#answerInput');
    softFocus(input);
    $('#btnCheck').addEventListener('click', function () { submitTyped(input); });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (revealed || answeredOk) { nextQuestion(); } else { submitTyped(input); }
      }
    });
    $('#btnReveal').addEventListener('click', function () { doReveal(); });
    $('#btnSkip').addEventListener('click', function () { doReveal(true); });

    function doReveal(countAsSkip) {
      revealed = true;
      if (!recorded) record(it, false);
      var input2 = $('#answerInput');
      input2.disabled = true;
      input2.classList.add('no');
      if (!countAsSkip && input2.value) input2.value = input2.value;
      $('#fbHost').innerHTML = feedbackHtml(false, false, answerRevealHtml(it)) +
        '<div class="answer-actions" style="margin-top:14px;"><button class="btn btn-primary" id="btnNext" type="button">' +
        ico('arrowRight', 16) + esc(T('stage.next')) + ' <span class="kbd">Enter</span></button></div>';
      $('#btnNext').addEventListener('click', nextQuestion);
      softFocus($('#btnNext'));
    }

    function submitTyped(inp) {
      var val = inp.value;
      if (!val.trim()) { softFocus(inp); return; }
      /* checkAnswer uses k2c for a country-name target; Flag Challenge always
         needs that direction even when the account setting is Country → Capital. */
      var res = Store.checkAnswer(it, val, lang, mode === 'flag' ? 'k2c' : dir, strictOn);
      record(it, res.ok);
      if (res.ok) {
        inp.classList.add('ok'); inp.disabled = true;
        answeredOk = true;
        $('#fbHost').innerHTML = feedbackHtml(true, res.fuzzy,
          answerFeedbackLine(it, mode === 'flag' || flagsOn)) +
          '<div class="answer-actions" style="margin-top:14px;"><button class="btn btn-primary" id="btnNext" type="button">' +
          ico('arrowRight', 16) + esc(T('stage.next')) + ' <span class="kbd">Enter</span></button></div>';
        $('#btnNext').addEventListener('click', nextQuestion);
        softFocus($('#btnNext'));
      } else {
        inp.classList.add('no');
        quiz.classList.add('shake');
        setTimeout(function () { quiz.classList.remove('shake'); }, 400);
        $('#fbHost').innerHTML = feedbackHtml(false, false,
          '<div class="fb-body">' + esc(T('stage.incorrect')) + ' — ' + esc(T('stage.reveal')) + '</div>');
        setTimeout(function () { inp.classList.remove('no'); if (!COARSE) inp.select(); }, 500);
      }
    }
  }

  function nextQuestion() {
    clearAdvance();
    advance();
    renderMode();
  }

  /* ------------------------------ mode: multiple choice ------------------------------ */

  function renderMC() {
    var quiz = $('#quiz');
    if (!current) { quiz.innerHTML = emptyState(); return; }
    var it = current;
    var pool = itemsOf(group).filter(function (x) { return x.id !== it.id; });
    var same = shuffle(pool.filter(function (x) { return x.s === it.s; }));
    var picks = [];
    same.concat(shuffle(pool)).forEach(function (x) { if (picks.length < 3 && picks.indexOf(x) < 0) picks.push(x); });
    var options = shuffle(picks.concat([it]));
    var keys = ['1', '2', '3', '4'];

    quiz.innerHTML = progressBar() +
      promptHtml(dir === 'c2k' ? '' : questionText(), promptValueFor(it), esc(T('stage.choose'))) +
      (flagsOn && dir === 'c2k' ? '<div class="flag-stage">' + flagHtml(it) + '</div>' : '') +
      '<div class="choices">' + options.map(function (o, i) {
        var label = dir === 'c2k' ? kname(o) : cname(o);
        return '<button type="button" class="choice" data-id="' + o.id + '">' +
          '<span class="choice-key">' + keys[i] + '</span><span>' + esc(label) + '</span>' +
          (dir === 'k2c' && flagsOn ? flagHtml(o, 'flag-inline') : '') + '</button>';
      }).join('') + '</div>' +
      '<div id="fbHost"></div>' + counters();

    $$('.choice', quiz).forEach(function (b) {
      b.addEventListener('click', function () { choose(b); });
    });

    function choose(btn) {
      var ok = btn.dataset.id === it.id;
      record(it, ok);
      $$('.choice', quiz).forEach(function (b) {
        b.disabled = true;
        if (b.dataset.id === it.id) b.classList.add('correct');
        else if (b === btn) b.classList.add('wrong');
      });
      if (!ok) {
        quiz.classList.add('shake');
        setTimeout(function () { quiz.classList.remove('shake'); }, 400);
      }
      $('#fbHost').innerHTML = feedbackHtml(ok, false, answerFeedbackLine(it, flagsOn));
      clearAdvance(); advanceTimer = setTimeout(function () { advanceTimer = 0; if (mode === 'mc') nextQuestion(); }, ok ? 750 : 1500);
    }
  }

  /* ------------------------------ mode: timed sprint ------------------------------ */

  var sprint = { on: false, left: 60, timer: null };

  function renderSprint() {
    var quiz = $('#quiz');

    if (!sprint.on) {
      var best = S.sprintBest || 0;
      var st = Store.statsFor(itemsOf(group));
      quiz.innerHTML = '<div class="complete" style="margin:auto;">' +
        '<div class="complete-ico">' + ico('timer', 34) + '</div>' +
        '<h2>' + esc(T('sprint.title')) + '</h2>' +
        '<p>' + esc(T('mode.sprint.desc')) + '</p>' +
        '<div class="counters" style="margin-bottom:22px;">' +
        '<div class="counter indigo"><div class="counter-val">' + fmt(best) + '</div><div class="counter-lab">' + esc(T('sprint.best')) + '</div></div>' +
        '<div class="counter ok"><div class="counter-val">' + fmt(st.seen) + '</div><div class="counter-lab">' + esc(T('panel.seen')) + '</div></div>' +
        '</div>' +
        '<button class="btn btn-primary btn-lg" id="btnGo" type="button">' + ico('zap', 18) + esc(T('sprint.go')) + '</button>' +
        '</div>';
      $('#btnGo').addEventListener('click', function () { startSprint(); });
      return;
    }

    if (!current) { buildQueue(); if (!current) { quiz.innerHTML = emptyState(); return; } }

    var it = current;
    quiz.innerHTML = '<div class="timer-wrap"><div class="timer-bar" id="tBar"><i style="width:100%"></i></div>' +
      '<div class="timer-num num" id="tNum">' + fmt(sprint.left) + '</div></div>' +
      promptHtml(dir === 'c2k' ? '' : questionText(), promptValueFor(it)) +
      (flagsOn && dir === 'c2k' ? '<div class="flag-stage" style="margin:8px auto 10px;">' + flagHtml(it, 'flag-md') + '</div>' : '') +
      '<div class="answer-row">' +
      '<input class="answer-input" id="answerInput" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(T('stage.typePlaceholder')) + '" />' +
      '<button class="btn btn-primary btn-lg" id="btnCheck" type="button">' + ico('check', 18) + '</button>' +
      '</div>' +
      '<div id="fbHost"></div>' +
      '<div class="counters">' +
      '<div class="counter ok"><div class="counter-val">' + fmt(session.correct) + '</div><div class="counter-lab">' + esc(T('stage.counter.correct')) + '</div></div>' +
      '<div class="counter bad"><div class="counter-val">' + fmt(session.wrong) + '</div><div class="counter-lab">' + esc(T('stage.counter.wrong')) + '</div></div>' +
      '<div class="counter warn"><div class="counter-val">' + fmt(session.streak) + '</div><div class="counter-lab">' + esc(T('stage.counter.streak')) + '</div></div>' +
      '</div>';

    var input = $('#answerInput');
    softFocus(input);
    $('#btnCheck').addEventListener('click', function () { submit(input); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(input); } });

    function submit(inp) {
      var val = inp.value;
      if (!val.trim()) return;
      var res = Store.checkAnswer(it, val, lang, dir, strictOn);
      record(it, res.ok);
      if (res.ok) {
        inp.classList.add('ok');
        $('#fbHost').innerHTML = feedbackHtml(true, res.fuzzy, '');
      } else {
        inp.classList.add('no');
        $('#fbHost').innerHTML = feedbackHtml(false, false, answerRevealHtml(it));
      }
      inp.disabled = true;
      setTimeout(function () { advance(); renderSprint(); }, res.ok ? 420 : 1100);
    }
  }

  function startSprint() {
    session = { correct: 0, wrong: 0, streak: 0, best: 0, answered: 0 };
    buildQueue();
    sprint.on = true;
    sprint.left = 60;
    renderSprint();
    clearInterval(sprint.timer);
    sprint.timer = setInterval(function () {
      sprint.left--;
      var bar = $('#tBar'), num = $('#tNum');
      if (bar) {
        bar.firstElementChild.style.width = (sprint.left / 60 * 100) + '%';
        if (sprint.left <= 15) bar.classList.add('low');
      }
      if (num) num.textContent = fmt(sprint.left);
      if (sprint.left > 0 && sprint.left <= 5) sfx('tick');
      if (sprint.left <= 0) endSprint();
    }, 1000);
  }

  function endSprint() {
    clearInterval(sprint.timer);
    sprint.on = false;
    var prevBest = S.sprintBest || 0;
    var newBest = session.correct > 0 && session.correct > prevBest;
    if (newBest) { Store.set('sprintBest', session.correct); }
    var quiz = $('#quiz');
    var acc = (session.correct + session.wrong) ? Math.round(session.correct / (session.correct + session.wrong) * 100) : 0;
    /* outcome tiers: nothing answered -> timeout; answered but 0 correct -> fail; new record -> record; otherwise -> done */
    var tier = session.answered === 0 ? 'timeout' : session.correct === 0 ? 'fail' : newBest ? 'record' : 'done';
    var icon = tier === 'timeout' ? 'hourglass' : tier === 'fail' ? 'circleX' : tier === 'record' ? 'award' : 'trophy';
    var title = tier === 'timeout' ? T('sprint.timeout') : tier === 'fail' ? T('sprint.zero') : tier === 'record' ? T('sprint.record') : T('sprint.final');
    var body = tier === 'timeout' ? T('sprint.timeoutBody') : tier === 'fail' ? T('sprint.zeroBody', { n: fmt(session.wrong) })
             : tier === 'record' ? T('sprint.recordBody', { n: fmt(session.correct), p: fmt(prevBest) }) : T('sprint.finalBody', { n: fmt(session.correct) });
    quiz.innerHTML = '<div class="complete tier-' + tier + '" style="margin:auto;">' +
      '<div class="complete-ico">' + ico(icon, 34) + '</div>' +
      '<h2>' + esc(title) + '</h2>' +
      '<p>' + esc(body) + '</p>' +
      '<div class="counters" style="margin-bottom:22px;">' +
      '<div class="counter ok"><div class="counter-val">' + fmt(session.correct) + '</div><div class="counter-lab">' + esc(T('stage.counter.correct')) + '</div></div>' +
      '<div class="counter bad"><div class="counter-val">' + fmt(session.wrong) + '</div><div class="counter-lab">' + esc(T('stage.counter.wrong')) + '</div></div>' +
      '<div class="counter indigo"><div class="counter-val">' + fmt(acc) + '%</div><div class="counter-lab">' + esc(T('stage.accuracy')) + '</div></div>' +
      '<div class="counter warn"><div class="counter-val">' + fmt(session.best) + '</div><div class="counter-lab">' + esc(T('stage.counter.best')) + '</div></div>' +
      '</div>' +
      '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">' +
      '<button class="btn btn-primary btn-lg" id="btnGo2" type="button">' + ico('rotateCcw', 18) + esc(T('stage.again')) + '</button>' +
      '<button class="btn btn-lg" id="btnExit" type="button">' + ico('grid', 18) + esc(T('nav.study')) + '</button>' +
      '</div></div>';
    if (tier === 'record') { sfx('fanfare'); }
    else if (tier === 'done') { sfx('win'); }
    else if (tier === 'fail') { sfx('fail'); }
    else { sfx('timeout'); }
    $('#btnGo2').addEventListener('click', function () { startSprint(); });
    $('#btnExit').addEventListener('click', function () { renderSprint(); renderPanel(); });
    renderPanel();
  }

  /* ------------------------------ mode: flashcards ------------------------------ */

  var flash = { flipped: false };

  function renderFlash() {
    var quiz = $('#quiz');
    if (!current) { quiz.innerHTML = emptyState(); return; }
    var it = current;
    flash.flipped = false;

    quiz.innerHTML = progressBar() +
      '<div class="flash-wrap">' +
      '<div class="flashcard" id="fc">' +
      '<div class="flashcard-inner">' +
      '<div class="face">' +
      '<div class="face-label">' + esc(T('flash.front')) + '</div>' +
      (flagsOn ? flagHtml(it, 'flag-md') : '') +
      '<div class="face-value">' + esc(cname(it)) + '</div>' +
      '<div class="face-hint">' + ico('mousePointerClick', 14) + esc(T('flash.flip')) + ' <span class="kbd">Space</span></div>' +
      '</div>' +
      '<div class="face face-back">' +
      '<div class="face-label">' + esc(T('flash.back')) + '</div>' +
      '<div class="face-value" style="color:var(--indigo-2);">' + esc(kname(it)) + '</div>' +
      '<div class="face-hint">' + esc(cname(it)) + '</div>' +
      '</div></div></div>' +

      '<div class="flash-nav">' +
      '<button class="btn btn-icon" id="fPrev" type="button">' + ico('chevronLeft', 18) + '</button>' +
      '<span class="flash-idx num">' + T('flash.index', { a: fmt(qi + 1), b: fmt(queue.length) }) + '</span>' +
      '<button class="btn btn-icon" id="fNext" type="button">' + ico('chevronRight', 18) + '</button>' +
      '<button class="btn" id="fFlip" type="button">' + ico('rotateCcw', 16) + esc(T('flash.flip')) + '</button>' +
      '<button class="btn btn-ok" id="fGot" type="button">' + ico('check', 16) + esc(T('flash.gotIt')) + '</button>' +
      '<button class="btn btn-danger" id="fAgain" type="button">' + ico('x', 16) + esc(T('flash.again')) + '</button>' +
      '</div>' +
      counters() +
      '</div>';

    var fc = $('#fc');
    fc.addEventListener('click', function () { flash.flipped = !flash.flipped; fc.classList.toggle('flipped'); });
    $('#fFlip').addEventListener('click', function () { flash.flipped = !flash.flipped; fc.classList.toggle('flipped'); });
    $('#fPrev').addEventListener('click', function () { qi = (qi - 1 + queue.length) % queue.length; current = queue[qi]; recorded = false; renderFlash(); });
    $('#fNext').addEventListener('click', function () { advance(); renderFlash(); });
    $('#fGot').addEventListener('click', function () { record(it, true); advance(); renderFlash(); });
    $('#fAgain').addEventListener('click', function () { record(it, false); advance(); renderFlash(); });
  }

  /* ------------------------------ mode: review table ------------------------------ */

  var rv = { q: '', filter: 'all', sort: 'country', asc: true };

  function renderReview() {
    var quiz = $('#quiz');
    quiz.innerHTML =
      '<div class="review-tools">' +
      '<div class="search-wrap">' + ico('search', 16) +
      '<input class="input" id="rvSearch" type="search" placeholder="' + esc(T('review.search')) + '" value="' + esc(rv.q) + '" /></div>' +
      '<div class="chip-row" id="rvChips">' +
      ['all', 'unseen', 'weak', 'learning', 'mastered'].map(function (f) {
        return '<button type="button" class="chip' + (rv.filter === f ? ' active' : '') + '" data-f="' + f + '">' + esc(T('review.filter.' + f)) + '</button>';
      }).join('') + '</div>' +
      '<span class="pill" id="rvCount"></span>' +
      '</div>' +
      '<div class="table-scroll"><table class="rt"><thead><tr>' +
      th('country', T('review.col.country')) + th('capital', T('review.col.capital')) +
      th('group', T('review.col.group')) + th('seen', T('review.col.seen')) +
      th('acc', T('review.col.acc')) + th('mastery', T('review.col.mastery')) +
      '<th style="text-align:end;cursor:default;"></th>' +
      '</tr></thead><tbody id="rvBody"></tbody></table></div>';

    function th(key, label) {
      var arrow = rv.sort === key ? ico(rv.asc ? 'chevronDown' : 'chevronDown', 12) : '';
      return '<th data-sort="' + key + '">' + esc(label) + (rv.sort === key ? arrow : '') + '</th>';
    }

    $('#rvSearch').addEventListener('input', function (e) { rv.q = e.target.value; renderRows(); });
    $$('#rvChips .chip').forEach(function (c) {
      c.addEventListener('click', function () {
        rv.filter = c.dataset.f;
        $$('#rvChips .chip').forEach(function (x) { x.classList.toggle('active', x === c); });
        renderRows();
      });
    });
    $$('#quiz thead th[data-sort]').forEach(function (h) {
      h.addEventListener('click', function () {
        var k = h.dataset.sort;
        if (rv.sort === k) rv.asc = !rv.asc; else { rv.sort = k; rv.asc = true; }
        renderReview();
      });
    });
    renderRows();
  }

  function renderRows() {
    var L = li();
    var q = Store.normalize(rv.q, I18n.getLang());
    var rows = itemsOf(group).filter(function (it) {
      var m = Store.masteryOf(it.id);
      var b = Store.band(m);
      if (rv.filter === 'unseen' && m !== 0) return false;
      if (rv.filter === 'weak' && b !== 'weak') return false;
      if (rv.filter === 'learning' && b !== 'learning') return false;
      if (rv.filter === 'good' && b !== 'good') return false;
      if (rv.filter === 'mastered' && b !== 'mastered') return false;
      if (q) {
        var hay = Store.normalize(it.c[0] + ' ' + it.c[1] + ' ' + it.k[0] + ' ' + it.k[1], I18n.getLang());
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });

    var dirMul = rv.asc ? 1 : -1;
    rows.sort(function (a, b) {
      var pa = S.progress[a.id], pb = S.progress[b.id];
      var va, vb;
      switch (rv.sort) {
        case 'capital': va = a.k[L]; vb = b.k[L]; break;
        case 'group': va = a.g; vb = b.g; break;
        case 'seen': va = pa ? pa.s : 0; vb = pb ? pb.s : 0; break;
        case 'acc': va = pa && pa.s ? pa.c / pa.s : -1; vb = pb && pb.s ? pb.c / pb.s : -1; break;
        case 'mastery': va = Store.masteryOf(a.id); vb = Store.masteryOf(b.id); break;
        default: va = a.c[L]; vb = b.c[L];
      }
      if (typeof va === 'string') return va.localeCompare(vb) * dirMul;
      return (va - vb) * dirMul;
    });

    $('#rvCount').innerHTML = ico('list', 13) + T('review.rows', { n: fmt(rows.length) });

    $('#rvBody').innerHTML = rows.length ? rows.map(function (it) {
      var p = S.progress[it.id];
      var m = Store.masteryOf(it.id);
      var b = Store.band(m);
      var acc = p && p.s ? Math.round(p.c / p.s * 100) : 0;
      return '<tr>' +
        '<td><div class="cell-country"><img class="flag-sm" src="' + flagPath(it) + '" alt="" />' +
        '<div><div class="nm">' + esc(it.c[L]) + '</div><div class="sub">' + esc(it.id) + '</div></div></div></td>' +
        '<td>' + esc(it.k[L]) + '</td>' +
        '<td><span class="pill" style="font-size:11px;">' + esc(gname(it.g)) + '</span></td>' +
        '<td class="mono">' + fmt(p ? p.s : 0) + '</td>' +
        '<td class="mono">' + fmt(acc) + '%</td>' +
        '<td><div class="mastery-cell"><span class="bar-track ' + b + '" style="flex:1;"><i style="width:' + m + '%"></i></span>' +
        '<span class="mono">' + fmt(m) + '</span></div></td>' +
        '<td><div class="row-actions">' +
        '<button class="mini-btn ok" data-act="master" data-id="' + it.id + '" title="' + esc(T('review.masterRow')) + '">' + ico('check', 14) + '</button>' +
        '<button class="mini-btn bad" data-act="reset" data-id="' + it.id + '" title="' + esc(T('review.resetRow')) + '">' + ico('rotateCcw', 14) + '</button>' +
        '</div></td></tr>';
    }).join('') : '<tr><td colspan="7"><div class="empty" style="padding:34px 10px;">' +
      ico('search', 24) + '<p style="margin-top:8px;">' + esc(T('review.empty')) + '</p></div></td></tr>';

    $$('#rvBody .mini-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.dataset.act === 'master') Store.masterItem(b.dataset.id);
        else Store.resetItem(b.dataset.id);
        renderRows(); renderPanel();
      });
    });
  }

  /* ------------------------------ mode: map challenge ------------------------------ */

  var GEO = window.COUNTRIES_GEO;
  var GEO_ISO = {};
  if (GEO) GEO.features.forEach(function (f) { GEO_ISO[f.properties.iso] = 1; });

  function mapHas(it) { return !!GEO_ISO[it.id]; }
  /* Map Challenge is for selectable countries. The full catalogue also contains
     territories, including tiny islands such as Saint Martin, which must never
     become a map prompt. Greenland is the deliberate exception: it has a large,
     real local outline and its own flag, so it is a clear, tappable challenge
     target rather than an ambiguous micro-territory. */
  var MAP_CHALLENGE_SELECTABLE_TERRITORIES = { GL: true };
  function mapChallengeGroup() { return group === 'territories' ? 'world' : group; }
  function mapChallengeItems() {
    return itemsOf(mapChallengeGroup()).filter(function (item) {
      return (item.g !== 'territories' || MAP_CHALLENGE_SELECTABLE_TERRITORIES[item.id]) && mapHas(item);
    });
  }

  /* Mobile browsers may deliver a touch to Leaflet's map container without
     producing the SVG path click. Resolve the tapped latitude/longitude back
     to its country shape as a reliable second path for the answer action. */
  var mapTapLock = 0;
  function mapRingContains(lng, lat, ring) {
    if (!ring || ring.length < 3) return false;
    /* Unwrap the ring itself into one continuous longitude range first. Using
       the tap as the unwrap reference incorrectly made a far-away country
       look like it crossed the antimeridian (for example, Mexico near India). */
    var points = [], i, raw, x, y, previous, minX, maxX, minY, maxY, center, inside = false, j, xi, yi, xj, yj, crosses;
    for (i = 0; i < ring.length; i++) {
      raw = +ring[i][0]; y = +ring[i][1]; x = raw;
      if (i) { while (x - previous > 180) x -= 360; while (x - previous < -180) x += 360; }
      previous = x; points.push([x, y]);
      if (!i) { minX = maxX = x; minY = maxY = y; }
      else { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); }
    }
    center = (minX + maxX) / 2; x = +lng;
    while (x - center > 180) x -= 360; while (x - center < -180) x += 360;
    if (x < minX || x > maxX || lat < minY || lat > maxY) return false;
    for (i = 0, j = points.length - 1; i < points.length; j = i++) {
      xi = points[i][0]; yi = points[i][1]; xj = points[j][0]; yj = points[j][1];
      crosses = ((yi > lat) !== (yj > lat)) && (x < (xj - xi) * (lat - yi) / (yj - yi) + xi);
      if (crosses) inside = !inside;
    }
    return inside;
  }
  function mapFeatureContains(feature, latlng) {
    if (!feature || !feature.geometry || !latlng) return false;
    var g = feature.geometry, polygons = g.type === 'Polygon' ? [g.coordinates] : (g.type === 'MultiPolygon' ? g.coordinates : []), lng = +latlng.lng, lat = +latlng.lat;
    while (lng > 180) lng -= 360; while (lng < -180) lng += 360;
    return polygons.some(function (polygon) {
      if (!polygon || !mapRingContains(lng, lat, polygon[0])) return false;
      for (var h = 1; h < polygon.length; h++) if (mapRingContains(lng, lat, polygon[h])) return false;
      return true;
    });
  }
  function mapCountryAtLatLng(latlng) {
    var hit = null;
    if (!mapLayer || !latlng) return null;
    mapLayer.eachLayer(function (layer) {
      if (hit || !layer || !layer.options || !layer.options.cwIso || !layer.feature) return;
      if (layer.getBounds && !layer.getBounds().contains(latlng)) return;
      if (mapFeatureContains(layer.feature, latlng)) hit = { iso: layer.options.cwIso, layer: layer };
    });
    return hit;
  }
  function selectMapCountry(iso, layer, event) {
    /* Leaflet can emit a synthetic click after pointerup; count one intended tap once. */
    var now = Date.now();
    if (!iso || now - mapTapLock < 420) return;
    mapTapLock = now;
    if (event && event.originalEvent && L.DomEvent) L.DomEvent.stopPropagation(event.originalEvent);
    onMapClick(iso, layer);
  }
  function installMobileCountryTapFallback() {
    var container = mapObj && mapObj.getContainer && mapObj.getContainer(), began = null;
    if (!container || !window.PointerEvent) return;
    container.addEventListener('pointerdown', function (event) {
      if (event.pointerType === 'touch') began = { x: event.clientX, y: event.clientY, id: event.pointerId };
    }, { passive: true });
    container.addEventListener('pointerup', function (event) {
      if (!began || event.pointerType !== 'touch' || event.pointerId !== began.id) return;
      var dx = event.clientX - began.x, dy = event.clientY - began.y; began = null;
      if (dx * dx + dy * dy > 225) return; /* a drag still pans the map */
      if (event.target && event.target.closest && event.target.closest('.leaflet-control')) return;
      var latlng = mapObj && mapObj.mouseEventToLatLng ? mapObj.mouseEventToLatLng(event) : null, hit = mapCountryAtLatLng(latlng);
      if (hit) selectMapCountry(hit.iso, hit.layer, { originalEvent: event });
    }, { passive: true });
  }

  function renderMap() {
    var quiz = $('#quiz');
    var mapped = mapChallengeItems();
    var skipped = 0; /* every country in the 197-item Map Challenge pool has a shape */

    quiz.innerHTML =
      '<div class="card map-card" id="mapCard">' +
      '<div class="map-toolbar">' +
      '<div class="seg" style="width:auto;grid-auto-columns:auto;">' +
      '<button type="button" class="seg-btn' + (S.mapSub === 'reveal' ? ' active' : '') + '" data-sub="reveal">' + ico('eye', 15) + esc(T('map.reveal')) + '</button>' +
      '<button type="button" class="seg-btn' + (S.mapSub === 'challenge' ? ' active' : '') + '" data-sub="challenge">' + ico('zap', 15) + esc(T('map.challenge')) + '</button>' +
      '</div>' +
      '<span class="pill" style="font-size:11px;">' + esc(S.mapSub === 'reveal' ? T('map.reveal.hint') : T('map.challenge.hint')) + '</span>' +
      '<div style="flex:1"></div>' +
      '<button type="button" class="btn btn-icon" id="mapFit" title="' + esc(T('map.zoom', { region: gname(mapChallengeGroup()) })) + '">' + ico('crosshair', 17) + '</button>' +
      '<button type="button" class="btn btn-icon" id="mapFull" title="' + esc(T('map.fullscreen')) + '">' + ico('maximize', 17) + '</button>' +
      '<button type="button" class="btn btn-ghost" id="mapReset">' + ico('rotateCcw', 16) + esc(T('map.reset')) + '</button>' +
      '</div>' +
      '<div class="map-prompt-bar" id="mapPrompt"></div>' +
      '<div id="map"></div>' +
      (skipped ? '<div class="map-note">' + ico('info', 14) + '<span>' + esc(T('map.unavailable', { n: fmt(skipped), total: fmt(items.length) })) + '</span></div>' : '') +
      '</div>' +
      '<div id="fbHost"></div>' + counters();

    $$('#mapCard [data-sub]').forEach(function (b) {
      b.addEventListener('click', function () {
        S.mapSub = b.dataset.sub; Store.set('mapSub', S.mapSub);
        initMapSession(); renderMode();
      });
    });
    $('#mapReset').addEventListener('click', function () { initMapSession(); renderMode(); toast(T('map.reset'), 'indigo'); });
    $('#mapFull').addEventListener('click', toggleFullscreen);
    $('#mapFit').addEventListener('click', function () { fitGroup(group); });

    initMap(mapped);
  }

  function toggleFullscreen() {
    var card = $('#mapCard');
    if (!card) return;
    var d = document;
    if (!d.fullscreenElement && !d.webkitFullscreenElement) {
      (card.requestFullscreen || card.webkitRequestFullscreen || function () {}).call(card);
      card.classList.add('map-fullscreen');
      $('#mapFull').innerHTML = ico('minimize', 17);
    } else {
      (d.exitFullscreen || d.webkitExitFullscreen || function () {}).call(d);
      card.classList.remove('map-fullscreen');
      $('#mapFull').innerHTML = ico('maximize', 17);
    }
    setTimeout(function () { if (mapObj) mapObj.invalidateSize(); }, 320);
  }

  function mapColors() {
    return {
      land: cssVar('--map-land') || '#1b1b31',
      hover: cssVar('--map-land-hover') || '#2a2a4d',
      stroke: cssVar('--map-stroke') || '#3a3a63',
      ok: cssVar('--ok') || '#34d399',
      bad: cssVar('--bad') || '#fb7185',
      warn: cssVar('--warn') || '#fbbf24'
    };
  }

  function initMap(mapped) {
    var C = mapColors();
    /* On a phone this is a country-selection game, not a pinch/double-tap
       map viewer. Keep panning, but reserve zoom for the visible controls so
       a tap on a country always answers the prompt. */
    var phoneMap = window.matchMedia ? window.matchMedia('(max-width: 880px)').matches : window.innerWidth <= 880;
    if (mapObj) { try { mapObj.remove(); } catch (e) {} mapObj = null; }

    mapObj = L.map('map', {
      zoomControl: true, attributionControl: false, minZoom: 1, maxZoom: 9,
      worldCopyJump: true, zoomSnap: 0.25, preferCanvas: false,
      doubleClickZoom: false, touchZoom: !phoneMap, tap: true, tapTolerance: 15
    });

    var allowed = {};
    mapped.forEach(function (it) { allowed[it.id] = 1; });

    mapLayer = L.geoJSON(GEO, {
      style: function () { return { fillColor: C.land, color: C.stroke, weight: 0.7, fillOpacity: 1, opacity: 0.9 }; },
      onEachFeature: function (feature, layer) {
        var iso = feature.properties.iso;
        if (!allowed[iso]) {
          layer.setStyle({ fillOpacity: 0.3, weight: 0.4, interactive: false, className: 'cw-locked' });
          layer.bindTooltip(T('map.locked'), { sticky: true, className: 'cw-tip cw-tip-muted' });
          return;
        }
        layer.options.cwIso = iso;
        if (layer.setStyle) layer.setStyle({ className: 'cw-geo' });
        layer.on({
          mouseover: function () {
            if (mapState && mapState.done[iso]) return;
            layer.setStyle({ fillColor: C.hover, weight: 1.4 });
            if (layer.bringToFront) layer.bringToFront();
          },
          mouseout: function () {
            if (mapState && mapState.done[iso]) return;
            layer.setStyle({ fillColor: mapFillFor(iso), weight: 0.7 });
          },
          click: function (event) {
            /* The standard desktop path; phones also have a geometry fallback below. */
            selectMapCountry(iso, layer, event);
          },
          dblclick: function (event) {
            if (event && event.originalEvent && L.DomEvent) L.DomEvent.stop(event.originalEvent);
          }
        });
      }
    }).addTo(mapObj);
    if (phoneMap) installMobileCountryTapFallback();

    if (!mapState || mapState.group !== mapChallengeGroup()) initMapSession(true);
    mapState.group = mapChallengeGroup();
    fitGroup(mapChallengeGroup());
    renderMapPrompt();
  }

  function mapFillFor(iso) {
    var C = mapColors();
    if (!mapState) return C.land;
    if (mapState.done[iso] === 'ok') return C.ok;
    if (mapState.done[iso] === 'no') return C.bad;
    return C.land;
  }

  function initMapSession(silent) {
    var mapped = mapChallengeItems();
    mapState = {
      items: mapped,
      pool: shuffle(mapped),
      idx: 0,
      tries: 3,
      done: {},
      finished: false,
      group: mapChallengeGroup()
    };
    if (!silent) renderMapPrompt();
  }

  function currentMapItem() {
    if (!mapState) return null;
    return mapState.pool[mapState.idx % mapState.pool.length];
  }

  function fitGroup(gid) {
    if (!mapObj) return;
    var bounds = {
      /* Include Greenland's northern edge; it is now an intentional map target. */
      world: [[-58, -170], [85, 190]],
      africa: [[-36, -20], [38, 52]],
      asia: [[-11, 25], [56, 146]],
      europe: [[34, -25], [60, 45]],
      americas: [[-56, -120], [50, -30]],
      caribbean: [[8, -86], [28, -58]],
      oceania: [[-50, 108], [0, 190]],
      territories: [[-58, -170], [78, 190]]
    }[gid] || [[-58, -170], [78, 190]];
    mapObj.fitBounds(bounds, { padding: [12, 12], animate: true });
  }

  function renderMapPrompt() {
    var host = $('#mapPrompt');
    if (!host || !mapState) return;
    var it = currentMapItem();
    if (mapState.finished || !it) {
      host.style.background = 'var(--ok-soft)';
      host.innerHTML = ico('trophy', 20) + '<div><div class="map-prompt-name">' + esc(T('map.done')) + '</div>' +
        '<div style="font-size:12.5px;color:var(--text-dim);">' + esc(T('map.doneBody')) + '</div></div>';
      return;
    }
    host.style.background = '';
    var remaining = S.mapSub === 'reveal'
      ? mapState.items.filter(function (x) { return !mapState.done[x.id]; }).length
      : mapState.pool.length;
    host.innerHTML =
      (flagsOn ? '<img class="flag-inline" src="' + flagPath(it) + '" alt="" />' : '') +
      '<div style="flex:1;min-width:0;">' +
      '<div style="font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--text-mute);font-weight:700;">' +
      esc(T('map.prompt')) + '</div>' +
      '<div class="map-prompt-name">' + esc(dir === 'c2k' ? cname(it) : kname(it)) + '</div>' +
      '</div>' +
      '<span class="pill">' + ico('database', 13) + fmt(remaining) + '</span>' +
      '<span class="map-tries" title="' + esc(T('map.tries', { n: fmt(mapState.tries) })) + '">' +
      [0, 1, 2].map(function (i) { return '<i class="try-dot' + (i < mapState.tries ? '' : ' used') + '"></i>'; }).join('') +
      '</span>' +
      '<button type="button" class="btn btn-ghost" id="mapSkip">' + ico('arrowRight', 16) + esc(T('stage.skip')) + '</button>';
    var sk = $('#mapSkip');
    if (sk) sk.addEventListener('click', function () {
      record(it, false);
      mapState.tries = 3;
      nextMapItem();
    });
  }

  function onMapClick(iso, layer) {
    if (!mapState || mapState.finished) return;
    var it = currentMapItem();
    if (!it) return;
    var C = mapColors();

    if (iso === it.id) {
      /* A correct country tap is an answer too: acknowledge it immediately,
         before the brief green-map delay advances to the next prompt. */
      sfx('ok');
      record(it, true);
      if (S.mapSub === 'reveal') mapState.done[iso] = 'ok';
      layer.setStyle({ fillColor: C.ok, weight: 1.2 });
      layer.bindTooltip(cname(it), { permanent: false, className: 'cw-tip' });
      if (S.mapSub === 'reveal') {
        flashFeedback(true, T('map.hit', { name: cname(it) }));
        setTimeout(function () { mapState.tries = 3; nextMapItem(); }, 480);
      } else {
        flashFeedback(true, T('map.hit', { name: cname(it) }));
        setTimeout(function () {
          layer.setStyle({ fillColor: C.land, weight: 0.7 });
          mapState.tries = 3; nextMapItem();
        }, 620);
      }
      return;
    }

    // wrong country — every accepted wrong country tap needs audible feedback,
    // not only the final miss that is eventually recorded in the session totals.
    sfx('wrong');
    mapState.tries--;
    var alreadyDone = mapState.done[iso];
    if (!alreadyDone) layer.setStyle({ fillColor: C.bad, weight: 1 });
    var wrongName = (itemById(iso) ? cname(itemById(iso)) : iso);
    flashFeedback(false, T('map.miss', { name: wrongName }));
    setTimeout(function () {
      if (!alreadyDone && !(S.mapSub === 'reveal' && mapState.done[iso])) {
        layer.setStyle({ fillColor: mapFillFor(iso), weight: 0.7 });
      }
    }, 520);

    if (mapState.tries <= 0) {
      record(it, false);
      if (S.mapSub === 'reveal') mapState.done[it.id] = 'no';
      mapLayer.eachLayer(function (l) {
        if (l.options && l.options.cwIso === it.id) {
          l.setStyle({ fillColor: C.bad, weight: 1.2 });
          l.bindTooltip(cname(it), { className: 'cw-tip' });
          if (l.bringToFront) l.bringToFront();
        }
      });
      flashFeedback(false, T('map.revealed', { name: cname(it) }));
      setTimeout(function () { mapState.tries = 3; nextMapItem(); }, 900);
    } else {
      renderMapPrompt();
    }
  }

  function nextMapItem() {
    if (!mapState) return;
    mapState.idx++;
    if (S.mapSub === 'reveal') {
      var outstanding = mapState.items.filter(function (x) { return !mapState.done[x.id]; });
      if (outstanding.length === 0) {
        mapState.finished = true;
        renderMapPrompt();
        sfx('fanfare');
        renderPanel();
        return;
      }
      var guard = 0;
      while (mapState.done[mapState.pool[mapState.idx % mapState.pool.length].id] && guard++ < mapState.pool.length) {
        mapState.idx++;
      }
    }
    renderMapPrompt();
  }

  function flashFeedback(ok, msg) {
    var host = $('#fbHost');
    if (!host) return;
    host.innerHTML = '<div class="feedback ' + (ok ? 'ok' : 'no') + '">' +
      '<div class="fb-head">' + ico(ok ? 'circleCheck' : 'circleX', 18) + esc(msg) + '</div></div>';
    clearTimeout(flashFeedback._t);
    flashFeedback._t = setTimeout(function () { if (host.firstChild) host.innerHTML = ''; }, 1800);
  }

  /* ------------------------------ mode dispatcher ------------------------------ */

  function destroyMode() {
    if (Academy) Academy.destroy();
    if (sprint.timer) { clearInterval(sprint.timer); sprint.on = false; }
    if (mapObj) { try { mapObj.remove(); } catch (e) {} mapObj = null; mapLayer = null; }
    if (document.fullscreenElement) { try { document.exitFullscreen(); } catch (e) {} }
  }

  function renderMode() {
    destroyMode();
    if (!queue.length || (mode !== 'review' && !current)) buildQueue();
    var quizEl = $('#quiz');
    if (quizEl) {
      quizEl.classList.toggle('quiet', quietRender);
      if (quietRender) {
        // swap the content in place with a soft fade instead of replaying the entrance animations
        quizEl.classList.remove('swap'); void quizEl.offsetWidth; quizEl.classList.add('swap');
        setTimeout(function () { quizEl.classList.remove('quiet', 'swap'); }, 400);
      }
    }
    switch (mode) {
      case 'mc': renderMC(); break;
      case 'flag': renderTyped(); break;
      case 'weak': renderTyped(); break;
      case 'sprint': renderSprint(); break;
      case 'flash': renderFlash(); break;
      case 'review': renderReview(); break;
      case 'map': renderMap(); break;
      case 'profile': renderProfile(); break;
      case 'academy': if (Academy) { Academy.render(); break; } renderTyped(); break;
      default: renderTyped();
    }
  }

  var pendingSectionMode = null, sectionHandoffActive = false;
  function applyMode(m) {
    mode = m; Store.set('mode', m);
    S.mode = m;
    if (m !== 'profile' && m !== 'academy') Store.set('lastStudyMode', m);
    prof.editing = false; prof.pw = false;
    resetSession();
    renderModes(); renderAccountCard(); renderHead(); renderMode(); renderPanel(); renderAcademyNav();
    checkAchievements();
    if (document.body.classList.contains('drawer-open')) setDrawer(false);
    window.scrollTo(0, 0);
  }
  function setMode(m) {
    if (m === mode && !sectionHandoffActive) return;
    /* Only first-level destinations deserve the transition deck. Practice modes are subpages and stay immediate. */
    var needsWaitDeck = m === 'profile' || m === 'academy' || mode === 'profile' || mode === 'academy';
    if (!needsWaitDeck) { applyMode(m); return; }
    pendingSectionMode = m;
    if (sectionHandoffActive) return;
    sectionHandoffActive = true;
    var handoff = window.CQRunWaitDeck || function (done) { done(); };
    handoff(function () {
      var next = pendingSectionMode; pendingSectionMode = null; sectionHandoffActive = false;
      applyMode(next);
    });
  }

  /* ------------------------------ data actions ------------------------------ */

  function bindDataActions() {
    $('#btnExport').addEventListener('click', function () {
      var payload = Store.exportJSON(user);
      if (Academy) { try { var pj = JSON.parse(payload); pj.academy = Academy.exportState(); payload = JSON.stringify(pj, null, 2); } catch (e0) {} }
      var blob = new Blob([payload], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = 'capitalquest-' + (user ? user.username : 'progress') + '.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      toast(T('panel.exported'), 'ok');
    });
    $('#btnImport').addEventListener('click', function () { $('#fileImport').click(); });
    $('#fileImport').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var fr = new FileReader();
      fr.onload = function () {
        try {
          Store.importJSON(fr.result);
          if (Academy) { try { var io = JSON.parse(fr.result); if (io.academy) Academy.importState(io.academy); } catch (e1) {} }
          syncFromState();
          renderAll();
          toast(T('panel.imported'), 'ok');
        } catch (err) { toast(T('panel.importFail'), 'bad'); }
      };
      fr.readAsText(f);
      e.target.value = '';
    });
    $('#btnClear').addEventListener('click', function () {
      if (!window.confirm(T('panel.clearConfirm'))) return;
      var activeUid = user && user.id ? user.id : '';
      /* Main practice: clear all answer history, mastery, streaks, records,
         achievements and daily/mode statistics, then commit the blank snapshot
         synchronously to defeat a previously queued local-save timer. */
      Store.clearProgress();
      if (Store.flush) Store.flush();
      /* Academy: lessons, steps, attempts, quiz/game scores, stars, points,
         history and its saved route live under a separate account-specific key. */
      if (Academy && Academy.clearProgress) Academy.clearProgress();
      try { if (activeUid) localStorage.removeItem('capitals-pro:academy:u:' + activeUid); } catch (e0) {}
      /* Game Room: reset its live state through Store when initialized, delete the
         persisted state field, and remove its fallback slot when it is not open. */
      try { localStorage.removeItem('capitalquest:world:v2'); } catch (e1) {}
      if (Store.state && Store.state.capitalQuestWorld) { delete Store.state.capitalQuestWorld; }
      if (Store.flush) Store.flush();
      resetSession(); renderAll();
      toast(T('panel.cleared'), 'indigo');
    });
    $('#topTheme').addEventListener('click', function () {
      theme = theme === 'dark' ? 'light' : 'dark'; Store.set('theme', theme);
      applyTheme(); renderSettings(); renderBrand();
      if (mode === 'map' || mode === 'academy') renderMode();
      renderPanel();
    });
    var tm = $('#topMenu'), dc = $('#drawerClose'), bd = $('#drawerBackdrop');
    if (tm) { tm.innerHTML = ico('menu', 20); tm.addEventListener('click', function () { setDrawer(!document.body.classList.contains('drawer-open')); }); }
    if (dc) { dc.innerHTML = ico('x', 18); dc.addEventListener('click', function () { setDrawer(false); }); }
    if (bd) bd.addEventListener('click', function () { setDrawer(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 880) setDrawer(false); });
  }

  function setDrawer(open) {
    document.body.classList.toggle('drawer-open', !!open);
    if (open) { var sb = $('#sidebar'); if (sb) sb.scrollTop = 0; }
    var tm = $('#topMenu'); if (tm) tm.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function syncFromState() {
    mode = S.mode || 'classic';
    group = S.group || 'world';
    lang = S.lang || 'en';
    dir = S.direction || 'c2k';
    flagsOn = S.flags !== false;
    strictOn = !!S.strict;
    theme = S.theme || 'light';
  }

  /* ------------------------------ keyboard ------------------------------ */

  function onKey(e) {
    if (!user) return;
    var tag = (e.target.tagName || '').toLowerCase();
    var typing = tag === 'input' || tag === 'textarea' || tag === 'select';

    if (!typing) {
      if (e.key >= '1' && e.key <= '8') {
        var m = MODES[+e.key - 1];
        if (m) { setMode(m.id); e.preventDefault(); return; }
      }
      if (e.key === ' ') {
        if (mode === 'flash') {
          var fc = $('#fc');
          if (fc) { flash.flipped = !flash.flipped; fc.classList.toggle('flipped'); e.preventDefault(); }
        }
        return;
      }
      if (e.key === 'ArrowRight' && mode === 'flash') { advance(); renderFlash(); e.preventDefault(); return; }
      if (e.key === 'ArrowLeft' && mode === 'flash') { qi = (qi - 1 + queue.length) % queue.length; current = queue[qi]; renderFlash(); e.preventDefault(); return; }
      if ((e.key === 'r' || e.key === 'R') && (mode === 'classic' || mode === 'flag' || mode === 'weak')) {
        var b = $('#btnReveal'); if (b) { b.click(); e.preventDefault(); }
        return;
      }
    }
    if (e.key === 'Escape' && document.body.classList.contains('drawer-open')) { setDrawer(false); return; }
    if (e.key === 'Escape' && document.fullscreenElement) {
      try { document.exitFullscreen(); } catch (err) {}
    }
  }

  /* ------------------------------ boot ------------------------------ */

  function renderAll() {
    applyLang(); applyTheme();
    renderBrand(); renderModes(); renderSettings(); renderShortcuts();
    renderHead(); renderMode(); renderPanel(); renderAcademyNav();
  }

  /* ------------------------------ auth gate (login / register) ------------------------------ */

  function inputBox(id, type, ph, icon, opts) {
    opts = opts || {};
    var isPw = type === 'password';
    return '<div class="input-box">' +
      '<input id="' + id + '" name="' + esc(opts.name || id) + '" type="' + type + '" placeholder="' + esc(ph) + '" autocomplete="' + (opts.ac || 'off') + '" inputmode="' + esc(opts.inputmode || (type === 'email' ? 'email' : 'text')) + '" autocapitalize="none" spellcheck="false"' + (opts.allowAutofill ? '' : ' data-lpignore="true" data-1p-ignore="true"') +
      (opts.value ? ' value="' + esc(opts.value) + '"' : '') + ' />' +
      (isPw
        ? '<button type="button" class="ib-eye" data-eye="' + id + '" aria-label="' + esc(T('auth.showPw')) + '">' + ico('eye', 17) + '</button>'
        : '<span class="ib-ico">' + ico(icon, 18) + '</span>') +
      '</div>';
  }

  function socialRow(flow) {
    // The gate keeps this control intentionally minimal: the button itself says only “Google”.
    return '<div class="social-icons single">' +
      '<button type="button" class="social social-google-word" data-social="brandGoogle" data-google-flow="' + (flow === 'register' ? 'register' : 'login') + '" aria-label="Google">' + ico('brandGoogle', 20) + '<span>' + esc(T('auth.googleName')) + '</span></button>' +
      '</div>';
  }

  function renderGate() {
    var g = $('#gate');
    g.innerHTML =
      /* ---- animated scene ---- */
      '<div class="gate-scene" aria-hidden="true">' +
      '<div class="aurora a1"></div><div class="aurora a2"></div><div class="aurora a3"></div>' +
      '<div class="gate-mapwrap" id="gateMapWrap"><canvas class="gate-map" id="gateMap"></canvas><canvas class="gate-stars" id="gateStars"></canvas></div>' +
      '<div class="gate-spot"></div>' +
      '<div class="gate-vignette"></div>' +
      '</div>' +
      '<div class="gate-brand"><span class="brand-mark" id="gateMark"></span><span class="gate-wm">' + wordmark() + '</span></div>' +
      '<div class="gate-chrome">' +
      langSwitchHtml('gateLang') +
      '</div>' +

      '<div class="auth' + (gate.view === 'register' ? ' active' : '') + '" id="auth">' +

      /* ---- login form (also hosts the forgot/reset view) ---- */
      '<div class="auth-form login">' +
      '<form id="loginForm" autocomplete="off" novalidate><input class="auth-autofill-trap" type="text" name="username" autocomplete="username" tabindex="-1" aria-hidden="true" /><input class="auth-autofill-trap" type="password" name="password" autocomplete="current-password" tabindex="-1" aria-hidden="true" />' +
      '<div class="view' + (gate.view !== 'forgot' ? ' show' : '') + '" id="viewLogin">' +
      '<h1>' + esc(T('auth.login')) + '</h1>' +
      '<div class="auth-sub">' + esc(T('app.tagline')) + '</div>' +
      inputBox('lgUser', 'text', T('auth.loginId'), 'user', { ac: 'off', name: 'cq-login-handle', inputmode: 'text', value: gate.prefill }) +
      inputBox('lgPass', 'password', T('auth.password'), 'lock', { ac: 'current-password' }) +
      '<div class="forgot-link"><button type="button" id="lnkForgot">' + esc(T('auth.forgot')) + '</button></div>' +
      '<div class="auth-error" id="lgErr"></div>' +
      '<button type="submit" class="btn-auth">' + ico('logIn', 18) + esc(T('auth.loginBtn')) + '</button>' +
      '<p class="auth-or">' + esc(T('auth.orLogin')) + '</p>' +
      socialRow('login') +
      '</div>' +

      '<div class="view' + (gate.view === 'forgot' ? ' show' : '') + '" id="viewForgot">' +
      '<h1>' + esc(T('auth.forgotTitle')) + '</h1>' +
      '<div class="auth-sub">' + esc(T('auth.forgotHint')) + '</div>' +
      inputBox('fgUser', 'text', T('auth.loginId'), 'user') +
      inputBox('fgMail', 'email', T('auth.email'), 'mail') +
      inputBox('fgPass', 'password', T('auth.newPassword'), 'key', { ac: 'new-password' }) +
      '<div class="auth-error" id="fgErr"></div>' +
      '<button type="button" class="btn-auth" id="btnReset">' + ico('key', 18) + esc(T('auth.resetBtn')) + '</button>' +
      '<div class="forgot-link auth-back" style="text-align:center;"><button type="button" id="lnkBack">' + esc(T('auth.back')) + '</button></div>' +
      '</div>' +
      '</form></div>' +

      /* ---- register form ---- */
      '<div class="auth-form register">' +
      /* Registration must expose semantic field names and autocomplete tokens.
         Android/Chrome can then offer the device's saved e-mail address. */
      '<form id="registerForm" autocomplete="on" novalidate>' +
      '<h1>' + esc(T('auth.register')) + '</h1>' +
      '<div class="auth-sub">' + esc(T('auth.registerSub')) + '</div>' +
      /* A public handle/full name is not a login e-mail. `nickname` is the
         standards-defined autofill purpose for it; unlike `username`, Android
         password managers must not treat it as an e-mail credential target. */
      inputBox('rgUser', 'text', T('auth.username'), 'user', { ac: 'section-register nickname', name: 'profile_handle', inputmode: 'text' }) +
      inputBox('rgMail', 'email', T('auth.email'), 'mail', { ac: 'section-register email', name: 'email', allowAutofill: true }) +
      inputBox('rgPass', 'password', T('auth.password'), 'lock', { ac: 'section-register new-password', name: 'new-password', allowAutofill: true }) +
      '<div class="auth-error" id="rgErr"></div>' +
      '<button type="submit" class="btn-auth">' + ico('userPlus', 18) + esc(T('auth.registerBtn')) + '</button>' +
      '<p class="auth-or">' + esc(T('auth.orRegister')) + '</p>' +
      socialRow('register') +
      '</form></div>' +

      /* ---- sliding panels ---- */
      '<div class="toggle-box">' +
      '<div class="toggle-panel toggle-left">' +
      '<span class="tp-ico">' + ico('globe', 32) + '</span>' +
      '<h1>' + esc(T('auth.hello')) + '</h1>' +
      '<p>' + esc(T('auth.noAccount')) + '</p>' +
      '<button type="button" class="btn-outline" id="goRegister">' + esc(T('auth.registerBtn')) + ico('arrowRight', 17) + '</button>' +
      '</div>' +
      '<div class="toggle-panel toggle-right">' +
      '<span class="tp-ico">' + ico('mapPin', 32) + '</span>' +
      '<h1>' + esc(T('auth.welcomeBack')) + '</h1>' +
      '<p>' + esc(T('auth.haveAccount')) + '</p>' +
      '<button type="button" class="btn-outline" id="goLogin">' + ico('arrowLeft', 17) + esc(T('auth.loginBtn')) + '</button>' +
      '</div>' +
      '</div>' +
      '</div>' +

      '';

    stagger($('.auth-form.login form'));
    stagger($('.auth-form.register form'));
    bindGate();
    startScene();
  }

  /* give each direct block of a form a stagger index -> CSS fadeUp cascade */
  function stagger(form) {
    if (!form) return;
    var i = 0;
    $$('.view.show > *, form > *:not(.view)', form).forEach(function (el) {
      el.classList.add('in'); el.style.setProperty('--i', i++);
    });
  }
  function restagger(form) {
    if (!form) return;
    $$('.in', form).forEach(function (el) { el.classList.remove('in'); });
    void form.offsetWidth;
    stagger(form);
  }

  /* ---- particle constellation + parallax ---- */
  var scene = { raf: 0, pts: [], w: 0, h: 0, mx: 0, my: 0, tx: 0, ty: 0 };

  function startScene() {
    stopScene();
    var cvs = $('#gateStars'), mapC = $('#gateMap'), wrap = $('#gateMapWrap');
    if (!cvs || !mapC || !wrap) return;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var ctx = cvs.getContext('2d');
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var gate = $('#gate');
    var nav = navigator, lite = (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || (nav.deviceMemory && nav.deviceMemory <= 4) || (nav.connection && nav.connection.saveData);
    gate.classList.toggle('lite', !!lite);

    /* ---------- projection: equirectangular, latitudes -58..84 (no Antarctica) ---------- */
    var LAT0 = -58, LAT1 = 84, LON0 = -170, LON1 = 190;          // shift the seam so the Pacific is split, not Eurasia
    var W, H, OX, OY, STEP;
    function project(lon, lat) {
      if (lon < LON0) lon += 360;
      return [OX + (lon - LON0) / (LON1 - LON0) * W, OY + (LAT1 - lat) / (LAT1 - LAT0) * H];
    }
    var geo = window.COUNTRIES_GEO;
    var centroids = [];
    if (geo && geo.features && !centroids.length) {
      geo.features.forEach(function (f) {
        var g = f.geometry; if (!g) return;
        var polys = g.type === 'Polygon' ? [g.coordinates] : (g.coordinates || []);
        var best = null, bestN = 0;
        polys.forEach(function (poly) { var r = poly[0]; if (r && r.length > bestN) { best = r; bestN = r.length; } });
        if (!best) return;
        var sx = 0, sy = 0; for (var i = 0; i < best.length; i++) { sx += best[i][0]; sy += best[i][1]; }
        centroids.push([sx / best.length, sy / best.length]);
      });
    }

    function layout() {
      var vw = innerWidth, vh = innerHeight;
      var aspect = (LON1 - LON0) / (LAT1 - LAT0);               // 360 / 142
      /* Overscan in both directions so the living map is a full-page backdrop,
         including tall phones and desktop screens; the extra 12% prevents a blank
         edge while the gentle parallax moves. */
      W = vw < 700 ? Math.max(vw * 2.05, vh * 1.12 * aspect)
                   : Math.max(vw * 1.18, vh * 1.12 * aspect);
      H = W / aspect;
      var cw = Math.ceil(W), ch = Math.ceil(H);
      mapC.width = cw * dpr; mapC.height = ch * dpr; mapC.style.width = cw + 'px'; mapC.style.height = ch + 'px';
      // the animated layer only needs to cover the viewport (with a small margin for parallax)
      var sdpr = coarse ? Math.min(dpr, 1) : dpr; scene.sdpr = sdpr;
      var sw = vw + 60, shh = vh + 60;
      cvs.width = sw * sdpr; cvs.height = shh * sdpr; cvs.style.width = sw + 'px'; cvs.style.height = shh + 'px';
      wrap.style.width = cw + 'px'; wrap.style.height = ch + 'px';
      wrap.style.left = Math.round((vw - cw) / 2) + 'px';
      wrap.style.top = Math.round((vh - ch) / 2 + vh * 0.01) + 'px';
      // stars canvas sits at the viewport origin inside the wrap: offset = -wrap position - 30px margin
      scene.sox = -Math.round((vw - cw) / 2) - 30; scene.soy = -Math.round((vh - ch) / 2 + vh * 0.01) - 30;
      cvs.style.left = scene.sox + 'px'; cvs.style.top = scene.soy + 'px';
      OX = 0; OY = 0;
      STEP = vw < 700 ? 9 : lite ? 8 : 7;
      drawMap();
      scene.pins = centroids.map(function (c) { return project(c[0], c[1]); });
    }

    /* ---------- static layer: dot-matrix continents ---------- */
    function drawMap() {
      var mctx = mapC.getContext('2d'); rad = STEP * 0.34;
      mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      mctx.clearRect(0, 0, W, H);
      if (!geo || !geo.features) return;
      // 1) rasterise the land mask at cell resolution
      var cols = Math.ceil(W / STEP), rows = Math.ceil(H / STEP);
      var off = document.createElement('canvas'); off.width = cols; off.height = rows;
      var o = off.getContext('2d'); o.fillStyle = '#000';
      var sc = cols / W;
      geo.features.forEach(function (f) {
        var g = f.geometry; if (!g) return;
        var polys = g.type === 'Polygon' ? [g.coordinates] : (g.coordinates || []);
        polys.forEach(function (poly) {
          var r = poly[0]; if (!r || r.length < 4) return;
          o.beginPath();
          for (var i = 0; i < r.length; i++) { var p = project(r[i][0], r[i][1]); if (i) o.lineTo(p[0] * sc, p[1] * sc); else o.moveTo(p[0] * sc, p[1] * sc); }
          o.closePath(); o.fill();
        });
      });
      var px = o.getImageData(0, 0, cols, rows).data;
      // 2) one soft dot per land cell, with a gentle radial tint (deeper blue near the centre)
      var cx = W / 2, cy = H / 2, R = Math.hypot(cx, cy), rad = STEP * 0.34;
      for (var y = 0; y < rows; y++) {
        for (var x = 0; x < cols; x++) {
          if (px[(y * cols + x) * 4 + 3] < 128) continue;
          var dx = x * STEP + STEP / 2, dy = y * STEP + STEP / 2;
          var d = 1 - Math.hypot(dx - cx, dy - cy) / R;
          var h = ((x * 73856093) ^ (y * 19349663)) >>> 0; var jit = (h % 100) / 100;
          var a = 0.20 + 0.30 * d + jit * 0.08;
          mctx.fillStyle = jit > 0.93 ? 'rgba(8,145,178,' + (a + .12).toFixed(3) + ')' : 'rgba(29,78,216,' + a.toFixed(3) + ')';
          mctx.beginPath(); mctx.arc(dx, dy, rad + jit * 0.5, 0, Math.PI * 2); mctx.fill();
        }
      }
      // 3) graticule whisper
      mctx.strokeStyle = 'rgba(29,78,216,.06)'; mctx.lineWidth = 1;
      for (var lat = -45; lat <= 75; lat += 30) { var p1 = project(LON0, lat), p2 = project(LON1 - 0.01, lat); mctx.beginPath(); mctx.moveTo(p1[0], p1[1]); mctx.lineTo(p2[0], p2[1]); mctx.stroke(); }
      for (var lon = -150; lon < 190; lon += 30) { var q1 = project(lon, LAT1), q2 = project(lon, LAT0); mctx.beginPath(); mctx.moveTo(q1[0], q1[1]); mctx.lineTo(q2[0], q2[1]); mctx.stroke(); }
    }

    layout();
    scene.onResize = layout;
    window.addEventListener('resize', layout);

    /* ---------- parallax + idle handling (unchanged budget rules) ---------- */
    scene.par = [wrap];
    scene.onMove = function (e) { scene.tx = (e.clientX / innerWidth - .5); scene.ty = (e.clientY / innerHeight - .5); };
    if (!reduce) window.addEventListener('mousemove', scene.onMove, { passive: true });
    var IDLE_MS = 12000;
    scene.lastInput = Date.now(); scene.calm = false;
    scene.onInput = function () {
      scene.lastInput = Date.now();
      if (scene.calm) {
        scene.calm = false; gate.classList.remove('calm'); lastDraw = 0;
        var gm = $('#gateMark'); if (gm && gm._globe && !gm._globe.paused) gm._globe.start();
        if (!scene.raf) scene.raf = requestAnimationFrame(frame);
      }
    };
    ['pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel', 'focusin'].forEach(function (ev) { window.addEventListener(ev, scene.onInput, { passive: true }); });
    scene.onLeave = function () { scene.lastInput = 0; };
    window.addEventListener('blur', scene.onLeave);
    document.documentElement.addEventListener('mouseleave', scene.onLeave);

    /* ---------- dynamic layer: flight arcs between capitals + pulsing pins ---------- */
    var MAXF = innerWidth < 700 ? 3 : lite ? 4 : 6;
    var flights = [];
    function inView(p) {
      var vx = -parseFloat(wrap.style.left), vy = -parseFloat(wrap.style.top);
      if (!(p[0] > vx + 20 && p[0] < vx + innerWidth - 20 && p[1] > vy + 20 && p[1] < vy + innerHeight - 20)) return false;
      // prefer pins that are not hidden behind the card
      var card = $('#auth'); if (!card) return true;
      var r = card.getBoundingClientRect(), sx = p[0] - vx, sy = p[1] - vy;
      return !(sx > r.left - 10 && sx < r.right + 10 && sy > r.top - 10 && sy < r.bottom + 10);
    }
    function pick() { var pins = scene.pins.filter(inView); if (pins.length < 2) pins = scene.pins; return pins[Math.floor(Math.random() * pins.length)]; }
    function spawn(now) {
      var a = pick(), b = pick(), tries = 0;
      while (tries++ < 12 && (b === a || Math.hypot(a[0] - b[0], a[1] - b[1]) < innerWidth * 0.12)) b = pick();
      if (!a || !b || a === b) return;
      var mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      var nx = -(b[1] - a[1]) / d, ny = (b[0] - a[0]) / d; if (ny > 0) { nx = -nx; ny = -ny; }   // always bow upward
      var lift = Math.min(d * 0.32, 220);
      flights.push({ a: a, b: b, c: [mx + nx * lift, my + ny * lift], t0: now, dur: 2200 + d * 2.2, hold: 700, fade: 900, teal: Math.random() < .4 });
    }
    function bez(f, t) { var u = 1 - t; return [u * u * f.a[0] + 2 * u * t * f.c[0] + t * t * f.b[0], u * u * f.a[1] + 2 * u * t * f.c[1] + t * t * f.b[1]]; }
    function drawFlight(f, now) {
      var e = now - f.t0, p = Math.min(1, e / f.dur);
      var ease = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      var alpha = 1;
      if (e > f.dur + f.hold) alpha = Math.max(0, 1 - (e - f.dur - f.hold) / f.fade);
      if (alpha <= 0) return false;
      var col = f.teal ? '8,145,178' : '37,99,235';
      // path so far
      ctx.beginPath(); ctx.moveTo(f.a[0], f.a[1]);
      var N = 28, last = f.a;
      for (var i = 1; i <= N; i++) { var t = ease * i / N; var q = bez(f, t); ctx.lineTo(q[0], q[1]); last = q; }
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(' + col + ',' + (0.10 * alpha).toFixed(3) + ')'; ctx.lineWidth = 6; ctx.stroke();
      ctx.strokeStyle = 'rgba(' + col + ',' + (0.75 * alpha).toFixed(3) + ')'; ctx.lineWidth = 1.5; ctx.stroke();
      // head
      if (p < 1) {
        ctx.fillStyle = 'rgba(255,255,255,' + alpha + ')'; ctx.beginPath(); ctx.arc(last[0], last[1], 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(' + col + ',' + (0.35 * alpha).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(last[0], last[1], 6, 0, Math.PI * 2); ctx.fill();
      }
      // pins
      pin(f.a, col, alpha, e / 1000);
      if (p >= 1) pin(f.b, col, alpha, (e - f.dur) / 1000);
      return true;
    }
    function pin(P, col, alpha, age) {
      ctx.fillStyle = 'rgba(' + col + ',' + (0.95 * alpha).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(P[0], P[1], 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.9 * alpha).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.stroke();
      var r = 4 + (age % 1.6) / 1.6 * 16, ra = (1 - (age % 1.6) / 1.6) * 0.55 * alpha;
      ctx.strokeStyle = 'rgba(' + col + ',' + ra.toFixed(3) + ')'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(P[0], P[1], r, 0, Math.PI * 2); ctx.stroke();
    }

    var lastDraw = 0, FRAME = coarse ? 1000 / 20 : 1000 / 30, nextSpawn = 0;
    // pre-warm: two arcs already mid-flight so the scene is alive on the very first frame
    if (!reduce) { var pnow = performance.now(); spawn(pnow - 1400); spawn(pnow - 600); nextSpawn = pnow + 400; }
    function frame(now) {
      if (!gate.isConnected || gate.classList.contains('hidden')) { stopScene(); return; }
      if (Date.now() - scene.lastInput > IDLE_MS) {
        scene.calm = true; scene.raf = 0; gate.classList.add('calm');
        var gm = $('#gateMark'); if (gm && gm._globe) gm._globe.stop();
        return;
      }
      scene.raf = requestAnimationFrame(frame);
      if (now - lastDraw < FRAME - 1) return;
      lastDraw = now;
      var dx = scene.tx - scene.mx, dy = scene.ty - scene.my;
      if (Math.abs(dx) > 0.0005 || Math.abs(dy) > 0.0005) {
        scene.mx += dx * .06; scene.my += dy * .06;
        wrap.style.setProperty('--mx', scene.mx.toFixed(4)); wrap.style.setProperty('--my', scene.my.toFixed(4));
      }
      if (reduce) return;
      ctx.setTransform(scene.sdpr, 0, 0, scene.sdpr, -scene.sox * scene.sdpr, -scene.soy * scene.sdpr);
      ctx.clearRect(scene.sox, scene.soy, cvs.width / scene.sdpr, cvs.height / scene.sdpr);
      if (flights.length < MAXF && now > nextSpawn) { spawn(now); nextSpawn = now + 500 + Math.random() * 900; }
      for (var i = flights.length - 1; i >= 0; i--) if (!drawFlight(flights[i], now)) flights.splice(i, 1);
    }
    scene.raf = requestAnimationFrame(frame);
    if (reduce) { /* static: a few resting pins so the map is not empty */
      ctx.setTransform(scene.sdpr, 0, 0, scene.sdpr, -scene.sox * scene.sdpr, -scene.soy * scene.sdpr);
      scene.pins.slice(0, 40).forEach(function (P, i) { if (i % 3 === 0) pin(P, '37,99,235', 1, 0.4); });
    }
  }

  function stopScene() {
    if (scene.raf) cancelAnimationFrame(scene.raf);
    scene.raf = 0;
    if (scene.onResize) window.removeEventListener('resize', scene.onResize);
    if (scene.onMove) window.removeEventListener('mousemove', scene.onMove);
    if (scene.onInput) ['pointermove', 'pointerdown', 'keydown', 'touchstart', 'wheel', 'focusin'].forEach(function (ev) { window.removeEventListener(ev, scene.onInput); });
    if (scene.onLeave) { window.removeEventListener('blur', scene.onLeave); document.documentElement.removeEventListener('mouseleave', scene.onLeave); scene.onLeave = null; }
    scene.par = [];
    scene.onResize = scene.onMove = scene.onInput = null; scene.calm = false; scene.pins = [];
    var g = $('#gate'); if (g) g.classList.remove('calm');
  }

  function showErr(id, key, ok) {
    var el = $('#' + id);
    if (!el) return;
    if (!key) { el.className = 'auth-error'; el.innerHTML = ''; return; }
    el.className = 'auth-error show' + (ok ? ' auth-ok' : '');
    el.innerHTML = ico(ok ? 'circleCheck' : 'alert', 15) + '<span>' + esc(T(key)) + '</span>';
  }

  function markInvalid(ids, bad) {
    ids.forEach(function (i) { var el = $('#' + i); if (el) el.classList.toggle('invalid', bad.indexOf(i) >= 0); });
  }

  function bindGate() {
    var auth = $('#auth');

    $('#goRegister').addEventListener('click', function () {
      gate.view = 'register'; auth.classList.add('active');
      setTimeout(function () { restagger($('.auth-form.register form')); }, 1000);
      setTimeout(function () { softFocus($('#rgUser')); }, 1500);
    });
    $('#goLogin').addEventListener('click', function () {
      /* Keep the registration form during the initial hold. At 1.2s the
         returning blue panel begins moving and CSS exchanges both forms on that
         identical beat, preventing either an early disappearance or a late flash. */
      gate.view = 'login'; auth.classList.remove('active');
      setTimeout(function () { restagger($('.auth-form.login form')); }, 1000);
      setTimeout(function () { softFocus($('#lgUser')); }, 1500);
    });

    $('#lnkForgot').addEventListener('click', function () {
      gate.view = 'forgot';
      $('#viewLogin').classList.remove('show'); $('#viewForgot').classList.add('show');
      restagger($('.auth-form.login form'));
      showErr('fgErr', 'auth.err.forgot');
      $('#fgUser').value = $('#lgUser').value;
      softFocus($('#fgUser'));
    });
    $('#lnkBack').addEventListener('click', function () {
      gate.view = 'login';
      $('#viewForgot').classList.remove('show'); $('#viewLogin').classList.add('show');
      restagger($('.auth-form.login form'));
      showErr('lgErr', null);
    });

    $$('[data-eye]', auth).forEach(function (b) {
      b.addEventListener('click', function () {
        var inp = $('#' + b.dataset.eye);
        var show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        b.innerHTML = ico(show ? 'eyeOff' : 'eye', 17);
        b.setAttribute('aria-label', T(show ? 'auth.hidePw' : 'auth.showPw'));
        softFocus(inp);
      });
    });

    mountGlobe($('#gateMark'), 34);
    $$('.social', auth).forEach(function (b) {
      b.addEventListener('click', function () {
        var isRegisterFlow = b.dataset.googleFlow === 'register';
        googleSignIn(isRegisterFlow ? 'rgErr' : 'lgErr', b, isRegisterFlow);
      });
    });

    bindLangSwitch('gateLang', function (l) {
      var keep = ($('#lgUser') || {}).value || '';
      switchLanguage(l, function () {
        applyLang();
        Auth.setGatePrefs({ lang: lang, theme: theme, languageChosen: true });
        gate.prefill = keep;
        renderGate();
      });
    });

    $('#loginForm').addEventListener('submit', function (e) {
      e.preventDefault();
      if (gate.view === 'forgot') { $('#btnReset').click(); return; }
      var u = $('#lgUser').value.trim(), p = $('#lgPass').value;
      var bad = []; if (!u) bad.push('lgUser'); if (!p) bad.push('lgPass');
      markInvalid(['lgUser', 'lgPass'], bad);
      if (bad.length) {
        showErr('lgErr', !u && !p ? 'auth.err.loginCredentialsRequired' : (!u ? 'auth.err.loginIdRequired' : 'auth.err.passwordRequired'));
        shakeAuth(); return;
      }
      var res = Auth.login(u, p);
      if (!res.ok) {
        showErr('lgErr', res.error);
        markInvalid(['lgUser', 'lgPass'], res.error === 'auth.err.badPw' ? ['lgPass'] : ['lgUser']);
        shakeAuth();
        return;
      }
      enter(res.user, T('auth.welcome', { n: res.user.displayName }));
    });

    $('#btnReset').addEventListener('click', function () {
      var u = $('#fgUser').value.trim(), m = $('#fgMail').value.trim(), p = $('#fgPass').value;
      var res = Auth.resetPassword(u, m, p);
      if (!res.ok) {
        var resetMap = { 'auth.err.loginIdRequired': ['fgUser'], 'auth.err.emailRequired': ['fgMail'],
          'auth.err.passwordRequired': ['fgPass'], 'auth.err.password': ['fgPass'], 'auth.err.noMatch': ['fgUser', 'fgMail'] };
        markInvalid(['fgUser', 'fgMail', 'fgPass'], resetMap[res.error] || []);
        showErr('fgErr', res.error); shakeAuth(); return;
      }
      showErr('fgErr', 'auth.resetOk', true);
      setTimeout(function () {
        gate.view = 'login';
        $('#viewForgot').classList.remove('show'); $('#viewLogin').classList.add('show');
        $('#lgUser').value = u; $('#lgPass').value = ''; softFocus($('#lgPass'));
        showErr('lgErr', 'auth.resetOk', true);
      }, 900);
    });

    $('#registerForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var u = $('#rgUser').value.trim(), m = $('#rgMail').value.trim(), p = $('#rgPass').value;
      var res = Auth.register(u, m, p);
      if (!res.ok) {
        showErr('rgErr', res.error);
        var map = { 'auth.err.usernameRequired': ['rgUser'], 'auth.err.username': ['rgUser'], 'auth.err.exists': ['rgUser'],
          'auth.err.emailRequired': ['rgMail'], 'auth.err.email': ['rgMail'], 'auth.err.emailExists': ['rgMail'],
          'auth.err.passwordRequired': ['rgPass'], 'auth.err.password': ['rgPass'] };
        markInvalid(['rgUser', 'rgMail', 'rgPass'], map[res.error] || []);
        shakeAuth();
        return;
      }
      // first account on this device inherits any legacy (pre-account) progress
      if (res.firstAccount) migrateLegacy(res.user.id);
      enter(res.user, T('auth.created', { n: res.user.displayName }), true);
    });

    var first = gate.view === 'register' ? $('#rgUser') : $('#lgUser');
    if (first) setTimeout(function () { softFocus(first); }, 60);
  }

  function shakeAuth() {
    var a = $('#auth'); if (!a) return;
    a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake');
    setTimeout(function () { a.classList.remove('shake'); }, 420);
  }

  function migrateLegacy(uid) {
    try {
      var raw = localStorage.getItem('capitals-pro:v1');
      if (raw && !localStorage.getItem('capitals-pro:v1:u:' + uid)) {
        localStorage.setItem('capitals-pro:v1:u:' + uid, raw);
        localStorage.removeItem('capitals-pro:v1');
      }
    } catch (e) {}
  }

  /* ------------------------------ Google Sign-In ------------------------------
     Uses Google Identity Services (loaded on demand, only when the button is
     pressed). Requires: a real https origin registered in Google Cloud Console
     and window.CW_CONFIG.googleClientId. Anything else → friendly message. */
  var gsiLoading = null;
  function loadGsi() {
    if (window.google && window.google.accounts && window.google.accounts.id) return Promise.resolve();
    if (gsiLoading) return gsiLoading;
    gsiLoading = new Promise(function (resolve, reject) {
      var sc = document.createElement('script');
      sc.src = 'https://accounts.google.com/gsi/client'; sc.async = true; sc.defer = true;
      var t = setTimeout(function () { gsiLoading = null; reject(new Error('timeout')); }, 9000);
      sc.onload = function () { clearTimeout(t); resolve(); };
      sc.onerror = function () { clearTimeout(t); gsiLoading = null; reject(new Error('load')); };
      document.head.appendChild(sc);
    });
    return gsiLoading;
  }

  function googleSignIn(errId, btn, allowCreate) {
    var cfg = window.CW_CONFIG || {};
    var cid = String(cfg.googleClientId || '').trim();
    if (!cid) { showErr(errId, 'auth.err.googleNotConfigured'); return; }
    if (location.protocol === 'file:') { showErr(errId, 'auth.err.googleFile'); return; }
    if (navigator.onLine === false) { showErr(errId, 'auth.err.googleOffline'); return; }
    showErr(errId, 'auth.googleWait', true);
    if (btn) btn.classList.add('busy');

    /* Google does not invoke the credential callback when its picker is simply
       dismissed. Track the picker taking/returning focus, plus visibility, so
       its waiting message and spinning button never get stuck after Cancel. */
    var settled = false, pickerLeftPage = false, returnTimer = 0, watchdog = 0;
    function detachPickerWatch() {
      window.removeEventListener('blur', onPickerBlur, true);
      window.removeEventListener('focus', onPickerReturn, true);
      document.removeEventListener('visibilitychange', onPickerVisibility, true);
      if (returnTimer) { clearTimeout(returnTimer); returnTimer = 0; }
      if (watchdog) { clearTimeout(watchdog); watchdog = 0; }
    }
    function finishPicker() {
      if (settled) return false;
      settled = true; detachPickerWatch();
      if (btn) btn.classList.remove('busy');
      return true;
    }
    function cancelPicker() {
      if (!finishPicker()) return;
      try { if (window.google && window.google.accounts && window.google.accounts.id) window.google.accounts.id.cancel(); } catch (e) {}
      showErr(errId, 'auth.err.googleCancelled');
    }
    function onPickerBlur() { pickerLeftPage = true; }
    function onPickerReturn() {
      if (!pickerLeftPage || settled) return;
      if (returnTimer) clearTimeout(returnTimer);
      /* Give a successful credential callback a brief chance to arrive first. */
      returnTimer = setTimeout(function () { if (!settled) cancelPicker(); }, 550);
    }
    function onPickerVisibility() {
      if (document.hidden) { pickerLeftPage = true; }
      else { onPickerReturn(); }
    }
    window.addEventListener('blur', onPickerBlur, true);
    window.addEventListener('focus', onPickerReturn, true);
    document.addEventListener('visibilitychange', onPickerVisibility, true);
    /* Fallback for Android browsers that show the account sheet without a
       focus event. It clears an abandoned request rather than spinning forever. */
    watchdog = setTimeout(function () { if (!settled) cancelPicker(); }, 30000);

    loadGsi().then(function () {
      if (settled) return;
      var g = window.google.accounts.id;
      g.initialize({
        client_id: cid, ux_mode: 'popup', auto_select: false, itp_support: true, use_fedcm_for_prompt: true,
        callback: function (resp) {
          if (!finishPicker()) return;
          var res = Auth.loginWithGoogle(resp && resp.credential, allowCreate === true);
          if (!res.ok) {
            /* Login remains on Login: show the reason and let the player choose
               whether to open Registration rather than switching views for them. */
            showErr(errId, res.error);
            return;
          }
          showErr(errId, null);
          enter(res.user, T(res.created ? 'auth.created' : 'auth.welcome', { n: res.user.displayName }), !!res.created);
        }
      });
      // Primary path: a hidden official Google button we click programmatically (always opens the popup).
      var host = $('#gsiHost');
      if (!host) { host = document.createElement('div'); host.id = 'gsiHost'; host.style.cssText = 'position:fixed;left:-9999px;top:0;width:240px;height:44px;overflow:hidden;opacity:0.01;'; document.body.appendChild(host); }
      host.innerHTML = '';
      g.renderButton(host, { type: 'standard', size: 'large', width: 240, text: 'continue_with', theme: 'outline' });
      var tries = 0;
      (function clickWhenReady() {
        if (settled) return;
        var target = host.querySelector('div[role=button]');
        if (target) { target.click(); return; }
        if (++tries < 40) setTimeout(clickWhenReady, 100);
        else { g.prompt(function (n) { if (!settled && n && n.isNotDisplayed && n.isNotDisplayed()) { if (finishPicker()) showErr(errId, 'auth.err.googleLoad'); } }); }
      })();
    }).catch(function () { if (finishPicker()) showErr(errId, 'auth.err.googleLoad'); });
  }

  function enter(u, msg, celebrate) {
    // The wait deck belongs to the successful sign-in handoff, not to the login screen itself.
    var gateLanguageWasChosen = !!Auth.gatePrefs().languageChosen;
    var gl = lang, fresh = !Store.hasData(u.id);
    /* Force the authenticating deck above the gate before the workspace is revealed. */
    document.body.classList.add('cq-auth-handoff');
    (window.CQRunWaitDeck || function (done) { done(); })(function () {
      document.body.classList.remove('cq-auth-handoff');
      startApp(u);                       // loads this account's own theme (dark by default)
      /* Keep a deliberate account choice unless the player explicitly chose a
         language on this gate. Unmarked legacy English is migrated to Persian. */
      if (!(!fresh && S.languageChosen && !gateLanguageWasChosen)) {
        if (fresh || S.lang !== gl || (gateLanguageWasChosen && !S.languageChosen)) {
          lang = gl; Store.set('lang', lang); Store.set('languageChosen', gateLanguageWasChosen); applyLang(); renderAll();
        }
      }
      Store.flush();
      toast(msg, 'ok');
      /* Confetti is shown only on the first completed account entry. */
      if (celebrate && !S.welcomed) { Store.set('welcomed', true); confetti(); }
      else if (!S.welcomed) Store.set('welcomed', true);
    });
  }

  /* ------------------------------ profile page ------------------------------ */
  var SUPPORT_PHONE = '09964698068';
  var SUPPORT_PHONE_FMT = '0996 469 8068';
  var SUPPORT_EMAIL = 'shayan.mirjani.2008@gmail.com';

  function fmtDate(ts) {
    if (!ts) return '—';
    try {
      return new Date(ts).toLocaleDateString(lang === 'fa' ? 'fa-IR' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (e) { return new Date(ts).toDateString(); }
  }

  function pstat(kind, icon, val, lab) {
    return '<div class="pstat ' + kind + '"><span class="pstat-ico">' + ico(icon, 16) + '</span>' +
      '<div class="pstat-val num">' + fmt(val) + '</div><div class="pstat-lab">' + esc(lab) + '</div></div>';
  }

  function heatmapHtml() {
    var days = S.days || {};
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var dow = today.getDay();                     // 0 = Sunday
    var end = new Date(today); end.setDate(today.getDate() + (6 - dow));   // end of this week
    var start = new Date(end); start.setDate(end.getDate() - 12 * 7 + 1);
    var max = 1, total = 0, cols = [];
    var d = new Date(start);
    for (var c = 0; c < 12; c++) {
      var col = [];
      for (var r = 0; r < 7; r++) {
        var k = Store.dayKey(d.getTime());
        var n = days[k] || 0; if (n > max) max = n; total += n;
        col.push({ k: k, n: n, future: d > today });
        d.setDate(d.getDate() + 1);
      }
      cols.push(col);
    }
    if (!total) return '<div class="empty" style="padding:22px 8px;">' + ico('activity', 22) + '<div class="empty-body">' + esc(T('profile.noActivity')) + '</div></div>';
    return '<div class="heat">' + cols.map(function (col) {
      return '<div class="heat-col">' + col.map(function (cell) {
        var lvl = cell.n === 0 ? 0 : Math.min(4, 1 + Math.floor((cell.n / max) * 3.999));
        return '<span class="heat-cell' + (lvl ? ' l' + lvl : '') + '" style="' + (cell.future ? 'opacity:.25' : '') + '" title="' +
          esc(cell.k + ' · ' + T('profile.answersDay', { n: fmt(cell.n) })) + '"></span>';
      }).join('') + '</div>';
    }).join('') + '</div>' +
      '<div class="heat-legend"><span>0</span><span class="heat-cell"></span><span class="heat-cell l1"></span><span class="heat-cell l2"></span><span class="heat-cell l3"></span><span class="heat-cell l4"></span><span>' + fmt(max) + '</span></div>';
  }

  function renderProfile() {
    var quiz = $('#quiz');
    var m = metrics();
    var pct = Math.round(((m.xp - m.levelFloor) / Math.max(1, m.levelNext - m.levelFloor)) * 100);
    var unlocked = ACH.filter(function (a) { return S.achievements[a.id]; }).length;
    var accountsList = Auth.list();

    var hero = prof.editing ? editFormHtml() :
      '<div class="profile-hero" data-accent="' + esc(user.avatar || 'indigo') + '">' +
      '<div class="avatar-wrap"><span class="avatar-ring"></span>' + avatarHtml(user, 'lg') +
      '<span class="avatar-lvl" title="' + esc(T('profile.level')) + '">' + fmt(m.level) + '</span>' +
      '</div>' +
      '<div class="profile-id">' +
      '<div class="profile-name">' + esc(user.displayName) + '</div>' +
      '<div class="profile-handle"><span class="hcode">' + ico('at', 12) + '<span>' + esc(user.username) + '</span></span><span class="hcode">' + ico('mail', 12) + '<span>' + esc(user.email) + '</span></span></div>' +
      '<div class="profile-meta">' +
      '<span class="pill">' + ico('calendar', 12) + esc(T('profile.member', { d: fmtDate(user.createdAt) })) + '</span>' +
      '<span class="pill">' + ico('clock', 12) + esc(T('profile.lastLogin', { d: fmtDate(user.lastLogin) })) + '</span>' +
      '<span class="pill pill-indigo">' + ico('hourglass', 12) + fmt(m.days) + ' ' + esc(T('profile.studyDays')) + '</span>' +
      (user.google ? '<span class="pill pill-google">' + ico('brandGoogle', 12) + esc(T('profile.googleLinked')) + '</span>' : '') +
      '</div>' +
      '<div class="profile-bio">' + (user.bio ? esc(user.bio) : '<span style="color:var(--text-mute)">' + esc(T('profile.noBio')) + '</span>') + '</div>' +
      '<div class="profile-actions" style="margin-top:14px;">' +
      '<button type="button" class="btn btn-primary" id="pfEdit">' + ico('pencil', 15) + esc(T('profile.edit')) + '</button>' +
      '<button type="button" class="btn btn-ghost" id="pfPw">' + ico('key', 15) + esc(T(user.hasPassword === false ? 'profile.setPw' : 'profile.changePw')) + '</button>' +
      '</div>' +
      '</div>' +
      '<div class="level-box">' +
      '<div class="level-top"><div class="level-num">' + esc(T('profile.level')) + ' ' + fmt(m.level) + '</div>' +
      '<div class="level-xp">' + fmt(m.xp) + ' ' + esc(T('profile.xp')) + '</div></div>' +
      '<div class="level-track"><i style="width:' + pct + '%"></i></div>' +
      '<div class="level-hint">' + esc(T('profile.toNext', { n: fmt(m.levelNext - m.xp) })) + '</div>' +
      '</div>' +
      '</div>';

    var pwForm = prof.pw ?
      '<div class="pcard"><div class="sec-title">' + ico('key', 13) + '<span>' + esc(T('profile.changePw')) + '</span></div>' +
      '<form id="pwForm" class="pform" novalidate>' +
      (user.hasPassword === false ? '<input type="hidden" id="pwCur" value="" />' : '<div class="field"><label class="field-label">' + esc(T('profile.currentPw')) + '</label><input class="input" type="password" id="pwCur" autocomplete="current-password" /></div>') +
      '<div class="field"><label class="field-label">' + esc(T('auth.newPassword')) + '</label><input class="input" type="password" id="pwNew" autocomplete="new-password" /></div>' +
      '<div class="auth-error full" id="pwErr" style="grid-column:1/-1;margin:0;"></div>' +
      '<div class="pform-actions"><button type="button" class="btn btn-ghost" id="pwCancel">' + esc(T('profile.cancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + ico('save', 15) + esc(T('profile.save')) + '</button></div>' +
      '</form></div>' : '';

    quiz.innerHTML =
      '<div class="profile" data-accent="' + esc(user.avatar || 'indigo') + '">' +
      hero + pwForm +

      '<div class="profile-grid">' +
      pstat('indigo', 'activity', m.answered, T('profile.answered')) +
      pstat('ok', 'circleCheck', m.correct, T('profile.correct')) +
      pstat('bad', 'circleX', m.wrong, T('profile.wrong')) +
      pstat('violet', 'gauge', m.accuracy + '%', T('profile.accuracy')) +
      pstat('warn', 'flame', m.best, T('profile.bestStreak')) +
      pstat('indigo', 'timer', m.sprintBest, T('profile.sprintBest')) +
      pstat('ok', 'trophy', m.mastered, T('profile.masteredAll')) +
      pstat('violet', 'eye', m.seen + '/' + ITEMS.length, T('profile.seenAll')) +
      '</div>' +

      achCardHtml(unlocked) +
      '<div class="profile-two">' +
      '<div class="pcard"><div class="sec-title">' + ico('activity', 13) + '<span>' + esc(T('profile.activity')) + '</span></div>' +
      heatmapHtml() +
      '<div class="sec-title" style="margin-top:18px;">' + ico('compass', 13) + '<span>' + esc(T('profile.regions')) + '</span></div>' +
      '<div class="bars">' + GROUPS.filter(function (g) { return g.id !== 'world'; }).map(function (g) {
        var gi = itemsOf(g.id), st = Store.statsFor(gi);
        var band = st.mastery === 0 ? 'weak' : Store.band(st.mastery);
        return '<div class="bar-row" style="cursor:default;">' +
          '<span class="bar-name">' + ico(g.id === 'territories' ? 'mapPin' : 'compass', 14) + esc(li() === 1 ? g.fa : g.en) + '</span>' +
          '<span class="bar-val">' + fmt(st.mastery) + '% · ' + fmt(st.seen) + '/' + fmt(gi.length) + '</span>' +
          '<span class="bar-track ' + band + '"><i style="width:' + st.mastery + '%"></i></span></div>';
      }).join('') + '</div></div>' +

      '<div class="pcard">' + '<div class="sec-title">' + ico('sliders', 13) + '<span>' + esc(T('profile.prefs')) + '</span></div>' +
      '<div class="pref-list">' +
      prefRow('languages', T('set.language'), lang === 'fa' ? 'پارسی' : 'English') +
      prefRow('palette', T('set.theme'), T('set.theme.' + theme)) +
      prefRow('compass', T('set.group'), gname(group)) +
      prefRow('grid', T('nav.study'), T('mode.' + (S.lastStudyMode || 'classic'))) +
      prefRow('shuffle', T('set.direction'), dir === 'c2k' ? T('set.dir.c2k') : T('set.dir.k2c')) +
      prefRow('flag', T('set.flags'), flagsOn ? '✓' : '—') +
      prefRow('shield', T('set.strict'), strictOn ? '✓' : '—') +
      '</div><div class="switch-hint" style="margin-top:10px;">' + esc(T('profile.prefsHint')) + '</div></div>' +
      '</div>' +

      '<div class="pcard support-card" id="supportCard">' +
      '<div class="support-ico">' + ico('headset', 22) + '</div>' +
      '<div class="support-meta"><div class="support-title">' + esc(T('profile.support')) + '</div>' +
      '<div class="support-hint">' + esc(T('profile.supportHint')) + '</div></div>' +
      '<button type="button" class="btn btn-primary" id="pfSupport" aria-expanded="false">' + ico('phone', 15) + '<span>' + esc(T('profile.supportShow')) + '</span></button>' +
      '<div class="support-num" id="supportNum">' +
      '<a class="num tel" href="tel:' + SUPPORT_PHONE + '" dir="ltr">' + ico('phone', 16) + '<span>' + esc(SUPPORT_PHONE_FMT) + '</span></a>' +
      '<a class="btn btn-ghost" href="tel:' + SUPPORT_PHONE + '">' + ico('phone', 14) + '<span>' + esc(T('profile.supportCall')) + '</span></a>' +
      '<button type="button" class="btn btn-ghost" id="pfSupportCopy">' + ico('copy', 14) + '<span>' + esc(T('profile.supportCopy')) + '</span></button>' +
      '<a class="num mail" href="mailto:' + SUPPORT_EMAIL + '" dir="ltr">' + ico('mail', 16) + '<span>' + esc(SUPPORT_EMAIL) + '</span></a>' +
      '<a class="btn btn-ghost" href="mailto:' + SUPPORT_EMAIL + '">' + ico('mail', 14) + '<span>' + esc(T('profile.supportMail')) + '</span></a>' +
      '<button type="button" class="btn btn-ghost" id="pfSupportCopyMail">' + ico('copy', 14) + '<span>' + esc(T('profile.supportCopy')) + '</span></button>' +
      '</div></div>' +

      '<div class="pcard data-card"><div class="sec-title">' + ico('database', 13) + '<span>' + esc(T('profile.data')) + '</span></div>' +
      '<div class="switch-hint" style="margin-bottom:10px;">' + esc(T('profile.dataHint')) + '</div>' +
      '<div class="profile-actions">' +
      '<button type="button" class="btn btn-ghost" id="pfExport">' + ico('download', 15) + esc(T('panel.export')) + '</button>' +
      '<button type="button" class="btn btn-ghost" id="pfImport">' + ico('upload', 15) + esc(T('panel.import')) + '</button>' +
      '</div>' +
      '<div class="sec-title" style="margin-top:16px;">' + ico('user', 13) + '<span>' + esc(T('profile.accounts')) + '</span>' +
      '<span class="sec-right">' + fmt(accountsList.length) + '</span></div>' +
      '<div class="acc-list">' + accountsList.map(function (a) {
        var me = a.id === user.id;
        return '<div class="acc-row">' + avatarHtml(a, 'sm') +
          '<span class="acc-n">' + esc(a.displayName) + (me ? ' <span class="pill pill-indigo" style="margin-inline-start:6px;">' + esc(T('profile.current')) + '</span>' : '') +
          '<div class="acc-e">@' + esc(a.username) + '</div></span>' +
          (me ? '' : '<button type="button" class="btn btn-ghost" data-switch="' + esc(a.id) + '">' + ico('logIn', 14) + esc(T('profile.switch')) + '</button>') +
          '</div>';
      }).join('') + '</div>' +
      '<div class="danger-zone">' +
      '<button type="button" class="btn btn-ghost" id="pfLogout">' + ico('logOut', 15) + esc(T('profile.logout')) + '</button>' +
      '<button type="button" class="btn btn-danger" id="pfDelete">' + ico('trash', 15) + esc(T('profile.deleteAcc')) + '</button>' +
      '</div></div>' +
      '</div>';

    bindProfile();
  }

  function achCardHtml(unlocked) {
    return '<div class="pcard ach-card" id="achCard"><div class="sec-title">' + ico('award', 13) + '<span>' + esc(T('profile.achievements')) + '</span>' +
      '<span class="sec-right">' + esc(T('profile.unlocked', { a: fmt(unlocked), b: fmt(ACH.length) })) + '</span></div>' +
      '<div class="ach-track"><i style="width:' + Math.round(unlocked / ACH.length * 100) + '%"></i></div>' +
      ACH_CATS.map(function (c) {
        var list = ACH.filter(function (a) { return a.cat === c; });
        var got = list.filter(function (a) { return S.achievements[a.id]; }).length;
        return '<div class="ach-cat"><span>' + esc(T('ach.cat.' + c)) + '</span><b>' + fmt(got) + '/' + fmt(list.length) + '</b></div>' +
          '<div class="ach-grid">' + list.map(function (a) {
            var on = !!S.achievements[a.id];
            return '<div class="ach' + (on ? ' on' : '') + '" title="' + (on ? esc(fmtDate(S.achievements[a.id])) : '') + '">' +
              '<span class="ach-ico">' + ico(a.icon, 18) + (on ? '<i class="ach-tick">' + ico('check', 10) + '</i>' : '') + '</span>' +
              '<span class="ach-meta"><span class="ach-name">' + esc(T('ach.' + a.id + '.n')) + '</span>' +
              '<span class="ach-desc">' + esc(T('ach.' + a.id + '.d')) + '</span></span></div>';
          }).join('') + '</div>';
      }).join('') + '</div>';
  }
  function bindAch() {}

  function prefRow(icon, k, v) {
    return '<div class="pref-row"><span class="pref-k">' + ico(icon, 13) + esc(k) + '</span><span class="pref-v">' + esc(v) + '</span></div>';
  }

  function editFormHtml() {
    return '<div class="pcard"><div class="sec-title">' + ico('pencil', 13) + '<span>' + esc(T('profile.edit')) + '</span></div>' +
      '<form id="pfForm" class="pform" novalidate>' +
      '<div class="field"><label class="field-label">' + ico('user', 13) + esc(T('profile.displayName')) + '</label>' +
      '<input class="input" id="pfName" maxlength="40" value="' + esc(user.displayName) + '" /></div>' +
      '<div class="field"><label class="field-label">' + ico('palette', 13) + esc(T('profile.avatar')) + '</label>' +
      '<div class="swatches">' + Auth.AVATAR_COLORS.map(function (c) {
        return '<button type="button" class="swatch avatar ' + c + (c === user.avatar ? ' on' : '') + '" data-color="' + c + '" aria-label="' + c + '"></button>';
      }).join('') + '</div>' +
      '<div class="accent-preview" id="pfAccentPreview" data-accent="' + esc(user.avatar) + '"><span class="acc-dot"></span><span>' + esc(T('profile.avatarHint')) + '</span><span class="acc-bar"><i></i></span></div>' +
      '</div>' +
      '<div class="field full"><label class="field-label">' + ico('user', 13) + esc(T('profile.photo')) + '</label>' +
      '<div class="avatar-picker">' +
      '<span id="pfPreview">' + avatarHtml(user, 'lg') + '</span>' +
      '<div>' +
      '<div class="avatar-picker-actions">' +
      '<button type="button" class="btn" id="pfUpload">' + ico('upload', 15) + esc(T('profile.upload')) + '</button>' +
      '<button type="button" class="btn btn-ghost" id="pfRemovePhoto"' + (user.photo ? '' : ' disabled style="opacity:.45"') + '>' + ico('trash', 15) + esc(T('profile.removePhoto')) + '</button>' +
      '<input type="file" id="pfFile" accept="image/*" hidden />' +
      '</div>' +
      '<div class="avatar-hint" style="margin:6px 0 10px;">' + esc(T('profile.photoHint')) + '</div>' +
      '<div class="avatar-hint" style="margin-bottom:6px;">' + esc(T('profile.presets')) + '</div>' +
      '<div class="preset-grid" id="pfPresets">' + Array.apply(null, Array(PRESET_COUNT)).map(function (_, i) {
        return '<button type="button" class="preset' + (!user.photo && user.preset === i ? ' on' : '') + '" data-preset="' + i + '" aria-label="avatar ' + (i + 1) + '"><img src="' + presetSrc(i) + '" alt="" /></button>';
      }).join('') + '</div>' +
      '</div></div></div>' +
      '<div class="field full"><label class="field-label">' + ico('bookOpen', 13) + esc(T('profile.bio')) + '</label>' +
      '<textarea class="input" id="pfBio" maxlength="160" placeholder="' + esc(T('profile.bioPh')) + '">' + esc(user.bio) + '</textarea></div>' +
      '<div class="pform-actions"><button type="button" class="btn btn-ghost" id="pfCancel">' + esc(T('profile.cancel')) + '</button>' +
      '<button type="submit" class="btn btn-primary">' + ico('save', 15) + esc(T('profile.save')) + '</button></div>' +
      '</form></div>';
  }

  function bindProfile() {
    var b;
    bindAch();
    if ((b = $('#pfSupport'))) b.addEventListener('click', function () {
      var btn = this;   // never use the shared `b` inside handlers — it points at the LAST bound button (e.g. #pfDelete) by the time the click fires
      var n = $('#supportNum'), open = !n.classList.contains('show');
      n.classList.toggle('show', open); btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.innerHTML = ico('phone', 15) + '<span>' + esc(T(open ? 'profile.supportHide' : 'profile.supportShow')) + '</span>';
      if (open) sfx('ok');
    });
    function copyText(txt, msgKey) {
      var done = function () { toast(T(msgKey), 'ok'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, done);
      else { var ta = document.createElement('textarea'); ta.value = txt; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) {} document.body.removeChild(ta); done(); }
    }
    if ((b = $('#pfSupportCopy'))) b.addEventListener('click', function () { copyText(SUPPORT_PHONE, 'profile.supportCopied'); });
    if ((b = $('#pfSupportCopyMail'))) b.addEventListener('click', function () { copyText(SUPPORT_EMAIL, 'profile.supportCopiedMail'); });
    if ((b = $('#pfEdit'))) b.addEventListener('click', function () { prof.editing = true; renderProfile(); setTimeout(function () { softFocus($('#pfName')); }, 30); });
    if ((b = $('#pfPw'))) b.addEventListener('click', function () { prof.pw = !prof.pw; renderProfile(); if (prof.pw) setTimeout(function () { var f = $('#pwCur'); if (f && f.type === 'hidden') f = $('#pwNew'); softFocus(f); }, 30); });
    if ((b = $('#pfCancel'))) b.addEventListener('click', function () { prof.editing = false; renderProfile(); renderAccountCard(); });
    if ((b = $('#pwCancel'))) b.addEventListener('click', function () { prof.pw = false; renderProfile(); });


    var pending = user.avatar, pendingPhoto = user.photo || '', pendingPreset = user.preset;
    function refreshPreview() {
      var pv = $('#pfPreview');
      if (pv) pv.innerHTML = avatarHtml({ avatar: pending, photo: pendingPhoto, preset: pendingPreset, displayName: $('#pfName').value || user.username }, 'lg');
      var grid = $('#pfPresets');
      if (grid) {
        grid.innerHTML = Array.apply(null, Array(PRESET_COUNT)).map(function (_, i) {
          return '<button type="button" class="preset' + (!pendingPhoto && pendingPreset === i ? ' on' : '') + '" data-preset="' + i + '"><img src="' + presetSrc(i) + '" alt="" /></button>';
        }).join('');
        bindPresets();
      }
      var rm = $('#pfRemovePhoto');
      if (rm) { rm.disabled = !pendingPhoto; rm.style.opacity = pendingPhoto ? '' : '.45'; }
    }
    function bindPresets() {
      $$('#pfPresets .preset').forEach(function (pb) {
        pb.addEventListener('click', function () { pendingPreset = +pb.dataset.preset; pendingPhoto = ''; refreshPreview(); });
      });
    }
    bindPresets();
    $$('.swatch').forEach(function (sw) {
      sw.addEventListener('click', function () {
        pending = sw.dataset.color;
        $$('.swatch').forEach(function (x) { x.classList.toggle('on', x === sw); });
        var pv = $('#pfAccentPreview'); if (pv) pv.setAttribute('data-accent', pending);
        var root = $('.profile'); if (root) root.setAttribute('data-accent', pending);
        var card = $('#accountCard'); if (card) card.setAttribute('data-accent', pending);
        refreshPreview();
      });
    });
    if ((b = $('#pfName'))) b.addEventListener('input', function () { if (!pendingPhoto && pendingPreset < 0) refreshPreview(); });
    if ((b = $('#pfUpload'))) b.addEventListener('click', function () { $('#pfFile').click(); });
    if ((b = $('#pfFile'))) b.addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      readPhoto(f, function (dataUrl) {
        if (!dataUrl) { toast(T('profile.photoBad'), 'bad'); return; }
        pendingPhoto = dataUrl; refreshPreview();
      });
      e.target.value = '';
    });
    if ((b = $('#pfRemovePhoto'))) b.addEventListener('click', function () { pendingPhoto = ''; refreshPreview(); });

    if ((b = $('#pfForm'))) b.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameInput = $('#pfName'), displayName = nameInput.value.trim();
      if (!displayName) {
        nameInput.classList.add('invalid');
        toast(T('profile.err.displayNameRequired'), 'bad');
        softFocus(nameInput); return;
      }
      nameInput.classList.remove('invalid');
      var u = Auth.updateProfile(user.id, { displayName: displayName, bio: $('#pfBio').value, avatar: pending, photo: pendingPhoto, preset: pendingPreset });
      if (u) user = u;
      prof.editing = false;
      renderProfile(); renderAccountCard(); renderHead();
      toast(T('profile.saved'), 'ok');
      checkAchievements();
    });
    if ((b = $('#pwForm'))) b.addEventListener('submit', function (e) {
      e.preventDefault();
      var res = Auth.changePassword(user.id, $('#pwCur').value, $('#pwNew').value);
      if (!res.ok) {
        var passwordMap = { 'auth.err.currentPasswordRequired': ['pwCur'], 'auth.err.badPw': ['pwCur'],
          'auth.err.passwordRequired': ['pwNew'], 'auth.err.password': ['pwNew'] };
        markInvalid(['pwCur', 'pwNew'], passwordMap[res.error] || []);
        showErr('pwErr', res.error); return;
      }
      prof.pw = false; user = Auth.byId(user.id) || user; renderProfile();
      toast(T('profile.pwChanged'), 'ok');
    });

    if ((b = $('#pfExport'))) b.addEventListener('click', function () { $('#btnExport').click(); });
    if ((b = $('#pfImport'))) b.addEventListener('click', function () { $('#fileImport').click(); });
    if ((b = $('#pfLogout'))) b.addEventListener('click', logout);
    if ((b = $('#pfDelete'))) b.addEventListener('click', function () {
      if (!window.confirm(T('profile.deleteConfirm'))) return;
      var uid = user.id;
      Auth.deleteAccount(uid);
      user = null; destroyMode();
      gate.view = 'login'; gate.prefill = '';
      showGate();
      toast(T('profile.deleted'), 'indigo');
    });
    $$('[data-switch]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var a = Auth.byId(btn.dataset.switch);
        Store.flush();
        Auth.setGatePrefs({ lang: lang, theme: theme, languageChosen: !!S.languageChosen });
        Auth.logout();
        user = null; destroyMode();
        gate.view = 'login'; gate.prefill = a ? a.username : '';
        showGate();
      });
    });
  }

  /* ------------------------------ auth flow ------------------------------ */

  function startApp(u) {
    user = u;
    Store.bind(u.id);
    if (Academy) Academy.bind(u.id);
    syncFromState();
    applyLang(); applyTheme();
    var gEl = $('#gate');
    if (!gEl.classList.contains('hidden')) {
      gEl.classList.add('leaving');
      setTimeout(function () { gEl.classList.remove('leaving'); gEl.classList.add('hidden'); stopScene(); }, 520);
    }
    document.body.classList.remove('gated');
    if (!booted) { bindDataActions(); booted = true; }
    (function () { var sh = $('.shell'); if (!sh) return; sh.classList.remove('boot'); void sh.offsetWidth; sh.classList.add('boot'); setTimeout(function () { sh.classList.remove('boot'); }, 1200); })();
    if (mode === 'profile') mode = 'profile';
    resetSession();
    renderAll();
    checkAchievements();
  }

  function logout() {
    Store.flush();
    if (Academy) Academy.flush();
    Auth.setGatePrefs({ lang: lang, theme: theme, languageChosen: !!S.languageChosen });
    Auth.logout();
    destroyMode();
    user = null;
    gate.view = 'login';
    showGate();
    toast(T('auth.loggedOut'), 'indigo');
  }

  function showGate() {
    var gp = Auth.gatePrefs();
    lang = gp.languageChosen && (gp.lang === 'fa' || gp.lang === 'en') ? gp.lang : 'en'; theme = gp.theme === 'dark' ? 'dark' : 'light';   // Persian is the default first language; an explicit language switch is retained
    applyLang(); applyTheme();
    document.body.classList.add('gated');
    $('#gate').classList.remove('hidden');
    renderGate();
  }

  /* phones: the top bar is sticky, so every globe frame forced the whole bar to re-commit while scrolling.
     Pause the little globe during scroll and resume ~220 ms after the finger lifts — no jank, still spins. */
  function boot() {
    var u = Auth.current();
    if (u) startApp(u); else showGate();
    // progress is saved with a short debounce; make sure a refresh / tab close
    // right after an answer never loses it (mastery % would drop after reload)
    var flushAll = function () { try { Store.flush(); if (Academy) Academy.flush(); } catch (e) {} };
    window.addEventListener('pagehide', flushAll);
    window.addEventListener('beforeunload', flushAll);
    document.addEventListener('visibilitychange', function () { if (document.hidden) flushAll(); });
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', function () { if (mapObj) mapObj.invalidateSize(); });
    document.addEventListener('fullscreenchange', function () {
      if (mapObj) setTimeout(function () { mapObj.invalidateSize(); }, 200);
      var card = $('#mapCard');
      if (card) {
        card.classList.toggle('map-fullscreen', !!document.fullscreenElement);
        var f = $('#mapFull');
        if (f) f.innerHTML = ico(document.fullscreenElement ? 'minimize' : 'maximize', 17);
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
