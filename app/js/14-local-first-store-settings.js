/* 14-local-first-store-settings.js — extracted from the single-file build by tools/split.py */
/* ------------------------------------------------------------------
   Local-first store: settings, per-item mastery, sessions, matching.
------------------------------------------------------------------- */
(function (global) {
  'use strict';

  var BASE_KEY = 'capitals-pro:v1';
  var KEY = BASE_KEY;   // becomes 'capitals-pro:v1:u:<uid>' once bound to an account

  var DEFAULTS = {
    lang: 'en',
    /* False means English is simply the site default; true is an explicit player choice. */
    languageChosen: false,
    theme: 'light',
    group: 'world',
    mode: 'classic',
    direction: 'c2k',
    flags: true,
    strict: false,
    mapSub: 'challenge',
    sprintBest: 0
  };

  var state = {};

  function hydrate(s) {
    /* Builds before the Persian-default release saved lang:'en' automatically.
       It was not an explicit English choice, so migrate only unmarked legacy data. */
    if (s.languageChosen === undefined) {
      if (s.lang === 'en') s.lang = 'fa';
      s.languageChosen = false;
    }
    /* One-time move to the light/English defaults. Accounts that never chose a
       language or theme explicitly follow the new default once; after that the
       player's own choice is preserved on every later load. */
    if (!s.defaultsV2) {
      s.defaultsV2 = true;
      if (!s.languageChosen) s.lang = DEFAULTS.lang;
      s.theme = DEFAULTS.theme;
    }
    Object.keys(DEFAULTS).forEach(function (k) {
      if (s[k] === undefined) s[k] = DEFAULTS[k];
    });
    s.progress = s.progress || {};
    s.totals = s.totals || { correct: 0, wrong: 0, streak: 0, best: 0, sessions: 0 };
    s.recent = s.recent || [];
    s.days = s.days || {};        // 'YYYY-MM-DD' -> answers that day
    s.modes = s.modes || {};      // mode id -> { s, c }
    s.achievements = s.achievements || {};   // id -> unlock timestamp
    return s;
  }

  function load(key) {
    var s = {};
    try {
      var raw = global.localStorage.getItem(key);
      if (raw) s = JSON.parse(raw) || {};
    } catch (e) { s = {}; }
    return hydrate(s);
  }

  /* Point the store at one account. All reads/writes below use that slot. */
  function bind(uid) {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    KEY = uid ? BASE_KEY + ':u:' + uid : BASE_KEY;
    var fresh = load(KEY);
    // mutate in place so `Store.state` references held by the app stay valid
    Object.keys(state).forEach(function (k) { delete state[k]; });
    Object.keys(fresh).forEach(function (k) { state[k] = fresh[k]; });
    return state;
  }

  function hasData(uid) {
    try { return !!global.localStorage.getItem(BASE_KEY + ':u:' + uid); } catch (e) { return false; }
  }

  var saveTimer = null;
  function save() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { flush(); }, 120);
  }
  function flush() {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    try {
      global.localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) { /* storage full or blocked — app keeps working in memory */ }
  }

  function dayKey(ts) {
    var d = new Date(ts || Date.now());
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }

  function set(key, value) { state[key] = value; save(); }
  function get(key) { return state[key]; }

  /* ------------------------- answer matching ------------------------- */

  var LATIN_MAP = { 'ø': 'o', 'ø': 'o', 'đ': 'd', 'đ': 'd', 'ł': 'l', 'ł': 'l', 'ß': 'ss',
                    'æ': 'ae', 'œ': 'oe', 'þ': 'th', 'ð': 'd', 'ı': 'i', 'ş': 's',
                    'ğ': 'g', 'ň': 'n', 'č': 'c', 'ş': 's', 'ā': 'a', 'ē': 'e',
                    'ī': 'i', 'ū': 'u', 'ḥ': 'h', 'ṣ': 's', 'ṭ': 't', 'ẓ': 'z' };

  function hasUnicodeFlags() {
    try { return typeof 'a'.normalize === 'function'; } catch (e) { return false; }
  }

  function stripDiacritics(str) {
    if (hasUnicodeFlags()) {
      return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
    return str;
  }

  function normalize(str, lang) {
    var s = String(str == null ? '' : str);
    s = s.trim().toLowerCase();
    s = stripDiacritics(s);
    if (lang === 'fa') {
      s = s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');   // harakat + tatweel
      s = s.replace(/\u0649/g, '\u06cc').replace(/\u064a/g, '\u06cc');
      s = s.replace(/\u0643/g, '\u06a9').replace(/\u06ab/g, '\u06a9');
      s = s.replace(/[\u0622\u0623\u0625\u0627\u0654]/g, '\u0627');
      s = s.replace(/\u0629/g, '\u0647');                    // teh marbuta -> heh
      s = s.replace(/\u06c0/g, '\u0647');
      s = s.replace(/\u200c/g, '');                          // ZWNJ
    } else {
      Object.keys(LATIN_MAP).forEach(function (k) {
        s = s.split(k).join(LATIN_MAP[k]);
      });
      s = s.replace(/[.\u2019'’\-_/\\()]/g, ' ');
      s = s.replace(/\bst\.?\s*/g, 'saint ');
      s = s.replace(/\bcity\b/g, '');
      s = s.replace(/\sd\.?c\.?/g, ' dc');
    }
    s = s.replace(/[^a-z0-9\u0600-\u06ff\uFB8A\u067E\u0686\u0698\u06AF\u06A9\u06CC ]+/g, ' ');
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    var m = a.length, n = b.length;
    if (!m) return n;
    if (!n) return m;
    var prev = new Array(n + 1), cur = new Array(n + 1), i, j;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur[0] = i;
      for (j = 1; j <= n; j++) {
        var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      }
      for (j = 0; j <= n; j++) prev[j] = cur[j];
    }
    return cur[n];
  }

  /* Returns { ok:Boolean, exact:Boolean, fuzzy:Boolean, matched:String|null } */
  function checkAnswer(item, input, lang, direction, strict) {
    // item.k = [capitalEn, capitalFa]; item.c = [countryEn, countryFa]
    var targets = [];
    var L = lang === 'fa' ? 1 : 0;

    if (direction === 'c2k') {
      targets.push(item.k[L]);
      (item.a || []).forEach(function (p) { targets.push(p[L]); });
    } else {
      targets.push(item.c[L]);
    }

    var typed = normalize(input, lang);
    if (!typed) return { ok: false, exact: false, fuzzy: false, matched: null };

    var normalizedTargets = targets.map(function (x) { return normalize(x, lang); })
      .filter(function (x, i, arr) { return x && arr.indexOf(x) === i; });

    for (var i = 0; i < normalizedTargets.length; i++) {
      if (normalizedTargets[i] === typed) {
        return { ok: true, exact: true, fuzzy: false, matched: targets[i] };
      }
    }
    if (strict) return { ok: false, exact: false, fuzzy: false, matched: null };

    // tolerant pass: word-order free + typo tolerance
    for (var j = 0; j < normalizedTargets.length; j++) {
      var tgt = normalizedTargets[j];
      var words = tgt.split(' ');
      var typedWords = typed.split(' ');
      if (words.length > 1 && words.length === typedWords.length) {
        var sortedA = words.slice().sort().join(' ');
        var sortedB = typedWords.slice().sort().join(' ');
        if (sortedA === sortedB) return { ok: true, exact: false, fuzzy: true, matched: targets[j] };
      }
      var len = Math.max(tgt.length, typed.length);
      var allowed = len <= 4 ? 0 : (len <= 8 ? 1 : 2);
      if (allowed > 0 && levenshtein(tgt, typed) <= allowed) {
        return { ok: true, exact: false, fuzzy: true, matched: targets[j] };
      }
      // allow missing/added "city" style suffixes already handled; allow prefix for long names
      if (len > 10 && (tgt.indexOf(typed) === 0 || typed.indexOf(tgt) === 0) && Math.abs(tgt.length - typed.length) <= 4) {
        return { ok: true, exact: false, fuzzy: true, matched: targets[j] };
      }
    }
    return { ok: false, exact: false, fuzzy: false, matched: null };
  }

  /* --------------------------- mastery model -------------------------- */

  function rec(id) {
    var p = state.progress[id];
    if (!p) p = state.progress[id] = { s: 0, c: 0, w: 0, st: 0, b: 0, t: 0 };
    return p;
  }

  function masteryOf(id) {
    var p = state.progress[id];
    if (!p || !p.s) return 0;
    var acc = p.c / p.s;
    var streakPart = Math.min(p.st, 8) / 8;
    /* Only a correct answer earns volume/mastery credit. Counting every
       attempt here made an unseen item gain 1% after a wrong Classic Type answer. */
    var correctVolume = Math.min(p.c, 12) / 12;
    /* Each error also applies a small, visible setback. Accuracy and the reset
       streak already fall on an error; this prevents rounding from disguising
       a later wrong answer as unchanged progress. */
    var mistakePenalty = Math.min(p.w || 0, 20) * 1.25;
    var m = 100 * (0.55 * acc + 0.3 * streakPart + 0.15 * correctVolume) - mistakePenalty;
    // decay for items not reviewed for a long time
    if (p.t) {
      var days = (Date.now() - p.t) / 86400000;
      if (days > 7) m -= Math.min(20, (days - 7) * 1.2);
    }
    return Math.max(0, Math.min(100, Math.round(m)));
  }

  function band(m) {
    if (m === 0) return 'unseen';
    if (m < 45) return 'weak';
    if (m < 72) return 'learning';
    if (m < 92) return 'good';
    return 'mastered';
  }

  function record(id, ok, mode) {
    var p = rec(id);
    p.s++;
    if (ok) { p.c++; p.st++; if (p.st > p.b) p.b = p.st; }
    else { p.w++; p.st = 0; }
    p.t = Date.now();
    var t = state.totals;
    if (ok) { t.correct++; t.streak++; if (t.streak > t.best) t.best = t.streak; }
    else { t.wrong++; t.streak = 0; }
    state.recent.unshift({ id: id, ok: ok, t: Date.now() });
    if (state.recent.length > 40) state.recent.length = 40;
    var dk = dayKey();
    state.days[dk] = (state.days[dk] || 0) + 1;
    if (mode) {
      var m = state.modes[mode] || (state.modes[mode] = { s: 0, c: 0 });
      m.s++; if (ok) m.c++;
    }
    save();
    return p;
  }

  function resetItem(id) { delete state.progress[id]; save(); }
  function masterItem(id) {
    var p = rec(id);
    p.s = Math.max(p.s, 10); p.c = Math.max(p.c, 10); p.w = 0; p.st = 8; p.b = 8; p.t = Date.now();
    save();
  }

  function statsFor(items) {
    var seen = 0, correct = 0, wrong = 0, weak = 0, mastered = 0, sum = 0;
    items.forEach(function (it) {
      var p = state.progress[it.id];
      if (p && p.s) {
        seen++; correct += p.c; wrong += p.w;
        var m = masteryOf(it.id);
        sum += m;
        if (band(m) === 'weak') weak++;
        if (band(m) === 'mastered') mastered++;
      } else weak++;
    });
    var acc = (correct + wrong) ? Math.round((correct / (correct + wrong)) * 100) : 0;
    return {
      total: items.length, seen: seen, correct: correct, wrong: wrong,
      accuracy: acc, weak: weak, mastered: mastered,
      mastery: seen ? Math.round(sum / seen) : 0
    };
  }

  function exportJSON(user) {
    return JSON.stringify({ app: 'capitals-of-the-world-pro', v: 2, exported: new Date().toISOString(),
      account: user ? { username: user.username, email: user.email, displayName: user.displayName, createdAt: user.createdAt } : null,
      settings: { lang: state.lang, theme: state.theme, group: state.group, mode: state.mode,
                  direction: state.direction, flags: state.flags, strict: state.strict, sprintBest: state.sprintBest },
      progress: state.progress, totals: state.totals, days: state.days, modes: state.modes,
      achievements: state.achievements, recent: state.recent }, null, 2);
  }

  function importJSON(text) {
    var obj = JSON.parse(text);
    if (!obj || typeof obj !== 'object' || !obj.progress) throw new Error('bad');
    state.progress = obj.progress;
    if (obj.totals) state.totals = obj.totals;
    if (obj.days) state.days = obj.days;
    if (obj.modes) state.modes = obj.modes;
    if (obj.achievements) state.achievements = obj.achievements;
    if (obj.recent) state.recent = obj.recent;
    if (obj.settings) Object.keys(obj.settings).forEach(function (k) { state[k] = obj.settings[k]; });
    hydrate(state);
    save();
    return true;
  }

  function clearProgress() {
    state.progress = {};
    state.totals = { correct: 0, wrong: 0, streak: 0, best: 0, sessions: 0 };
    state.recent = [];
    state.days = {};
    state.modes = {};
    state.achievements = {};
    state.sprintBest = 0;
    save();
  }

  global.Store = {
    state: state, get: get, set: set, save: save, flush: flush, bind: bind, hasData: hasData, dayKey: dayKey,
    normalize: normalize, checkAnswer: checkAnswer, levenshtein: levenshtein,
    rec: rec, record: record, masteryOf: masteryOf, band: band,
    resetItem: resetItem, masterItem: masterItem, statsFor: statsFor,
    exportJSON: exportJSON, importJSON: importJSON, clearProgress: clearProgress
  };
})(window);
