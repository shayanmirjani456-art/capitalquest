/* 24-world-game.js — extracted from the single-file build by tools/split.py */
/* ==================================================================
   CapitalQuest World — exploration, missions, collections and rewards
   This layer deliberately keeps the original app alive underneath it:
   its country data, interactive Leaflet challenge, Academy arcade,
   account / Google login, local storage, settings and study modes remain
   available through the return portal below.
   ================================================================== */
(function (global) {
  'use strict';

  var root, returnButton, state, toastTimer, momentTimer, delayedTimer, activeMoment, geoLabTimer;
  /* The room's own state is hydrated lazily: on a page refresh the first load()
     runs before the account store is bound, so the room must re-read the saved
     session once the store is available (otherwise a refresh silently drops it). */
  var roomHydrated = false;
  var data = global.CAPITALS_DATA || { items: [] };
  var items = data.items || [];
  var itemById = {};
  items.forEach(function (x) { itemById[x.id] = x; });

  var REGIONS = [
    { id: 'europe',        icon: 'globe', fa: 'Europe — اروپا',          en: 'Europe',         short: 'اروپا',          x: 533, y: 138, w: 116, h: 28, requirement: function () { return true; } },
    { id: 'asia',          icon: 'layers', fa: 'Asia — آسیا',              en: 'Asia',           short: 'آسیا',           x: 716, y: 166, w: 100, h: 28, requirement: function () { return levelInfo().level >= 3; } },
    { id: 'africa',        icon: 'map', fa: 'Africa — آفریقا',          en: 'Africa',         short: 'آفریقا',         x: 527, y: 279, w: 110, h: 28, requirement: function () { return !!state.completedMissions.europe; } },
    { id: 'northAmerica', icon: 'compass', fa: 'North America — آمریکای شمالی', en: 'North America', short: 'آمریکای شمالی', x: 255, y: 180, w: 150, h: 28, requirement: function () { return levelInfo().level >= 5; } },
    { id: 'southAmerica', icon: 'target', fa: 'South America — آمریکای جنوبی', en: 'South America', short: 'آمریکای جنوبی', x: 369, y: 348, w: 150, h: 28, requirement: function () { return levelInfo().level >= 6; } },
    { id: 'oceania',       icon: 'globe', fa: 'Oceania — اقیانوسیه',      en: 'Oceania',        short: 'اقیانوسیه',      x: 837, y: 358, w: 130, h: 28, requirement: function () { return levelInfo().level >= 7; } }
  ];
  var STARTER_EUROPE = ['FR', 'DE', 'IT', 'ES', 'PT'];
  var LEVELS = [
    { nameFa: 'کاوشگر', nameEn: 'Explorer', threshold: 0 },
    { nameFa: 'مسافر', nameEn: 'Traveler', threshold: 100 },
    { nameFa: 'ناوبر', nameEn: 'Navigator', threshold: 220 },
    { nameFa: 'جغرافی‌دان', nameEn: 'Geographer', threshold: 300 },
    { nameFa: 'استاد مرزها', nameEn: 'Border Master', threshold: 450 },
    { nameFa: 'نگهبان اطلس', nameEn: 'Atlas Keeper', threshold: 590 },
    { nameFa: 'بازرگان مسیرها', nameEn: 'Route Trader', threshold: 720 },
    { nameFa: 'راهنمای اقلیم', nameEn: 'Climate Guide', threshold: 860 },
    { nameFa: 'نقشه‌ساز جهان', nameEn: 'World Cartographer', threshold: 1000 }
  ];
  var TRAVEL = {
    FR: { fa: 'زبان: فرانسوی · پول: یورو · جمعیت: حدود ۶۸ میلیون', en: 'Language: French · Currency: Euro · Population: about 68M' },
    DE: { fa: 'زبان: آلمانی · پول: یورو · جمعیت: حدود ۸۴ میلیون', en: 'Language: German · Currency: Euro · Population: about 84M' },
    IT: { fa: 'زبان: ایتالیایی · پول: یورو · جمعیت: حدود ۵۹ میلیون', en: 'Language: Italian · Currency: Euro · Population: about 59M' },
    ES: { fa: 'زبان: اسپانیایی · پول: یورو · جمعیت: حدود ۴۸ میلیون', en: 'Language: Spanish · Currency: Euro · Population: about 48M' },
    PT: { fa: 'زبان: پرتغالی · پول: یورو · جمعیت: حدود ۱۰ میلیون', en: 'Language: Portuguese · Currency: Euro · Population: about 10M' },
    GB: { fa: 'زبان: انگلیسی · پول: پوند استرلینگ · جمعیت: حدود ۶۹ میلیون', en: 'Language: English · Currency: Pound sterling · Population: about 69M' },
    JP: { fa: 'زبان: ژاپنی · پول: ین · جمعیت: حدود ۱۲۴ میلیون', en: 'Language: Japanese · Currency: Yen · Population: about 124M' },
    IR: { fa: 'زبان: فارسی · پول: ریال · جمعیت: حدود ۹۰ میلیون', en: 'Language: Persian · Currency: Rial · Population: about 90M' },
    IN: { fa: 'زبان‌ها: هندی و انگلیسی · پول: روپیه · جمعیت: بیش از ۱.۴ میلیارد', en: 'Languages: Hindi and English · Currency: Rupee · Population: over 1.4B' },
    US: { fa: 'زبان اصلی: انگلیسی · پول: دلار آمریکا · جمعیت: حدود ۳۴۰ میلیون', en: 'Main language: English · Currency: US dollar · Population: about 340M' }
  };
  var FACTS = {
    FR: { fa: 'فرانسه از نظر مساحت، بزرگ‌ترین کشورِ اتحادیهٔ اروپاست و پاریس از مهم‌ترین مراکز هنر و فرهنگ جهان به شمار می‌آید.', en: 'France is the largest country in the European Union by area, and Paris is a major world centre for art and culture.' },
    DE: { fa: 'آلمان در قلب اروپا قرار دارد و رود دانوب از جنوب آن می‌گذرد؛ این رود از چندین کشور اروپایی عبور می‌کند.', en: 'Germany lies at the heart of Europe. The Danube passes through its south and continues across several European countries.' },
    IT: { fa: 'ایتالیا شکلی شبیه چکمه دارد و شهر رم، پایتخت آن، زمانی مرکز امپراتوری روم باستان بود.', en: 'Italy is often described as boot-shaped. Its capital Rome was once the centre of the ancient Roman Empire.' },
    ES: { fa: 'اسپانیا بیشترِ شبه‌جزیرهٔ ایبری را اشغال کرده و با پرتغال، فرانسه و آندورا هم‌مرز است.', en: 'Spain occupies most of the Iberian Peninsula and shares borders with Portugal, France and Andorra.' },
    PT: { fa: 'پرتغال در غرب شبه‌جزیرهٔ ایبری واقع شده و تنها همسایهٔ زمینی آن اسپانیاست.', en: 'Portugal sits on the west of the Iberian Peninsula, and Spain is its only land neighbour.' },
    JP: { fa: 'ژاپن یک کشور جزیره‌ای در شرق آسیاست؛ توکیو یکی از بزرگ‌ترین ناحیه‌های شهری جهان است.', en: 'Japan is an island country in East Asia. Tokyo forms one of the largest urban areas in the world.' },
    IR: { fa: 'ایران در جنوب‌غربی آسیا قرار دارد و از شمال به دریای خزر و از جنوب به خلیج فارس و دریای عمان راه دارد.', en: 'Iran is in Southwest Asia, with the Caspian Sea to the north and the Persian Gulf and Gulf of Oman to the south.' },
    IN: { fa: 'هند بخش بزرگی از شبه‌قارهٔ هند را تشکیل می‌دهد و رشته‌کوه هیمالیا در شمال آن قرار دارد.', en: 'India forms most of the Indian subcontinent, with the Himalayas along its northern edge.' }
  };

  function $(selector, scope) { return (scope || document).querySelector(selector); }
  function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function tx(fa, en) { return state && state.language === 'en' ? en : fa; }
  /* Same two-tone wordmark construction used by the original Academy shell. */
  function gameWordmark() {
    /* Persian is a single right-to-left site name: keep it together so the two
       parts cannot be visually reordered beside the globe mark. */
    if (isFa()) return '<span class="wm wm-fa" dir="rtl"><span class="wm-a">کپیتال</span><span class="wm-space"> </span><span class="wm-b">کوئست</span></span>';
    return '<span class="wm"><span class="wm-a">Capital</span><span class="wm-space" aria-hidden="true"></span><span class="wm-b">Quest</span></span>';
  }
  function isFa() { return !state || state.language !== 'en'; }
  function uiNumber(n) { return isFa() ? String(n).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[+d]; }) : String(n); }
  function currentUser() { return global.Auth && global.Auth.current ? global.Auth.current() : null; }
  /* The Home launcher is rendered before a room session exists, so it must
     read the host locale directly instead of a previously saved room locale. */
  function siteLanguage() {
    var active = global.I18n && global.I18n.getLang ? global.I18n.getLang() : '';
    if (active === 'fa' || active === 'en') return active;
    var stored = global.Store && global.Store.state && global.Store.state.lang;
    return stored === 'en' ? 'en' : 'fa';
  }
  function siteTx(fa, en) { return siteLanguage() === 'en' ? en : fa; }
  function syncRoomLanguage() {
    state.language = siteLanguage();
  }
  /* Game Room uses the same site-wide language, not an isolated local setting.
     The application shell receives this event and rebuilds its own UI too. */
  function syncHostLanguage(next) {
    var host = global.document;
    if (host && typeof global.CustomEvent === 'function' && typeof host.dispatchEvent === 'function') {
      host.dispatchEvent(new global.CustomEvent('capitalquest:language', { detail: { lang: next } }));
      return;
    }
    if (global.Store && global.Store.set) { global.Store.set('lang', next); global.Store.set('languageChosen', true); }
    if (global.Auth && global.Auth.setGatePrefs) global.Auth.setGatePrefs({ lang: next, theme: (global.Store && global.Store.state && global.Store.state.theme) || 'dark', languageChosen: true });
    if (global.I18n && global.I18n.setLang) global.I18n.setLang(next);
  }
  /* Reuse the original Academy's icon library. No interface emoji are used in
     the Game World: the few country flags remain real flag artwork. */
  function ico(name, size, cls) {
    var icons = global.Icons;
    return icons && icons.svg && (!icons.has || icons.has(name)) ? icons.svg(name, size || 18, 'cq-ui-svg ' + (cls || '')) : '';
  }
  function regionIcon(region, size, cls) { return ico(region && region.icon ? region.icon : 'globe', size || 18, cls || 'cq-region-svg'); }
  function flag(iso, cls) {
    var code = String(iso || '').toLowerCase(), src = global.CW_FLAGS && global.CW_FLAGS[code];
    return src ? '<img class="cq-country-flag ' + (cls || '') + '" src="' + src + '" alt="" />' : ico('flag', 22, 'cq-fallback-flag');
  }
  function displayCountry(item) { return item ? (item.c[0] + ' — ' + item.c[1]) : tx('ناشناخته', 'Unknown'); }
  function displayCapital(item) { return item ? (item.k[0] + ' — ' + item.k[1]) : '—'; }
  function regionData(id) { return REGIONS.filter(function (r) { return r.id === id; })[0]; }
  function regionName(id) { var r = regionData(id); return r ? (state.language === 'en' ? r.en : r.fa) : id; }
  function regionForItem(item) {
    if (!item) return null;
    if (item.g === 'europe') return 'europe';
    if (item.g === 'asia') return 'asia';
    if (item.g === 'africa') return 'africa';
    if (item.g === 'oceania') return 'oceania';
    if (item.g === 'americas') return /South America/i.test(item.s || '') ? 'southAmerica' : 'northAmerica';
    return null;
  }
  function todayKey() {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tehran', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    } catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  function dateDiff(a, b) {
    if (!a || !b) return 99;
    return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000);
  }

  function blankState() {
    return {
      version: 2, entered: false, view: 'welcome', region: 'europe', country: null,
      language: 'en', xp: 0, discovered: {}, capitals: {}, flags: {}, locations: {}, continents: {}, facts: {},
      completedMissions: {}, achievements: {}, unlockedRegions: { europe: true }, visitedRegions: {},
      daily: { date: todayKey(), countries: 0, rewarded: false }, streak: 0, lastVisit: '',
      sound: true, collectionTab: 'countries', collectionRegion: 'europe', miniGames: { hunt: 0, memory: 0 },
      huntTarget: null, memory: null, roomResult: null, adventure: null, adventureStats: {}, globeGame: null, geoLab: null, geoLabStats: {}, wordForge: null, wordForgeBest: 0, resumeRoom: false
    };
  }
  function normaliseState(x) {
    var d = blankState(), key;
    x = x && typeof x === 'object' ? x : {};
    for (key in d) if (Object.prototype.hasOwnProperty.call(d, key) && x[key] === undefined) x[key] = d[key];
    ['discovered', 'capitals', 'flags', 'locations', 'continents', 'facts', 'completedMissions', 'achievements', 'unlockedRegions', 'visitedRegions', 'miniGames', 'geoLabStats'].forEach(function (k) { x[k] = x[k] || {}; });
    x.daily = x.daily || d.daily;
    if (x.daily.date !== todayKey()) x.daily = { date: todayKey(), countries: 0, rewarded: false };
    /* Retire all former Adventures except the user-restored Flag Forge.
       Its original multi-level color-assembly session remains valid. */
    if (x.adventure && x.adventure.id !== 'flagForge') x.adventure = null;
    if ((x.roomResult && x.roomResult.kind === 'adventure' && x.roomResult.id !== 'flagForge') || (['adventureIntro', 'adventureCheckpoint', 'adventure'].indexOf(x.view) >= 0 && (!x.adventure || x.adventure.id !== 'flagForge'))) {
      x.roomResult = null; x.view = 'games';
    }
    return x;
  }
  function save() {
    if (!state) return;
    try {
      if (global.Store && global.Store.state) { global.Store.state.capitalQuestWorld = state; global.Store.save(); }
      else global.localStorage.setItem('capitalquest:world:v2', JSON.stringify(state));
    } catch (e) { /* Local storage may be unavailable; the live session still works. */ }
  }
  /* Re-read the saved room session once the account store is available.
     Runs at most once per page load and never over a live session. */
  function syncRoom() {
    if (roomHydrated) return false;
    if (state && state.view && state.view !== 'welcome') { roomHydrated = true; return false; }
    if (!(global.Store && global.Store.state && global.Store.state.capitalQuestWorld)) return false;
    roomHydrated = true;
    try { load(); render(); if (state.resumeRoom && !document.body.classList.contains('cq-world-active')) global.setTimeout(function () { openGameRoom(true); }, 0); } catch (e) {}
    return true;
  }
  function load() {
    var fromStore = global.Store && global.Store.state && global.Store.state.capitalQuestWorld;
    if (!fromStore) {
      try { fromStore = JSON.parse(global.localStorage.getItem('capitalquest:world:v2') || 'null'); } catch (e) { fromStore = null; }
    }
    state = normaliseState(fromStore);
    save();
  }
  /* The room deliberately reads the original Academy progression instead of
     creating a second player profile or an independent XP ledger. */
  function academyProgress() {
    try {
      var a = global.GeoAcademy && global.GeoAcademy.overall ? global.GeoAcademy.overall() : null;
      var profile = global.CapitalQuestProgress && global.CapitalQuestProgress.summary ? global.CapitalQuestProgress.summary() : null;
      if (a || profile) return { points: +(profile ? profile.xp : a.points) || 0, academyPoints: +(profile ? profile.academyPoints : a.points) || 0, done: +(a && a.done) || 0, total: +(a && a.total) || 0, profileLevel: +(profile && profile.level) || 0 };
    } catch (e) { /* The Academy may still be binding during first paint. */ }
    return { points: state ? (+state.xp || 0) : 0, academyPoints: 0, done: 0, total: 0, profileLevel: 0 };
  }
  function levelInfo() {
    var xp = academyProgress().points, index = 0;
    for (var i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i].threshold) index = i;
    var now = LEVELS[index], next = LEVELS[index + 1] || { threshold: now.threshold + 1100 };
    var profileLevel = academyProgress().profileLevel || 0;
    return { level: Math.max(index + 1, profileLevel), name: isFa() ? now.nameFa : now.nameEn, current: now.threshold, next: next.threshold, xp: xp, pct: Math.min(100, Math.round((xp - now.threshold) / Math.max(1, next.threshold - now.threshold) * 100)) };
  }
  function isRegionUnlocked(id) { var r = regionData(id); return !!(r && r.requirement()); }
  function count(object, region) {
    var keys = Object.keys(object || {});
    if (!region) return keys.length;
    return keys.filter(function (id) { return regionForItem(itemById[id]) === region; }).length;
  }
  function itemsForRegion(id) { return items.filter(function (it) { return regionForItem(it) === id; }); }
  function countryAvailable(item) {
    var r = regionForItem(item);
    if (!r || !isRegionUnlocked(r)) return false;
    if (r === 'europe' && !state.completedMissions.europe) return STARTER_EUROPE.indexOf(item.id) >= 0;
    return true;
  }
  function missionProgress(region) {
    var available = itemsForRegion(region), goal = Math.min(5, available.length);
    return { countries: count(state.discovered, region), capitals: count(state.capitals, region), goal: goal, complete: !!state.completedMissions[region] };
  }
  function activeMission() {
    var picked = REGIONS.filter(function (r) { return isRegionUnlocked(r.id) && !state.completedMissions[r.id]; })[0];
    return picked || regionData('europe');
  }

  function updateStreak() {
    var now = todayKey();
    if (state.lastVisit === now) return;
    state.streak = dateDiff(state.lastVisit, now) === 1 ? (+state.streak || 0) + 1 : 1;
    state.lastVisit = now;
    save();
  }
  function notify(message, kind) {
    var host = $('#cqToast', root); if (!host) return;
    host.textContent = message;
    host.className = 'cq-toast show' + (kind === 'gold' ? ' gold' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { if (host) host.className = 'cq-toast'; }, 2600);
  }
  function paintMoment(moment) {
    var host = $('#cqMoment', root); if (!host || !moment) return;
    host.innerHTML = '<div class="cq-moment-card"><div class="cq-moment-icon">' + ico(moment.icon, 38) + '</div><div class="cq-moment-kicker">' + esc(moment.kicker) + '</div><h3>' + esc(moment.title) + '</h3>' + (moment.xp ? '<div class="cq-moment-xp">+' + uiNumber(moment.xp) + ' XP</div>' : '<p>' + esc(tx('به دفترچهٔ اکتشاف شما اضافه شد.', 'Added to your exploration journal.')) + '</p>') + '</div>';
    host.classList.add('show');
  }
  function showMoment(icon, kicker, title, xp) {
    activeMoment = { icon: icon, kicker: kicker, title: title, xp: xp, at: Date.now() };
    paintMoment(activeMoment);
    clearTimeout(momentTimer);
    momentTimer = setTimeout(function () { activeMoment = null; var host = $('#cqMoment', root); if (host) host.classList.remove('show'); }, 2300);
  }
  function restoreMoment() {
    if (activeMoment && Date.now() - activeMoment.at < 2300) paintMoment(activeMoment);
  }
  var EMOJI_ICONS = {
    '🌍': 'globe', '🌎': 'globe', '🌏': 'globe', '🗺️': 'map', '🗺': 'map',
    '🎯': 'target', '📖': 'bookOpen', '🎮': 'gamepad', '🏆': 'trophy',
    '👤': 'user', '🧭': 'compass', '⭐': 'star', '✨': 'sparkles',
    '🔒': 'lock', '🔓': 'circleCheck', '🔥': 'flame', '💡': 'bulb',
    '🏛️': 'target', '🏛': 'target', '🚩': 'flag', '🎉': 'sparkles',
    '🧩': 'puzzle', '🌟': 'sparkles', '⚙️': 'sliders', '⚙': 'sliders',
    '🔎': 'search', '🔊': 'activity', '🔇': 'activity', '☀️': 'sun',
    '☀': 'sun', '🌙': 'moon', '✅': 'circleCheck'
  };
  function mountOriginalGameGlobes(host) {
    if (!host || !host.querySelectorAll) return;
    Array.prototype.forEach.call(host.querySelectorAll('[data-cq-original-globe]'), function (mark) {
      var size = +mark.getAttribute('data-cq-original-globe') || 42;
      mark.classList.add('brand-mark', 'is-globe');
      if (global.CW_Globe && global.COUNTRIES_GEO) {
        if (!mark._globe) global.CW_Globe.mount(mark, { size: size });
      } else if (!mark.firstChild) {
        mark.innerHTML = global.CW_GLOBE
          ? '<img class="globe" src="' + global.CW_GLOBE + '" alt="" width="' + size + '" height="' + size + '" draggable="false">'
          : ico('globe', Math.round(size * .58));
      }
    });
  }

  function replaceGameEmoji(host) {
    if (!host || !document.createTreeWalker) return;
    var walker = document.createTreeWalker(host, 4, null, false), nodes = [], node;
    while ((node = walker.nextNode())) if (/[🌍🌎🌏🗺🎯📖🎮🏆👤🧭⭐✨🔒🔓🔥💡🏛🚩🎉🧩🌟⚙🔎🔊🔇☀🌙✅]/.test(node.nodeValue)) nodes.push(node);
    nodes.forEach(function (textNode) {
      var text = textNode.nodeValue, frag = document.createDocumentFragment(), last = 0;
      text.replace(/🌍|🌎|🌏|🗺️?|🎯|📖|🎮|🏆|👤|🧭|⭐|✨|🔒|🔓|🔥|💡|🏛️?|🚩|🎉|🧩|🌟|⚙️?|🔎|🔊|🔇|☀️?|🌙|✅/g, function (mark, at) {
        if (at > last) frag.appendChild(document.createTextNode(text.slice(last, at)));
        var wrap = document.createElement('span');
        wrap.className = 'cq-ui-icon';
        wrap.innerHTML = ico(EMOJI_ICONS[mark] || 'info', 18);
        frag.appendChild(wrap); last = at + mark.length; return mark;
      });
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      textNode.parentNode.replaceChild(frag, textNode);
    });
  }

  /* The legacy learning views can still contain textual pictographs. Convert
     rendered UI text into the same inline-SVG system used by the Game Room. */
  function replaceSiteEmoji(host) {
    if (!host || !document.createTreeWalker) return;
    var walker=document.createTreeWalker(host,4,null,false),nodes=[],node,skip;
    while((node=walker.nextNode())) {
      skip=node.parentNode&&node.parentNode.closest&&node.parentNode.closest('script,style,textarea,input,select,option,code,pre');
      if(!skip&&/[🌍🌎🌏🗺🎯📖🎮🏆👤🧭⭐✨🔒🔓🔥💡🏛🚩🎉🧩🌟⚙🔎🔊🔇☀🌙✅]/.test(node.nodeValue))nodes.push(node);
    }
    nodes.forEach(function(textNode){
      if(!textNode.parentNode)return;
      var text=textNode.nodeValue,frag=document.createDocumentFragment(),last=0;
      text.replace(/🌍|🌎|🌏|🗺️?|🎯|📖|🎮|🏆|👤|🧭|⭐|✨|🔒|🔓|🔥|💡|🏛️?|🚩|🎉|🧩|🌟|⚙️?|🔎|🔊|🔇|☀️?|🌙|✅/g,function(mark,at){
        if(at>last)frag.appendChild(document.createTextNode(text.slice(last,at)));
        var wrap=document.createElement('span');wrap.className='cq-unified-icon';wrap.innerHTML=ico(EMOJI_ICONS[mark]||'info',16);frag.appendChild(wrap);last=at+mark.length;return mark;
      });
      if(last<text.length)frag.appendChild(document.createTextNode(text.slice(last)));
      textNode.parentNode.replaceChild(frag,textNode);
    });
  }
  function installUnifiedIconSystem() {
    if(!document.body||global.__cqIconSystemInstalled)return;
    global.__cqIconSystemInstalled=true;replaceSiteEmoji(document.body);
    if(!global.MutationObserver)return;
    var queued=false,scan=function(){queued=false;replaceSiteEmoji(document.body);};
    new global.MutationObserver(function(){if(!queued){queued=true;setTimeout(scan,0);}}).observe(document.body,{subtree:true,childList:true,characterData:true});
  }
  function completeVisualLoader(onHandoff) {
    /* This local transition is played only after successful sign-in or a deliberate
       first-level handoff, and must never leave a touch device behind a blocking deck. */
    if (global.__cqLoaderFinalizing) return;
    global.__cqLoaderFinalizing = true;
    var finish = function () {
      var loader = document.getElementById('cqGeoLoader'), api = global.CQGeoLoader;
      if (!loader) {
        try { if (onHandoff) onHandoff(); }
        finally { global.__cqLoaderFinalizing = false; }
        return;
      }
      if (document.body) document.body.classList.remove('cq-ready');
      loader.setAttribute('aria-busy', 'true'); loader.setAttribute('aria-hidden', 'false');
      if (api && api.reset) api.reset();
      if (api && api.update) api.update(18, 'prepare');
      /* A short, clear local handoff gives the signed-in workspace time to render beneath the deck. */
      var isAuthHandoff = document.body && document.body.classList.contains('cq-auth-handoff'), minimumSequence = isAuthHandoff ? 1900 : 1350, readyAfter = minimumSequence - 310, handoffAfter = readyAfter + 310, released = false;
      function release() {
        if (released) return;
        released = true;
        try {
          if (onHandoff) onHandoff();
        } catch (error) {
          /* Preserve the original error without allowing the visual layer to trap the page. */
          global.setTimeout(function () { throw error; }, 0);
        } finally {
          if (document.body) document.body.classList.add('cq-ready');
          loader.setAttribute('aria-busy', 'false'); loader.setAttribute('aria-hidden', 'true');
          if (api && api.stop) api.stop();
          global.__cqLoaderFinalizing = false;
        }
      }
      global.setTimeout(function () { if (api && api.update) api.update(84, 'atlas'); }, 410);
      global.setTimeout(function () { if (api && api.update) api.update(100, 'ready'); }, readyAfter);
      global.setTimeout(release, handoffAfter);
      /* Watchdog: timer throttling, a renderer error, or an interrupted handoff cannot
         leave an opaque loader over a phone viewport. release() is idempotent. */
      global.setTimeout(release, handoffAfter + 2600);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', finish, { once:true }); else finish();
  }
  /* The main workspace uses this same local deck between its major sections. */
  global.CQRunWaitDeck = completeVisualLoader;

  function sound(kind) {
    if (!state.sound) return;
    try {
      var Ctx = global.AudioContext || global.webkitAudioContext, c = sound.ctx || (sound.ctx = new Ctx());
      if (c.state === 'suspended') c.resume();
      var o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
      o.type = 'sine'; o.frequency.setValueAtTime(kind === 'big' ? 520 : 700, t); o.frequency.exponentialRampToValueAtTime(kind === 'big' ? 1180 : 960, t + .22);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .3);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + .32);
    } catch (e) {}
  }
  function checkUnlocks() {
    var fresh = [];
    REGIONS.forEach(function (r) {
      if (isRegionUnlocked(r.id) && !state.unlockedRegions[r.id]) { state.unlockedRegions[r.id] = true; fresh.push(r); }
    });
    return fresh;
  }
  function achievementDefinitions() {
    return [
      { id: 'firstDiscovery', icon: 'sparkles', fa: 'اولین کشف', en: 'First Discovery', dfa: 'اولین کشور را به دفترچهٔ خود اضافه کن.', den: 'Add your first country to the journal.', test: function () { return count(state.discovered) >= 1; } },
      { id: 'europeExplorer', icon: 'trophy', fa: 'کاوشگر اروپا', en: 'European Explorer', dfa: '۵ کشور اروپایی را کشف کن.', den: 'Discover 5 European countries.', test: function () { return count(state.discovered, 'europe') >= 5; } },
      { id: 'capitalHunter', icon: 'target', fa: 'شکارچی پایتخت‌ها', en: 'Capital Hunter', dfa: '۲۰ پایتخت را باز کن.', den: 'Unlock 20 capitals.', test: function () { return count(state.capitals) >= 20; } },
      { id: 'flagCollector', icon: 'flag', fa: 'کلکسیونر پرچم', en: 'Flag Collector', dfa: '۲۰ پرچم را جمع‌آوری کن.', den: 'Collect 20 flags.', test: function () { return count(state.flags) >= 20; } },
      { id: 'worldTraveler', icon: 'globe', fa: 'مسافر جهان', en: 'World Traveler', dfa: 'از ۵ قاره دیدن کن.', den: 'Visit 5 continents.', test: function () { return Object.keys(state.visitedRegions).length >= 5; } },
      { id: 'gameVoyager', icon: 'gamepad', fa: 'ماجراجوی بازی‌ها', en: 'Game Voyager', dfa: 'دو ماجراجویی کوچک را تمام کن.', den: 'Complete two mini adventures.', test: function () { return (+state.miniGames.hunt || 0) + (+state.miniGames.memory || 0) >= 2; } },
      { id: 'geographyMaster', icon: 'award', fa: 'استاد جغرافیا', en: 'Geography Master', dfa: '۲۵ کشور را کشف کن.', den: 'Discover 25 countries.', test: function () { return count(state.discovered) >= 25; } }
    ];
  }
  function checkAchievements() {
    var fresh = [];
    achievementDefinitions().forEach(function (a) { if (!state.achievements[a.id] && a.test()) { state.achievements[a.id] = Date.now(); fresh.push(a); } });
    return fresh;
  }
  function reward(icon, kicker, title, xp) {
    var before = levelInfo().level;
    state.xp += xp;
    var newUnlocks = checkUnlocks();
    var newAchievements = checkAchievements();
    var after = levelInfo();
    save();
    sound(xp >= 100 ? 'big' : 'small');
    showMoment(icon, kicker, title, xp);
    var delay = 2420;
    if (after.level > before) {
      setTimeout(function () { showMoment('star', tx('ارتقای سطح', 'LEVEL UP'), tx('سطح ' + uiNumber(after.level) + ' — ' + after.name, 'Level ' + after.level + ' — ' + after.name), 0); sound('big'); }, delay);
      delay += 2420;
    }
    newUnlocks.slice(0, 2).forEach(function (r, i) {
      setTimeout(function () { showMoment('circleCheck', tx('منطقهٔ جدید', 'NEW REGION'), tx(regionName(r.id) + ' باز شد!', regionName(r.id) + ' unlocked!'), 0); }, delay + i * 2420);
    });
    delay += newUnlocks.length * 2420;
    newAchievements.slice(0, 1).forEach(function (a) {
      setTimeout(function () { showMoment(a.icon, tx('نشان باز شد', 'ACHIEVEMENT UNLOCKED'), tx(a.fa, a.en), 0); }, delay);
    });
  }
  function tryCompleteMission(region) {
    var m = missionProgress(region);
    if (m.complete || m.countries < m.goal || m.capitals < m.goal) return false;
    state.completedMissions[region] = Date.now();
    save();
    reward('trophy', tx('ماموریت کامل شد', 'MISSION COMPLETE'), tx('نشانِ ' + regionName(region), regionName(region) + ' Explorer badge'), 100);
    return true;
  }
  function addCountry(iso) {
    if (state.discovered[iso]) return false;
    state.discovered[iso] = Date.now();
    var r = regionForItem(itemById[iso]);
    if (r) state.visitedRegions[r] = true;
    state.daily.countries = (+state.daily.countries || 0) + 1;
    save();
    reward('sparkles', tx('کشور جدید کشف شد', 'NEW COUNTRY DISCOVERED'), displayCountry(itemById[iso]), 20);
    if (state.daily.countries >= 3 && !state.daily.rewarded) {
      state.daily.rewarded = true; save();
      setTimeout(function () { reward('flame', tx('ماموریت روزانه کامل شد', 'DAILY MISSION COMPLETE'), tx('سه کشور امروز کشف شد!', 'Three countries discovered today!'), 100); }, 2550);
    }
    return true;
  }
  function addDiscovery(iso, kind) {
    var bucket = { location: 'locations', capital: 'capitals', flag: 'flags', continent: 'continents', fact: 'facts' }[kind];
    if (!bucket || state[bucket][iso]) return false;
    state[bucket][iso] = Date.now();
    save();
    var item = itemById[iso], title = kind === 'capital' ? displayCapital(item) : kind === 'flag' ? displayCountry(item) : (kind === 'location' || kind === 'continent') ? regionName(regionForItem(item)) : tx('نکتهٔ سفر ' + displayCountry(item), 'Travel note: ' + displayCountry(item));
    var xp = kind === 'capital' ? 15 : kind === 'flag' ? 10 : kind === 'fact' ? 15 : 10;
    reward(kind === 'capital' ? 'target' : kind === 'flag' ? 'flag' : kind === 'continent' ? 'globe' : kind === 'fact' ? 'bulb' : 'mapPin', tx('کشف باز شد', 'DISCOVERY UNLOCKED'), title, xp);
    if (kind === 'capital') tryCompleteMission(regionForItem(item));
    return true;
  }

  function header(view) {
    var l = levelInfo();
    var nav = [
      ['world', '🌍', tx('جهان', 'World')], ['missions', '🎯', tx('مأموریت‌ها', 'Missions')], ['collection', '📖', tx('دفترچه', 'Collection')], ['games', '🎮', tx('بازی‌ها', 'Mini Games')], ['achievements', '🏆', tx('نشان‌ها', 'Achievements')], ['profile', '👤', tx('پروفایل', 'Profile')]
    ];
    return '<div class="cq-shell"><header class="cq-topbar">' +
      '<button class="cq-brand" type="button" data-cq-view="world" aria-label="CapitalQuest"><span class="cq-brand-globe" data-cq-original-globe="38" aria-hidden="true"></span><span class="cq-brand-text">' + gameWordmark() + '<span class="cq-brand-sub">' + tx('آکادمی جغرافیا', 'GEOGRAPHY ACADEMY') + '</span></span></button>' +
      '<nav class="cq-nav" aria-label="Game navigation">' + nav.map(function (n) { return '<button type="button" data-cq-view="' + n[0] + '" class="' + (view === n[0] ? 'active' : '') + '">' + n[1] + ' <span>' + n[2] + '</span></button>'; }).join('') + '</nav>' +
      '<div class="cq-player-bar"><div class="cq-xp-mini"><div class="cq-xp-mini-top"><b>⭐ ' + tx('سطح ', 'Lvl ') + uiNumber(l.level) + '</b><span>' + uiNumber(state.xp) + ' / ' + uiNumber(l.next) + ' XP</span></div><div class="cq-progress"><i style="width:' + l.pct + '%"></i></div></div>' +
      '<button type="button" class="cq-icon-button" data-cq-sound title="' + esc(tx('صدا', 'Sound')) + '">' + (state.sound ? '🔊' : '🔇') + '</button>' +
      '<button type="button" class="cq-icon-button" data-cq-theme title="' + esc(tx('تغییر پوسته', 'Theme')) + '">' + (document.documentElement.dataset.theme === 'light' ? '☀️' : '🌙') + '</button>' +
      '<button type="button" class="cq-icon-button" data-cq-language title="'+esc(tx('زبان', 'Language'))+'">' + (state.language === 'fa' ? 'EN' : 'فا') + '</button></div></header>';
  }
  function footerOverlays() { return '</div><div class="cq-toast" id="cqToast" aria-live="polite"></div><div class="cq-moment" id="cqMoment" aria-live="polite"></div>'; }
  function meter(now, max) { return '<div class="cq-tiny-progress"><i style="width:' + Math.min(100, Math.round(now / Math.max(1, max) * 100)) + '%"></i></div>'; }
  function missionCard(region, detail) {
    var m = missionProgress(region.id), done = m.complete;
    return '<section class="cq-card cq-mission-card' + (detail ? ' cq-mission-detail' : '') + '"><div class="cq-mission-card-top"><span class="cq-mission-number">' + (done ? '✓' : ('0' + (REGIONS.indexOf(region) + 1)).slice(-2)) + '</span><div><div class="cq-card-overline">' + (done ? tx('ماموریت کامل شد', 'Mission complete') : tx('ماموریت فعال', 'Active mission')) + '</div><h3>' + esc(tx('سفر به ' + regionName(region.id), 'Explore ' + region.en)) + '</h3><p>' + esc(tx('جهان را قدم‌به‌قدم و با اکتشاف واقعی بشناس.', 'Learn the region through hands-on exploration.')) + '</p></div></div>' +
      '<div class="cq-objectives"><div class="cq-objective"><span>🗺️</span><span>' + tx('۵ کشور را کشف کن', 'Discover 5 countries') + '</span><b>' + uiNumber(Math.min(m.countries, m.goal)) + '/' + uiNumber(m.goal) + '</b></div>' + meter(m.countries, m.goal) +
      '<div class="cq-objective"><span>🏛️</span><span>' + tx('پایتخت‌ها را در دفترچه ثبت کن', 'Save the capitals') + '</span><b>' + uiNumber(Math.min(m.capitals, m.goal)) + '/' + uiNumber(m.goal) + '</b></div>' + meter(m.capitals, m.goal) + '</div>' +
      '<div class="cq-reward-line">🏆 ' + tx('پاداش: +۱۰۰ XP و نشان کاوشگر', 'Reward: +100 XP and Explorer badge') + '</div>' +
      (detail ? '' : '<button type="button" class="cq-button secondary" data-cq-region="' + region.id + '" style="width:100%;margin-top:14px">' + tx('ادامهٔ مأموریت', 'Continue mission') + ' ←</button>') + '</section>';
  }

  function geoPath(feature) {
    if (!feature || !feature.geometry) return '';
    var g = feature.geometry, polys = g.type === 'Polygon' ? [g.coordinates] : (g.type === 'MultiPolygon' ? g.coordinates : []), d = [];
    polys.forEach(function (poly) {
      var ring = poly && poly[0]; if (!ring || ring.length < 3) return;
      var step = Math.max(1, Math.ceil(ring.length / 32)), bits = [];
      for (var i = 0; i < ring.length; i += step) {
        var pt = ring[i], x = ((+pt[0] + 180) / 360 * 1000 + 12).toFixed(1), y = ((86 - +pt[1]) / 166 * 450 + 15).toFixed(1);
        bits.push((bits.length ? 'L' : 'M') + x + ' ' + y);
      }
      if (bits.length > 2) d.push(bits.join('') + 'Z');
    });
    return d.join('');
  }
  function mapSvg(focus, challenge) {
    var geo = global.COUNTRIES_GEO, paths = [], shown = {};
    if (geo && geo.features) geo.features.forEach(function (f) {
      var iso = f.properties && f.properties.iso, item = itemById[iso], r = regionForItem(item);
      if (!item || !r || shown[iso]) return; shown[iso] = true;
      var cls = 'cq-map-country cq-continent-' + r;
      if (focus && r !== focus) cls += ' cq-focus-out';
      if (state.discovered[iso]) cls += ' cq-discovered';
      else if (countryAvailable(item)) cls += ' cq-available';
      else cls += ' cq-locked';
      var d = geoPath(f); if (!d) return;
      paths.push('<path tabindex="0" role="button" aria-label="' + esc(displayCountry(item)) + '" data-cq-country="' + iso + '" class="' + cls + '" d="' + d + '"><title>' + esc(displayCountry(item)) + '</title></path>');
    });
    var labels = REGIONS.map(function (r) {
      var locked = !isRegionUnlocked(r.id), text = (r.id === 'europe' || state.language === 'fa') ? r.fa : r.en;
      return '<g tabindex="0" role="button" data-cq-region="' + r.id + '" class="cq-map-label' + (locked ? ' cq-region-locked' : '') + '" aria-label="' + esc(text) + '"><rect x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '"></rect><text x="' + (r.x + r.w / 2) + '" y="' + (r.y + 19) + '">' + esc(text) + '</text></g>';
    }).join('');
    return '<svg class="cq-world-map" viewBox="0 0 1024 500" role="img" aria-label="' + esc(tx('نقشهٔ تعاملی جهان', 'Interactive world map')) + '"><defs><radialGradient id="cqOcean" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#155e9b" stop-opacity=".22"/><stop offset="1" stop-color="#07182f" stop-opacity="0"/></radialGradient></defs><rect x="8" y="10" width="1008" height="468" rx="26" fill="url(#cqOcean)" stroke="rgba(163,215,255,.12)" stroke-width="1"/>' + paths.join('') + labels + '</svg>';
  }
  function mapCard(focus, challenge, compact) {
    return '<section class="cq-card cq-map-card' + (compact ? ' cq-map-inline' : '') + '"><div class="cq-map-head"><strong>🗺️ ' + tx(focus ? regionName(focus) : 'World Map — نقشهٔ جهان', focus ? regionName(focus) : 'World Map') + '</strong><span class="cq-map-hint">' + esc(challenge ? tx('پایتخت گمشده را با لمس کشورش پیدا کن.', 'Find the lost capital by touching its country.') : tx('روی قاره یا کشورها بزن تا مسیر کشف باز شود.', 'Tap a continent or country to open an exploration route.')) + '</span></div>' + mapSvg(focus, challenge) + '<div class="cq-map-legend"><span><i style="background:#49d8a6"></i>' + tx('کشف‌شده', 'Discovered') + '</span><span><i style="background:#46c5f0"></i>' + tx('برای اکتشاف', 'Explore') + '</span><span><i style="background:#65758b"></i>' + tx('ناشناخته', 'Unknown') + '</span></div></section>';
  }

  function dailyCard() {
    var complete = state.daily.rewarded;
    return '<section class="cq-card cq-daily"><div class="cq-card-overline">🔥 ' + tx('مأموریت روزانه', 'Daily mission') + '</div><div class="cq-daily-title"><span>' + tx('امروز ۳ کشور کشف کن', 'Discover 3 countries today') + '</span><b>' + uiNumber(Math.min(3, state.daily.countries)) + '/۳</b></div><p>' + (complete ? tx('عالی بود! فردا برای یک ماجراجویی تازه برگرد.', 'Great work. Come back tomorrow for a new adventure.') : tx('هر کشف تازه، یک گام به باز شدن مسیرهای جدید نزدیک‌تر است.', 'Every new discovery brings new routes closer.')) + '</p>' + meter(state.daily.countries, 3) + '<div class="cq-reward-line" style="margin-top:12px">' + (complete ? '✅ ' + tx('انجام شد', 'Complete') : '⭐ +۱۰۰ XP') + '</div></section>';
  }
  function routeCards() {
    return '<div class="cq-route-list">' + REGIONS.map(function (r) {
      var unlocked = isRegionUnlocked(r.id), m = missionProgress(r.id), req = r.id === 'asia' ? tx('سطح ۳', 'Level 3') : r.id === 'africa' ? tx('ماموریت اروپا', 'Europe mission') : r.id === 'northAmerica' ? tx('سطح ۵', 'Level 5') : r.id === 'southAmerica' ? tx('سطح ۶', 'Level 6') : r.id === 'oceania' ? tx('سطح ۷', 'Level 7') : '';
      return '<button type="button" class="cq-route" ' + (unlocked ? 'data-cq-region="' + r.id + '"' : 'disabled') + '><div class="cq-route-head"><span class="cq-route-icon">' + regionIcon(r, 21) + '</span><span class="cq-route-lock">' + (unlocked ? (m.complete ? ico('circleCheck', 14) + tx('کامل', 'Complete') : tx('باز', 'Open')) : ico('lock', 14) + req) + '</span></div><b>' + esc(regionName(r.id)) + '</b><span>' + (unlocked ? uiNumber(Math.min(m.countries, m.goal)) + '/' + uiNumber(m.goal) + ' ' + tx('کشف', 'discoveries') : tx('در مهِ ناشناخته', 'Hidden in the mist')) + '</span>' + (unlocked ? meter(m.countries, m.goal) : '') + '</button>';
    }).join('') + '</div>';
  }
  function renderWorld() {
    var mission = activeMission(), overall = count(state.discovered);
    return header('world') + '<main class="cq-page"><section><div class="cq-kicker">' + tx('ستاد اکتشاف', 'EXPLORATION HQ') + '</div><h1 class="cq-title">' + tx('نقشهٔ جهان منتظرِ قدم بعدی شماست.', 'The world map is waiting for your next step.') + '</h1><p class="cq-subtitle">' + tx('کشورها را روی نقشه پیدا کن، سرنخ‌ها را باز کن و یادگیری را به یک سفر تبدیل کن — نه یک امتحان.', 'Find countries on the map, unlock clues, and turn learning into a journey — never an exam.') + '</p></section><div class="cq-grid-main"><div>' + mapCard(null, false, false) + '</div><aside class="cq-side-stack">' + dailyCard() + missionCard(mission, false) + '<section class="cq-card cq-card-pad"><div class="cq-card-overline">' + tx('گزارش سفر', 'TRAVEL LOG') + '</div><div class="cq-mini-stat-row" style="margin-top:12px"><div class="cq-mini-stat"><b>' + uiNumber(overall) + '</b><span>' + tx('کشور', 'Countries') + '</span></div><div class="cq-mini-stat"><b>' + uiNumber(count(state.capitals)) + '</b><span>' + tx('پایتخت', 'Capitals') + '</span></div><div class="cq-mini-stat"><b>🔥 ' + uiNumber(state.streak) + '</b><span>' + tx('روز پیاپی', 'Day streak') + '</span></div></div></section></aside></div><section class="cq-section-heading"><div><h2>' + tx('مسیرهای قاره‌ای', 'Continental routes') + '</h2><p>' + tx('با پیشرفت، مهِ نقشه کنار می‌رود.', 'The map mist clears as you progress.') + '</p></div><span class="cq-reward-line">🔓 ' + tx('باز شدن با XP و مأموریت‌ها', 'Unlock through XP and missions') + '</span></section>' + routeCards() + '</main>' + footerOverlays();
  }

  function renderRegion(region) {
    var r = regionData(region), m = missionProgress(region);
    if (!r || !isRegionUnlocked(region)) { state.view = 'world'; save(); return renderWorld(); }
    return header('missions') + '<main class="cq-page"><button type="button" class="cq-back" data-cq-view="world">→ ' + tx('بازگشت به نقشهٔ جهان', 'Back to World Map') + '</button><section class="cq-region-hero"><div><div class="cq-kicker">' + tx('مسیر قاره‌ای', 'CONTINENTAL ROUTE') + '</div><h1 class="cq-title">' + regionIcon(r, 29, 'cq-heading-icon') + '<span>' + esc(regionName(region)) + '</span></h1><p class="cq-subtitle">' + tx('کشورها را لمس کن و لایه‌های جغرافیایی هرکدام را خودت کشف کن.', 'Touch a country and uncover each layer of its geography yourself.') + '</p></div><div class="cq-card cq-region-summary"><b>⭐ +' + uiNumber(m.complete ? 100 : 0) + ' XP</b><span>' + (m.complete ? tx('نشان کاوشگر دریافت شد', 'Explorer badge received') : tx('پاداش در انتهای مسیر', 'Reward at journey end')) + '</span></div></section><div class="cq-journey"><div>' + missionCard(r, true) + '<div class="cq-steps"><div class="cq-step' + (m.countries >= m.goal ? ' done' : '') + '"><b>۱. ' + tx('اکتشاف', 'Explore') + '</b>' + tx('پنج کشور را روی نقشه پیدا کن.', 'Locate five countries on the map.') + '</div><div class="cq-step' + (m.capitals >= m.goal ? ' done' : '') + '"><b>۲. ' + tx('کشف', 'Discover') + '</b>' + tx('پایتخت‌هایشان را در دفترچه ثبت کن.', 'Save their capitals in your journal.') + '</div><div class="cq-step' + (m.complete ? ' done' : '') + '"><b>۳. ' + tx('پاداش', 'Reward') + '</b>' + tx('نشان و XP مسیر را بگیر.', 'Earn the badge and route XP.') + '</div></div><button type="button" class="cq-button gold" data-cq-view="games" style="margin-top:14px;width:100%">🎮 ' + tx('تقویت مسیر با بازی‌های کوچک', 'Strengthen the route with mini games') + '</button></div><div>' + mapCard(region, false, true) + '</div></div></main>' + footerOverlays();
  }

  function discoveryCard(iso, kind, icon, title, hint) {
    var unlocked = state[{ location: 'locations', capital: 'capitals', flag: 'flags', continent: 'continents', fact: 'facts' }[kind]][iso], item = itemById[iso], content;
    if (kind === 'location') content = regionName(regionForItem(item));
    else if (kind === 'continent') content = regionName(regionForItem(item));
    else if (kind === 'capital') content = displayCapital(item);
    else if (kind === 'flag') content = flag(iso, 'cq-discovery-flag') + ' ' + esc(displayCountry(item));
    else content = (FACTS[iso] || { fa: 'هر کشور جایگاه ویژه‌ای در نقشهٔ جهان و داستان مردم خود دارد. با مقایسهٔ نقشه‌ها، همسایه‌ها و پایتخت‌ها، مسیرهای تازه‌ای پیدا می‌کنی.', en: 'Every country holds a special place on the world map and in the story of its people. Compare maps, neighbours and capitals to uncover new routes.' })[isFa() ? 'fa' : 'en'];
    var shown = unlocked ? (kind === 'flag' ? content : esc(content)) : esc(hint);
    return '<button type="button" class="cq-discovery' + (unlocked ? ' unlocked' : '') + '" ' + (unlocked ? 'disabled' : 'data-cq-discover="' + kind + '"') + '><span class="cq-disc-icon">' + icon + '</span><b>' + esc(title) + '</b><small>' + shown + '</small>' + (unlocked ? '' : '<span class="cq-disc-lock">🔒</span>') + '</button>';
  }
  function renderCountry(iso) {
    var item = itemById[iso];
    if (!item) { state.view = 'world'; return renderWorld(); }
    var r = regionForItem(item), revealed = ['locations', 'capitals', 'flags', 'continents', 'facts'].filter(function (k) { return !!state[k][iso]; }).length;
    var travel = TRAVEL[iso] || { fa: 'نشان‌های سفر با باز کردن سرنخ‌ها کامل می‌شوند.', en: 'Travel notes grow as you unlock the discovery clues.' };
    return header('world') + '<main class="cq-page cq-country-page"><button type="button" class="cq-back" data-cq-region="' + r + '">→ ' + tx('بازگشت به ' + regionName(r), 'Back to ' + regionName(r)) + '</button><section class="cq-card cq-country-hero"><span class="cq-flag-big">' + flag(iso) + '</span><div><div class="cq-kicker">' + tx('کشف کشور', 'COUNTRY DISCOVERY') + '</div><h1>' + esc(displayCountry(item)) + '</h1><p>' + tx('یک لایه را انتخاب کن؛ هر سرنخ، بخشی از نقشهٔ ذهنی توست.', 'Choose a layer. Every clue becomes part of your mental map.') + '</p></div><div class="cq-country-travel"><strong>🧭 ' + tx('یادداشت سفر', 'TRAVEL NOTES') + '</strong><span>' + esc(state.facts[iso] ? travel[isFa() ? 'fa' : 'en'] : tx('این اطلاعات پس از باز کردن «نکتهٔ جالب» ظاهر می‌شود.', 'This detail appears after you unlock the fun fact.')) + '</span></div></section><section class="cq-discovery-intro"><div><h2>' + tx('اشیای کشف', 'Discovery objects') + '</h2><p>' + tx('به‌جای جواب‌دادن به سؤال، دانسته‌ها را یکی‌یکی کشف کن.', 'Discover knowledge piece by piece instead of answering a test.') + '</p></div><b class="cq-discovery-count">' + uiNumber(revealed) + ' / ۵</b></section><div class="cq-discovery-grid">' +
      discoveryCard(iso, 'location', '🗺️', tx('موقعیت', 'Location'), tx('برای نمایان شدن لمس کن', 'Tap to unlock')) +
      discoveryCard(iso, 'capital', '🏛️', tx('پایتخت', 'Capital'), tx('ردّ پایتخت را پیدا کن', 'Find the capital clue')) +
      discoveryCard(iso, 'flag', '🚩', tx('پرچم', 'Flag'), tx('پرچم را به دفترچه اضافه کن', 'Add the flag to your journal')) +
      discoveryCard(iso, 'continent', '🌍', tx('قاره', 'Continent'), tx('قارهٔ این کشور را کشف کن', 'Discover this country’s continent')) +
      discoveryCard(iso, 'fact', '💡', tx('نکتهٔ جالب', 'Fun fact'), tx('یک نکتهٔ تازه پشت این قفل است', 'A new fact waits behind this lock')) +
      '</div><div class="cq-learning-note"><strong>✨ ' + tx('یادگیری با اکتشاف', 'LEARN BY EXPLORING') + '</strong><span>' + tx('هر کشفِ تازه به Collection اضافه می‌شود و برای باز کردن مسیرهای بیشتر به تو XP می‌دهد.', 'Every new discovery joins your Collection and earns XP toward more routes.') + '</span></div></main>' + footerOverlays();
  }

  function renderMissions() {
    return header('missions') + '<main class="cq-page"><div class="cq-kicker">' + tx('تابلوی ماموریت‌ها', 'MISSION BOARD') + '</div><h1 class="cq-title">' + tx('هر قاره، یک فصل از ماجراجویی توست.', 'Each continent is a chapter of your adventure.') + '</h1><p class="cq-subtitle">' + tx('ماموریت‌ها برای حرکت، کشف و ساختن یک مجموعهٔ واقعی طراحی شده‌اند.', 'Missions are designed for movement, discovery, and building a real collection.') + '</p><section class="cq-mission-list">' + REGIONS.map(function (r) {
      var unlocked = isRegionUnlocked(r.id), m = missionProgress(r.id), details = m.complete ? tx('نشان کاوشگر به Collection اضافه شده است.', 'The Explorer badge has been added to your Collection.') : unlocked ? uiNumber(Math.min(m.countries, m.goal)) + '/' + uiNumber(m.goal) + ' ' + tx('کشور · ', 'countries · ') + uiNumber(Math.min(m.capitals, m.goal)) + '/' + uiNumber(m.goal) + ' ' + tx('پایتخت', 'capitals') : tx('این مسیر هنوز در مهِ نقشه پنهان است.', 'This route is still hidden in the map mist.');
      return '<article class="cq-mission-row' + (unlocked ? '' : ' locked') + '"><span class="cq-mission-row-icon">' + regionIcon(r, 20) + '</span><div><h3>' + esc(tx('ماموریت ' + ('0' + (REGIONS.indexOf(r) + 1)).slice(-2) + ' — ' + regionName(r.id), 'Mission ' + ('0' + (REGIONS.indexOf(r) + 1)).slice(-2) + ' — ' + r.en)) + '</h3><p>' + esc(details) + '</p></div>' + (unlocked ? '<button type="button" class="cq-button secondary" data-cq-region="' + r.id + '">' + (m.complete ? tx('مرور منطقه', 'Review region') : tx('شروع سفر', 'Start adventure')) + '</button>' : '<span class="cq-reward-line">🔒 ' + (r.id === 'asia' ? tx('سطح ۳', 'Level 3') : r.id === 'africa' ? tx('اتمام اروپا', 'Finish Europe') : tx('ادامه بده', 'Keep exploring')) + '</span>') + '</article>';
    }).join('') + '</section></main>' + footerOverlays();
  }

  function renderCollection() {
    var tab = state.collectionTab, reg = state.collectionRegion, inRegion = itemsForRegion(reg).slice(0, 20);
    var groups = ['countries', 'capitals', 'flags'];
    function stat(icon, n, label) { return '<div class="cq-collection-stat"><i>' + icon + '</i><b>' + uiNumber(n) + ' / ۱۹۵</b><span>' + label + '</span></div>'; }
    var grid = inRegion.map(function (it) {
      var active = tab === 'countries' ? state.discovered[it.id] : tab === 'capitals' ? state.capitals[it.id] : state.flags[it.id];
      var large = active ? flag(it.id) : '???';
      var name = active ? (tab === 'capitals' ? displayCapital(it) : displayCountry(it)) : tx('ناشناخته', 'Unknown');
      var sub = active ? (tab === 'flags' ? displayCountry(it) : (tab === 'countries' ? regionName(regionForItem(it)) : tx('پایتخت کشف‌شده', 'Capital discovered'))) : '🔒 ' + tx('هنوز کشف نشده', 'Not discovered yet');
      return '<article class="cq-collect-card' + (active ? ' cq-new' : ' locked') + '" ' + (active && tab === 'countries' ? 'data-cq-country="' + it.id + '" tabindex="0" role="button"' : '') + '><span class="cq-collect-flag">' + large + '</span><b>' + esc(name) + '</b><span>' + esc(sub) + '</span></article>';
    }).join('');
    return header('collection') + '<main class="cq-page"><div class="cq-kicker">' + tx('دفترچهٔ اکتشاف من', 'MY COLLECTION') + '</div><h1 class="cq-title">' + tx('هر کشف، یک قطعه از اطلس شخصی توست.', 'Every discovery is a piece of your personal atlas.') + '</h1><p class="cq-subtitle">' + tx('کارت‌های تار، سرنخِ مقصدهای بعدی هستند. آن‌ها را روی نقشه پیدا کن.', 'The blurred cards point toward your next destinations. Find them on the map.') + '</p><section class="cq-collection-stats" style="margin-top:19px">' + stat('🌍', count(state.discovered), tx('کشورهای کشف‌شده', 'Countries discovered')) + stat('🏛️', count(state.capitals), tx('پایتخت‌های کشف‌شده', 'Capitals discovered')) + stat('🚩', count(state.flags), tx('پرچم‌های جمع‌آوری‌شده', 'Flags collected')) + stat('🏆', count(state.achievements), tx('نشان‌های بازشده', 'Achievements unlocked')) + '</section><div class="cq-collection-tabs">' + groups.map(function (g) { return '<button type="button" data-cq-tab="' + g + '" class="' + (tab === g ? 'active' : '') + '">' + (g === 'countries' ? '🌍 ' + tx('کشورها', 'Countries') : g === 'capitals' ? '🏛️ ' + tx('پایتخت‌ها', 'Capitals') : '🚩 ' + tx('پرچم‌ها', 'Flags')) + '</button>'; }).join('') + '</div><div class="cq-collection-tabs" style="margin-top:0">' + REGIONS.filter(function (r) { return isRegionUnlocked(r.id); }).map(function (r) { return '<button type="button" data-cq-collection-region="' + r.id + '" class="' + (reg === r.id ? 'active' : '') + '">' + regionIcon(r, 15) + esc(regionName(r.id)) + '</button>'; }).join('') + '</div><section class="cq-section-heading"><div><h2>' + esc(regionName(reg)) + '</h2><p>' + tx('بخشی از مجموعهٔ این منطقه', 'A selection from this region') + '</p></div><span class="cq-reward-line">🔎 ' + tx('برای مشاهدهٔ کشورِ کشف‌شده، روی کارت آن بزن.', 'Tap a discovered country card to revisit it.') + '</span></section><section class="cq-collection-grid">' + grid + '</section></main>' + footerOverlays();
  }

  function renderAchievements() {
    var defs = achievementDefinitions();
    return header('achievements') + '<main class="cq-page"><div class="cq-kicker">' + tx('گنجینهٔ نشان‌ها', 'ACHIEVEMENT VAULT') + '</div><h1 class="cq-title">' + tx('نشان‌ها داستان سفر تو را ثبت می‌کنند.', 'Badges record the story of your journey.') + '</h1><p class="cq-subtitle">' + tx('هر نشان با کشف و تعامل واقعی باز می‌شود؛ نه با رد شدن از یک آزمون.', 'Every badge unlocks through real discovery and interaction, not by passing a test.') + '</p><section class="cq-badge-grid" style="margin-top:20px">' + defs.map(function (a) { var got = !!state.achievements[a.id]; return '<article class="cq-badge' + (got ? '' : ' locked') + '"><span class="cq-badge-icon">' + (got ? a.icon : '🔒') + '</span><h3>' + esc(tx(a.fa, a.en)) + '</h3><p>' + esc(tx(a.dfa, a.den)) + '</p><span class="cq-badge-state">' + (got ? '✓ ' + tx('باز شد', 'Unlocked') : '🔒 ' + tx('در انتظار کشف', 'Awaiting discovery')) + '</span></article>'; }).join('') + '</section></main>' + footerOverlays();
  }

  function chooseHuntTarget() {
    var pool = Object.keys(state.discovered).filter(function (id) { return countryAvailable(itemById[id]); });
    if (!pool.length) pool = STARTER_EUROPE.slice();
    var old = state.huntTarget, options = pool.filter(function (x) { return x !== old; });
    state.huntTarget = (options.length ? options : pool)[Math.floor(Math.random() * (options.length ? options.length : pool.length))];
    save(); return state.huntTarget;
  }
  function memoryData() {
    var region = isRegionUnlocked(state.region) ? state.region : 'europe', pool = itemsForRegion(region).filter(countryAvailable);
    if (pool.length < 3) pool = STARTER_EUROPE.map(function (id) { return itemById[id]; }).filter(Boolean);
    var ids = pool.slice(0, 3).map(function (x) { return x.id; });
    if (!state.memory || state.memory.region !== region || !state.memory.deck) {
      var deck = [];
      ids.forEach(function (id) { deck.push(id + ':country'); deck.push(id + ':capital'); });
      for (var i = deck.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var z = deck[i]; deck[i] = deck[j]; deck[j] = z; }
      state.memory = { region: region, deck: deck, selected: '', matched: {} }; save();
    }
    return state.memory;
  }
  /* ============================ GAME ROOM HUB ============================ */
  /* Main Adventures are deliberately unlike the original short arcade rounds:
     they use routes, assembly, investigation, resource planning and map work. */
  var ADVENTURES = [
    { id:'expedition', level:1, icon:'compass', tone:'expedition', title:'WORLD EXPEDITION', fa:'سفر دور دنیا', en:'World Expedition', faDesc:'یک مسیر واقعی را شهر به شهر روی نقشه دنبال کن و در هر توقف، یک کشف تازه ثبت کن.', enDesc:'Follow a real route city by city and log a discovery at every stop.', skillFa:'موقعیت و قاره‌ها', skillEn:'Location & continents', xp:120, time:'۵ دقیقه', timeEn:'5 min' },
    { id:'capitalRun', level:2, icon:'compass', tone:'run', title:'CAPITAL RUN', fa:'مسابقهٔ پایتخت‌ها', en:'Capital Run', faDesc:'با تصمیم‌های سریع، کوتاه‌ترین مسیر را به پایتخت هدف پیدا کن.', enDesc:'Navigate the fastest route to a target capital under time pressure.', skillFa:'پایتخت و جهت‌یابی', skillEn:'Capitals & navigation', xp:100, time:'۳ دقیقه', timeEn:'3 min' },
    { id:'buildWorld', level:3, icon:'layers', tone:'build', title:'BUILD THE WORLD', fa:'ساختن جهان', en:'Build the World', faDesc:'قطعات کشورها را روی نقشهٔ خام بگذار و منطقه را به‌دست خودت بساز.', enDesc:'Place country pieces on a blank map and build the region yourself.', skillFa:'کشورها و جایگاه‌ها', skillEn:'Countries & placement', xp:110, time:'۴ دقیقه', timeEn:'4 min' },
    { id:'flagForge', level:3, icon:'flag', tone:'flag', title:'FLAG FORGE', fa:'کارگاه پرچم', en:'Flag Forge', faDesc:'قطعات، رنگ‌ها و نشان‌ها را جای‌گذاری کن تا پرچم کامل شود.', enDesc:'Place colors, components, and symbols to forge a complete flag.', skillFa:'پرچم‌ها و نمادها', skillEn:'Flags & symbols', xp:80, time:'۳ دقیقه', timeEn:'3 min' },
    { id:'detective', level:4, icon:'search', tone:'detective', title:'GEO DETECTIVE', fa:'کارآگاه جغرافیا', en:'Geo Detective', faDesc:'سرنخ‌ها را بخوان، نقشه را جست‌وجو کن و پروندهٔ مکان گمشده را حل کن.', enDesc:'Read the clues, search the map, and solve a missing-location case.', skillFa:'سرنخ‌های جغرافیایی', skillEn:'Geographic clues', xp:150, time:'۴ دقیقه', timeEn:'4 min' },
    { id:'border', level:5, icon:'link', tone:'border', title:'BORDER MASTER', fa:'استاد مرزها', en:'Border Master', faDesc:'شبکهٔ همسایگی کشورها را با ساختن مرزهای درست کامل کن.', enDesc:'Complete a regional network by rebuilding the correct borders.', skillFa:'مرزها و همسایگی', skillEn:'Borders & neighbours', xp:140, time:'۴ دقیقه', timeEn:'4 min' },
    { id:'timezone', level:6, icon:'clock', tone:'time', title:'TIME ZONE SHIFT', fa:'جابجایی منطقهٔ زمانی', en:'Time Zone Shift', faDesc:'زمان محلی را با تغییر طول جغرافیایی همگام کن و از خط تاریخ عبور کن.', enDesc:'Synchronize local time with longitude and travel across the date line.', skillFa:'زمان و طول جغرافیایی', skillEn:'Time & longitude', xp:130, time:'۴ دقیقه', timeEn:'4 min' },
    { id:'trader', level:7, icon:'map', tone:'trader', title:'GEO TRADER', fa:'بازرگان جغرافیا', en:'Geo Trader', faDesc:'با سوخت محدود، بار خود را میان قاره‌ها از مسیرهای هوشمند منتقل کن.', enDesc:'Move cargo across continents using smart routes and limited fuel.', skillFa:'فاصله و مسیر حمل‌ونقل', skillEn:'Distance & trade routes', xp:140, time:'۵ دقیقه', timeEn:'5 min' },
    { id:'climate', level:8, icon:'sun', tone:'climate', title:'CLIMATE SURVIVAL', fa:'بقای اقلیمی', en:'Climate Survival', faDesc:'برای یک محیط واقعی، تجهیزات و مسیر امن را بر اساس شرایط اقلیمی انتخاب کن.', enDesc:'Pack and plan a safe route for a real environment and climate.', skillFa:'اقلیم و محیط‌زیست', skillEn:'Climate & environment', xp:150, time:'۴ دقیقه', timeEn:'4 min' },
    { id:'builder', level:9, icon:'map', tone:'builder', title:'MAP BUILDER', fa:'نقشه‌ساز', en:'Map Builder', faDesc:'لایه‌های یک نقشهٔ خام را با کشور، پایتخت و عارضه‌های طبیعی کامل کن.', enDesc:'Build a blank map layer by layer with countries, capitals, and landforms.', skillFa:'نقشه‌خوانی و عوارض', skillEn:'Map reading & landforms', xp:180, time:'۵ دقیقه', timeEn:'5 min' }
  ];
  var MINI_GAMES = [
    { id:'ladder', icon:'trendingUp', tone:'indigo', fa:'نردبان واژه', en:'Word Ladder', faDesc:'سرنخ‌ها را با ساختن واژه‌ها حل کن.', enDesc:'Build each answer from its pieces.', difficulty:'آغازگر', difficultyEn:'Starter', time:'۴ دقیقه', timeEn:'4 min', xp:80 },
    { id:'tf', icon:'zap', tone:'amber', fa:'درست یا غلط سرعتی', en:'Speed True / False', faDesc:'یک رکورد شصت‌ثانیه‌ای از دانسته‌هایت بساز.', enDesc:'Build a sixty-second knowledge record.', difficulty:'سریع', difficultyEn:'Fast', time:'۱ دقیقه', timeEn:'1 min', xp:70 },
    { id:'match', icon:'layers', tone:'teal', fa:'جفت‌یابی کارت‌ها', en:'Match the Cards', faDesc:'الگوها را ببین و جفت‌های مرتبط را پیدا کن.', enDesc:'Spot patterns and find every pair.', difficulty:'آغازگر', difficultyEn:'Starter', time:'۳ دقیقه', timeEn:'3 min', xp:90 },
    { id:'connect', icon:'link', tone:'violet', fa:'وصل‌کردنی', en:'Connect the Pairs', faDesc:'سرنخ‌ها و پاسخ‌ها را با مسیر درست وصل کن.', enDesc:'Connect every clue with its answer.', difficulty:'متوسط', difficultyEn:'Intermediate', time:'۳ دقیقه', timeEn:'3 min', xp:90 },
    { id:'balloons', icon:'target', tone:'rose', fa:'بادکنک‌ترکانی', en:'Balloon Pop', faDesc:'پاسخ درست را پیش از دورشدن هدف بگیر.', enDesc:'Catch the right answer before it drifts away.', difficulty:'واکنشی', difficultyEn:'Reflex', time:'۲ دقیقه', timeEn:'2 min', xp:100 },
    { id:'sentence', icon:'puzzle', tone:'blue', fa:'پازل جمله', en:'Sentence Puzzle', faDesc:'یک نکتهٔ جغرافیایی را قطعه‌به‌قطعه بساز.', enDesc:'Rebuild one geography insight precisely.', difficulty:'متوسط', difficultyEn:'Intermediate', time:'۴ دقیقه', timeEn:'4 min', xp:95 },
    { id:'hunt', icon:'search', tone:'lime', fa:'شکار واژه', en:'Word Hunt', faDesc:'اصطلاح‌های کلیدی را در شبکه پیدا کن.', enDesc:'Find key terms inside the grid.', difficulty:'کاوشگر', difficultyEn:'Explorer', time:'۵ دقیقه', timeEn:'5 min', xp:110 },
    { id:'slide', icon:'grid', tone:'sky', fa:'پازل کشویی', en:'Slide Puzzle', faDesc:'کاشی‌ها را تا رسیدن به ترتیب درست جابه‌جا کن.', enDesc:'Slide tiles into the correct order.', difficulty:'راهبردی', difficultyEn:'Strategic', time:'۴ دقیقه', timeEn:'4 min', xp:100 },
    { id:'mole', icon:'crosshair', tone:'coral', fa:'شکار نقشه', en:'Whack-a-Mole', faDesc:'با واکنش سریع، پاسخ درست را بزن.', enDesc:'React fast and hit the correct answer.', difficulty:'واکنشی', difficultyEn:'Reflex', time:'۲ دقیقه', timeEn:'2 min', xp:105 }
  ];
  var CITY_NODES = {
    Tehran:{x:400,y:161,fa:'تهران',en:'Tehran',country:'Iran',continent:'Asia',factFa:'تهران در دامنه‌های جنوبی البرز قرار دارد.',factEn:'Tehran sits on the southern slopes of the Alborz range.'}, Istanbul:{x:339,y:143,fa:'استانبول',en:'Istanbul',country:'Turkey',continent:'Europe',factFa:'تنگهٔ بسفر استانبول را میان اروپا و آسیا پیوند می‌دهد.',factEn:'The Bosporus links Istanbul across Europe and Asia.'}, Rome:{x:292,y:126,fa:'رم',en:'Rome',country:'Italy',continent:'Europe',factFa:'رم پایتخت ایتالیاست و کنار رود تیبر قرار دارد.',factEn:'Rome, Italy’s capital, stands on the Tiber River.'}, Paris:{x:257,y:103,fa:'پاریس',en:'Paris',country:'France',continent:'Europe',factFa:'رود سن از قلب پاریس می‌گذرد.',factEn:'The Seine runs through the heart of Paris.'}, London:{x:239,y:78,fa:'لندن',en:'London',country:'United Kingdom',continent:'Europe',factFa:'لندن کنار رود تیمز قرار دارد.',factEn:'London sits on the River Thames.'},
    Delhi:{x:471,y:177,fa:'دهلی',en:'Delhi',country:'India',continent:'Asia'}, Tokyo:{x:557,y:130,fa:'توکیو',en:'Tokyo',country:'Japan',continent:'Asia',factFa:'توکیو در ساحل اقیانوس آرام در شرق ژاپن است.',factEn:'Tokyo sits on Japan’s Pacific coast.'}, NewYork:{x:112,y:122,fa:'نیویورک',en:'New York',country:'United States',continent:'North America'}, Cairo:{x:322,y:198,fa:'قاهره',en:'Cairo',country:'Egypt',continent:'Africa'}, Athens:{x:313,y:155,fa:'آتن',en:'Athens',country:'Greece',continent:'Europe'}
  };
  var TRADER_LINKS = [['Istanbul','Athens'],['Athens','Rome'],['Rome','Paris'],['Paris','London'],['Istanbul','Cairo'],['Cairo','Rome'],['Istanbul','Tehran'],['Tehran','Delhi']];
  var SESSION_LEVELS = [
    { fa:'کاوشگر', en:'Explorer', difficulty:'Easy' }, { fa:'مسافر', en:'Traveler', difficulty:'Normal' },
    { fa:'ناوبر', en:'Navigator', difficulty:'Advanced' }, { fa:'استاد', en:'Master', difficulty:'Hard' },
    { fa:'کارشناس جهان', en:'World Expert', difficulty:'Expert' }
  ];
  var EXPEDITION_ROUTES = [
    ['Tehran','Istanbul','Rome','Paris','London'], ['Cairo','Istanbul','Rome','Paris','London'],
    ['Athens','Rome','Paris','London'], ['Tehran','Istanbul','Athens','Rome','Paris','London'], ['Cairo','Istanbul','Tehran','Delhi','Tokyo']
  ];
  var CAPITAL_ROUTES = [
    ['Istanbul','Tehran','Delhi','Tokyo'], ['Cairo','Istanbul','Tehran','Delhi','Tokyo'],
    ['Athens','Istanbul','Tehran','Delhi','Tokyo'], ['Rome','Athens','Istanbul','Tehran','Delhi','Tokyo'], ['Istanbul','Tehran','Delhi','Tokyo']
  ];
  var FLAG_SETS = [
    { country:'France', countryFa:'فرانسه', city:'Paris', cityFa:'پاریس', order:['blue','white','red'], factFa:'پرچم فرانسه سه نوار عمودی آبی، سفید و قرمز دارد.', factEn:'France uses three vertical blue, white, and red stripes.' },
    { country:'Italy', countryFa:'ایتالیا', city:'Rome', cityFa:'رم', order:['green','white','red'], factFa:'پرچم ایتالیا سه نوار عمودی سبز، سفید و قرمز دارد.', factEn:'Italy uses three vertical green, white, and red stripes.' },
    { country:'Germany', countryFa:'آلمان', city:'Berlin', cityFa:'برلین', order:['black','red','gold'], factFa:'پرچم آلمان سه نوار افقی سیاه، قرمز و طلایی دارد.', factEn:'Germany uses black, red, and gold horizontal stripes.' },
    { country:'Netherlands', countryFa:'هلند', city:'Amsterdam', cityFa:'آمستردام', order:['red','white','blue'], factFa:'پرچم هلند از سه نوار افقی قرمز، سفید و آبی ساخته شده است.', factEn:'The Netherlands uses red, white, and blue horizontal stripes.' },
    { country:'Belgium', countryFa:'بلژیک', city:'Brussels', cityFa:'بروکسل', order:['black','gold','red'], factFa:'پرچم بلژیک سه نوار عمودی سیاه، طلایی و قرمز دارد.', factEn:'Belgium uses black, gold, and red vertical stripes.' }
  ];
  function flagDisplayName(flag) { return isFa() ? (flag.countryFa || flag.country) : flag.country; }
  function flagDisplayCity(flag) { return isFa() ? (flag.cityFa || flag.city) : flag.city; }

  var DETECTIVE_CASES = [
    { target:'IT', name:'Italy', faName:'ایتالیا', cluesFa:['در نیمکرهٔ شمالی است.','در جنوب اروپا قرار دارد.','پایتخت آن رم است.','شکلش روی نقشه یادآور یک چکمه است.'], cluesEn:['It is in the Northern Hemisphere.','It lies in Southern Europe.','Its capital is Rome.','Its outline is famously boot-shaped.'], factFa:'ایتالیا شبه‌جزیره‌ای در جنوب اروپا است.', factEn:'Italy is a peninsula in Southern Europe.' },
    { target:'FR', name:'France', faName:'فرانسه', cluesFa:['در اروپای غربی است.','پایتخت آن پاریس است.','رود سن از پایتخت آن می‌گذرد.','با ایتالیا، اسپانیا و آلمان همسایه است.'], cluesEn:['It is in Western Europe.','Its capital is Paris.','The Seine runs through its capital.','It neighbours Italy, Spain, and Germany.'], factFa:'فرانسه بزرگ‌ترین کشور اتحادیهٔ اروپا از نظر مساحت است.', factEn:'France is the largest EU country by area.' },
    { target:'ES', name:'Spain', faName:'اسپانیا', cluesFa:['در جنوب‌غربی اروپا قرار دارد.','پایتخت آن مادرید است.','با پرتغال مرز زمینی دارد.','بیشتر شبه‌جزیرهٔ ایبری را پوشانده است.'], cluesEn:['It lies in Southwest Europe.','Its capital is Madrid.','It shares a land border with Portugal.','It covers most of the Iberian Peninsula.'], factFa:'اسپانیا بیشتر شبه‌جزیرهٔ ایبری را دربر می‌گیرد.', factEn:'Spain covers most of the Iberian Peninsula.' }
  ];
  var CLIMATE_MISSIONS = [
    { name:'Sahara Desert', fa:'صحرای بزرگ', gear:['water','shade','compass'], bad:'coat', route:'oasis', temp:'40°C', riskFa:'آب محدود و تابش شدید آفتاب', riskEn:'Limited water and intense sunlight', factFa:'صحرای بزرگ در شمال آفریقا قرار دارد.', factEn:'The Sahara lies in North Africa.' },
    { name:'Arctic Coast', fa:'ساحل قطب شمال', gear:['coat','compass','water'], bad:'shade', route:'ridge', temp:'−18°C', riskFa:'باد سرد و یخ‌های متحرک', riskEn:'Cold winds and moving ice', factFa:'در قطب شمال، یخ دریا و بادهای قطبی مسیر را تغییر می‌دهند.', factEn:'Sea ice and polar winds can reshape Arctic routes.' },
    { name:'Amazon Basin', fa:'حوضهٔ آمازون', gear:['water','compass','shade'], bad:'coat', route:'oasis', temp:'31°C', riskFa:'رطوبت بالا و جنگل انبوه', riskEn:'High humidity and dense forest', factFa:'آمازون یکی از بزرگ‌ترین حوضه‌های رودخانه‌ای جهان است.', factEn:'The Amazon is one of the world’s largest river basins.' }
  ];


  /* Regional atlas used by the map-based Adventures. Coordinates are deliberately
     schematic (not political outlines), but every point is keyed to the existing
     ISO country record and every link below is a hand-maintained land-border. */
  var COUNTRY_COORDS = {
    europe: { labelEn:'Europe', labelFa:'اروپا', groups:['europe'], viewBox:'0 0 340 260', countries:{
      PT:{x:54,y:181},ES:{x:93,y:169},FR:{x:130,y:132},BE:{x:145,y:109},NL:{x:155,y:92},DE:{x:178,y:112},NO:{x:147,y:38},SE:{x:198,y:56},FI:{x:231,y:51},EE:{x:231,y:78},LV:{x:225,y:94},LT:{x:220,y:108},PL:{x:207,y:113},CZ:{x:196,y:132},SK:{x:216,y:143},AT:{x:179,y:151},CH:{x:158,y:151},IT:{x:177,y:193},SI:{x:192,y:168},HR:{x:205,y:181},BA:{x:214,y:191},RS:{x:226,y:190},ME:{x:221,y:207},AL:{x:211,y:220},MK:{x:230,y:216},GR:{x:230,y:237},BG:{x:251,y:195},RO:{x:255,y:169},HU:{x:226,y:155},UA:{x:278,y:128},
    }, borders:['PT-ES','ES-FR','FR-BE','FR-DE','FR-CH','FR-IT','BE-NL','BE-DE','NL-DE','DE-PL','DE-CZ','DE-AT','DE-CH','PL-CZ','PL-SK','PL-UA','PL-LT','CZ-SK','CZ-AT','SK-AT','SK-HU','SK-UA','AT-CH','AT-IT','AT-SI','AT-HU','CH-IT','IT-SI','SI-HR','HR-BA','HR-RS','BA-RS','BA-ME','RS-ME','RS-AL','RS-MK','RS-BG','RS-RO','ME-AL','AL-MK','MK-GR','MK-BG','GR-BG','RO-BG','RO-HU','RO-UA','HU-AT','HU-RS','HU-RO','LT-LV','LT-PL','LV-EE','EE-FI','SE-NO','SE-FI','NO-FI'] },
    asia: { labelEn:'Asia', labelFa:'آسیا', groups:['asia'], viewBox:'0 0 340 260', countries:{
      TR:{x:48,y:119},GE:{x:69,y:101},AM:{x:79,y:108},AZ:{x:94,y:106},SY:{x:74,y:136},JO:{x:86,y:155},IQ:{x:106,y:144},IR:{x:136,y:143},SA:{x:110,y:183},AE:{x:141,y:181},OM:{x:152,y:195},YE:{x:124,y:211},TM:{x:145,y:104},UZ:{x:162,y:91},TJ:{x:181,y:105},KG:{x:191,y:89},KZ:{x:166,y:59},AF:{x:160,y:133},PK:{x:185,y:149},IN:{x:210,y:176},NP:{x:216,y:137},BD:{x:235,y:151},BT:{x:230,y:125},CN:{x:242,y:96},MN:{x:236,y:65},MM:{x:236,y:175},TH:{x:246,y:191},LA:{x:256,y:176},VN:{x:271,y:176},KH:{x:260,y:192},
    }, borders:['TR-GE','TR-AM','TR-AZ','TR-SY','TR-IQ','GE-AM','GE-AZ','AM-AZ','AM-IR','AZ-IR','SY-JO','SY-IQ','JO-IQ','JO-SA','IQ-IR','IQ-SA','IR-TM','IR-AF','IR-PK','IR-TR','IR-AZ','IR-AM','SA-AE','SA-OM','SA-YE','SA-JO','AE-OM','OM-YE','TM-UZ','TM-AF','TM-IR','UZ-TJ','UZ-KG','UZ-KZ','UZ-AF','TJ-KG','TJ-CN','TJ-AF','KG-KZ','KG-CN','KZ-CN','AF-PK','AF-CN','PK-IN','PK-CN','IN-NP','IN-BT','IN-BD','IN-MM','IN-CN','NP-CN','BT-CN','BD-MM','CN-MN','CN-MM','MM-TH','MM-LA','TH-LA','TH-KH','LA-VN','LA-KH','VN-KH'] },
    africa: { labelEn:'Africa', labelFa:'آفریقا', groups:['africa'], viewBox:'0 0 340 285', countries:{
      MA:{x:51,y:57},DZ:{x:81,y:78},LY:{x:144,y:89},MR:{x:57,y:106},ML:{x:88,y:121},NE:{x:125,y:125},TD:{x:161,y:130},SD:{x:192,y:133},SS:{x:190,y:156},ET:{x:219,y:157},SN:{x:56,y:159},CI:{x:86,y:185},GH:{x:101,y:181},TG:{x:117,y:180},BJ:{x:124,y:175},BF:{x:101,y:146},NG:{x:112,y:165},CM:{x:137,y:180},CF:{x:160,y:170},CG:{x:157,y:211},CD:{x:181,y:205},UG:{x:204,y:180},KE:{x:221,y:191},RW:{x:195,y:195},BI:{x:201,y:202},TZ:{x:216,y:216},ZM:{x:190,y:232},ZW:{x:205,y:245},MZ:{x:228,y:237},ZA:{x:210,y:267}
    }, borders:['MA-DZ','DZ-LY','DZ-ML','DZ-NE','MR-ML','MR-SN','MR-DZ','ML-SN','ML-CI','ML-BF','ML-NE','NE-TD','NE-NG','NE-BF','NE-ML','TD-LY','TD-SD','TD-SS','TD-CF','TD-CM','TD-NE','LY-SD','SD-SS','SD-ET','SS-ET','SS-UG','SS-CD','SS-CF','ET-KE','ET-UG','CI-GH','CI-BF','GH-TG','GH-BF','TG-BJ','TG-BF','BJ-NG','BF-NG','NG-CM','CM-CF','CM-CG','CF-CD','CF-CG','CF-SS','CG-CD','CD-UG','CD-RW','CD-BI','CD-TZ','CD-ZM','CD-CG','UG-KE','UG-RW','UG-TZ','KE-TZ','RW-BI','RW-TZ','BI-TZ','TZ-ZM','ZM-ZW','ZM-MZ','ZW-MZ','ZW-ZA','MZ-ZA'] },
    americas: { labelEn:'The Americas', labelFa:'قارهٔ آمریکا', groups:['americas','caribbean'], viewBox:'0 0 340 300', countries:{
      CA:{x:80,y:35},US:{x:86,y:76},MX:{x:82,y:115},BZ:{x:101,y:130},GT:{x:91,y:138},HN:{x:106,y:148},SV:{x:92,y:151},NI:{x:106,y:159},CR:{x:101,y:173},PA:{x:117,y:181},CO:{x:136,y:196},VE:{x:157,y:188},GY:{x:176,y:185},SR:{x:187,y:190},BR:{x:190,y:221},EC:{x:132,y:216},PE:{x:146,y:236},BO:{x:165,y:241},PY:{x:181,y:251},UY:{x:201,y:262},AR:{x:185,y:282},CL:{x:150,y:266},BS:{x:91,y:112},CU:{x:90,y:143},JM:{x:101,y:160},HT:{x:120,y:145},DO:{x:132,y:145},TT:{x:161,y:210}
    }, borders:['CA-US','US-MX','MX-BZ','MX-GT','BZ-GT','BZ-HN','GT-HN','GT-SV','GT-MX','HN-SV','HN-NI','HN-GT','SV-HN','NI-CR','NI-HN','CR-PA','PA-CO','CO-VE','CO-BR','CO-EC','CO-PE','VE-BR','VE-GY','BR-GY','BR-SR','BR-PE','BR-BO','BR-PY','BR-AR','BR-UY','EC-PE','PE-BO','PE-CL','BO-PY','BO-AR','BO-CL','PY-AR','PY-UY','AR-CL','HT-DO'] }
  };
  var REGION_KEYS = ['europe','asia','africa','americas'];
  var REGION_BUILD_MODULES = {
    europe:{country:'IT',river:['Danube','دانوب'],mountain:['Alps','آلپ']},
    asia:{country:'IN',river:['Ganges','گنگ'],mountain:['Himalayas','هیمالیا']},
    africa:{country:'EG',river:['Nile','نیل'],mountain:['Atlas Mountains','کوه‌های اطلس']},
    americas:{country:'BR',river:['Amazon','آمازون'],mountain:['Andes','آند']}
  };
  var TIMEZONE_POOL = [
    {id:'vancouver',en:'Vancouver',fa:'ونکوور',offset:-7,lon:'123° W'}, {id:'newyork',en:'New York',fa:'نیویورک',offset:-4,lon:'74° W'},
    {id:'mexicocity',en:'Mexico City',fa:'مکزیکوسیتی',offset:-6,lon:'99° W'}, {id:'lima',en:'Lima',fa:'لیما',offset:-5,lon:'77° W'},
    {id:'buenosaires',en:'Buenos Aires',fa:'بوئنوس‌آیرس',offset:-3,lon:'58° W'}, {id:'london',en:'London',fa:'لندن',offset:0,lon:'0°'},
    {id:'cairo',en:'Cairo',fa:'قاهره',offset:2,lon:'31° E'}, {id:'moscow',en:'Moscow',fa:'مسکو',offset:3,lon:'37° E'},
    {id:'bangkok',en:'Bangkok',fa:'بانکوک',offset:7,lon:'101° E'}, {id:'beijing',en:'Beijing',fa:'پکن',offset:8,lon:'116° E'},
    {id:'tokyo',en:'Tokyo',fa:'توکیو',offset:9,lon:'139° E'}, {id:'sydney',en:'Sydney',fa:'سیدنی',offset:10,lon:'151° E'}
  ];
  function borderKey(a,b) { return [a,b].sort().join('-'); }
  function normaliseRegionBorders(region) { var seen={}; region.borders=region.borders.map(function(edge){var p=edge.split('-'),key=borderKey(p[0],p[1]);if(seen[key])return null;seen[key]=true;return key;}).filter(Boolean); }
  REGION_KEYS.forEach(function(key){ normaliseRegionBorders(COUNTRY_COORDS[key]); });
  function regionConfig(key) { return COUNTRY_COORDS[key] || COUNTRY_COORDS.europe; }
  function regionalName(key) { var r=regionConfig(key); return isFa()?r.labelFa:r.labelEn; }
  function regionalCountryIds(key) {
    var r=regionConfig(key), hasCountryData=Object.keys(itemById).length>0;
    /* The production filter guarantees the source group; keeping coordinate IDs as
       a fallback makes an offline/headless Game Room still render a usable board. */
    return Object.keys(r.countries).filter(function(id){ var item=itemById[id]; return !hasCountryData || (!!item && r.groups.indexOf(item.g)>=0); });
  }
  function countryName(id) { var item=itemById[id]; return item ? (isFa()?item.c[1]:item.c[0]) : id; }
  function countryCapital(id) { var item=itemById[id]; return item ? (isFa()?item.k[1]:item.k[0]) : '—'; }
  function selectAdventureRegion(a, property) {
    var last=a[property], choices=REGION_KEYS.filter(function(key){return key!==last;});
    var key=(choices.length?choices:REGION_KEYS)[Math.floor(Math.random()*(choices.length?choices.length:REGION_KEYS.length))];
    a[property]=key; return key;
  }
  function connectedCountryCluster(key, wanted) {
    var region=regionConfig(key), ids=regionalCountryIds(key), edges=region.borders.filter(function(edge){var p=edge.split('-');return ids.indexOf(p[0])>=0&&ids.indexOf(p[1])>=0;});
    /* Island coordinates remain available to other activities; a border network
       starts from a country with an available land edge so it can always grow. */
    var linked=ids.filter(function(id){return edges.some(function(edge){return edge.split('-').indexOf(id)>=0;});}), first=(linked.length?linked:ids)[Math.floor(Math.random()*((linked.length?linked:ids).length))], selected=[first], guard=0;
    while(selected.length<wanted&&guard++<160){
      var candidates=edges.filter(function(edge){var p=edge.split('-'),aa=selected.indexOf(p[0])>=0,bb=selected.indexOf(p[1])>=0;return (aa&&!bb)||(!aa&&bb);});
      if(!candidates.length) break;
      var pair=candidates[Math.floor(Math.random()*candidates.length)].split('-'), next=selected.indexOf(pair[0])>=0?pair[1]:pair[0];
      if(selected.indexOf(next)<0) selected.push(next);
    }
    return selected;
  }
  function bordersInside(key, ids) { return regionConfig(key).borders.filter(function(edge){var p=edge.split('-');return ids.indexOf(p[0])>=0&&ids.indexOf(p[1])>=0;}); }
  function dynamicDetectiveCase(key, target) {
    var item=itemById[target], region=regionalName(key), sub=item&&item.s ? item.s : region;
    return { target:target, name:countryName(target), faName:countryName(target),
      cluesEn:['It is in '+region+'.','Its capital is '+countryCapital(target)+'.','It is listed in the '+sub+' subregion.','Find its approximate position among the map markers.'],
      cluesFa:['در '+region+' قرار دارد.','پایتخت آن '+countryCapital(target)+' است.','در زیرمنطقهٔ '+sub+' فهرست شده است.','جای تقریبی آن را بین نشانگرهای نقشه پیدا کن.'],
      factEn:countryName(target)+' is mapped here with its capital, '+countryCapital(target)+'.',
      factFa:countryName(target)+' با پایتخت '+countryCapital(target)+' روی این نقشهٔ منطقه‌ای قرار دارد.' };
  }

  function shuffled(list) { var a=list.slice(); for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=a[i];a[i]=a[j];a[j]=x;} return a; }
  function levelLabel(a) { return SESSION_LEVELS[(a.sessionLevel || 1)-1] || SESSION_LEVELS[0]; }
  function levelRoundGoal(a) { return [2,2,3,3,4][Math.max(0,Math.min(4,(a.sessionLevel||1)-1))]; }
  function finishChallenge(extra) {
    var a=state.adventure; if(!a)return;
    extra=extra||{}; a.round=(a.round||0)+1;
    a.totalDistance=(a.totalDistance||0)+(+extra.distance||0);
    a.totalTime=(a.totalTime||0)+(+extra.time||0);
    a.bonus=Math.max(+a.bonus||0,+extra.bonus||0);
    if(a.round >= (a.roundGoal||1)) {
      checkpointAdventure({distance:a.totalDistance,time:a.totalTime,bonus:a.bonus});
      return;
    }
    a.mood='successful'; prepareChallenge(a); save(); render();
    notify(tx('ماموریت کوچک '+uiNumber(a.round)+' از '+uiNumber(a.roundGoal)+' کامل شد؛ چالش بعدی آماده است.','Mission round '+a.round+' of '+a.roundGoal+' is complete. The next challenge is ready.'),'gold');
  }
  function prepareChallenge(a) {
    var level=a.sessionLevel||1, round=a.round||0, index=(level-1+round+Math.floor(Math.random()*3))%5, key, count;
    a.stage=0; a.mistakes=0; a.mood=''; a.localXP=0;
    if(a.id==='expedition'){a.route=EXPEDITION_ROUTES[index];}
    else if(a.id==='capitalRun'){a.route=CAPITAL_ROUTES[index];a.current=a.route[0];a.penalty=0;a.started=Date.now();}
    else if(a.id==='buildWorld'){key=selectAdventureRegion(a,'buildRegion');count=Math.min(7,Math.max(3,level+2));a.selected=null;a.placed=[];a.buildPieces=shuffled(connectedCountryCluster(key,count));}
    else if(a.id==='flagForge'){a.flagData=FLAG_SETS[index];a.flagSlots=[null,null,null];a.selected=null;a.pieces=shuffled(a.flagData.order);}
    else if(a.id==='border'){key=selectAdventureRegion(a,'borderRegion');count=Math.min(8,Math.max(5,level+4));a.selected=null;a.links=[];a.borderCountries=connectedCountryCluster(key,count);a.expected=bordersInside(key,a.borderCountries);}
    else if(a.id==='detective'){key=selectAdventureRegion(a,'detectiveRegion');count=Math.min(8,Math.max(5,level+3));a.detectiveCountries=connectedCountryCluster(key,count);var target=a.detectiveCountries[Math.floor(Math.random()*a.detectiveCountries.length)];a.caseData=dynamicDetectiveCase(key,target);a.evidence=[];a.evidenceNeeded=Math.min(4,Math.max(1,level));}
    else if(a.id==='trader'){a.current=index%2?'Cairo':'Istanbul';a.fuel=Math.max(4,8-level);a.startFuel=a.fuel;a.cargo=[];a.visited=[a.current];a.tradeGoal={city:'London',cargo:['olive','maps']};a.market={Rome:'olive',Paris:'maps'};}
    else if(a.id==='timezone'){var available=TIMEZONE_POOL.slice(0,Math.min(TIMEZONE_POOL.length,6+level*2));a.stop=0;a.timezoneBase=12;a.timezoneStops=shuffled(available).slice(0,3);a.targets=a.timezoneStops.map(function(stop){return (a.timezoneBase+stop.offset+24)%24;});a.time=(a.targets[0]+5)%24;}
    else if(a.id==='climate'){a.pack=[];a.route=null;a.climateData=CLIMATE_MISSIONS[index%CLIMATE_MISSIONS.length];}
    else if(a.id==='builder'){key=selectAdventureRegion(a,'builderRegion');a.builderData=REGION_BUILD_MODULES[key];a.selected=null;a.placed=[];a.builderExpected=shuffled(['country','capital','river','mountain']).slice(0,Math.min(4,level+1));}
  }

  function roomOverlays() { return '<div class="cq-toast" id="cqToast" aria-live="polite"></div><div class="cq-moment" id="cqMoment" aria-live="polite"></div>'; }
  function adventureById(id) { return ADVENTURES.filter(function (a) { return a.id === id; })[0]; }
  function nativeGameStats(kind) { try { var stats = global.GeoAcademy && global.GeoAcademy.gameStats ? global.GeoAcademy.gameStats(kind) : null; if (stats) return stats; } catch (e) {} return { rounds: 0, best: 0, stars: 0 }; }
  function adventureStats(id) { return (state && state.adventureStats && state.adventureStats[id]) || { plays:0, best:0, done:0 }; }
  function adventureUnlocked(adventure) { return levelInfo().level >= adventure.level; }
  function gameLabel(a) { return isFa() ? a.fa : a.en; }
  function gameDescription(a) { return isFa() ? a.faDesc : a.enDesc; }
  function adventureObjective(meta, a) {
    var next, target;
    if(meta.id==='expedition'){next=(a.route||[])[(a.stage||0)+1];return next?tx('به ایستگاه بعدی برو: ','Travel to the next stop: ')+(isFa()?CITY_NODES[next].fa:CITY_NODES[next].en):tx('سفر را ثبت کن','Log the completed journey');}
    if(meta.id==='capitalRun'){next=(a.route||[])[(a.stage||0)+1];return next?tx('مسیر را تا ','Navigate to ')+(isFa()?CITY_NODES[next].fa:CITY_NODES[next].en):tx('زمان مسیر را ثبت کن','Lock in your route time');}
    if(meta.id==='buildWorld')return tx('همهٔ قطعه‌های کشور را روی نقشه بگذار','Place every country piece on its matching map slot');
    if(meta.id==='flagForge')return tx('رنگ‌ها را در ترتیب درست پرچم قرار بده','Assemble the flag colors in their correct order');
    if(meta.id==='border')return tx('کشورهای دارای مرز مشترک را وصل کن','Connect every required shared border');
    if(meta.id==='detective')return tx('کشور پرونده را مستقیماً روی نقشه پیدا کن','Identify the case country directly on the map');
    if(meta.id==='trader'){target=(a.tradeGoal||{}).city||'London';return tx('محموله را به ','Deliver the cargo to ')+target;}
    if(meta.id==='timezone')return tx('زمان محلی مقصد را با طول جغرافیایی هماهنگ کن','Match the destination local time to its longitude');
    if(meta.id==='climate')return tx('تجهیزات درست و مسیر امن را انتخاب کن','Pack the right gear and choose the safer route');
    return tx('لایه‌های انتخاب‌شده را در جای درست نقشه بگذار','Place the selected map layers in their correct positions');
  }
  function adventureHud(meta, a) {
    var stat = '', label = '', expected;
    if (meta.id === 'expedition') { label=tx('کشف‌ها','Discoveries'); stat=uiNumber((a.discoveries||[]).length)+' / '+uiNumber(Math.max(1,(a.route||[]).length-1)); }
    else if (meta.id === 'capitalRun') { label='TIME'; stat='<b id="cqHudRunTime">'+uiNumber(Math.floor((Date.now()-a.started)/1000)+(a.penalty||0))+'s</b>'; }
    else if (meta.id === 'buildWorld') { label=tx('قطعات','Pieces'); stat=uiNumber((a.placed||[]).length)+' / '+uiNumber((a.buildPieces||[]).length||4); }
    else if (meta.id === 'builder') { label=tx('لایه‌ها','Layers'); stat=uiNumber((a.placed||[]).length)+' / '+uiNumber((a.builderExpected||[]).length||4); }
    else if (meta.id === 'flagForge') { label=tx('قطعات','Pieces'); stat=uiNumber(a.flagSlots.filter(Boolean).length)+' / 3'; }
    else if (meta.id === 'border') { label=tx('مرزها','Borders'); stat=uiNumber((a.links||[]).length)+' / '+uiNumber((a.expected||[]).length||4); }
    else if (meta.id === 'detective') { label=tx('سرنخ‌ها','Clues'); stat=uiNumber(Math.min(4,1+(a.mistakes||0)))+' / 4'; }
    else if (meta.id === 'trader') { label=tx('سوخت','Fuel'); stat=uiNumber(a.fuel)+' / '+uiNumber(a.startFuel||7); }
    else if (meta.id === 'timezone') { label=tx('توقف‌ها','Stops'); stat=uiNumber(a.stop)+' / '+uiNumber((a.targets||[]).length||3); }
    else { expected=(a.climateData||{}).gear||[]; label=tx('آمادگی','Ready'); stat=uiNumber((a.pack||[]).length)+' / '+uiNumber(expected.length||3); }
    return '<section class="cq-game-hud hud-'+meta.id+'"><div class="cq-hud-game-id"><span>'+ico(meta.icon,17)+'</span><div><small>'+tx(gameLabel(meta), meta.title)+' · '+tx('سطح ', 'LVL ')+uiNumber(a.sessionLevel||1)+'/5</small><b>'+esc(gameLabel(meta))+'</b></div></div><div class="cq-hud-stats"><span>'+ico('award',14)+'<small>XP</small><b>+'+uiNumber(meta.xp)+'</b></span><span>'+ico('target',14)+'<small>'+label+'</small><b>'+stat+'</b></span><span>'+ico('trendingUp',14)+'<small>'+tx('امتیاز','Score')+'</small><b>'+uiNumber(a.score||0)+'</b></span></div><span class="cq-hud-round">'+ico('layers',14)+' '+tx('راند ','ROUND ')+uiNumber((a.round||0)+1)+' / '+uiNumber(a.roundGoal||1)+'</span><div class="cq-hud-objective">'+ico('target',14)+'<span>'+tx('هدف', 'OBJECTIVE')+'</span><b>'+esc(adventureObjective(meta,a))+'</b></div></section>';
  }
  function roomMapVisual() {
    var map = mapSvg(null, false).replace('cq-world-map', 'cq-room-world-map').replace(/<g tabindex="0"[\s\S]*?<\/g>/g, '');
    return '<div class="cq-room-map-visual">' + map + '<svg class="cq-room-routes" viewBox="0 0 1024 500" aria-hidden="true"><defs><linearGradient id="cqRoomRoute" x1="0" x2="1"><stop stop-color="#62e9ff"/><stop offset=".54" stop-color="#8476ff"/><stop offset="1" stop-color="#ffbf65"/></linearGradient></defs><path d="M170 295 C295 202 386 307 493 204 S701 112 844 200"/><path d="M307 348 C415 245 604 362 754 294"/><circle cx="170" cy="295" r="8"/><circle cx="493" cy="204" r="8"/><circle cx="844" cy="200" r="8"/><circle cx="754" cy="294" r="8"/></svg><span class="cq-room-orbit orbit-a"></span><span class="cq-room-orbit orbit-b"></span><div class="cq-room-map-chip chip-a">' + ico('mapPin', 14) + '<span>52° N</span></div><div class="cq-room-map-chip chip-b">' + ico('compass', 14) + '<span>'+tx('جهانی', 'GLOBAL')+'</span></div></div>';
  }
  function roomHeader() {
    var l = levelInfo(), p = academyProgress();
    return '<header class="cq-room-topbar"><div class="cq-room-brand"><span class="brand-mark is-globe cq-brand-globe" data-cq-original-globe="40" aria-hidden="true"></span><span class="cq-room-wordmark">' + gameWordmark() + '</span><i></i><span class="cq-room-section">'+tx('آکادمی جغرافیا', 'GEOGRAPHY ACADEMY')+'</span></div><div class="cq-room-actions"><span class="cq-room-level">' + ico('trendingUp', 15) + '<b>' + tx('سطح ', 'LEVEL ') + uiNumber(l.level) + '</b><small>' + uiNumber(p.points) + ' XP</small></span><button type="button" class="cq-room-home" data-cq-home>' + ico('arrowRight', 16) + '<span>' + tx('بازگشت به خانه', 'Back to Home') + '</span></button></div></header>';
  }
  function adventureVisual(id) {
    /* Each retained card gets a dedicated, locally drawn cover that previews the
       geography mechanic it represents. The restored Flag Forge cover is retained unchanged. */
    if (id === 'expedition') return '<div class="cq-visual cq-cover-expedition"><svg viewBox="0 0 320 140" aria-hidden="true"><path class="cover-land" d="M19 82l25-23 35 5 17 19-19 14-37-2zM108 48l30-15 30 9 14 22-19 14-30-5-17 12-19-13zM191 69l33-21 47 8 29 20-16 18-33-1-18 17-35-12z"/><path class="cover-route" d="M42 92C78 37 112 109 151 65S214 29 278 78"/><circle class="cover-start" cx="42" cy="92" r="5"/><circle class="cover-stop" cx="151" cy="65" r="5"/><circle class="cover-stop" cx="278" cy="78" r="5"/></svg><span class="cq-cover-chip">'+tx('مسیر ۰۱', 'ROUTE 01')+'</span><span class="cq-cover-emblem">'+ico('compass',18)+'</span><b>'+tx('مسیر جهانی', 'WORLD ROUTE')+'</b></div>';
    if (id === 'capitalRun') return '<div class="cq-visual cq-cover-capital-run"><svg viewBox="0 0 320 140" aria-hidden="true"><path class="cover-road" d="M28 102C77 100 91 53 137 58s45 53 88 27 43-48 69-41"/><path class="cover-road ghost" d="M21 115H300M34 85H285"/><g class="cover-city"><rect x="49" y="41" width="14" height="35" rx="3"/><rect x="68" y="29" width="19" height="47" rx="3"/><rect x="92" y="47" width="12" height="29" rx="3"/><rect x="229" y="34" width="18" height="42" rx="3"/><rect x="252" y="46" width="15" height="30" rx="3"/></g><path class="cover-runner" d="M136 84l16-10 12 7-15 11z"/><circle class="cover-target" cx="290" cy="42" r="10"/></svg><span class="cq-cover-chip">'+tx('حالت سرعت', 'RUSH MODE')+'</span><span class="cq-cover-emblem">'+ico('target',18)+'</span><b>'+tx('مسیر پایتخت', 'CAPITAL RUN')+'</b></div>';
    if (id === 'buildWorld') return '<div class="cq-visual cq-cover-build-world"><svg viewBox="0 0 320 140" aria-hidden="true"><path class="cover-outline" d="M53 98l29-47 69-20 75 23 35 46-35 18-81-4-65 12z"/><path class="cover-tile t1" d="M73 71l30-19 29 10-7 28-36 6z"/><path class="cover-tile t2" d="M137 46l31-9 26 22-11 31-39-4z"/><path class="cover-tile t3" d="M190 66l31-8 22 31-25 21-29-18z"/><path class="cover-tile t4" d="M110 96l34-7 29 22-28 15-36-8z"/><path class="cover-grid" d="M52 35H270M52 59H270M52 83H270M52 107H270M82 25V123M128 25V123M174 25V123M220 25V123"/></svg><span class="cq-cover-chip">'+tx('چیدمان / ساخت', 'PLACE / BUILD')+'</span><span class="cq-cover-emblem">'+ico('layers',18)+'</span><b>'+tx('بخش‌های نقشه', 'MAP MODULES')+'</b></div>';
    if (id === 'flagForge') return '<div class="cq-visual cq-visual-flag"><i></i><i></i><i></i></div>';
    if (id === 'detective') return '<div class="cq-visual cq-cover-detective"><svg viewBox="0 0 320 140" aria-hidden="true"><path class="cover-land" d="M42 88l27-35 46 7 16 27-23 19-46-1zM139 52l39-18 46 17 11 32-42 18-40-17z"/><path class="cover-radar" d="M195 71l39-36M195 71l48 12M195 71l-2 48"/><circle class="cover-radar-ring" cx="195" cy="71" r="34"/><circle class="cover-radar-ring r2" cx="195" cy="71" r="50"/><circle class="cover-radar-dot" cx="224" cy="43" r="4"/><circle class="cover-lens" cx="113" cy="95" r="24"/><path class="cover-handle" d="M130 112l22 18"/></svg><span class="cq-cover-chip">'+tx('پروندهٔ جست‌وجو', 'CASE FILE')+'</span><b>'+tx('کارآگاه جغرافیا', 'GEO DETECTIVE')+'</b></div>';
    if (id === 'border') return '<div class="cq-visual cq-cover-border-master"><svg viewBox="0 0 320 140" aria-hidden="true"><path class="cover-country c1" d="M50 40l44 3 17 28-27 29-42-14z"/><path class="cover-country c2" d="M97 43l38-14 27 25-18 35-33-18z"/><path class="cover-country c3" d="M147 54l43-14 30 24-19 37-41-12z"/><path class="cover-country c4" d="M60 91l35 11 12 24-39 2-28-18z"/><path class="cover-country c5" d="M113 89l34 8 15 29-36 3-24-22z"/><path class="cover-link" d="M76 69L119 61 176 73 132 108"/><circle cx="76" cy="69" r="4"/><circle cx="119" cy="61" r="4"/><circle cx="176" cy="73" r="4"/><circle cx="132" cy="108" r="4"/></svg><span class="cq-cover-chip">'+tx('پیوندهای زمینی', 'LAND LINKS')+'</span><b>'+tx('شبکهٔ مرزها', 'BORDER NETWORK')+'</b></div>';
    if (id === 'timezone') return '<div class="cq-visual cq-cover-timezone"><svg viewBox="0 0 320 140" aria-hidden="true"><circle class="cover-globe" cx="158" cy="70" r="48"/><path class="cover-globe-lines" d="M110 70h96M158 22v96M123 34c26 21 26 51 0 72M193 34c-26 21-26 51 0 72"/><path class="cover-zone z1" d="M121 32c12 22 12 54 0 76"/><path class="cover-zone z2" d="M156 23c-8 30-8 64 0 95"/><path class="cover-zone z3" d="M191 32c-12 22-12 54 0 76"/><path class="cover-hand" d="M158 70l19-14M158 70l-4 25"/><circle class="cover-clock" cx="158" cy="70" r="5"/></svg><span class="cq-cover-chip">'+tx('تغییر UTC', 'UTC SHIFT')+'</span><b>'+tx('منطقه‌های زمانی', 'TIME ZONES')+'</b></div>';
    if (id === 'trader') return '<div class="cq-visual cq-cover-trader"><svg viewBox="0 0 320 140" aria-hidden="true"><path class="cover-sea" d="M22 99c18-11 37 11 55 0s37 11 55 0 37 11 55 0 37 11 55 0 37 11 55 0"/><path class="cover-trade-route" d="M54 44C111 9 164 115 265 49"/><circle class="cover-port" cx="54" cy="44" r="5"/><circle class="cover-port" cx="265" cy="49" r="5"/><path class="cover-ship" d="M125 94h65l-11 14h-41z"/><path class="cover-ship" d="M143 92V62h25v30M148 62l8-17 8 17"/><rect class="cover-cargo" x="151" y="76" width="9" height="9" rx="1"/></svg><span class="cq-cover-chip">'+tx('نقشهٔ بار', 'CARGO MAP')+'</span><b>'+tx('بازرگان جغرافیا', 'GEO TRADER')+'</b></div>';
    if (id === 'climate') return '<div class="cq-visual cq-cover-climate"><svg viewBox="0 0 320 140" aria-hidden="true"><path class="cover-climate-split" d="M160 12v116"/><circle class="cover-sun" cx="78" cy="46" r="14"/><path class="cover-rays" d="M78 20v-9M78 81v-9M52 46h-9M113 46h-9M60 28l-7-7M96 28l7-7M60 64l-7 7M96 64l7 7"/><path class="cover-dune" d="M18 115q31-40 65 0 37-51 80 0"/><path class="cover-mountain" d="M177 112l35-57 26 37 17-23 45 43z"/><path class="cover-snow" d="M212 55l8 13 9-13M255 69l8 12 9-12"/></svg><span class="cq-cover-chip">'+tx('آمادهٔ میدان', 'FIELD READY')+'</span><b>'+tx('برنامهٔ اقلیم', 'CLIMATE PLAN')+'</b></div>';
    return '<div class="cq-visual cq-cover-map-builder cq-map-builder-square-cover"><svg viewBox="0 0 320 320" preserveAspectRatio="none" aria-hidden="true"><rect class="mb-square-ground" x="8" y="8" width="304" height="304" rx="28"/><path class="mb-square-grid" d="M34 58H286M34 94H286M34 130H286M34 166H286M34 202H286M34 238H286M34 274H286M58 34V286M94 34V286M130 34V286M166 34V286M202 34V286M238 34V286M274 34V286"/><path class="mb-square-shadow" d="M34 155l117-71 139 56-117 80z"/><path class="mb-square-base" d="M24 176l120-72 151 61-120 84z"/><path class="mb-square-map" d="M38 169l110-66 137 55-111 77z"/><path class="mb-square-land" d="M67 166l27-27 31 6 24-20 28 15 29-5 35 25-17 24-33 1-22 22-34-8-31 13-31-20z"/><path class="mb-square-contours" d="M56 180c22-30 42 10 65-12s38 10 59-10 36 12 67-10M66 197c21-25 38 8 58-10s34 10 54-8 34 10 58-7M83 211c16-18 30 7 46-8s28 9 44-5 28 8 43-5"/><path class="mb-square-river" d="M102 142c9 14-8 21 4 32s-5 23 9 36"/><path class="mb-square-ridge" d="M156 143l16 26 15-18 23 30 19-17"/><path class="mb-square-route" d="M52 186C85 148 117 216 151 180s48 4 95-12"/><circle class="mb-square-node n1" cx="52" cy="186" r="5"/><circle class="mb-square-node n2" cx="151" cy="180" r="5"/><circle class="mb-square-node n3" cx="246" cy="168" r="5"/><g class="mb-square-pin"><path d="M225 94c0-13 10-23 23-23s23 10 23 23c0 17-23 37-23 37s-23-20-23-37z"/><circle cx="248" cy="94" r="6"/></g><g class="mb-square-legend"><rect x="40" y="250" width="91" height="22" rx="7"/><path d="M52 261h35M70 250v22"/><circle cx="111" cy="261" r="4"/></g></svg><span class="cq-cover-chip">'+tx('ویرایشگر ناهمواری', 'TERRAIN EDITOR')+'</span><span class="cq-cover-scale">'+tx('اطلس ۰۲', 'ATLAS 02')+'</span><b>'+tx('نقشه‌ساز', 'MAP BUILDER')+'</b></div>';
  }
  function adventureCard(adventure, index) { return adventure.id === 'flagForge' ? flagForgeCard(adventure, index) : geoLabCard(adventure, index); }


  /* Geography Lab: original, map-forward challenges for the retained Adventure cover slots.
     They do not use third-party game code, branding, art, or copied screens. */
  /* These legacy-cover cards stay visibly present but are never launchable, including through stale markup or a restored route. */
  var TEMPORARILY_LOCKED_ADVENTURES = { expedition:true, capitalRun:true, buildWorld:true, detective:true, border:true, timezone:true, trader:true, climate:true, builder:true };
  function adventureIsTemporarilyLocked(id) { return !!TEMPORARILY_LOCKED_ADVENTURES[id]; }

  var GEO_LAB_GAMES = [
    { id:'atlasClaim', slot:'expedition', icon:'map', tone:'expedition', code:'ATLAS CLAIM', fa:'گسترش اطلس', en:'Atlas Claim', faDesc:'از پایگاه خود روی یک نقشهٔ شبکه‌ای پیشروی کن و پیش از رقیب، قلمرو را گسترش بده.', enDesc:'Expand from your base across a tactical map before the rival claims the field.', skillFa:'استراتژی فضایی', skillEn:'Spatial strategy', xp:100, time:'۳ دقیقه', timeEn:'3 min' },
    { id:'borderCircuit', slot:'capitalRun', icon:'link', tone:'run', code:'BORDER CIRCUIT', fa:'مدار مرزها', en:'Border Circuit', faDesc:'جفت‌های همسایه را روی شبکهٔ منطقه‌ای پیدا و به هم وصل کن.', enDesc:'Find and connect neighbouring countries on a regional network.', skillFa:'همسایگی کشورها', skillEn:'Country neighbours', xp:90, time:'۳ دقیقه', timeEn:'3 min' },
    { id:'mapReader', slot:'buildWorld', icon:'target', tone:'build', code:'WORLD LOCATOR', fa:'موقعیت‌یاب جهان', en:'World Locator', faDesc:'نام کشور را بخوان و آن را مستقیماً روی نقشهٔ واقعی جهان نشانه بگیر.', enDesc:'Read the country name and pinpoint it directly on a real world map.', skillFa:'موقعیت کشورها', skillEn:'Country locations', xp:110, time:'۳ دقیقه', timeEn:'3 min' }
  ];
  /* These two finished experiences stay visible in the Game Room, but are intentionally
     unavailable while their next content pass is prepared. The lock is enforced at both
     the card and runtime layers, so an old launcher or saved state cannot bypass it. */
  var GEO_LAB_LOCKED = { atlasClaim:true, mapReader:true };
  function geoLabIsLocked(id) { return !!GEO_LAB_LOCKED[id]; }
  /* This is the former Flag Signal mechanic, now deliberately separate from
     the restored Flag Forge card and renamed to avoid two games with one identity. */
  var FLAG_RELAY_GAME = { id:'flagRelay', icon:'flag', tone:'flag', code:'FLAG RELAY', fa:'پرچم‌نگار', en:'Flag Relay', faDesc:'پرچم‌ها را انتخاب کن و پیش از پایان زمان در قارهٔ درست جای‌گذاری کن.', enDesc:'Select flags and place them in their correct continents before time runs out.', skillFa:'پرچم و قاره‌ها', skillEn:'Flags & continents', xp:85, time:'۱ دقیقه', timeEn:'1 min' };
  /* The Game Room hero deliberately exposes this playable Map Reader route.
     The separately retained mapReader library card remains temporarily locked,
     so no UI or restored state can launch a game still labelled TEMP LOCK. */
  var HERO_MAP_READER_GAME = { id:'heroMapReader', icon:'target', tone:'build', code:'WORLD MAP READER', fa:'نقشه‌خوان جهان', en:'World Map Reader', faDesc:'نام کشور را بخوان و آن را مستقیماً روی نقشهٔ واقعی جهان پیدا کن.', enDesc:'Read the country name and find it directly on the real world map.', skillFa:'موقعیت کشورها', skillEn:'Country locations', xp:110, time:'۳ دقیقه', timeEn:'3 min' };
  function geoLabById(id) { return GEO_LAB_GAMES.concat([FLAG_RELAY_GAME,HERO_MAP_READER_GAME]).filter(function (game) { return game.id === id; })[0]; }
  function geoLabBySlot(slot) { return GEO_LAB_GAMES.filter(function (game) { return game.slot === slot; })[0]; }
  /* Exact land-border sectors for Atlas Claim. Each line is a real country-to-country
     land border, and the board renders the corresponding local country outlines. */
  var ATLAS_SECTORS = [
    { id:'caspian', code:'CASPIAN ARC', fa:'کمانِ کاسپین', en:'Caspian Arc', viewBox:'548 102 190 132', countries:['TR','GE','AM','AZ','IR','IQ','TM','AF','PK','SY'], borders:['GE-TR','AM-TR','IR-TR','IQ-TR','SY-TR','AM-GE','AZ-GE','AM-AZ','AM-IR','AZ-IR','IQ-IR','IR-TM','AF-IR','IR-PK','IQ-SY','AF-TM','AF-PK'], player:'IR', rival:['TR','GE'], goal:6, turns:7 },
    { id:'alpine', code:'ALPINE GRID', fa:'شبکهٔ آلپ', en:'Alpine Grid', viewBox:'463 82 142 92', countries:['FR','BE','NL','DE','LU','CH','AT','CZ','PL','IT'], borders:['BE-FR','DE-FR','FR-LU','CH-FR','FR-IT','BE-DE','BE-NL','BE-LU','DE-NL','DE-LU','CH-DE','AT-DE','CZ-DE','DE-PL','CH-LU','AT-CH','CH-IT','AT-CZ','AT-IT','CZ-PL'], player:'CH', rival:['DE'], goal:6, turns:7 }
  ];
  function atlasSector(id) { return ATLAS_SECTORS.filter(function(sector){return sector.id===id;})[0] || ATLAS_SECTORS[0]; }
  function atlasEdge(a,b) { return [a,b].sort().join('-'); }
  function atlasNeighbours(sector,id) { return sector.borders.filter(function(edge){var pair=edge.split('-');return pair[0]===id?pair[1]:pair[1]===id?pair[0]:null;}).map(function(edge){var pair=edge.split('-');return pair[0]===id?pair[1]:pair[0];}); }
  function atlasOwnedCount(session,owner) { return Object.keys(session.claimed||{}).filter(function(id){return session.claimed[id]===owner;}).length; }
  function atlasCandidates(session,sector,owner) { return sector.countries.filter(function(id){return !session.claimed[id] && atlasNeighbours(sector,id).some(function(neighbour){return session.claimed[neighbour]===owner;});}); }
  function geoLabVisual(game) {
    if (game.id === 'atlasClaim') {
      var sector=ATLAS_SECTORS[0],geo=global.COUNTRIES_GEO||{features:[]},shapes=(geo.features||[]).filter(function(feature){return feature&&feature.properties&&sector.countries.indexOf(String(feature.properties.iso).toUpperCase())>=0;}).map(function(feature){var id=String(feature.properties.iso).toUpperCase(),kind=id===sector.player?'mine':sector.rival.indexOf(id)>=0?'rival':atlasNeighbours(sector,id).indexOf(sector.player)>=0?'frontier':'';return '<path class="'+kind+'" d="'+geoLabPath(feature)+'"/>';}).join('');
      return '<div class="cq-visual cq-geolab-visual cq-cover-atlas"><svg class="cq-cover-atlas-map" viewBox="'+sector.viewBox+'" aria-hidden="true">'+shapes+'</svg><b>'+tx('مرزهای واقعی', 'REAL BORDERS')+'</b></div>';
    }
    if (game.id === 'borderCircuit') return '<div class="cq-visual cq-geolab-visual cq-cover-circuit"><svg viewBox="0 0 260 126" aria-hidden="true"><path d="M38 88L86 55 137 78 182 36 222 61M86 55L133 28M137 78L208 99M182 36L222 61"/><path class="live" d="M38 88L86 55 137 78M182 36L222 61"/><circle cx="38" cy="88" r="9"/><circle cx="86" cy="55" r="9"/><circle cx="137" cy="78" r="9"/><circle cx="133" cy="28" r="9"/><circle cx="182" cy="36" r="9"/><circle cx="222" cy="61" r="9"/><circle cx="208" cy="99" r="9"/></svg><b>'+tx('پیوندهای مرزی', 'BORDER LINKS')+'</b></div>';
    if (game.id === 'mapReader') return '<div class="cq-visual cq-geolab-visual cq-cover-reader"><svg viewBox="0 0 260 126" aria-hidden="true"><path d="M19 52l20-17 26 5 10 17-18 12-28-3zM78 31l25-13 23 8 14 19-9 13-22-5-9 14-22-10zM113 69l17 8 8 27-16 12-16-18zM144 42l25-14 30 3 21 15-11 15-24 2-18 18-23-13zM197 82l25 1 15 13-19 12-25-12z"/><path class="reader-route" d="M51 46C85 69 123 37 158 52S198 68 217 90"/><circle cx="158" cy="52" r="8"/><circle cx="217" cy="90" r="8"/></svg><b>'+tx('پیدا کن · نشانه بزن', 'FIND · PINPOINT')+'</b></div>';
    return '<div class="cq-visual cq-geolab-visual cq-cover-signal"><div class="cq-cover-signal-flags"><i class="fa"></i><i class="fb"></i><i class="fc"></i><i class="fd"></i></div><b>60s SIGNAL</b></div>';
  }
  function geoLabStats(id) { var stats = state.geoLabStats || (state.geoLabStats = {}); return stats[id] || (stats[id] = { plays:0, wins:0, best:0 }); }
  function flagForgeCard(adventure, index) {
    var stats=adventureStats(adventure.id),button='<button type="button" class="cq-adventure-play" data-cq-adventure="flagForge">'+ico('play',14)+'<span>'+tx('شروع بازی','Start game')+'</span></button>';
    return '<article class="cq-adventure-card tone-flag cq-restored-flag-forge" style="--cq-card-order:'+index+'">'+adventureVisual('flagForge')+'<div class="cq-adventure-card-copy"><div class="cq-adventure-card-top"><span>'+tx('کارگاه پرچم', 'FLAG FORGE')+'</span></div><h3>'+esc(gameLabel(adventure))+'</h3><p>'+esc(gameDescription(adventure))+'</p></div><div class="cq-adventure-card-meta"><span>'+ico('flag',13)+esc(isFa()?adventure.skillFa:adventure.skillEn)+'</span><span>'+ico('award',13)+'+'+uiNumber(adventure.xp)+' XP</span></div><div class="cq-adventure-card-footer"><span class="cq-adventure-status">'+(stats.done?ico('circleCheck',13)+tx('تکمیل‌شده','Completed'):ico('sparkles',13)+tx('نسخهٔ اصلی','Original game'))+'</span>'+button+'</div></article>';
  }
  function flagRelayCard() {
    var game=FLAG_RELAY_GAME,stats=geoLabStats(game.id);
    return '<article class="cq-flag-relay-card tone-flag"><div class="cq-flag-relay-visual">'+geoLabVisual(game)+'</div><div class="cq-flag-relay-copy"><div class="cq-adventure-card-top"><span>'+tx('آزمایشگاه پرچم · حالت تازه', 'FLAG LAB · NEW MODE')+'</span><b>60s</b></div><h3>'+esc(isFa()?game.fa:game.en)+'</h3><p>'+esc(isFa()?game.faDesc:game.enDesc)+'</p><div class="cq-flag-relay-meta"><span>'+ico('timer',13)+' '+esc(isFa()?game.time:game.timeEn)+'</span><span>'+ico('award',13)+' +'+uiNumber(game.xp)+' XP</span>'+(stats.wins?'<span>'+ico('trophy',13)+' '+uiNumber(stats.wins)+'</span>':'')+'</div><button type="button" class="cq-room-primary" data-cq-geo="start" data-cq-geo-game="flagRelay">'+ico('play',15)+'<span>'+tx('شروع پرچم‌نگار','Start Flag Relay')+'</span></button></div></article>';
  }
  function geoLabCard(adventure, index) {
    var game = geoLabBySlot(adventure.id), stats, button, status, title, desc, skill, code, locked;
    if (game) {
      stats = geoLabStats(game.id); title = isFa() ? game.fa : game.en; skill = isFa() ? game.skillFa : game.skillEn; code = tx(title, game.code); locked = geoLabIsLocked(game.id); desc = locked ? (game.id === 'mapReader' ? tx('مسیر بازی و نقشهٔ واقعی آن در حال آماده‌سازی برای بازگشت هستند.','Its game route and real map are being prepared for return.') : tx('این چالش فعلاً قفل است و در حال آماده‌سازی برای بازگشت است.','This challenge is temporarily locked while it is prepared to return.')) : (isFa() ? game.faDesc : game.enDesc);
      button = locked
        ? '<button type="button" class="cq-adventure-lock"'+(game.id === 'mapReader' ? ' data-cq-map-reader-lock' : '')+' disabled>'+ico('lock',14)+'<span>'+tx('قفل موقت','TEMP LOCK')+'</span></button>'
        : '<button type="button" class="cq-adventure-play" data-cq-geo="start" data-cq-geo-game="'+game.id+'">'+ico('play',14)+'<span>'+tx('شروع بازی','Play')+'</span></button>';
      status = locked ? ico('clock',13)+tx('در صف بازگشت','Queued for return') : (stats.wins ? ico('circleCheck',13)+tx(uiNumber(stats.wins)+' دور کامل',''+stats.wins+' wins') : ico('sparkles',13)+tx('بازی تازه','New challenge'));
      return '<article class="cq-adventure-card tone-'+game.tone+' cq-geolab-card '+(locked?'cq-geolab-locked':'')+'" style="--cq-card-order:'+index+'">'+geoLabVisual(game)+'<div class="cq-adventure-card-copy"><div class="cq-adventure-card-top"><span>'+code+'</span></div><h3>'+esc(title)+'</h3><p>'+esc(desc)+'</p></div><div class="cq-adventure-card-meta"><span>'+ico(game.icon,13)+esc(skill)+'</span><span>'+ico('award',13)+'+'+uiNumber(game.xp)+' XP</span></div><div class="cq-adventure-card-footer"><span class="cq-adventure-status">'+status+'</span>'+button+'</div>'+(locked?'<div class="cq-adventure-lock-wash"></div>':'')+'</article>';
    }
    return '<article class="cq-adventure-card tone-'+adventure.tone+' cq-geolab-card cq-geolab-queued '+(adventure.id==='builder'?'cq-map-builder-card':'cq-queued-'+adventure.id)+'" style="--cq-card-order:'+index+'">'+adventureVisual(adventure.id)+'<div class="cq-adventure-card-copy"><div class="cq-adventure-card-top"><span>'+esc(tx(gameLabel(adventure), adventure.title))+'</span></div><h3>'+esc(gameLabel(adventure))+'</h3><p>'+esc(gameDescription(adventure))+'</p></div><div class="cq-adventure-card-meta"><span>'+ico(adventure.icon,13)+esc(isFa()?adventure.skillFa:adventure.skillEn)+'</span><span>'+ico('layers',13)+tx('برای بازگشت آماده می‌شود','Preparing its return')+'</span></div><div class="cq-adventure-card-footer"><span class="cq-adventure-status">'+ico('clock',13)+tx('در صف بازگشت','Queued for return')+'</span><button type="button" class="cq-adventure-lock" disabled>'+ico('lock',14)+'<span>'+tx('قفل موقت','TEMP LOCK')+'</span></button></div><div class="cq-adventure-lock-wash"></div></article>';
  }
  function geoLabStopClock() { if (geoLabTimer) { global.clearInterval(geoLabTimer); geoLabTimer = null; } }
  function geoLabRemaining(session) { return Math.max(0, Math.ceil(((+session.deadline || Date.now()) - Date.now()) / 1000)); }
  function geoLabTimeText(seconds) { return String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0'); }
  function geoLabStartFlagClock() {
    geoLabStopClock(); var session=state&&state.geoLab; if(!session||session.id!=='flagRelay'||session.done)return;
    geoLabTimer=global.setInterval(function(){ var live=state&&state.geoLab;if(!live||live!==session||live.done||state.view!=='geoLab'){geoLabStopClock();return;}var left=geoLabRemaining(live),readout=$('#cqFlagTimer',root);if(readout)readout.textContent=geoLabTimeText(left);if(!left){geoLabFinish(live,false);geoLabStopClock();render();}},250);
    if(geoLabTimer&&typeof geoLabTimer.unref==='function')geoLabTimer.unref();
  }
  function geoLabFinish(session, won) { if (session.done) return; session.done = true; session.won = !!won; geoLabStopClock(); var stats=geoLabStats(session.id);stats.plays++;if(won)stats.wins++;stats.best=Math.max(+stats.best||0,+session.score||0); save(); }
  function geoLabRandomTargets() { var options=['IR','BR','DE','JP','ZA','CA','ID','MX','EG','AU','TR','AR'].slice(), picked=[]; for(var i=options.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)); var t=options[i]; options[i]=options[j]; options[j]=t;} for(var k=0;k<5;k++) picked.push(options[k]); return picked; }
  function startGeoLab(id) {
    var meta=geoLabById(id); if(!meta)return;
    if(geoLabIsLocked(id)){notify(tx('این چالش فعلاً قفل است.','This challenge is temporarily locked.'),'gold');return;}
    var session={id:id,score:0,errors:0,started:Date.now(),done:false};
    if(id==='atlasClaim'){var atlas=ATLAS_SECTORS[(Math.floor(Math.random()*ATLAS_SECTORS.length)+(geoLabStats('atlasClaim').plays||0))%ATLAS_SECTORS.length];session.sector=atlas.id;session.claimed={};session.claimed[atlas.player]='p';atlas.rival.forEach(function(country){session.claimed[country]='r';});session.turn=0;}
    if(id==='borderCircuit'){session.nodes={FR:[190,210],DE:[380,115],ES:[90,305],IT:[420,300],CH:[310,235],AT:[500,200],BE:[190,90],NL:[300,55]};session.labels={FR:[124,174],DE:[402,72],ES:[77,347],IT:[470,341],CH:[304,282],AT:[572,160],BE:[126,40],NL:[360,20]};session.expected=['DE-FR','ES-FR','FR-IT','AT-DE','DE-NL','BE-DE','CH-DE','CH-IT'];session.links=[];session.selected=null;}
    if(id==='flagRelay'){session.flags=[['IR','asia'],['DE','europe'],['ZA','africa'],['BR','americas'],['AU','oceania']];session.selected=null;session.placed={};session.timeLimit=60;session.deadline=Date.now()+60000;}
    if(id==='mapReader'||id==='heroMapReader'){session.targets=geoLabRandomTargets();session.round=0;session.lastWrong=null;}
    geoLabStopClock();state.geoLab=session;state.view='geoLab';save();render();if(id==='flagRelay')geoLabStartFlagClock();window.scrollTo(0,0);
  }
  function geoLabTitle(meta) { return isFa()?meta.fa:meta.en; }
  function geoLabBack() { geoLabStopClock();state.geoLab=null;state.view='games';save();render();window.scrollTo(0,0); }
  function geoLabResult(meta, session) { return '<div class="cq-geolab-result '+(session.won?'win':'loss')+'">'+ico(session.won?'circleCheck':'circleX',23)+'<div><small>'+tx('نتیجهٔ دور','ROUND RESULT')+'</small><b>'+tx(session.won?'آفرین، مرحله را کامل کردی!':'این دور به پایان رسید.',''+(session.won?'Challenge complete!':'Round complete.'))+'</b><span>'+tx('امتیاز ','Score ')+uiNumber(session.score||0)+' · '+tx('خطاها ','Errors ')+uiNumber(session.errors||0)+'</span></div><button data-cq-geo="restart" data-cq-geo-game="'+meta.id+'">'+ico('rotateCcw',15)+tx('دوباره','Play again')+'</button></div>'; }
  function geoLabShell(meta, session, body) { var pageMode=meta&&meta.id==='flagRelay'?' cq-geolab-page--flag-relay':''; return roomHeader()+'<main class="cq-room-page cq-geolab-page'+pageMode+'"><button type="button" class="cq-room-back" data-cq-geo="exit">'+ico('arrowRight',15)+'<span>'+tx('بازگشت به بازی‌ها','Back to games')+'</span></button><section class="cq-geolab-head tone-'+meta.tone+'"><div><div class="cq-room-kicker"><span></span>'+tx(geoLabTitle(meta), meta.code)+'</div><h1>'+esc(geoLabTitle(meta))+'</h1><p>'+esc(isFa()?meta.faDesc:meta.enDesc)+'</p></div><div class="cq-geolab-score"><span>'+ico('target',16)+tx('امتیاز','SCORE')+'</span><b>'+uiNumber(session.score||0)+'</b><small>'+ico('circleX',12)+uiNumber(session.errors||0)+' '+tx('خطا','errors')+'</small></div></section>'+body+'</main>'+roomOverlays(); }

  function geoLabTerritory(meta, session) {
    var sector=atlasSector(session.sector),you=atlasOwnedCount(session,'p'),rival=atlasOwnedCount(session,'r'),frontier=atlasCandidates(session,sector,'p'),geo=global.COUNTRIES_GEO||{features:[]};
    var shapes=(geo.features||[]).filter(function(feature){return feature&&feature.properties&&sector.countries.indexOf(String(feature.properties.iso).toUpperCase())>=0;}).map(function(feature){var id=String(feature.properties.iso).toUpperCase(),owner=session.claimed[id]||'',can=frontier.indexOf(id)>=0;return '<path tabindex="0" role="button" aria-label="'+esc(countryName(id))+'" class="cq-atlas-country '+(owner==='p'?'mine':owner==='r'?'rival':can?'frontier':'')+'" d="'+geoLabPath(feature)+'" data-cq-geo="territory" data-cq-country="'+id+'"><title>'+esc(countryName(id))+'</title></path>';}).join('');
    return geoLabShell(meta,session,'<section class="cq-geolab-layout cq-territory-layout cq-atlas-layout"><aside class="cq-geolab-brief"><span class="cq-lab-icon">'+ico('map',24)+'</span><div class="cq-atlas-sector"><small>'+tx('بخش نقشه', sector.code)+'</small><b>'+esc(isFa()?sector.fa:sector.en)+'</b></div><h2>'+tx('کشورها را با مرز واقعی بگیر.','Claim countries through real borders.')+'</h2><p>'+tx('فقط کشورهایی را می‌توانی بگیری که با قلمرو آبی مرز زمینی مشترک دارند. نقشه و همهٔ اتصال‌ها از مرزهای واقعی همین منطقه ساخته شده‌اند.','You may claim only countries sharing a real land border with blue territory. The map and every connection use this region’s real borders.')+'</p><div class="cq-territory-stats"><span><i class="mine"></i>'+tx('تو','YOU')+'<b>'+uiNumber(you)+'</b></span><span><i class="rival"></i>'+tx('رقیب','RIVAL')+'<b>'+uiNumber(rival)+'</b></span></div><div class="cq-geolab-tip">'+ico('mousePointer2',15)+tx('روی کشورِ نورانیِ هم‌مرز بزن.','Select a highlighted neighbouring country.')+'</div></aside><div class="cq-atlas-board"><div class="cq-territory-board-top"><span>'+tx('نوبت ','TURN ')+uiNumber((session.turn||0)+1)+' / '+uiNumber(sector.turns)+'</span><b>'+tx('بخش نقشه', sector.code)+'</b></div><svg class="cq-atlas-map" viewBox="'+sector.viewBox+'" aria-label="'+esc(isFa()?sector.fa:sector.en)+' real country border map">'+shapes+'</svg><div class="cq-atlas-legend"><span><i class="mine"></i>'+tx('قلمرو تو','Your territory')+'</span><span><i class="rival"></i>'+tx('رقیب','Rival')+'</span><span><i class="frontier"></i>'+tx('مرز قابل‌گرفتن','Claimable border')+'</span></div></div></section>'+(session.done?geoLabResult(meta,session):''));
  }
  function geoLabBorder(meta, session) {
    var edges=session.expected, links=session.links||[], nodes=session.nodes, labels=session.labels||{};
    var nodeMarkup=Object.keys(nodes).map(function(id){
      var p=nodes[id],label=labels[id]||[p[0],p[1]+48],chosen=session.selected===id,name=esc(countryName(id));
      return '<g class="cq-circuit-node '+(chosen?'selected':'')+'" data-cq-geo="borderNode" data-cq-node="'+id+'" tabindex="0" role="button" aria-label="'+name+'"><g class="cq-circuit-label"><line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+label[0]+'" y2="'+label[1]+'"/><rect x="'+(label[0]-43)+'" y="'+(label[1]-10)+'" width="86" height="20" rx="7"/><text x="'+label[0]+'" y="'+(label[1]+3)+'">'+name+'</text></g><circle cx="'+p[0]+'" cy="'+p[1]+'" r="23"/><text class="cq-circuit-iso" x="'+p[0]+'" y="'+(p[1]+4)+'">'+id+'</text></g>';
    }).join('');
    var lines=links.map(function(edge){var a=edge.split('-'),pa=nodes[a[0]],pb=nodes[a[1]];return '<line class="cq-circuit-line" x1="'+pa[0]+'" y1="'+pa[1]+'" x2="'+pb[0]+'" y2="'+pb[1]+'"/>';}).join('');
    return geoLabShell(meta,session,'<section class="cq-geolab-layout cq-circuit-layout"><aside class="cq-geolab-brief"><span class="cq-lab-icon">'+ico('link',24)+'</span><h2>'+tx('همسایه‌ها را به هم وصل کن.','Connect neighbouring countries.')+'</h2><p>'+tx('دو کشور را پشت‌سرهم انتخاب کن. فقط اتصال‌های مرزی واقعی در شبکه ثبت می‌شوند.','Select two countries in sequence. Only real land-border links are recorded.')+'</p><div class="cq-circuit-progress"><b>'+uiNumber(links.length)+' / '+uiNumber(edges.length)+'</b><span>'+tx('اتصال صحیح','VALID LINKS')+'</span></div><div class="cq-geolab-tip">'+ico('mousePointer2',15)+tx(session.selected?'حالا همسایهٔ آن را انتخاب کن.':'اولین کشور را انتخاب کن.',''+(session.selected?'Now choose its neighbour.':'Choose the first country.'))+'</div></aside><div class="cq-circuit-board"><svg viewBox="0 0 650 390"><rect x="8" y="8" width="634" height="374" rx="24"/>'+lines+nodeMarkup+'</svg></div></section>'+(session.done?geoLabResult(meta,session):''));
  }
  function geoLabFlag(meta, session) {
    var labels={asia:tx('آسیا','Asia'),europe:tx('اروپا','Europe'),africa:tx('آفریقا','Africa'),americas:tx('آمریکاها','Americas'),oceania:tx('اقیانوسیه','Oceania')}, placed=session.placed||{}, left=session.flags.filter(function(f){return !placed[f[0]];}), selected=session.selected;
    var flags=left.map(function(f){return '<button type="button" aria-label="'+esc(tx('یک پرچم برای دسته‌بندی','Flag to classify'))+'" class="cq-flag-signal '+(selected===f[0]?'selected':'')+'" data-cq-geo="flagPick" data-cq-flag="'+f[0]+'">'+flag(f[0],'cq-lab-flag')+'</button>';}).join('');
    var zones=Object.keys(labels).map(function(group){var members=session.flags.filter(function(f){return placed[f[0]]===group;});return '<button type="button" class="cq-flag-zone '+(selected?'ready':'')+'" data-cq-geo="flagZone" data-cq-zone="'+group+'"><small>'+esc(labels[group])+'</small><div>'+members.map(function(f){return flag(f[0],'cq-lab-zone-flag');}).join('')+'</div></button>';}).join('');
    var leftTime=geoLabRemaining(session);return geoLabShell(meta,session,'<section class="cq-geolab-layout cq-flag-layout"><aside class="cq-geolab-brief"><span class="cq-lab-icon">'+ico('flag',24)+'</span><h2>'+tx('پرچم را به قاره برسان.','Route every flag to its continent.')+'</h2><p>'+tx('یک پرچم از نوار پایین بردار، سپس قارهٔ درست را انتخاب کن.','Pick a flag from the rail, then choose its correct continent.')+'</p><div class="cq-circuit-progress"><b>'+uiNumber(Object.keys(placed).length)+' / '+uiNumber(session.flags.length)+'</b><span>'+tx('پرچم مرتب‌شده','FLAGS SORTED')+'</span></div><div class="cq-signal-timer">'+ico('timer',16)+'<div><small>'+tx('زمان باقی‌مانده','TIME LEFT')+'</small><b id="cqFlagTimer">'+geoLabTimeText(leftTime)+'</b></div></div></aside><div class="cq-flag-board"><div class="cq-flag-zones">'+zones+'</div><div class="cq-flag-rail"><small>'+tx('پرچم‌ها','FLAG RAIL')+'</small><div>'+flags+'</div></div></div></section>'+(session.done?geoLabResult(meta,session):''));
  }
  function geoLabPath(feature) { var geometry=feature&&feature.geometry,polys=geometry?(geometry.type==='Polygon'?[geometry.coordinates]:(geometry.coordinates||[])):[];return polys.map(function(poly){return (poly||[]).map(function(ring){return 'M'+(ring||[]).map(function(pt){return (((+pt[0]+180)/360*1000).toFixed(1))+','+((90-(+pt[1]))/180*500).toFixed(1);}).join('L')+'Z';}).join('');}).join(''); }
  function geoLabMap(meta, session) {
    if(session.done)return geoLabShell(meta,session,'<section class="cq-reader-shell cq-reader-complete"><div class="cq-reader-brief"><div><small>'+tx('نقشه‌خوان کامل شد', 'MAP READER COMPLETE')+'</small><h2>'+tx('پنج موقعیت ثبت شد.','Five pinpoints registered.')+'</h2><p>'+tx('کشورها را بدون راهنمای رنگی، مستقیماً روی نقشهٔ واقعی جهان پیدا کردی.','You found the countries directly on the real world map without colour hints.')+'</p></div></div>'+geoLabResult(meta,session)+'</section>');
    var target=session.targets[session.round], geo=global.COUNTRIES_GEO||{features:[]}, paths=(geo.features||[]).map(function(feature){var iso=feature&&feature.properties&&feature.properties.iso;if(!iso)return '';return '<path tabindex="0" role="button" aria-label="'+esc(countryName(String(iso).toUpperCase()))+'" class="cq-reader-country" d="'+geoLabPath(feature)+'" data-cq-geo="atlasPick" data-cq-country="'+esc(String(iso).toUpperCase())+'"/>';}).join('');
    return geoLabShell(meta,session,'<section class="cq-reader-shell"><div class="cq-reader-brief"><div><small>'+tx('کشور هدف','FIND THIS COUNTRY')+'</small><h2>'+esc(countryName(target))+'</h2><p>'+tx('مستقیماً روی شکل کشور در نقشه بزن؛ پاسخ درست به رنگ طلایی ثبت می‌شود.','Click the country shape directly on the map. A correct answer is registered in gold.')+'</p></div><div><b>'+uiNumber((session.round||0)+1)+' / '+uiNumber(session.targets.length)+'</b><span>'+tx('موقعیت‌یابی','PINPOINTS')+'</span></div></div><div class="cq-reader-map"><svg viewBox="0 0 1000 500" aria-label="World map country selection">'+paths+'</svg></div></section>');
  }
  function renderGeoLab() { var session=state.geoLab,meta=session&&geoLabById(session.id);if(!session||!meta||geoLabIsLocked(session.id)){state.geoLab=null;state.view='games';save();return renderGames();}if(meta.id==='atlasClaim')return geoLabTerritory(meta,session);if(meta.id==='borderCircuit')return geoLabBorder(meta,session);if(meta.id==='flagRelay')return geoLabFlag(meta,session);return geoLabMap(meta,session); }
  function geoLabAction(action,target) {
    var session=state.geoLab,meta=session&&geoLabById(session.id);if(action==='start'){startGeoLab(target.dataset.cqGeoGame);return;}if(action==='exit'){geoLabBack();return;}if(action==='restart'){startGeoLab(target.dataset.cqGeoGame);return;}if(!session||!meta||session.done)return;
    if(action==='territory'){var country=target.dataset.cqCountry,sector=atlasSector(session.sector),claimable=atlasCandidates(session,sector,'p');if(session.claimed[country]||claimable.indexOf(country)<0){notify(tx('فقط کشوری را بگیر که با قلمرو تو مرز زمینی واقعی دارد.','Claim a country only when it shares a real land border with your territory.'),'gold');return;}session.claimed[country]='p';session.turn++;session.score+=25;var ai=atlasCandidates(session,sector,'r'),protectedFrontier=atlasCandidates(session,sector,'p'),safeAi=ai.filter(function(id){return protectedFrontier.indexOf(id)<0;});if(safeAi.length)ai=safeAi;if(ai.length)session.claimed[ai[(session.turn*3)%ai.length]]='r';if(atlasOwnedCount(session,'p')>=sector.goal)geoLabFinish(session,true);else if(session.turn>=sector.turns)geoLabFinish(session,atlasOwnedCount(session,'p')>atlasOwnedCount(session,'r'));save();render();return;}
    if(action==='borderNode'){var node=target.dataset.cqNode;if(!session.selected){session.selected=node;save();render();return;}if(session.selected===node){session.selected=null;save();render();return;}var edge=[session.selected,node].sort().join('-'),valid=session.expected.indexOf(edge)>=0;if(valid&&session.links.indexOf(edge)<0){session.links.push(edge);session.score+=25;if(session.links.length===session.expected.length)geoLabFinish(session,true);}else if(!valid){session.errors++;notify(tx('این دو کشور مرز زمینی مشترک ندارند.','These countries do not share a land border.'),'gold');}session.selected=null;save();render();return;}
    if(action==='flagPick'){session.selected=target.dataset.cqFlag;save();render();return;}
    if(action==='flagZone'){var picked=session.selected;if(!picked){notify(tx('اول یک پرچم انتخاب کن.','Pick a flag first.'),'gold');return;}var row=session.flags.filter(function(f){return f[0]===picked;})[0];if(row[1]===target.dataset.cqZone){session.placed[picked]=row[1];session.selected=null;session.score+=20;if(Object.keys(session.placed).length===session.flags.length)geoLabFinish(session,true);}else{session.errors++;notify(tx('این پرچم به آن قاره تعلق ندارد.','That flag belongs to another continent.'),'gold');}save();render();return;}
    if(action==='atlasPick'){var targetId=session.targets[session.round],guess=target.dataset.cqCountry;if(guess===targetId){session.score+=30;session.round++;if(session.round>=session.targets.length)geoLabFinish(session,true);}else{session.errors++;session.lastWrong=guess;notify(tx('دوباره روی نقشه جست‌وجو کن.','Search the map again.'),'gold');}save();render();}
  }

  function miniCard(game, index) {
    var stat = nativeGameStats(game.id), rounds = Math.min(10, +stat.rounds || 0), pct = Math.round(rounds / 10 * 100), best = +stat.best || 0;
    return '<article class="cq-room-game-card tone-' + game.tone + ' cq-mini-card" style="--cq-card-order:' + index + '"><div class="cq-room-card-head"><span class="cq-room-game-icon">' + ico(game.icon, 23) + '</span><span class="cq-room-difficulty">' + esc(isFa() ? game.difficulty : game.difficultyEn) + '</span></div><div class="cq-room-card-copy"><h3>' + esc(isFa() ? game.fa : game.en) + '</h3><p>' + esc(isFa() ? game.faDesc : game.enDesc) + '</p></div><div class="cq-room-meta"><span>' + ico('timer', 13) + esc(isFa() ? game.time : game.timeEn) + '</span><span>' + ico('award', 13) + '+' + uiNumber(game.xp) + ' XP</span></div><div class="cq-room-progress"><div><span>' + tx('پیشرفت', 'Progress') + '</span><b>' + uiNumber(rounds) + ' / ' + uiNumber(10) + '</b></div><i><em style="width:' + pct + '%"></em></i></div><div class="cq-room-card-foot">' + (best ? '<span class="cq-room-best">' + ico('trophy', 13) + tx('بهترین ', 'Best ') + uiNumber(best) + '</span>' : '<span class="cq-room-first">' + ico('sparkles', 13) + tx('تمرین کوتاه', 'Quick practice') + '</span>') + '<button type="button" class="cq-room-play" data-cq-play="' + game.id + '">' + ico('play', 14) + '<span>' + tx('بازی کن', 'Play') + '</span></button></div></article>';
  }
  function renderGames() {
    var level = levelInfo(), progress = academyProgress(), active = GEO_LAB_GAMES.length + 2 - Object.keys(GEO_LAB_LOCKED).length;
    return roomHeader() + '<main class="cq-room-page"><section class="cq-room-hero cq-academy-hero cq-geolab-hero"><div class="cq-room-hero-copy"><h1 class="cq-geolab-hero-title"><span>'+tx('با نقشه بازی&nbsp;کن،','Play the map.')+'</span><span>'+tx('جهان را کشف&nbsp;کن.','Discover the world.')+'</span></h1><p>' + tx('مجموعهٔ تازهٔ بازی‌های نقشه، پرچم، قلمرو و همسایگی آماده است. هر چالش با واکنش مستقیم روی نقشه یا دسته‌بندی فعال پیش می‌رود.', 'A new suite of map, flag, territory, and neighbour challenges is ready. Every challenge uses direct map interaction or active classification.') + '</p><div class="cq-room-hero-actions"><button type="button" class="cq-room-primary" data-cq-geo="start" data-cq-geo-game="heroMapReader">' + ico('play', 16) + '<span>' + tx('شروع نقشه‌خوان جهان', 'Start World Map Reader') + '</span></button><a href="#cqAdventureLibrary" class="cq-room-secondary">' + ico('layers', 16) + '<span>' + tx('دیدن آزمایشگاه بازی‌ها', 'Explore game lab') + '</span></a></div><div class="cq-room-hero-stats"><span>' + ico('award', 15) + '<b>' + uiNumber(progress.points) + '</b> XP</span><span>' + ico('trendingUp', 15) + '<b>' + tx('سطح ', 'Level ') + uiNumber(level.level) + '</b> ' + esc(level.name) + '</span><span>' + ico('layers', 15) + '<b>' + uiNumber(active) + ' / ۱۰</b> ' + tx('چالش فعال', 'active challenges') + '</span></div></div><div class="cq-room-hero-art">' + roomMapVisual() + '</div></section>' +
      '<section class="cq-room-section-block"><div class="cq-room-section-title"><div><span>'+tx('۰۱ / بازی برجستهٔ جغرافیا', '01 / FEATURED GEO GAME')+'</span><h2>' + tx('نقشه‌خوان جهان', 'World Map Reader') + '</h2></div><p>' + tx('نقشه‌خوان جهان آمادهٔ بازی است؛ کشور را روی نقشهٔ واقعی جهان پیدا کن.', 'World Map Reader is ready to play: find each country on the real world map.') + '</p></div><article class="cq-room-featured cq-featured-expedition cq-geolab-featured"><div class="cq-featured-copy"><span class="cq-featured-icon">' + ico('target', 26) + '</span><h2>' + tx('کشور را مستقیم روی نقشه پیدا کن.', 'Find the country directly on the map.') + '</h2><p>' + tx('پنج کشور را پشت سر هم روی نقشهٔ واقعی نشانه بگیر؛ هر پاسخ درست امتیاز دارد.', 'Pinpoint five countries in a row on the real world map. Every correct pick scores.') + '</p><div class="cq-featured-tags"><span>' + ico('map', 14) + tx('نقشهٔ واقعی جهان', 'Real world map') + '</span><span>' + ico('target', 14) + tx('پنج موقعیت', 'Five pinpoints') + '</span><span>' + ico('award', 14) + '+110 XP</span></div><button type="button" class="cq-room-primary cq-map-reader-lock" data-cq-featured-map-reader-lock disabled>'+ico('lock',16)+'<span>'+tx('قفل موقت','TEMP LOCK')+'</span></button></div><div class="cq-featured-art"><div class="cq-featured-grid"></div><svg viewBox="0 0 520 300" aria-hidden="true"><path class="cq-featured-route" d="M56 218 C122 140 183 194 248 129 S383 78 468 122"/><circle cx="56" cy="218" r="10"/><circle cx="248" cy="129" r="10"/><circle cx="468" cy="122" r="10"/></svg><div class="cq-featured-pin pin-one">' + ico('mapPin', 19) + '</div><div class="cq-featured-pin pin-two">' + ico('target', 18) + '</div><div class="cq-featured-signal">' + ico('globe', 18) + '<span>'+tx('اطلس زنده', 'LIVE ATLAS')+'</span></div></div></article></section>' +
      wfSection() +
      '<section id="cqAdventureLibrary" class="cq-room-section-block cq-room-all-games"><div class="cq-room-section-title"><div><span>'+tx('۰۳ / آزمایشگاه جغرافیا', '03 / GEOGRAPHY LAB')+'</span><h2>' + tx('بازی‌های جغرافیا', 'Geography Games') + '</h2></div><p>' + tx('مدار مرزها فعال است و کارگاه پرچمِ محبوب بازگشته است. گسترش اطلس و موقعیت‌یاب جهان فعلاً قفل‌اند؛ کاورهای باقی‌مانده نیز حفظ شده‌اند و در موج بعدی با بازی‌های تازهٔ جغرافیا جایگزین می‌شوند.', 'Border Circuit is live and the popular Flag Forge has returned. Atlas Claim and World Locator are temporarily locked; the remaining covers are retained for the next geography release wave.') + '</p></div><div class="cq-adventure-grid">' + ADVENTURES.map(adventureCard).join('') + '</div></section>' +
      '<section id="cqFlagRelay" class="cq-room-section-block cq-flag-relay-section"><div class="cq-room-section-title"><div><span>'+tx('۰۴ / آزمایشگاه پرچم · حالت تازه', '04 / FLAG LAB · NEW MODE')+'</span><h2>' + tx('پرچم‌نگار', 'Flag Relay') + '</h2></div><p>' + tx('نسخهٔ تازهٔ بازی پرچم اکنون بخش و نام مستقل دارد؛ پرچم را ببین، انتخاب کن و پیش از پایان زمان به قارهٔ درست برسان.', 'The new flag mechanic has its own section and name: identify the flag, select it, and route it to the right continent before time ends.') + '</p></div>' + flagRelayCard() + '</section>' +
      '<section class="cq-room-section-block cq-mini-section"><div class="cq-room-section-title"><div><span>'+tx('۰۵ / بازی‌های کوتاه', '05 / MINI GAMES')+'</span><h2>' + tx('بازی‌های کوتاه آکادمی', 'Academy Mini Games') + '</h2></div><p>' + tx('بازی‌های اصلی Academy همچنان در دسترس‌اند؛ امتیاز، ستاره و رکورد آن‌ها با حساب فعلی شما مشترک است.', 'The original Academy games remain available, with shared points, stars, and records in your current account.') + '</p></div><div class="cq-room-game-grid cq-mini-game-grid">' + MINI_GAMES.map(miniCard).join('') + '</div></section>' + pulseCard() + '</main>' + roomOverlays();
  }

  /* World Pulse is an original daily country-distance game. It uses the
     Academy's real country outlines and capital data; no external API is needed. */
  var pulseCache = null, pulseDrawHandle = null;
  function pulseHash(value) { var h=2166136261,i; for(i=0;i<value.length;i++){h^=value.charCodeAt(i);h=Math.imul(h,16777619);} return h>>>0; }
  function pulseGeoPool() {
    if (pulseCache) return pulseCache;
    var featureByIso = {}, geo = global.COUNTRIES_GEO || { features: [] };
    (geo.features || []).forEach(function (feature) {
      var iso = feature && feature.properties && feature.properties.iso;
      if (iso) featureByIso[String(iso).toUpperCase()] = feature;
    });
    function largestRing(feature) {
      var geometry = feature && feature.geometry, polys = [], best = null, size = 0;
      if (!geometry) return null;
      polys = geometry.type === 'Polygon' ? [geometry.coordinates] : (geometry.coordinates || []);
      polys.forEach(function (poly) { var ring = poly && poly[0]; if (ring && ring.length > size) { best = ring; size = ring.length; } });
      return best;
    }
    /* Area-weighted centroid of the largest outline. Longitudes are unwrapped
       first so countries on the date line receive a sensible central point. */
    function centroid(ring) {
      var unwrapped = [], last, i, point, next, cross, twiceArea = 0, x = 0, y = 0;
      if (!ring || ring.length < 3) return { lon: 0, lat: 0 };
      ring.forEach(function (raw, index) {
        var lon = +raw[0], lat = +raw[1];
        if (index) { while (lon - last > 180) lon -= 360; while (lon - last < -180) lon += 360; }
        unwrapped.push([lon, lat]); last = lon;
      });
      for (i = 0; i < unwrapped.length - 1; i++) {
        point = unwrapped[i]; next = unwrapped[i + 1]; cross = point[0] * next[1] - next[0] * point[1];
        twiceArea += cross; x += (point[0] + next[0]) * cross; y += (point[1] + next[1]) * cross;
      }
      if (Math.abs(twiceArea) < .000001) { x = 0; y = 0; unwrapped.forEach(function (p) { x += p[0]; y += p[1]; }); return { lon: ((x / unwrapped.length + 540) % 360) - 180, lat: y / unwrapped.length }; }
      return { lon: ((x / (3 * twiceArea) + 540) % 360) - 180, lat: y / (3 * twiceArea) };
    }
    pulseCache = items.filter(function (item) { return item.g !== 'territories' && featureByIso[item.id]; }).map(function (item) {
      var feature = featureByIso[item.id], center = centroid(largestRing(feature));
      return { id: item.id, item: item, feature: feature, lon: center.lon, lat: center.lat };
    });
    return pulseCache;
  }
  function pulseEntry(id) { return pulseGeoPool().filter(function(entry){return entry.id===id;})[0]; }
  function pulseName(entry) { return entry ? (isFa()?entry.item.c[1]:entry.item.c[0]) : ''; }
  function pulseHaversine(a,b) { var toRad=Math.PI/180,lat1=a.lat*toRad,lat2=b.lat*toRad,dLat=(b.lat-a.lat)*toRad,dLon=(b.lon-a.lon)*toRad,h=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)*Math.sin(dLon/2);return Math.round(6371*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h))); }
  function pulseBearing(a,b) { var r=Math.PI/180,dy=Math.sin((b.lon-a.lon)*r)*Math.cos(b.lat*r),dx=Math.cos(a.lat*r)*Math.sin(b.lat*r)-Math.sin(a.lat*r)*Math.cos(b.lat*r)*Math.cos((b.lon-a.lon)*r),angle=(Math.atan2(dy,dx)/r+360)%360, dirs=isFa()?['شمال','شمال‌شرقی','شرق','جنوب‌شرقی','جنوب','جنوب‌غربی','غرب','شمال‌غربی']:['N','NE','E','SE','S','SW','W','NW'];return dirs[Math.round(angle/45)%8]; }
  function pulseTier(distance) { if(distance===0)return {key:'exact',color:'#39dfa4',fa:'درست!',en:'Correct!'};if(distance<750)return {key:'near',color:'#f05264',fa:'بسیار نزدیک / همسایه',en:'Very close / neighbour'};if(distance<3000)return {key:'warm',color:'#f59e0b',fa:'نزدیک',en:'Close'};if(distance<7500)return {key:'mild',color:'#f5cc5d',fa:'در حال نزدیک‌شدن',en:'Getting warmer'};if(distance<15000)return {key:'cool',color:'#5d9fea',fa:'دور',en:'Far'};return {key:'cold',color:'#b4c2d6',fa:'بسیار دور',en:'Very far'}; }
  function pulseNormal(value) { return String(value||'').toLowerCase().replace(/[\u064a\u0649]/g,'ی').replace(/\u0643/g,'ک').replace(/[\s\-_.']/g,''); }
  function pulseAliases(entry) { var item=entry.item,a=[entry.id,item.c&&item.c[0],item.c&&item.c[1]];if(entry.id==='US')a.push('usa','unitedstates','آمریکا');if(entry.id==='GB')a.push('uk','britain','england','بریتانیا');if(entry.id==='NL')a.push('holland','هلند');if(entry.id==='KR')a.push('southkorea','کره');if(entry.id==='RU')a.push('russia','روسیه');return a.map(pulseNormal); }
  function pulseFind(query) { var q=pulseNormal(query);if(!q)return [];return pulseGeoPool().filter(function(entry){return pulseAliases(entry).some(function(name){return name.indexOf(q)>=0;});}).slice(0,7); }
  function pulseGame() { return state&&state.globeGame; }
  function pulseFocusZoom(entry) {
    var geometry = entry && entry.feature && entry.feature.geometry, polys, minLat = 90, maxLat = -90, maxLon = 0;
    if (!geometry) return 1.7;
    polys = geometry.type === 'Polygon' ? [geometry.coordinates] : (geometry.coordinates || []);
    polys.forEach(function (poly) { (poly || []).forEach(function (ring) { (ring || []).forEach(function (point) {
      var lat = +point[1], delta = Math.abs((((+point[0] - entry.lon) + 540) % 360) - 180);
      minLat = Math.min(minLat, lat); maxLat = Math.max(maxLat, lat); maxLon = Math.max(maxLon, delta);
    }); }); });
    var span = Math.max(maxLat - minLat, maxLon * 2 * Math.max(.3, Math.cos(entry.lat * Math.PI / 180)));
    return Math.max(1.7, Math.min(4.6, 76 / Math.max(12, span)));
  }
  function pulseTerrain(entry) {
    var latitude = Math.abs(entry.lat), seed = pulseHash(entry.id) % 5;
    if (latitude > 66) return seed > 2 ? '#dbe5d4' : '#b8d0b1';
    if ((entry.lon > -20 && entry.lon < 62 && entry.lat > 10 && entry.lat < 35) || (entry.lon > 28 && entry.lon < 70 && entry.lat > 20 && entry.lat < 46)) return seed > 1 ? '#b79a5e' : '#d0b778';
    if (latitude < 20) return ['#2b7656','#438a59','#6f954e','#327c65','#5c914b'][seed];
    return ['#4e8c58','#609b62','#759e67','#477f63','#91a865'][seed];
  }
  /* NASA Blue Marble equirectangular texture is embedded locally in the deployed
     page. The country outlines remain our local geographic dataset, so guesses,
     border feedback and camera focus stay accurate while the Earth looks real. */
  var pulseTextureImage = null, pulseTexturePixels = null, pulseTextureWaiters = [];
  function pulseEnsureTexture(ready) {
    if (pulseTexturePixels) { if (ready) ready(); return; }
    if (ready) pulseTextureWaiters.push(ready);
    if (pulseTextureImage || !global.CQ_EARTH_TEXTURE || !global.Image) return;
    pulseTextureImage = new global.Image();
    pulseTextureImage.onload = function () {
      try {
        var source = document.createElement('canvas'), context;
        source.width = 2160; source.height = 1080; context = source.getContext('2d');
        context.drawImage(pulseTextureImage, 0, 0, source.width, source.height);
        pulseTexturePixels = context.getImageData(0, 0, source.width, source.height);
      } catch (e) { pulseTexturePixels = null; }
      var callbacks = pulseTextureWaiters.splice(0); callbacks.forEach(function (callback) { try { callback(); } catch (e) {} });
    };
    pulseTextureImage.onerror = function () { pulseTextureWaiters.length = 0; };
    pulseTextureImage.src = global.CQ_EARTH_TEXTURE;
  }
  function pulseDrawEarthTexture(ctx, canvas, view, cx, cy, radius, width, height) {
    var layer = canvas._cqPulseTextureLayer, pixels = pulseTexturePixels, texture = pixels && pixels.data, texW = pixels && pixels.width, texH = pixels && pixels.height;
    if (!texture) return false;
    if (!layer || layer.width !== Math.ceil(width) || layer.height !== Math.ceil(height)) {
      layer = document.createElement('canvas'); layer.width = Math.ceil(width); layer.height = Math.ceil(height); canvas._cqPulseTextureLayer = layer;
    }
    var lctx = layer.getContext('2d'), image = lctx.createImageData(layer.width, layer.height), out = image.data, ct = Math.cos(view.tilt), st = Math.sin(view.tilt), x, y, xx, yy, zz, sphereY, sphereZ, latitude, longitude, u, v, sourceAt, outputAt, shade;
    for (y = 0; y < layer.height; y++) for (x = 0; x < layer.width; x++) {
      xx = (x - cx) / radius; yy = -(y - cy) / radius; zz = 1 - xx * xx - yy * yy;
      if (zz < 0) continue;
      zz = Math.sqrt(zz);
      sphereY = yy * ct + zz * st; sphereZ = -yy * st + zz * ct;
      latitude = Math.asin(Math.max(-1, Math.min(1, sphereY))); longitude = Math.atan2(xx, sphereZ) + view.lon;
      while (longitude < -Math.PI) longitude += Math.PI * 2; while (longitude > Math.PI) longitude -= Math.PI * 2;
      u = Math.max(0, Math.min(texW - 1, Math.floor((longitude / (Math.PI * 2) + .5) * texW)));
      v = Math.max(0, Math.min(texH - 1, Math.floor((.5 - latitude / Math.PI) * texH)));
      sourceAt = (v * texW + u) * 4; outputAt = (y * layer.width + x) * 4;
      shade = Math.max(.45, Math.min(1.08, .82 + .25 * (zz * .74 - yy * .20 + xx * .06)));
      out[outputAt] = texture[sourceAt] * shade; out[outputAt + 1] = texture[sourceAt + 1] * shade; out[outputAt + 2] = texture[sourceAt + 2] * shade; out[outputAt + 3] = 255;
    }
    lctx.putImageData(image, 0, 0); ctx.drawImage(layer, 0, 0, width, height); return true;
  }
  function pulseCameraDestination(entry) { return { lon: entry.lon * Math.PI / 180, tilt: entry.lat * Math.PI / 180, zoom: pulseFocusZoom(entry) }; }
  function pulseAngularDelta(from, to) { var delta = to - from; while (delta > Math.PI) delta -= Math.PI * 2; while (delta < -Math.PI) delta += Math.PI * 2; return delta; }
  function pulseNew(practice) { var pool=pulseGeoPool();if(!pool.length){notify(tx('دادهٔ نقشه هنوز آماده نیست.','Map data is still loading.'),'gold');return;}var key=practice?String(Date.now()):todayKey(),target=pool[pulseHash('capitalquest-pulse:'+key)%pool.length];state.globeGame={date:key,practice:!!practice,target:target.id,guesses:[],status:'playing',sort:'distance',view:{lon:-.4,tilt:.31,zoom:1},started:Date.now()};state.view='globePulse';save();render();window.scrollTo(0,0); }
  function pulseOpen() { var game=pulseGame();if(!game||(!game.practice&&game.date!==todayKey())){pulseNew(false);return;}state.view='globePulse';save();render();window.scrollTo(0,0); }
  function pulseOpenDaily() { var game=pulseGame();if(!game||game.practice||game.date!==todayKey()){pulseNew(false);return;}state.view='globePulse';save();render();window.scrollTo(0,0); }
  function pulseGuess(id) {
    var game = pulseGame(), guess = pulseEntry(id), target = game && pulseEntry(game.target), scrollY = global.pageYOffset || (global.document && global.document.documentElement && global.document.documentElement.scrollTop) || 0;
    if (!game || game.status !== 'playing' || !guess || !target) return;
    if (game.guesses.some(function (row) { return row.id === id; })) { notify(tx('این کشور را قبلاً حدس زده‌ای.','You have already guessed this country.'), 'gold'); return; }
    var distance = pulseHaversine(guess, target), tier = pulseTier(distance);
    game.guesses.push({ id: id, distance: distance, bearing: pulseBearing(guess, target), tier: tier.key }); game.previewId = null; game.focusId = id;
    if (distance === 0) game.status = 'won';
    else if (game.guesses.length >= 20) { game.status = 'lost'; game.focusId = target.id; }
    save(); render();
    /* Rendering refreshes the history panel; return the player to exactly where the input was. */
    global.setTimeout(function () { global.scrollTo(0, scrollY); }, 45);
  }
  function pulsePreviewCountry(id) {
    var game = pulseGame(), canvas;
    if (!game || game.status !== 'playing' || game.previewId === id) return;
    game.previewId = id; canvas = $('#cqPulseGlobe', root);
    if (canvas && typeof canvas._cqPulseFocus === 'function') canvas._cqPulseFocus(pulseEntry(id));
  }
  function pulseSuggestionMarkup(query) {
    var host = $('#cqPulseSuggestions', root), matches = pulseFind(query), normal = pulseNormal(query), exact;
    if (!host) return;
    exact = matches.filter(function (entry) { return pulseAliases(entry).indexOf(normal) >= 0; })[0];
    if (exact) pulsePreviewCountry(exact.id);
    else if (!normal && pulseGame()) { pulseGame().previewId = null; var canvas = $('#cqPulseGlobe', root); if (canvas && typeof canvas._cqPulseDraw === 'function') canvas._cqPulseDraw(); }
    host.innerHTML = matches.map(function (entry) { return '<button type="button" data-cq-pulse="guess" data-cq-pulse-country="' + entry.id + '">' + flag(entry.id, 'cq-pulse-suggest-flag') + '<span>' + esc(pulseName(entry)) + '</span><small>' + esc(entry.item.c[0]) + '</small></button>'; }).join('');
    host.classList.toggle('visible', !!matches.length);
  }
  function pulseMount() { var input=$('#cqPulseInput',root),canvas=$('#cqPulseGlobe',root);if(input){input.addEventListener('input',function(){pulseSuggestionMarkup(input.value);});input.addEventListener('keydown',function(event){if(event.key==='Enter'){event.preventDefault();var matches=pulseFind(input.value);if(matches.length)pulseGuess(matches[0].id);else notify(tx('کشوری با این نام پیدا نشد.','No country was found with that name.'),'gold');}});input.focus();}if(canvas) pulseMountCanvas(canvas); }
  function pulseProject(lon,lat,view,radius,cx,cy) { var dl=lon-view.lon,cl=Math.cos(lat),x=cl*Math.sin(dl),y=Math.sin(lat),z=cl*Math.cos(dl),ct=Math.cos(view.tilt),st=Math.sin(view.tilt),y2=y*ct-z*st,z2=y*st+z*ct;if(z2<=-.04)return null;return [cx+x*radius,cy-y2*radius,z2]; }
  function pulseMountCanvas(canvas) {
    var game = pulseGame(), drag = null, view = game.view || (game.view = { lon: -.4, tilt: .31, zoom: 1 }), dpr = Math.min(2, global.devicePixelRatio || 1), frameId = 0;
    function size() { var rect = canvas.getBoundingClientRect(); canvas.width = Math.max(1, Math.round(rect.width * dpr)); canvas.height = Math.max(1, Math.round(rect.height * dpr)); draw(); }
    function drawFocus(ctx, entry, r, cx, cy) {
      if (!entry) return;
      var pin = pulseProject(entry.lon * Math.PI / 180, entry.lat * Math.PI / 180, view, r, cx, cy);
      if (!pin) return;
      ctx.save(); ctx.strokeStyle = '#f9fbff'; ctx.fillStyle = '#ffdf7a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(pin[0], pin[1], Math.max(5, r * .025), 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.arc(pin[0], pin[1], Math.max(10, r * .056), 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,230,142,.57)'; ctx.lineWidth = 1; ctx.stroke();
      var label = pulseName(entry), fontSize = Math.max(10, Math.min(14, r * .055));
      ctx.font = '800 ' + fontSize + 'px system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = pin[0] > cx ? 'end' : 'start';
      var textWidth = ctx.measureText(label).width, boxWidth = textWidth + 18, boxX = pin[0] > cx ? pin[0] - boxWidth - 13 : pin[0] + 13, boxY = pin[1] - 32;
      ctx.fillStyle = 'rgba(4,20,47,.86)'; ctx.strokeStyle = 'rgba(203,238,255,.56)'; ctx.lineWidth = 1;
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(boxX, boxY, boxWidth, 24, 7); else ctx.rect(boxX, boxY, boxWidth, 24); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f5fbff'; ctx.textAlign = 'center'; ctx.fillText(label, boxX + boxWidth / 2, boxY + 12.5); ctx.restore();
    }
    function draw() {
      var ctx = canvas.getContext('2d'), w = canvas.width / dpr, h = canvas.height / dpr, cx = w * .5, cy = h * .52, r = Math.min(w, h) * .405 * view.zoom, guesses = {}, focused = (game.focusId || game.previewId) && pulseEntry(game.focusId || game.previewId), textured;
      game.guesses.forEach(function (row) { guesses[row.id] = pulseTier(row.distance).color; });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      /* Water, atmosphere and specular light form a blue-marble rather than a flat map. */
      var glow = ctx.createRadialGradient(cx - r * .36, cy - r * .48, r * .04, cx, cy, r * 1.08);
      glow.addColorStop(0, '#63baf7'); glow.addColorStop(.31, '#227cc7'); glow.addColorStop(.72, '#0b3f86'); glow.addColorStop(1, '#041d50');
      ctx.shadowColor = 'rgba(89,196,255,.44)'; ctx.shadowBlur = r * .14; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = glow; ctx.fill(); ctx.shadowBlur = 0;
      textured = pulseDrawEarthTexture(ctx, canvas, view, cx, cy, r, w, h);
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
      /* The photographic globe is intentionally clean: no approximate grid or political border overlay. */
      pulseGeoPool().forEach(function (entry) {
        var geometry = entry.feature.geometry, polys = geometry.type === 'Polygon' ? [geometry.coordinates] : (geometry.coordinates || []), selected = guesses[entry.id], preview = game.previewId === entry.id, fill = preview ? '#ffb64a' : (selected || (textured ? 'rgba(0,0,0,0)' : pulseTerrain(entry))), outline = (preview || selected) ? '#101722' : '';
        ctx.fillStyle = fill;
        polys.forEach(function (poly) {
          var ring = poly && poly[0], started = false;
          if (!ring) return;
          ctx.beginPath(); ring.forEach(function (point) { var pp = pulseProject(point[0] * Math.PI / 180, point[1] * Math.PI / 180, view, r, cx, cy); if (pp && pp[2] > -.01) { if (started) ctx.lineTo(pp[0], pp[1]); else { ctx.moveTo(pp[0], pp[1]); started = true; } } });
          if (started) { ctx.fill(); if (outline) { ctx.strokeStyle = outline; ctx.lineWidth = Math.max(1.4, Math.min(3.2, r / 420)); ctx.stroke(); } }
        });
      });
      /* Ice caps and day-side haze make the geographic outline easier to read at a glance. */
      ctx.fillStyle = 'rgba(235,250,255,.24)'; ctx.beginPath(); ctx.ellipse(cx, cy - r * .86, r * .35, r * .11, 0, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.ellipse(cx, cy + r * .86, r * .30, r * .09, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      var rim = ctx.createRadialGradient(cx, cy, r * .75, cx, cy, r * 1.02); rim.addColorStop(0, 'rgba(2,14,39,0)'); rim.addColorStop(.78, 'rgba(4,19,55,.09)'); rim.addColorStop(1, 'rgba(1,11,36,.72)');
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = rim; ctx.fill(); ctx.strokeStyle = 'rgba(173,231,255,.78)'; ctx.lineWidth = Math.max(1.1, r / 270); ctx.stroke();
      var highlight = ctx.createRadialGradient(cx - r * .43, cy - r * .5, 0, cx - r * .43, cy - r * .5, r * .82); highlight.addColorStop(0, 'rgba(255,255,255,.28)'); highlight.addColorStop(.36, 'rgba(255,255,255,.05)'); highlight.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = highlight; ctx.fill();
    }
    function nextFrame(callback) { return global.requestAnimationFrame ? global.requestAnimationFrame(callback) : global.setTimeout(function () { callback(Date.now()); }, 16); }
    function animateTo(entry) {
      if (!entry) return;
      var start = { lon: view.lon, tilt: view.tilt, zoom: view.zoom }, end = pulseCameraDestination(entry), diffLon = pulseAngularDelta(start.lon, end.lon), began = 0, duration = 720;
      function step(now) { if (!began) began = now; var raw = Math.min(1, (now - began) / duration), ease = 1 - Math.pow(1 - raw, 4); view.lon = start.lon + diffLon * ease; view.tilt = start.tilt + (end.tilt - start.tilt) * ease; view.zoom = start.zoom + (end.zoom - start.zoom) * ease; draw(); if (raw < 1) frameId = nextFrame(step); else { view.lon = end.lon; view.tilt = end.tilt; view.zoom = end.zoom; save(); } }
      if (frameId && global.cancelAnimationFrame) global.cancelAnimationFrame(frameId);
      frameId = nextFrame(step);
    }
    function spinGlobe() {
      var start = { lon: view.lon, tilt: view.tilt, zoom: view.zoom }, began = 0, duration = 1180, turn = Math.PI * 1.18;
      function step(now) {
        if (!began) began = now;
        var raw = Math.min(1, (now - began) / duration), ease = raw < .5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
        view.lon = start.lon - turn * ease; view.tilt = Math.max(-1.18, Math.min(1.18, start.tilt + Math.sin(raw * Math.PI) * .075)); view.zoom = start.zoom + Math.sin(raw * Math.PI) * .045; draw();
        if (raw < 1) frameId = nextFrame(step); else { view.lon = start.lon - turn; view.tilt = start.tilt; view.zoom = start.zoom; save(); }
      }
      if (frameId && global.cancelAnimationFrame) global.cancelAnimationFrame(frameId);
      frameId = nextFrame(step);
    }
    canvas._cqPulseFocus = animateTo; canvas._cqPulseSpin = spinGlobe; canvas._cqPulseDraw = draw; size(); pulseEnsureTexture(draw); if (game.focusId) animateTo(pulseEntry(game.focusId));
    if (global.ResizeObserver) { var resize = new ResizeObserver(size); resize.observe(canvas); } else global.addEventListener('resize', size);
    canvas.addEventListener('pointerdown', function (event) { if (frameId && global.cancelAnimationFrame) global.cancelAnimationFrame(frameId); drag = { x: event.clientX, y: event.clientY }; canvas.setPointerCapture(event.pointerId); canvas.classList.add('dragging'); });
    canvas.addEventListener('pointermove', function (event) { if (!drag) return; view.lon -= (event.clientX - drag.x) * .012 / view.zoom; view.tilt = Math.max(-1.18, Math.min(1.18, view.tilt + (event.clientY - drag.y) * .009 / view.zoom)); drag = { x: event.clientX, y: event.clientY }; draw(); });
    function finish() { if (!drag) return; drag = null; canvas.classList.remove('dragging'); save(); }
    canvas.addEventListener('pointerup', finish); canvas.addEventListener('pointercancel', finish);
    canvas.addEventListener('wheel', function (event) { event.preventDefault(); view.zoom = Math.max(.85, Math.min(5.2, view.zoom * (event.deltaY > 0 ? .9 : 1.12))); draw(); save(); }, { passive: false });
  }

  function pulseGlobeMarkup() { var game=pulseGame(),target=pulseEntry(game.target),guesses=game.guesses.slice(),playing=game.status==='playing';if(game.sort==='distance')guesses.sort(function(a,b){return a.distance-b.distance;});var status=game.status==='won'?'<div class="cq-pulse-result win">'+ico('circleCheck',18)+'<div><b>'+tx('درست حدس زدی!','You found it!')+'</b><span>'+esc(pulseName(target))+' · '+tx('در ','in ')+uiNumber(game.guesses.length)+' '+tx('حدس','guesses')+'</span></div><button data-cq-pulse="practice">'+tx('تمرین تازه','New practice')+'</button></div>':game.status==='lost'?'<div class="cq-pulse-result loss">'+ico('circleX',18)+'<div><b>'+tx('حدس‌ها تمام شد.','No guesses left.')+'</b><span>'+tx('کشور امروز: ','Today’s country: ')+esc(pulseName(target))+'</span></div><button data-cq-pulse="practice">'+tx('تمرین تازه','New practice')+'</button></div>':'';return roomHeader()+'<main class="cq-room-page cq-pulse-page"><button type="button" class="cq-room-back" data-cq-pulse="close">'+ico('arrowRight',15)+'<span>'+tx('بازگشت به اتاق بازی','Back to Game Room')+'</span></button><section class="cq-pulse-head"><div><div class="cq-room-kicker"><span></span>'+tx('ردیاب اطلس · '+(game.practice?'تمرین':'روزانه'), 'ATLAS TRACKER · '+(game.practice?'PRACTICE':'DAILY'))+'</div><h1>'+tx('کشور پنهان را با فاصله پیدا کن.','Find the hidden country by distance.')+'</h1><p>'+tx('نام یک کشور را وارد کن. هر حدس روی کره رنگ می‌گیرد؛ رنگ گرم‌تر یعنی به مقصد نزدیک‌تر هستی.','Type a country. Every guess colours the globe: warmer means closer to the target.')+'</p></div><div class="cq-pulse-actions"><button data-cq-pulse="daily" class="'+(!game.practice?'active':'')+'">'+ico('calendar',15)+tx('پازل امروز','Daily puzzle')+'</button><button data-cq-pulse="practice" class="'+(game.practice?'active':'')+'">'+ico('rotateCcw',15)+tx('تمرین','Practice')+'</button></div></section>'+status+'<section class="cq-pulse-board"><aside class="cq-pulse-panel cq-pulse-entry"><div class="cq-pulse-panel-title"><span>'+ico('search',15)+tx('حدس کشور','COUNTRY GUESS')+'</span><b>'+uiNumber(game.guesses.length)+' / '+uiNumber(20)+'</b></div><div class="cq-pulse-input-wrap"><input id="cqPulseInput" autocomplete="off" spellcheck="false" '+(playing?'':'disabled')+' placeholder="'+tx('نام کشور را تایپ کن…','Type a country name…')+'"><button data-cq-pulse="submit" '+(playing?'':'disabled')+'>'+ico('arrowLeft',16)+'</button><div id="cqPulseSuggestions" class="cq-pulse-suggestions"></div></div><div class="cq-pulse-rules"><b>'+tx('راهنمای فاصله','DISTANCE GUIDE')+'</b><span><i style="--pulse:#39dfa4"></i>'+tx('درست','Correct')+'</span><span><i style="--pulse:#f05264"></i>'+tx('بسیار نزدیک / همسایه','Very close / neighbour')+'</span><span><i style="--pulse:#f59e0b"></i>'+tx('نزدیک','Close')+'</span><span><i style="--pulse:#f5cc5d"></i>'+tx('در حال نزدیک‌شدن','Getting warmer')+'</span><span><i style="--pulse:#5d9fea"></i>'+tx('دور','Far')+'</span></div><div class="cq-pulse-help">'+ico('mousePointer2',15)+'<span>'+tx('کره را بکش تا بچرخد؛ با ثبت هر کشور، کره روی آن پرواز و زوم می‌کند.','Drag to rotate. Each submitted country flies into view and zooms in.')+'</span></div></aside><div class="cq-pulse-globe-wrap"><div class="cq-pulse-globe-chrome"><span>'+tx('زمین / ', 'EARTH / ')+uiNumber(pulseGeoPool().length)+' '+tx('کشور','COUNTRIES')+'</span><button data-cq-pulse="resetView">'+ico('rotateCcw',14)+tx('نمای اولیه','Reset view')+'</button></div><canvas id="cqPulseGlobe" class="cq-pulse-globe" aria-label="'+esc(tx('کرهٔ تعاملی جهان', 'Interactive world globe'))+'"></canvas><button type="button" class="cq-pulse-spin-button" data-cq-pulse="spin">'+ico('rotateCcw',16)+'<span>'+tx('چرخش کره','Spin globe')+'</span></button><div class="cq-pulse-orbit orbit-one"></div><div class="cq-pulse-orbit orbit-two"></div></div><aside class="cq-pulse-panel cq-pulse-history"><div class="cq-pulse-panel-title"><span>'+ico('barChart3',15)+tx('حدس‌ها','GUESSES')+'</span><button data-cq-pulse="sort">'+ico(game.sort==='distance'?'arrowDownUp':'list',13)+(game.sort==='distance'?tx('فاصله','Distance'):tx('ترتیب','Order'))+'</button></div><div class="cq-pulse-history-list">'+(guesses.length?guesses.map(function(row,index){var entry=pulseEntry(row.id),tier=pulseTier(row.distance);return '<article style="--pulse:'+tier.color+'"><span class="cq-pulse-rank">'+uiNumber(index+1)+'</span>'+flag(row.id,'cq-pulse-history-flag')+'<div><b>'+esc(pulseName(entry))+'</b><small>'+esc(tier[isFa()?'fa':'en'])+'</small></div><em>'+uiNumber(row.distance)+' <small>'+tx('کیلومتر', 'km')+' · '+esc(row.bearing)+'</small></em></article>';}).join(''):'<div class="cq-pulse-empty">'+ico('globe',26)+'<span>'+tx('اولین حدس را وارد کن.','Enter your first country guess.')+'</span></div>')+'</div></aside></section></main>'+roomOverlays(); }
  function pulseCard() { var game=pulseGame(),progress=game&&game.status==='playing'?game.guesses.length:0;return '<section class="cq-room-section-block cq-pulse-feature"><div class="cq-room-section-title"><div><span>'+tx('۰۶ / بازی روزانهٔ جغرافیا', '06 / DAILY GEO GAME')+'</span><h2>'+tx('ردیاب اطلس','Atlas Tracker')+'</h2></div><p>'+tx('بازی روزانهٔ حدس کشور؛ فاصلهٔ واقعی، نقشهٔ گرمایی و کرهٔ قابل‌چرخش راهنمای تو هستند.','A daily country guessing game: real distance, heat colours, and a draggable globe guide your search.')+'</p></div><article class="cq-pulse-card"><div class="cq-pulse-card-globe"><img class="cq-pulse-card-real-earth" src="'+esc(global.CQ_EARTH_COVER || '')+'" alt=""><i></i><i></i></div><div class="cq-pulse-card-copy"><div class="cq-room-kicker"><span></span>'+tx('چالش فاصلهٔ کشورها', 'COUNTRY DISTANCE CHALLENGE')+'</div><h3>'+tx('با هر حدس، به جهان نزدیک‌تر شو.','Every guess brings the world into focus.')+'</h3><p>'+tx('نام کشور را وارد کن و از فاصله و رنگ‌ها برای پیدا کردن مقصد پنهان استفاده کن.','Enter a country and use distance and colour feedback to reveal the hidden destination.')+'</p><div class="cq-pulse-launch-grid"><span><b>'+uiNumber(pulseGeoPool().length)+'</b><em>'+tx('کشور واقعی','REAL COUNTRIES')+'</em></span><span><b>'+uiNumber(20)+'</b><em>'+tx('فرصت برای کشف','GUESSES TO DISCOVER')+'</em></span><span><b>'+tx('زنده', 'LIVE')+'</b><em>'+tx('پرواز روی کره','GLOBE FLY-TO')+'</em></span></div><div class="cq-pulse-card-tags"><span>'+ico('globe',14)+' '+tx('کرهٔ تعاملی','Interactive globe')+'</span><span>'+ico('search',14)+' '+uiNumber(20)+' '+tx('حدس','guesses')+'</span><span>'+ico('calendar',14)+' '+tx('روزانه و تمرینی','Daily & practice')+'</span></div><button class="cq-room-primary" data-cq-pulse="open">'+ico('play',16)+'<span>'+tx(game&&game.status==='playing'?'ادامهٔ بازی':'شروع بازی','Continue game')+'</span></button>'+(progress?'<small>'+tx(uiNumber(progress)+' حدس در جریان است.',''+progress+' guesses in progress.')+'</small>':'')+'</div></article></section>'; }
  function pulseAction(action,target) { var game=pulseGame();if(action==='open'){pulseOpen();return;}if(action==='close'){state.view='games';save();render();return;}if(action==='daily'){pulseOpenDaily();return;}if(action==='practice'){pulseNew(true);return;}if(action==='guess'){pulseGuess(target.dataset.cqPulseCountry);return;}if(action==='submit'){var input=$('#cqPulseInput',root),matches=pulseFind(input&&input.value);if(matches.length)pulseGuess(matches[0].id);else notify(tx('نام یک کشور معتبر را انتخاب کن.','Choose a valid country name.'),'gold');return;}if(action==='spin'&&game){var globe=$('#cqPulseGlobe',root);if(globe&&typeof globe._cqPulseSpin==='function')globe._cqPulseSpin();return;}if(action==='sort'&&game){game.sort=game.sort==='distance'?'order':'distance';save();render();return;}if(action==='resetView'&&game){game.view={lon:-.4,tilt:.31,zoom:1};game.focusId=null;game.previewId=null;save();render();} }

  function mapNetwork(nodes, links, current, completed, action, focus) {
    var ns = nodes.map(function(id) { return CITY_NODES[id]; }), lines = links.map(function(edge) { var a=CITY_NODES[edge[0]],b=CITY_NODES[edge[1]],on=completed && completed.indexOf(edge[0]+'>'+edge[1])>=0; return '<line class="cq-net-line'+(on?' done':'')+'" x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'"/>'; }).join('');
    var dots=ns.map(function(n){var id=Object.keys(CITY_NODES).filter(function(k){return CITY_NODES[k]===n;})[0], cls=(id===current?' current':'')+(focus===id?' target':'');return '<g class="cq-net-node'+cls+'" data-cq-action="'+action+'" data-cq-node="'+id+'" tabindex="0" role="button"><circle cx="'+n.x+'" cy="'+n.y+'" r="10"/><circle class="cq-net-dot" cx="'+n.x+'" cy="'+n.y+'" r="3"/><text x="'+n.x+'" y="'+(n.y-15)+'">'+esc(isFa()?n.fa:n.en)+'</text></g>';}).join('');
    return '<svg class="cq-network-map" viewBox="0 0 640 290" aria-label="Interactive travel map"><defs><linearGradient id="cqNetBg" x1="0" x2="1"><stop stop-color="#0d2855"/><stop offset="1" stop-color="#11264a"/></linearGradient></defs><rect x="2" y="2" width="636" height="286" rx="18" fill="url(#cqNetBg)"/>'+lines+dots+'</svg>';
  }
  function adventureShell(adventure, body) {
    var a=state.adventure||{}, progress=a.progress||0;
    return roomHeader() + '<main class="cq-room-page cq-adventure-page"><button type="button" class="cq-room-back" data-cq-view="games">'+ico('arrowRight',15)+'<span>'+tx('بازگشت به اتاق بازی','Back to Game Room')+'</span></button>'+adventureHud(adventure,a)+'<section class="cq-adventure-heading"><div><div class="cq-room-kicker"><span></span>'+tx(gameLabel(adventure), adventure.title)+'</div><h1>'+esc(gameLabel(adventure))+'</h1><p>'+esc(gameDescription(adventure))+'</p></div><aside><span>'+ico(adventure.icon,19)+'</span><div><small>'+tx('پیشرفت مرحله','MISSION PROGRESS')+'</small><b>'+uiNumber(progress)+'%</b><i><em style="width:'+progress+'%"></em></i></div></aside></section><div class="cq-scene-shell scene-'+adventure.id+'">'+body+'</div></main>'+roomOverlays();
  }
  function startAdventure(id) {
    /* The original Flag Forge was explicitly restored. All other retired
       Adventure launchers remain blocked, including stale cached markup. */
    if (adventureIsTemporarilyLocked(id)) {
      clearGameTimer(); state.adventure=null; state.roomResult=null; state.view='games'; save(); render();
      notify(tx('این بازی فعلاً قفل است و باز نمی‌شود.','This game is temporarily locked and cannot be opened.'),'gold');
      return;
    }
    if (id === 'flagForge') {
      var adventure=adventureById(id); if(!adventure)return;
      clearGameTimer(); var initial={id:id,progress:0,score:0,mistakes:0,discoveries:[],started:Date.now(),stage:0,sessionLevel:1,round:0,roundGoal:0,checkpoints:[],mood:''};
      initial.roundGoal=levelRoundGoal(initial);prepareChallenge(initial);state.adventure=initial;state.roomResult=null;state.view='adventureIntro';save();render();window.scrollTo(0,0);return;
    }
    clearGameTimer();state.adventure=null;state.roomResult=null;state.view='games';save();render();
    notify(tx('ماجراجویی‌های پیشین بازنشسته شده‌اند؛ یک بازی تازه از آزمایشگاه جغرافیا انتخاب کن.','Legacy adventures are retired. Choose a new Geography Lab game.'),'gold');
  }
  function checkpointAdventure(extra) {
    var a=state.adventure, meta=a&&adventureById(a.id); if(!a||!meta)return;
    a.checkpoints.push({level:a.sessionLevel,score:a.score,detail:extra||{}});
    if(a.sessionLevel>=5){a.mood='successful';completeAdventure(extra);return;}
    a.sessionLevel++; a.round=0; a.roundGoal=levelRoundGoal(a); a.mood='successful'; a.pendingExtra=extra||{}; prepareChallenge(a); state.view='adventureCheckpoint'; save(); render(); window.scrollTo(0,0);
  }

  function clearGameTimer(){ if(delayedTimer){clearInterval(delayedTimer);delayedTimer=null;} }
  function startRunClock(){ clearGameTimer(); delayedTimer=setInterval(function(){var a=state&&state.adventure;if(!a||a.id!=='capitalRun'){clearGameTimer();return;}var e=Math.floor((Date.now()-a.started)/1000)+(a.penalty||0);var h=$('#cqRunClock',root), hud=$('#cqHudRunTime',root);if(h)h.textContent=uiNumber(e)+'s';if(hud)hud.textContent=uiNumber(e)+'s';},1000); }
  function progressAdventure(value){var a=state.adventure,base=((a.sessionLevel||1)-1)*20,rounds=Math.max(1,a.roundGoal||1),within=((a.round||0)+Math.max(0,Math.min(100,value))/100)/rounds;a.progress=Math.max(0,Math.min(100,Math.round(base+within*20)));save();}
  function completeAdventure(extra){
    var a=state.adventure; if(!a)return; var meta=adventureById(a.id); if(!meta)return; clearGameTimer(); sound('big');
    var base=meta.xp, bonus=Math.max(0,(extra&&extra.bonus)||0), xp=base+bonus, stats=adventureStats(a.id); stats.plays=(+stats.plays||0)+1; stats.done=1; stats.best=Math.max(+stats.best||0,+a.score||0); state.adventureStats[a.id]=stats;
    try{if(global.GeoAcademy&&global.GeoAcademy.awardPoints)global.GeoAcademy.awardPoints(xp);}catch(e){}
    state.roomResult={kind:'adventure',id:a.id,score:a.score||0,xp:xp,best:stats.best,discoveries:a.discoveries||[],distance:(extra&&extra.distance)||0,time:(extra&&extra.time)||0,errors:a.mistakes||0}; state.adventure=null;state.view='roomResult';save();render();window.scrollTo(0,0);
  }
  function discover(a,title,body){ a.discoveries.push({title:title,body:body}); }
  function renderAdventureIntro(){
    var a=state.adventure,meta=a&&adventureById(a.id);if(!a||!meta){state.view='games';return renderGames();}
    return roomHeader()+'<main class="cq-room-page cq-adventure-intro-page"><button type="button" class="cq-room-back" data-cq-view="games">'+ico('arrowRight',15)+'<span>'+tx('بازگشت به اتاق بازی','Back to Game Room')+'</span></button><section class="cq-adventure-intro intro-'+meta.id+'"><div class="cq-intro-grid"></div><div class="cq-intro-copy"><div class="cq-room-kicker"><span></span>'+tx('شرح ماموریت', 'MISSION BRIEFING')+'</div><div class="cq-intro-icon">'+ico(meta.icon,28)+'</div><div class="cq-intro-title">'+tx(gameLabel(meta), meta.title)+'</div><h1>'+esc(gameLabel(meta))+'</h1><p>'+esc(gameDescription(meta))+'</p><div class="cq-intro-mission"><span>'+ico('bookOpen',15)+'</span><div><small>'+tx('مهارتی که تمرین می‌کنی','SKILL YOU WILL PRACTICE')+'</small><b>'+esc(isFa()?meta.skillFa:meta.skillEn)+'</b></div><i></i><span>'+ico('award',15)+'</span><b>+'+uiNumber(meta.xp)+' XP</b></div><button type="button" class="cq-intro-start" data-cq-action="beginAdventure">'+ico('play',17)+'<span>'+tx('شروع ماجراجویی','Start adventure')+'</span></button><small class="cq-intro-hint">'+ico('info',13)+' '+tx('راهنمایی‌ها در جریان بازی نمایش داده می‌شوند؛ هیچ پاسخ چهارگزینه‌ای در کار نیست.','Guidance appears as you play. There are no multiple-choice screens.')+'</small></div></section></main>'+roomOverlays();
  }
  function renderAdventureCheckpoint(){
    var a=state.adventure,meta=a&&adventureById(a.id),level=levelLabel(a);if(!a||!meta){state.view='games';return renderGames();}
    return roomHeader()+'<main class="cq-room-page cq-checkpoint-page"><button type="button" class="cq-room-back" data-cq-view="games">'+ico('arrowRight',15)+'<span>'+tx('ذخیره و بازگشت به اتاق بازی','Save & return to Game Room')+'</span></button><section class="cq-checkpoint-scene"><div class="cq-checkpoint-grid"></div><div class="cq-checkpoint-copy"><div class="cq-room-kicker"><span></span>'+tx('مرحلهٔ میانی', 'CHECKPOINT')+' '+uiNumber(a.sessionLevel-1)+' / 5</div><span class="cq-checkpoint-icon">'+ico('circleCheck',28)+'</span><h1>'+tx('مرحلهٔ قبل کامل شد.', 'Checkpoint reached.')+'</h1><p>'+tx('مسیر ذخیره شد. مرحلهٔ '+uiNumber(a.sessionLevel)+' با هدف تازه و سختی '+(isFa()?level.fa:level.difficulty)+' آماده است.','Your route is saved. Level '+a.sessionLevel+' adds a new objective at '+level.difficulty+' difficulty.')+'</p><div class="cq-checkpoint-meta"><span>'+ico('trophy',15)+' '+tx('امتیاز فعلی: ','Current score: ')+uiNumber(a.score)+'</span><span>'+ico('layers',15)+' '+tx('مرحلهٔ بعد: ','Next level: ')+uiNumber(a.sessionLevel)+' / 5</span></div><button class="cq-intro-start" data-cq-action="resumeCheckpoint">'+ico('play',17)+'<span>'+tx('ادامهٔ ماجراجویی','Continue adventure')+'</span></button></div></section></main>'+roomOverlays();
  }
  function renderAdventure(){var a=state.adventure,meta=a&&adventureById(a.id);if(!a||!meta){state.view='games';return renderGames();}if(a.id==='expedition')return renderExpedition(meta,a);if(a.id==='capitalRun')return renderCapitalRun(meta,a);if(a.id==='buildWorld')return renderBuildWorld(meta,a);if(a.id==='flagForge')return renderFlagForge(meta,a);if(a.id==='border')return renderBorder(meta,a);if(a.id==='detective')return renderDetective(meta,a);if(a.id==='trader')return renderTrader(meta,a);if(a.id==='timezone')return renderTimezone(meta,a);if(a.id==='climate')return renderClimate(meta,a);return renderBuilder(meta,a);}
  function renderExpedition(meta,a){var r=a.route,from=CITY_NODES[r[a.stage]],next=CITY_NODES[r[a.stage+1]],links=[];for(var i=0;i<r.length-1;i++)links.push([r[i],r[i+1]]);progressAdventure(Math.round(a.stage/(r.length-1)*100));return adventureShell(meta,'<section class="cq-adventure-stage cq-expedition-stage"><div class="cq-stage-map cq-expedition-map"><div class="cq-network-zoom" style="--map-scale:'+(a.zoom||1)+'">'+mapNetwork(r,links,r[a.stage],r.slice(0,a.stage).map(function(x,i){return i?r[i-1]+'>' +x:'';}).filter(Boolean),'expeditionStop',r[a.stage+1])+'</div><div class="cq-map-controls"><button type="button" data-cq-action="mapZoomOut" aria-label="Zoom out">'+ico('arrowLeft',14)+'</button><button type="button" data-cq-action="mapZoomIn" aria-label="Zoom in">'+ico('plus',14)+'</button></div><div class="cq-route-strip">'+r.map(function(id,i){return '<span class="'+(i<a.stage?'done':i===a.stage?'current':'')+'">'+ico(i<a.stage?'circleCheck':'mapPin',13)+'<b>'+esc(isFa()?CITY_NODES[id].fa:CITY_NODES[id].en)+'</b></span>';}).join('')+'</div></div><aside class="cq-discovery-panel"><div class="cq-panel-label">'+ico('compass',15)+' '+tx('گام بعدی','NEXT STOP')+'</div><h2>'+esc(next?(isFa()?next.fa:next.en):tx('مسیر کامل شد','Route complete'))+'</h2><p>'+ (next?tx('روی نشان مقصد بعدی در نقشه بزن. پس از رسیدن، یک کشف کوتاه برای دفتر سفر ثبت می‌شود.','Choose the next destination marker on the map. Every arrival adds a concise entry to your travel log.'):tx('تمام توقف‌ها را پیدا کردی. آمادهٔ ثبت نتیجه هستی.','You found every stop. You are ready to log the result.'))+'</p><div class="cq-info-stack"><span>'+ico('map',14)+' '+(next?esc(next.country):tx('پنج کشور','Five countries'))+'</span><span>'+ico('layers',14)+' '+(next?esc(next.continent):tx('دو قاره','Two continents'))+'</span></div>' +(next?'':'<button class="cq-room-primary" data-cq-action="finishExpedition">'+ico('award',16)+'<span>'+tx('ثبت سفر','Complete journey')+'</span></button>')+'</aside></section>');}
  function renderCapitalRun(meta,a){var nodes=a.route.concat(['Athens','Rome','Paris','Cairo']).filter(function(v,i,x){return x.indexOf(v)===i;}),links=[];for(var i=0;i<a.route.length-1;i++)links.push([a.route[i],a.route[i+1]]);var origin=CITY_NODES[a.route[0]],destination=CITY_NODES[a.route[a.route.length-1]],penaltyRate=3+(a.sessionLevel||1)*2;progressAdventure(Math.round(a.stage/Math.max(1,a.route.length-1)*100));return adventureShell(meta,'<section class="cq-adventure-stage cq-run-stage"><div class="cq-run-hud"><span>'+ico('compass',16)+' '+tx('مبدأ: ','START: ')+esc(isFa()?origin.fa:origin.en)+'</span><strong>'+ico('mapPin',16)+' '+tx('مقصد: ','DESTINATION: ')+esc(isFa()?destination.fa:destination.en)+'</strong><b id="cqRunClock">'+uiNumber(Math.floor((Date.now()-a.started)/1000)+(a.penalty||0))+'s</b></div><div class="cq-stage-map">'+mapNetwork(nodes,links,a.current,[], 'capitalNode',a.route[a.stage+1])+'</div><aside class="cq-run-brief"><div class="cq-panel-label">'+ico('map',15)+' '+tx('مسیر سریع · مرحله ','FASTEST ROUTE · LEVEL ')+uiNumber(a.sessionLevel)+'/5</div><h2>'+tx('مسیر درست را پیدا کن.', 'Follow the shortest path.')+'</h2><p>'+tx('با هر مرحله مسیر طولانی‌تر و جریمهٔ انحراف بیشتر می‌شود. این بار هر انحراف '+uiNumber(penaltyRate)+' ثانیه به زمان شما اضافه می‌کند.','Every level extends the route and increases the cost of a wrong turn. This run adds '+penaltyRate+' seconds per deviation.')+'</p><div><span>'+ico('flame',14)+' '+tx('کمبو مسیر: ','Route combo: ')+uiNumber(a.stage)+'</span><span>'+ico('circleX',14)+' '+tx('جریمه: ','Penalty: ')+uiNumber(a.penalty||0)+'s</span></div></aside></section>');}
  function renderBuildWorld(meta,a){
    var key=a.buildRegion||'europe',region=regionConfig(key),pieces=a.buildPieces||connectedCountryCluster(key,3),placed=a.placed||[];
    progressAdventure(Math.round(placed.length/pieces.length*100));
    return adventureShell(meta,'<section class="cq-build-stage"><aside class="cq-build-instructions"><div class="cq-panel-label">'+ico('layers',15)+' '+esc(regionalName(key).toUpperCase())+'</div><h2>'+tx('کشورها را در جای درست بساز.','Build the region in the right places.')+'</h2><p>'+tx('هر قطعه از داده‌های واقعی کشورها می‌آید. آن را روی جای تقریبی خودش در نقشهٔ '+regionalName(key)+' بگذار.','Every piece comes from the country data. Place it at its approximate position on the '+regionalName(key)+' map.')+'</p><div class="cq-piece-tray">'+pieces.map(function(id){var done=placed.indexOf(id)>=0;return '<button class="cq-build-piece '+(a.selected===id?'selected':'')+(done?' placed':'')+'" '+(done?'disabled':'data-cq-action="buildPiece" data-cq-piece="'+id+'"')+'>'+flag(id,'cq-piece-flag')+'<span>'+esc(countryName(id))+'</span></button>';}).join('')+'</div></aside><div class="cq-build-map"><svg viewBox="'+region.viewBox+'" aria-label="'+esc(regionalName(key))+' build board"><path class="cq-build-outline" d="M28 230L64 74 169 32 295 88 309 214 225 246 93 250Z"/>'+pieces.map(function(id){var point=region.countries[id],on=placed.indexOf(id)>=0;return '<g class="cq-build-slot '+(on?'placed':'')+'" data-cq-action="buildSlot" data-cq-slot="'+id+'"><path d="M'+(point.x-18)+' '+(point.y-13)+'l27 -9 17 17 -10 24 -28 3 -11 -17z"/><text x="'+point.x+'" y="'+(point.y+5)+'">'+(on?esc(countryName(id)):'?')+'</text></g>';}).join('')+'</svg><div class="cq-build-count">'+ico('layers',15)+' '+uiNumber(placed.length)+' / '+uiNumber(pieces.length)+'</div></div></section>');
  }
    function renderFlagForge(meta,a){var colors={blue:'#245ac5',white:'#f5f8fb',red:'#ed5366',green:'#15945c',black:'#151c2b',gold:'#edb847'},labels={blue:tx('آبی','Blue'),white:tx('سفید','White'),red:tx('قرمز','Red'),green:tx('سبز','Green'),black:tx('سیاه','Black'),gold:tx('طلایی','Gold')},flag=a.flagData||FLAG_SETS[0],slots=[0,1,2];progressAdventure(Math.round(a.flagSlots.filter(Boolean).length/3*100));return adventureShell(meta,'<section class="cq-flag-stage"><aside class="cq-flag-brief"><div class="cq-panel-label">'+ico('flag',15)+' '+tx('کارگاه پرچم · سطح ', 'FLAG FORGE · LVL ')+uiNumber(a.sessionLevel)+'/5</div><h2>'+tx('پرچم '+flagDisplayName(flag)+' را مونتاژ کن.', 'Forge the '+flagDisplayName(flag)+' flag.')+'</h2><p>'+tx('رنگ درست را بردار و در نوار مناسب قرار بده. در مرحله‌های بعدی، کشور و ترتیب رنگ‌ها تغییر می‌کند.','Pick a color and place it in its matching stripe. Later levels change the country and color sequence.')+'</p><div class="cq-flag-pieces">'+a.pieces.map(function(color){var used=a.flagSlots.indexOf(color)>=0;return '<button class="cq-color-piece '+(a.selected===color?'selected':'')+(used?' used':'')+'" style="--flag:'+colors[color]+'" '+(used?'disabled':'data-cq-action="flagPiece" data-cq-piece="'+color+'"')+'><i></i><span>'+labels[color]+'</span></button>';}).join('')+'</div><div class="cq-flag-fact">'+ico('bookOpen',15)+'<span>'+esc(isFa()?flag.factFa:flag.factEn)+'</span></div></aside><div class="cq-flag-board"><div class="cq-flag-slots '+(flag.country==='Germany'||flag.country==='Netherlands'?'horizontal':'')+'">'+slots.map(function(i){var color=a.flagSlots[i];return '<button class="cq-flag-slot '+(color?'filled':'')+'" style="--flag:'+(color?colors[color]:'transparent')+'" data-cq-action="flagSlot" data-cq-slot="'+i+'">'+(color?'<span>'+labels[color]+'</span>':ico('plus',19))+'</button>';}).join('')+'</div><div class="cq-flag-caption">'+esc(flagDisplayName(flag).toUpperCase())+' <span>'+ico('mapPin',13)+' '+esc(flagDisplayCity(flag).toUpperCase())+'</span></div></div></section>');}
  function renderBorder(meta,a){
    var key=a.borderRegion||'europe',region=regionConfig(key),countries=a.borderCountries||connectedCountryCluster(key,5),done=a.links||[],expected=a.expected||bordersInside(key,countries);
    progressAdventure(Math.round(done.length/Math.max(1,expected.length)*100));
    return adventureShell(meta,'<section class="cq-border-stage"><aside class="cq-border-brief"><div class="cq-panel-label">'+ico('link',15)+' '+esc(regionalName(key).toUpperCase())+' · BORDER NETWORK</div><h2>'+tx('مرزهای همسایگی را وصل کن.','Rebuild the border network.')+'</h2><p>'+tx('فقط کشورهایی که همین‌جا می‌بینی بخشی از این چالش هستند. هر خط، یک مرز زمینی واقعی در '+regionalName(key)+' است.','Only the countries on this board belong to this challenge. Every valid line is a real land border in '+regionalName(key)+'.')+'</p><div class="cq-border-legend"><span>'+ico('circleCheck',14)+' '+uiNumber(done.length)+' / '+uiNumber(expected.length)+' '+tx('مرز ثبت شده','borders connected')+'</span><span>'+ico('circleX',14)+' '+uiNumber(a.mistakes||0)+' '+tx('اتصال نادرست','wrong links')+'</span></div></aside><div class="cq-border-board"><svg viewBox="'+region.viewBox+'">'+expected.map(function(edge){var p=edge.split('-'),one=region.countries[p[0]],two=region.countries[p[1]],on=done.indexOf(edge)>=0;return one&&two?'<line class="cq-border-link '+(on?'done':'')+'" x1="'+one.x+'" y1="'+one.y+'" x2="'+two.x+'" y2="'+two.y+'"/>':'';}).join('')+countries.map(function(id){var point=region.countries[id],sel=a.selected===id;return '<g class="cq-border-country '+(sel?'selected':'')+'" data-cq-action="borderCountry" data-cq-country-id="'+id+'" tabindex="0" role="button"><circle cx="'+point.x+'" cy="'+point.y+'" r="25"/><text x="'+point.x+'" y="'+point.y+'">'+esc(countryName(id))+'</text></g>';}).join('')+'</svg></div></section>');
  }
  function detectiveMap(a){
    var key=a.detectiveRegion||'europe',region=regionConfig(key),countries=a.detectiveCountries||connectedCountryCluster(key,5);
    return '<svg class="cq-detective-map" viewBox="'+region.viewBox+'" aria-label="'+esc(regionalName(key))+' case map"><path class="cq-detective-land" d="M30 230L57 85 166 30 305 82 314 210 244 246 107 248Z"/>'+countries.map(function(id){var point=region.countries[id];return '<g class="cq-detective-country" data-cq-action="detectiveCountry" data-cq-country-id="'+id+'" tabindex="0" role="button"><circle cx="'+point.x+'" cy="'+point.y+'" r="14"/><text x="'+point.x+'" y="'+(point.y+30)+'">'+esc(countryName(id))+'</text></g>';}).join('')+'</svg>';
  }
  function renderDetective(meta,a){
    var caseData=a.caseData||DETECTIVE_CASES[0],clues=isFa()?caseData.cluesFa:caseData.cluesEn,needed=a.evidenceNeeded||2,evidence=a.evidence||[],shown=Math.min(clues.length,Math.max(needed,needed+(a.mistakes||0))),left=Math.max(0,needed-evidence.length),key=a.detectiveRegion||'europe';
    progressAdventure(evidence.length>=needed?65:Math.round(evidence.length/needed*55));
    return adventureShell(meta,'<section class="cq-detective-stage"><aside class="cq-case-file"><div class="cq-panel-label">'+ico('search',15)+' '+esc(regionalName(key).toUpperCase())+' CASE FILE</div><h2>'+tx('پروندهٔ موقعیت گمشده','The missing-location case')+'</h2><p>'+tx('مدرک‌ها را بررسی کن و سپس کشور را روی نقشهٔ منطقه‌ای نشان بزن.','Review the evidence, then mark the country directly on its regional map.')+'</p><div class="cq-evidence-list">'+clues.slice(0,shown).map(function(clue,i){var picked=evidence.indexOf(i)>=0;return '<button class="cq-evidence '+(picked?'picked':'')+'" data-cq-action="detectiveEvidence" data-cq-evidence="'+i+'" '+(picked?'disabled':'')+'><span>'+ico(picked?'circleCheck':'search',15)+'</span><b>'+uiNumber(i+1)+'</b><em>'+esc(clue)+'</em></button>';}).join('')+'</div><div class="cq-case-progress">'+ico('layers',15)+' '+(left?tx(uiNumber(left)+' مدرک دیگر لازم است.',uiNumber(left)+' more evidence needed.'):tx('نقشه برای نشانه‌گذاری آماده است.','The map is ready to mark.'))+'</div></aside><div class="cq-detective-board"><div class="cq-detective-title">'+ico('map',16)+' '+tx('نقشهٔ پرونده: ','CASE MAP: ')+esc(regionalName(key))+'</div>'+detectiveMap(a)+'</div></section>');
  }
  function renderTrader(meta,a){
    var cities=['Istanbul','Athens','Rome','Paris','London','Cairo','Tehran','Delhi'],nodes=CITY_NODES,plan=a.tradeGoal||{city:'London',cargo:['olive','maps']},market=(a.market||{})[a.current],canLoad=market&&a.cargo.indexOf(market)<0,goal=a.current===plan.city&&plan.cargo.every(function(item){return a.cargo.indexOf(item)>=0;});
    progressAdventure(Math.min(100,Math.round((a.cargo.length/plan.cargo.length*.5+(a.current===plan.city ? .3 : 0)+((a.visited||[]).length/5*.2))*100)));
    return adventureShell(meta,'<section class="cq-trader-stage"><aside class="cq-trader-panel"><div class="cq-panel-label">'+ico('layers',15)+' GEO TRADER · '+tx('راند ','ROUND ')+uiNumber((a.round||0)+1)+'/'+uiNumber(a.roundGoal||1)+'</div><h2>'+tx('بار را به لندن برسان.', 'Deliver the cargo to London.')+'</h2><p>'+tx('در بازارهای رم و پاریس، بار مناسب را خودت بارگیری کن؛ سپس با سوخت محدود آن را به مقصد برسان.','At the Rome and Paris markets, load the right cargo yourself, then deliver it with limited fuel.')+'</p><div class="cq-trader-stats"><span>'+ico('compass',14)+' '+tx('موقعیت: ','Current: ')+esc(isFa()?nodes[a.current].fa:nodes[a.current].en)+'</span><span>'+ico('gauge',14)+' '+tx('سوخت: ','Fuel: ')+uiNumber(a.fuel)+'</span><span>'+ico('layers',14)+' '+(a.cargo.length?esc(a.cargo.join(' + ')):tx('بار خالی','Empty cargo'))+'</span></div>'+(canLoad?'<button class="cq-trader-load" data-cq-action="tradeLoad" data-cq-cargo="'+market+'">'+ico('layers',16)+'<span>'+tx('بارگیری '+(market==='olive'?'روغن زیتون':'نقشهٔ ناوبری'),'Load '+(market==='olive'?'olive oil':'navigation maps'))+'</span></button>':'')+(goal?'<button class="cq-room-primary" data-cq-action="finishTrader">'+ico('award',16)+'<span>'+tx('تحویل بار','Deliver cargo')+'</span></button>':'<div class="cq-trader-tip">'+ico('map',14)+' '+tx('فقط به شهرهای متصل سفر کن و در بازارهای فعال بارگیری کن.','Travel only to connected cities and load cargo at active markets.')+'</div>')+'</aside><div class="cq-trader-map">'+mapNetwork(cities,TRADER_LINKS,a.current,[], 'tradeNode',null)+'</div></section>');
  }
  function renderTimezone(meta,a){
    var stops=a.timezoneStops||TIMEZONE_POOL.slice(0,3),stop=stops[a.stop]||stops[0],target=(a.targets||[])[a.stop];
    progressAdventure(Math.round(a.stop/stops.length*100));
    var offset='UTC '+(stop.offset>0?'+':'')+stop.offset, tip=stop.offset<0?tx('با حرکت به غرب از UTC، ساعت محلی عقب‌تر می‌رود.','Moving west from UTC makes local time earlier.'):stop.offset>0?tx('با حرکت به شرق از UTC، ساعت محلی جلوتر می‌رود.','Moving east from UTC makes local time later.'):tx('این توقف روی زمان مرجع UTC قرار دارد.','This stop uses the UTC reference time.');
    return adventureShell(meta,'<section class="cq-time-stage"><aside class="cq-time-brief"><div class="cq-panel-label">'+ico('clock',15)+' TIME ZONE SHIFT · '+uiNumber(a.sessionLevel||1)+'/5</div><h2>'+tx('زمان '+stop.fa+' را تنظیم کن.','Set the local time for '+stop.en+'.')+'</h2><p>'+tip+'</p><div class="cq-time-location"><span>'+ico('mapPin',16)+'</span><div><small>'+tx('موقعیت','LOCATION')+'</small><b>'+esc(isFa()?stop.fa:stop.en)+'</b><em>'+stop.lon+' · '+offset+'</em></div></div></aside><div class="cq-time-dial"><div class="cq-globe-longitudes">'+ico('globe',76)+'<i></i><i></i><i></i><b>'+stop.lon+'</b></div><div class="cq-clock-readout"><small>'+tx('زمان محلی','LOCAL TIME')+'</small><strong>'+uiNumber(String(a.time).padStart(2,'0'))+':00</strong><span>'+offset+'</span></div><div class="cq-time-controls"><button data-cq-action="timeMinus">'+ico('arrowLeft',19)+'</button><button class="cq-time-confirm" data-cq-action="timeConfirm">'+ico('check',17)+'<span>'+tx('ثبت زمان','Set time')+'</span></button><button data-cq-action="timePlus">'+ico('plus',19)+'</button></div><p>'+tx('زمان مرجع جهانی UTC: ۱۲:۰۰','Global reference time UTC: 12:00')+'</p></div></section>');
  }
  function renderClimate(meta,a){var gear=[['water','آب','Water','circleCheck'],['shade','سایه‌بان','Sun cover','shield'],['compass','قطب‌نما','Compass','compass'],['coat','پالتوی ضخیم','Heavy coat','shield']],mission=a.climateData||CLIMATE_MISSIONS[0],r1=mission.route==='oasis'?['oasis',tx('مسیر واحه','Oasis route'),tx('آب و پناه','Water & cover'),'layers']:['ridge',tx('خط‌الرأس یخی','Ice ridge'),tx('دید بهتر و مسیر خشک','Clearer, drier route'),'map'],r2=r1[0]==='oasis'?['ridge',tx('خط‌الرأس تپه‌ها','Dune ridge'),tx('مسیر باز و گرم','Open & hot'),'map']:['oasis',tx('مسیر ساحلی','Coastal route'),tx('یخ متحرک و باد','Moving ice & wind'),'layers'];progressAdventure(Math.round((a.pack.length/3*.65+(a.route?.35:0))*100));return adventureShell(meta,'<section class="cq-climate-stage"><aside class="cq-climate-brief"><div class="cq-panel-label">'+ico('sun',15)+' CLIMATE SURVIVAL · LVL '+uiNumber(a.sessionLevel)+'/5</div><h2>'+tx('برای '+mission.fa+' آماده شو.', 'Prepare for '+mission.name+'.')+'</h2><p>'+tx('شرایط محیط را بخوان، تجهیزات مناسب را انتخاب کن و سپس مسیر کم‌خطرتر را مشخص کن. در مراحل بعدی محیط و ریسک تغییر می‌کند.','Read the environment, pack the right equipment, then choose the lower-risk route. Later stages vary the environment and the risk.')+'</p><div class="cq-climate-facts"><span>'+ico('sun',14)+' '+mission.temp+'</span><span>'+ico('circleCheck',14)+' '+esc(isFa()?mission.riskFa:mission.riskEn)+'</span></div></aside><div class="cq-climate-board"><div class="cq-gear-grid">'+gear.map(function(g){var on=a.pack.indexOf(g[0])>=0;return '<button class="cq-gear '+(on?'selected':'')+'" data-cq-action="climateGear" data-cq-gear="'+g[0]+'">'+ico(g[3],21)+'<span>'+esc(isFa()?g[1]:g[2])+'</span><i>'+ico(on?'check':'plus',13)+'</i></button>';}).join('')+'</div><div class="cq-route-choice"><small>'+tx('مسیر را بعد از بستن کوله انتخاب کن','CHOOSE A ROUTE AFTER PACKING')+'</small><div><button class="'+(a.route===r1[0]?'selected':'')+'" data-cq-action="climateRoute" data-cq-route="'+r1[0]+'">'+ico(r1[3],17)+'<span>'+r1[1]+'</span><em>'+r1[2]+'</em></button><button class="'+(a.route===r2[0]?'selected':'')+'" data-cq-action="climateRoute" data-cq-route="'+r2[0]+'">'+ico(r2[3],17)+'<span>'+r2[1]+'</span><em>'+r2[2]+'</em></button></div></div><button class="cq-room-primary cq-climate-submit" data-cq-action="climateSubmit">'+ico('shield',16)+'<span>'+tx('بررسی برنامه','Check survival plan')+'</span></button></div></section>');}
  function renderBuilder(meta,a){
    var key=a.builderRegion||'europe',region=regionConfig(key),module=a.builderData||REGION_BUILD_MODULES[key],item=itemById[module.country],all=[['country',countryName(module.country),countryName(module.country),'map'],['capital',countryCapital(module.country),countryCapital(module.country),'mapPin'],['river',isFa()?module.river[1]:module.river[0],isFa()?module.river[1]:module.river[0],'layers'],['mountain',isFa()?module.mountain[1]:module.mountain[0],isFa()?module.mountain[1]:module.mountain[0],'map']],tokens=all.filter(function(t){return (a.builderExpected||all.map(function(x){return x[0];})).indexOf(t[0])>=0;}),point=region.countries[module.country]||{x:170,y:140},slots=[['country',point.x,point.y],['capital',point.x+17,point.y-28],['river',Math.max(42,point.x-55),point.y+31],['mountain',Math.min(300,point.x+64),point.y+23]];
    progressAdventure(Math.round(a.placed.length/tokens.length*100));
    return adventureShell(meta,'<section class="cq-builder-stage"><aside class="cq-builder-panel"><div class="cq-panel-label">'+ico('map',15)+' '+esc(regionalName(key).toUpperCase())+' · LVL '+uiNumber(a.sessionLevel)+'/5</div><h2>'+tx('نقشهٔ خودت را لایه‌به‌لایه بساز.','Build your map layer by layer.')+'</h2><p>'+tx('این بار نقشهٔ '+regionalName(key)+' را با کشور '+countryName(module.country)+'، پایتخت، رود و رشته‌کوه شاخص آن کامل می‌کنی.','This time, complete a '+regionalName(key)+' map with '+countryName(module.country)+', its capital, and a key river and mountain range.')+'</p><div class="cq-builder-tools">'+tokens.map(function(t){var used=a.placed.indexOf(t[0])>=0;return '<button class="'+(a.selected===t[0]?'selected':'')+(used?' used':'')+'" '+(used?'disabled':'data-cq-action="builderToken" data-cq-token="'+t[0]+'"')+'>'+ico(t[3],16)+'<span>'+esc(t[1])+'</span></button>';}).join('')+'</div></aside><div class="cq-builder-map"><svg viewBox="'+region.viewBox+'"><path class="cq-builder-land" d="M38 218C72 154 113 129 150 68l46 8 38-31 65 50-13 86-51 48-125-1z"/><path class="cq-builder-river '+(a.placed.indexOf('river')>=0?'placed':'')+'" d="M48 '+(point.y+32)+'c55 -17 71 27 131 7s59 -16 112 4"/>'+slots.map(function(s){var t=all.filter(function(x){return x[0]===s[0];})[0],allowed=tokens.indexOf(t)>=0,on=a.placed.indexOf(s[0])>=0;if(!allowed)return '';return '<g class="cq-builder-slot '+(on?'placed':'')+'" data-cq-action="builderSlot" data-cq-slot="'+s[0]+'"><circle cx="'+s[1]+'" cy="'+s[2]+'" r="22"/>' +(on?'<path class="cq-builder-tick" d="M'+(s[1]-9)+' '+s[2]+'l7 7 13-15"/>':'<path class="cq-builder-plus" d="M'+(s[1]-8)+' '+s[2]+'h16M'+s[1]+' '+(s[2]-8)+'v16"/>') +'<text class="cq-builder-label" x="'+s[1]+'" y="'+(s[2]+39)+'">'+(on?esc(t[1]):'')+'</text></g>';}).join('')+'</svg><div class="cq-builder-watermark">'+esc(regionalName(key).toUpperCase())+' · '+uiNumber(a.placed.length)+' / '+uiNumber(tokens.length)+'</div></div></section>');
  }
  function adventureAction(action,target){var a=state.adventure;if(!a)return;
    if(action==='beginAdventure'||action==='resumeCheckpoint'){if(a.pausedAt&&a.started)a.started+=Date.now()-a.pausedAt;a.pausedAt=null;a.mood='';state.view='adventure';save();render();if(a.id==='capitalRun')startRunClock();return;}
    if(action==='mapZoomIn'){a.zoom=Math.min(1.25,+(a.zoom||1)+.1);save();render();return;}if(action==='mapZoomOut'){a.zoom=Math.max(.82,+(a.zoom||1)-.1);save();render();return;}
    if(action==='expeditionStop'){var route=a.route,next=route[a.stage+1],id=target.dataset.cqNode;if(id!==next){a.mistakes++;a.mood='failed';sound('small');save();notify(tx('این توقف بعدی در مسیر نیست. به خط روشن‌شده نگاه کن.','That is not the next stop. Follow the highlighted route.'));return;}var n=CITY_NODES[id];a.stage++;a.score+=20;a.mood='discovering';discover(a,isFa()?n.fa:n.en,isFa()?(n.factFa||n.country+' · '+n.continent):(n.factEn||n.country+' · '+n.continent));save();render();return;}
    if(action==='finishExpedition'){if(a.stage<(a.route||[]).length-1){notify(tx('پیش از ثبت سفر، همهٔ توقف‌ها را کامل کن.','Complete every stop before logging the journey.'));return;}a.score+=50;finishChallenge({distance:4180,bonus:20});return;}
    if(action==='capitalNode'){var nextRun=a.route[a.stage+1],id2=target.dataset.cqNode;if(id2!==nextRun){a.penalty=(a.penalty||0)+3+(a.sessionLevel||1)*2;a.mistakes++;a.mood='failed';sound('small');save();notify(tx('انحراف از مسیر؛ جریمهٔ زمان ثبت شد.','Route deviation: time penalty added.'));render();return;}a.current=id2;a.stage++;a.score+=30;save();if(a.stage===a.route.length-1){var time=Math.floor((Date.now()-a.started)/1000)+(a.penalty||0);a.score+=Math.max(20,120-time);discover(a,'Tokyo',isFa()?CITY_NODES.Tokyo.factFa:CITY_NODES.Tokyo.factEn);finishChallenge({time:time,distance:7100});}else render();return;}
    if(action==='buildPiece'||action==='flagPiece'||action==='builderToken'){a.selected=target.dataset.cqPiece||target.dataset.cqToken;save();render();return;}
    if(action==='buildSlot'){var slot=target.dataset.cqSlot;if(!a.selected){notify(tx('اول یک قطعهٔ کشور بردار.','Select a country piece first.'));return;}if(a.selected===slot){a.placed.push(slot);a.score+=25;a.selected=null;if(a.placed.length===(a.buildPieces||['PT','ES','FR','IT']).length){discover(a,regionalName(a.buildRegion||'europe'),tx('جای کشورها روی نقشه به شما کمک می‌کند همسایه‌ها و دریاهای پیرامون را بهتر ببینید.','Placing countries builds a clearer mental model of neighbours and surrounding seas.'));finishChallenge({distance:1800});}else{save();render();}}else{a.mistakes++;a.mood='failed';sound('small');save();notify(tx('این قطعه با جایگاه انتخاب‌شده هم‌خوان نیست.','This piece does not fit that position.'));}return;}
    if(action==='flagSlot'){var fi=+target.dataset.cqSlot,correct=(a.flagData||FLAG_SETS[0]).order[fi];if(!a.selected){notify(tx('اول یک رنگ را از سینی انتخاب کن.','Select a color from the palette first.'));return;}if(a.selected===correct){a.flagSlots[fi]=a.selected;a.selected=null;a.score+=30;if(a.flagSlots.filter(Boolean).length===3){var flag=a.flagData||FLAG_SETS[0];discover(a,flagDisplayName(flag),isFa()?flag.factFa:flag.factEn);finishChallenge({distance:0});}else{save();render();}}else{a.mistakes++;a.mood='failed';sound('small');save();notify(tx('این رنگ در این بخش از پرچم قرار نمی‌گیرد.','That color does not belong in this flag position.'));}return;}
    if(action==='borderCountry'){var cid=target.dataset.cqCountryId;if(!a.selected){a.selected=cid;save();render();return;}if(a.selected===cid)return;var pair=[a.selected,cid].sort().join('-'),right=a.expected.indexOf(pair)>=0&&!a.links.includes(pair);if(right){a.links.push(pair);a.score+=25;a.selected=null;if(a.links.length===a.expected.length){discover(a,regionalName(a.borderRegion||'europe'),tx('مرز مشترک، همسایه‌ها را در یک شبکهٔ جغرافیایی پیوند می‌دهد.','Shared borders connect neighbours in a geographic network.'));finishChallenge({distance:0});}else{save();render();}}else{a.mistakes++;a.mood='failed';sound('small');a.selected=null;save();notify(tx('این دو کشور در این شبکه مرز مشترک ندارند.','Those two countries do not share a border in this region.'));render();}return;}
    if(action==='detectiveEvidence'){var evidence=+target.dataset.cqEvidence;if(a.evidence.indexOf(evidence)<0){a.evidence.push(evidence);a.score+=5;a.mood='discovering';save();render();}return;}if(action==='detectiveCountry'){var did=target.dataset.cqCountryId,caseData=a.caseData||DETECTIVE_CASES[0];if((a.evidence||[]).length<(a.evidenceNeeded||2)){a.mistakes++;a.mood='failed';sound('small');save();notify(tx('پیش از نشانه‌گذاری نقشه، مدارک کافی به پرونده اضافه کن.','Add the required evidence to the case before marking the map.'));render();return;}if(did===caseData.target){a.score+=Math.max(70,100-(a.mistakes||0)*10);discover(a,caseData.name,isFa()?caseData.factFa:caseData.factEn);finishChallenge({distance:0});}else{a.mistakes++;a.mood='failed';sound('small');save();notify(tx('پرونده هنوز حل نشده؛ سرنخ تازه به پرونده افزوده شد.','Case not solved. A new clue has been added.'));render();}return;}
    if(action==='tradeNode'){var dest=target.dataset.cqNode,connected=TRADER_LINKS.some(function(e){return(e[0]===a.current&&e[1]===dest)||(e[1]===a.current&&e[0]===dest);});if(!connected||a.fuel<=0){a.mistakes++;a.mood='failed';sound('small');save();notify(tx('این مسیر قابل پیمایش نیست یا سوخت کافی نداری.','That route is unavailable or you are out of fuel.'));return;}a.current=dest;a.fuel--;if(a.visited.indexOf(dest)<0)a.visited.push(dest);a.score+=12;save();render();return;}if(action==='tradeLoad'){var cargo=target.dataset.cqCargo,available=(a.market||{})[a.current];if(!available||available!==cargo||a.cargo.indexOf(cargo)>=0){a.mistakes++;a.mood='failed';sound('small');save();notify(tx('این کالا در بازار فعلی برای بارگیری در دسترس نیست.','That cargo is not available to load at this market.'));return;}a.cargo.push(cargo);a.score+=15;a.mood='discovering';save();render();return;}
    if(action==='finishTrader'){var goal=a.tradeGoal||{city:'London',cargo:['olive','maps']};if(a.current!==goal.city||goal.cargo.some(function(item){return a.cargo.indexOf(item)<0;})){notify(tx('ابتدا همهٔ محموله را به مقصد برسان.','Bring every required item to the destination first.'));return;}a.score+=50;discover(a,tx('مسیر مدیترانه تا لندن','Mediterranean route to London'),tx('مسیر حمل‌ونقل خوب به همسایگی، فاصله و منابع هر شهر وابسته است.','Strong trade routes depend on adjacency, distance, and each city’s resources.'));finishChallenge({distance:3400});return;}
    if(action==='timeMinus'){a.time=(a.time+23)%24;save();render();return;}if(action==='timePlus'){a.time=(a.time+1)%24;save();render();return;}if(action==='timeConfirm'){var targetTime=a.targets[a.stop];if(a.time!==targetTime){a.mistakes++;a.mood='failed';sound('small');save();notify(tx('ساعت هنوز با طول جغرافیایی مقصد هماهنگ نیست.','The clock does not yet match the destination longitude.'));return;}a.score+=30;a.stop++;if(a.stop===a.targets.length){discover(a,tx('منطقه‌های زمانی جهان','World time zones'),tx('زمان محلی با اختلاف UTC هر شهر تنظیم می‌شود؛ در این سفر از یک استخر ۱۲ شهری عبور کردی.','Local time follows each city’s UTC offset; this route draws from a twelve-city pool.'));finishChallenge({distance:19200});}else{a.time=(a.targets[a.stop]+5)%24;save();render();}return;}
    if(action==='climateGear'){var gear=target.dataset.cqGear,i=a.pack.indexOf(gear);if(i>=0)a.pack.splice(i,1);else a.pack.push(gear);save();render();return;}if(action==='climateRoute'){a.route=target.dataset.cqRoute;save();render();return;}if(action==='climateSubmit'){var mission=a.climateData||CLIMATE_MISSIONS[0],want=mission.gear,ready=want.every(function(x){return a.pack.indexOf(x)>=0;})&&a.pack.indexOf(mission.bad)<0&&a.route===mission.route;if(!ready){a.mistakes++;a.mood='failed';sound('small');save();notify(tx('برنامه را با آب، سایه‌بان و قطب‌نما کامل کن و مسیر امن‌تر را انتخاب کن.','Pack water, sun cover, and a compass, then choose the safer route.'));return;}a.score+=100;discover(a,mission.name,isFa()?mission.factFa:mission.factEn);finishChallenge({distance:55+(a.sessionLevel||1)*12});return;}
    if(action==='builderSlot'){var bs=target.dataset.cqSlot;if(!a.selected){notify(tx('اول یک لایه را از ابزار انتخاب کن.','Select a map layer from the tools first.'));return;}if(a.selected===bs){a.placed.push(bs);a.selected=null;a.score+=25;if(a.placed.length===(a.builderExpected||['country','capital','river','mountain']).length){discover(a,regionalName(a.builderRegion||'europe'),tx('کشور، پایتخت، رودخانه و رشته‌کوه لایه‌های متفاوت یک نقشهٔ خوانا هستند.','A country, capital, river, and mountain range are distinct layers of a readable map.'));finishChallenge({distance:0});}else{save();render();}}else{a.mistakes++;a.mood='failed';sound('small');save();notify(tx('این لایه در این بخش از نقشه قرار نمی‌گیرد.','That layer does not belong in this map location.'));}return;}
  }
  function renderRoomResult(){var r=state.roomResult||{},meta=adventureById(r.id),isAdventure=r.kind==='adventure';if(!isAdventure){return roomHeader()+'<main class="cq-room-page cq-room-result-page"><section class="cq-room-result"><div class="cq-result-confetti"><i></i><i></i><i></i><i></i><i></i></div><span class="cq-result-ring">'+ico('award',33)+'</span><h1>'+tx('مسیر پایتخت پیدا شد.','Capital route found.')+'</h1><div class="cq-result-actions"><button type="button" class="cq-room-secondary" data-cq-view="games">'+ico('layers',16)+'<span>'+tx('بازگشت به اتاق بازی','Back to Game Room')+'</span></button></div></section></main>'+roomOverlays();}return roomHeader()+'<main class="cq-room-page cq-room-result-page"><section class="cq-room-result"><div class="cq-result-confetti"><i></i><i></i><i></i><i></i><i></i></div><span class="cq-result-ring">'+ico('award',33)+'</span><div class="cq-room-kicker"><span></span>'+tx('ماموریت کامل شد', 'MISSION COMPLETE')+'</div><h1>'+tx('ماجراجویی کامل شد.', 'Adventure complete.')+'</h1><p>'+esc(meta?gameLabel(meta):tx('آکادمی جغرافیا','Geography Academy'))+' · '+tx('یک مهارت جغرافیایی تازه به مسیر یادگیری شما اضافه شد.','A new geography skill has been added to your learning path.')+'</p><div class="cq-result-stats"><div><span>'+ico('target',17)+tx('امتیاز','Score')+'</span><b>'+uiNumber(r.score)+'</b></div><div><span>'+ico('award',17)+tx('XP کسب‌شده','XP earned')+'</span><b>+'+uiNumber(r.xp)+'</b></div><div><span>'+ico('trophy',17)+tx('بهترین رکورد','Best score')+'</span><b>'+uiNumber(r.best)+'</b></div></div><div class="cq-result-route-meta"><span>'+ico('bookOpen',15)+' '+uiNumber((r.discoveries||[]).length)+' '+tx('کشف ثبت‌شده','discoveries logged')+'</span>' +(r.distance?'<span>'+ico('map',15)+' '+uiNumber(r.distance)+' km '+tx('مسیر','traveled')+'</span>':'')+(r.time?'<span>'+ico('clock',15)+' '+uiNumber(r.time)+'s '+tx('زمان','time')+'</span>':'')+'</div><div class="cq-discovered-summary"><div>'+ico('bookOpen',18)+'<span>'+tx('چیزهایی که کشف کردی', 'WHAT YOU DISCOVERED')+'</span></div>'+((r.discoveries||[]).map(function(d){return '<article><b>'+esc(d.title)+'</b><p>'+esc(d.body)+'</p></article>';}).join('')||'<article><p>'+tx('دانش تازه‌ات در پروفایل اصلی Geography Academy ذخیره شده است.','Your new knowledge is saved in the main Geography Academy progression.')+'</p></article>')+'</div><div class="cq-result-actions"><button type="button" class="cq-room-secondary" data-cq-view="games">'+ico('layers',16)+'<span>'+tx('بازگشت به اتاق بازی','Back to Game Room')+'</span></button><button type="button" class="cq-room-primary" data-cq-adventure="'+esc(r.id)+'">'+ico('rotateCcw',16)+'<span>'+tx('دوباره بازی کن','Play Again')+'</span></button></div></section></main>'+roomOverlays();}
  function startRoomGame(kind){if(global.GeoAcademy&&global.GeoAcademy.launchGame){hideGameRoom();var launched=global.GeoAcademy.launchGame(kind);if(launched)return;openGameRoom(true);}notify(tx('بازی اصلی در حال آماده‌شدن است؛ دوباره تلاش کن.','The original game is still preparing. Please try again.'));}

  function renderProfile() {
    var user = currentUser() || { displayName: tx('کاوشگر', 'Explorer') }, l = levelInfo(), playerName = esc(user.displayName || user.username || tx('کاوشگر', 'Explorer'));
    function pstat(label, value) { return '<div class="cq-profile-stat"><span>' + label + '</span><b>' + value + '</b></div>'; }
    return header('profile') + '<main class="cq-page"><div class="cq-kicker">' + tx('گذرنامهٔ بازیکن', 'PLAYER PASSPORT') + '</div><h1 class="cq-title">' + tx('پیشرفتِ ' + playerName, playerName + '\'s progress') + '</h1><p class="cq-subtitle">' + tx('هر آمار از کشف‌ها و سفرهای واقعی روی نقشه ساخته شده است.', 'Every stat is built from real discoveries and journeys on the map.') + '</p><section class="cq-profile-layout"><article class="cq-card cq-profile-card"><div class="cq-profile-head"><div class="cq-profile-avatar">🧭</div><div><h2>' + playerName + '</h2><p>' + tx(l.name + ' · عضو Geography Academy', l.name + ' · Geography Academy member') + '</p></div></div><div class="cq-profile-level"><b>⭐ ' + tx('سطح ', 'Level ') + uiNumber(l.level) + '</b><span>' + uiNumber(state.xp) + ' / ' + uiNumber(l.next) + ' XP</span><div class="cq-progress"><i style="width:' + l.pct + '%"></i></div></div><div class="cq-profile-stats">' + pstat(tx('کشورهای کشف‌شده', 'Countries discovered'), uiNumber(count(state.discovered)) + ' / ۱۹۵') + pstat(tx('پایتخت‌های کشف‌شده', 'Capitals discovered'), uiNumber(count(state.capitals)) + ' / ۱۹۵') + pstat(tx('پرچم‌های جمع‌شده', 'Flags collected'), uiNumber(count(state.flags)) + ' / ۱۹۵') + pstat(tx('نشان‌ها', 'Achievements'), uiNumber(count(state.achievements)) + ' / ۳۰') + '</div></article><aside class="cq-card cq-progression"><h3>🗺️ ' + tx('نقشهٔ پیشرفت', 'PROGRESSION MAP') + '</h3>' + REGIONS.map(function (r) { var on = isRegionUnlocked(r.id); return '<div class="cq-progression-row"><span>' + regionIcon(r, 20) + '</span><b>' + esc(regionName(r.id)) + '</b><span class="' + (on ? 'on' : 'off') + '">' + (on ? (state.completedMissions[r.id] ? '✓ ' + tx('کامل', 'Complete') : '🔓 ' + tx('باز', 'Open')) : '🔒') + '</span></div>'; }).join('') + '<div class="cq-profile-level" style="margin-top:14px"><b>🔥 ' + uiNumber(state.streak) + '</b><span>' + tx('روز پیاپی', 'Day streak') + '</span><p style="color:var(--cq-muted);font-size:10px;margin:6px 0 0">' + tx('اختیاری است؛ هر زمان آماده بودی برگرد.', 'Optional — return whenever you are ready.') + '</p></div></aside></section><section class="cq-learning-note"><strong>⚙️ ' + tx('حفظ قابلیت‌ها', 'ORIGINAL FEATURES') + '</strong><span>' + tx('حساب، ورود گوگل، تنظیمات، حالت روشن/تیره، نقشهٔ کامل و ذخیره‌سازی محلیِ نسخهٔ اصلی همچنان فعال هستند.', 'Your account, Google sign-in, settings, light/dark mode, full map and original local saving stay active.') + '</span></section><button type="button" class="cq-button secondary" data-cq-legacy="profile" style="margin-top:14px">👤 ' + tx('ویرایش پروفایل کامل', 'Edit full profile') + ' ↗</button></main>' + footerOverlays();
  }

  function renderWelcome() {
    var l = levelInfo(), user = currentUser() || {}, welcomeName = esc(user.displayName || user.username || tx('کاوشگر', 'Explorer'));
    root.innerHTML = '<main class="cq-welcome"><div style="position:absolute;top:18px;inset-inline-end:18px;display:flex;gap:8px"><button type="button" class="cq-icon-button" data-cq-theme>' + (document.documentElement.dataset.theme === 'light' ? '☀️' : '🌙') + '</button><button type="button" class="cq-icon-button" data-cq-language>' + (state.language === 'fa' ? 'EN' : 'فا') + '</button></div><section class="cq-welcome-card"><div class="cq-welcome-globe" data-cq-original-globe="98" aria-hidden="true"></div><div class="cq-welcome-brand">' + gameWordmark() + '</div><h1>' + tx('با جهان بکاو، جغرافیا را کشف کن.', 'Explore the World. Discover Geography.') + '</h1><p>' + tx('سلام ' + welcomeName + '! نقشه، مسیرها و رازهای جغرافیایی آماده‌اند. سفر تو با کشف شروع می‌شود.', 'Welcome ' + welcomeName + '! The map, routes and geography secrets are ready. Your journey begins with discovery.') + '</p><button type="button" class="cq-button" data-cq-enter>🌍 ' + tx('ورود به جهان', 'ENTER WORLD') + '</button><div class="cq-welcome-features"><span>🗺️ <b>' + tx('اکتشاف', 'Explore') + '</b></span><span>🎯 <b>' + tx('ماموریت', 'Missions') + '</b></span><span>📖 <b>' + tx('مجموعه', 'Collection') + '</b></span><span>⭐ <b>' + tx('سطح ' + uiNumber(l.level), 'Level ' + l.level) + '</b></span></div></section></main><div class="cq-toast" id="cqToast"></div><div class="cq-moment" id="cqMoment"></div>';
  }
  function render() {
    if (!root || !state) return;
    document.documentElement.dir = state.language === 'fa' ? 'rtl' : 'ltr';
    document.documentElement.lang = state.language === 'fa' ? 'fa' : 'en';
    document.documentElement.dataset.dir = state.language === 'fa' ? 'rtl' : 'ltr';
    root.style.direction = state.language === 'fa' ? 'rtl' : 'ltr';
    document.title = tx('کپیتال‌کوئست — آکادمی جغرافیا', 'CapitalQuest — Geography Academy');
    /* Game Room exposes only the Games Hub and its active game/result screens.
       Original account, profile, dashboard and study views stay in the untouched shell. */
    if (!state.entered || state.view === 'welcome') { state.entered = true; state.view = 'games'; save(); }
    var html;
    if (state.view === 'adventureIntro') html = renderAdventureIntro();
    else if (state.view === 'adventureCheckpoint') html = renderAdventureCheckpoint();
    else if (state.view === 'adventure') html = renderAdventure();
    else if (state.view === 'wordForge') html = renderWordForge();
    else if (state.view === 'geoLab') html = renderGeoLab();
    else if (state.view === 'globePulse') html = pulseGlobeMarkup();
    else if (state.view === 'roomResult') html = renderRoomResult();
    else html = renderGames();
    root.innerHTML = html;
    replaceGameEmoji(root);
    mountOriginalGameGlobes(root);
    restoreMoment();
    if (state.view === 'globePulse') global.setTimeout(pulseMount, 0);
  }
  function pauseAdventure() {
    if (state && state.adventure && !state.adventure.pausedAt) { state.adventure.pausedAt = Date.now(); save(); }
    clearGameTimer();
  }
  /* ==========================================================================
     WORD FORGE — «کارگاه واژه»
     بازی درسِ «معنی کلمهٔ جغرافیا»، ساخته‌شده داخل اتاق بازی.
     مرحله ۱: ساختن واژه از ریشه‌های یونانی
     مرحله ۲: تشخیص هم‌خانواده‌ها (geo / graphy)
     مرحله ۳: اثبات معنی با سه پرسش
     ========================================================================== */
  var WORD_GAME = { id: 'wordForge', icon: 'puzzle', xp: 175, time: '۴ دقیقه', timeEn: '4 min' };
  var WORD_ROOTS = [
    { id: 'ge',       greek: 'γῆ',      latin: 'gē',       fa: 'زمین',           en: 'Earth' },
    { id: 'graphein', greek: 'γράφειν', latin: 'graphein', fa: 'نوشتن · ترسیم',  en: 'to write, to draw' },
    { id: 'lithos',   greek: 'λίθος',   latin: 'líthos',   fa: 'سنگ',            en: 'stone' },
    { id: 'bios',     greek: 'βίος',    latin: 'bíos',     fa: 'زندگی',          en: 'life' },
    { id: 'photos',   greek: 'φῶς',     latin: 'phôs',     fa: 'نور',            en: 'light' },
    { id: 'tele',     greek: 'τῆλε',    latin: 'têle',     fa: 'دور',            en: 'far' }
  ];
  var WORD_FAMILY = [
    { word: 'geology',     fa: 'زمین‌شناسی', root: 'ge' },
    { word: 'geometry',    fa: 'هندسه',       root: 'ge' },
    { word: 'photography', fa: 'عکاسی',       root: 'graphy' },
    { word: 'biography',   fa: 'زندگی‌نامه',  root: 'graphy' },
    { word: 'cartography', fa: 'نقشه‌نگاری',  root: 'graphy' }
  ];
  var WORD_QUIZ = [
    { q: ['ریشهٔ «gē» یعنی چه؟', 'What does the root "gē" mean?'], opts: [['زمین', 'Earth'], ['آب', 'Water'], ['ستاره', 'Star']], a: 0 },
    { q: ['ریشهٔ «graphein» یعنی چه؟', 'What does "graphein" mean?'], opts: [['شمردن', 'Counting'], ['نوشتن و ترسیم', 'Writing and drawing'], ['سفر کردن', 'Travelling']], a: 1 },
    { q: ['پس واژهٔ «جغرافیا» یعنی…', 'So the word "geography" means…'], opts: [['فهرست راه‌ها', 'A list of roads'], ['توصیف و ترسیم زمین', 'Describing and drawing the Earth'], ['مطالعهٔ ستاره‌ها', 'The study of the stars']], a: 1 }
  ];

  function wfRootById(id) { return WORD_ROOTS.filter(function (r) { return r.id === id; })[0]; }
  function wfBest() { return (+state.wordForgeBest) || 0; }
  function wfNewSession() {
    state.wordForge = { stage: 1, slots: [], score: 0, mistakes: 0, step: 0, done: false, started: Date.now(), triedFamily: {}, triedQuiz: {} };
    return state.wordForge;
  }
  function wfSession(create) {
    if (!state.wordForge) { if (create) return wfNewSession(); return null; }
    var s = state.wordForge;
    s.slots = s.slots || []; s.triedFamily = s.triedFamily || {}; s.triedQuiz = s.triedQuiz || {};
    if (typeof s.stage !== 'number') s.stage = 1;
    if (typeof s.step !== 'number') s.step = 0;
    return s;
  }

  /* ------------------------------ section ----------------------------- */
  function wfSection() {
    return '<section id="cqWordForge" class="cq-room-section-block cq-wf-section">' +
        '<div class="cq-room-section-title"><div><span>' + tx('۰۲ / بازی درس · ریشهٔ واژه', '02 / CLASS GAME · WORD ORIGINS') + '</span><h2>' + tx('کارگاه واژه', 'Word Forge') + '</h2></div>' +
        '<p>' + tx('بازی درسِ معنی کلمهٔ جغرافیا: از دو ریشهٔ یونانی تا معنی امروزی. سه مرحله، امتیاز و رکورد.', 'The class game on the meaning of “geography”: from two Greek roots to today’s meaning. Three stages, scored, with a best record.') + '</p></div>' +
        wordForgeCard() + '</section>';
  }

  /* ------------------------------- card ------------------------------- */
  function wordForgeCard() {
    var best = wfBest();
    return '<article class="cq-wf-card">' +
        '<div class="cq-wf-card-visual" aria-hidden="true">' +
          '<span class="cq-wf-glyph">γῆ</span><span class="cq-wf-op">+</span><span class="cq-wf-glyph alt">γράφειν</span>' +
          '<span class="cq-wf-op">=</span><span class="cq-wf-glyph result">جغرافیا</span>' +
        '</div>' +
        '<div class="cq-wf-card-copy">' +
          '<div class="cq-adventure-card-top"><span>' + tx('بازی درس · ریشه‌شناسی واژه', 'CLASS GAME · WORD ORIGINS') + '</span><b>' + ico('puzzle', 13) + ' 3</b></div>' +
          '<h3>' + tx('کارگاه واژه: جغرافیا یعنی چه؟', 'Word Forge: what does "geography" mean?') + '</h3>' +
          '<p>' + tx('واژه را از دو ریشهٔ یونانی‌اش بساز، هم‌خانواده‌ها را بشناس و در پایان با سه پرسش، معنی را ثابت کن.', 'Build the word from its two Greek roots, meet its word family, then prove the meaning with three questions.') + '</p>' +
          '<div class="cq-wf-card-meta">' +
            '<span>' + ico('timer', 13) + ' ' + esc(isFa() ? WORD_GAME.time : WORD_GAME.timeEn) + '</span>' +
            '<span>' + ico('award', 13) + ' +' + uiNumber(WORD_GAME.xp) + ' XP</span>' +
            (best ? '<span>' + ico('trophy', 13) + ' ' + uiNumber(best) + '</span>' : '') +
          '</div>' +
          '<button type="button" class="cq-room-primary" data-cq-word="start">' + ico('play', 15) + '<span>' + tx('شروع کارگاه واژه', 'Start Word Forge') + '</span></button>' +
        '</div>' +
      '</article>';
  }

  /* ------------------------------ shell ------------------------------- */
  function wfHud(s) {
    var steps = [
      [1, tx('ریشه‌ها', 'Roots')],
      [2, tx('هم‌خانواده', 'Word family')],
      [3, tx('معنی', 'Meaning')]
    ];
    var pills = steps.map(function (st) {
      var on = s.stage === st[0] ? ' active' : (s.stage > st[0] ? ' done' : '');
      return '<span class="cq-wf-step' + on + '"><i>' + uiNumber(st[0]) + '</i>' + esc(st[1]) + '</span>';
    }).join('');
    return '<section class="cq-wf-hud">' +
        '<div class="cq-wf-hud-head"><div><span class="cq-wf-kicker">' + tx('بازی درس', 'CLASS GAME') + '</span>' +
          '<h1>' + tx('کارگاه واژه', 'Word Forge') + '</h1></div>' +
        '<div class="cq-wf-hud-score"><small>' + tx('امتیاز', 'SCORE') + '</small><b>' + uiNumber(s.score) + '</b></div></div>' +
        '<div class="cq-wf-steps">' + pills + '</div>' +
      '</section>';
  }

  function wfResult(s) {
    var best = wfBest();
    var fresh = s.score >= best;
    return roomHeader() + '<main class="cq-room-page cq-wf-page">' +
      '<button type="button" class="cq-room-back" data-cq-view="games">' + ico('arrowRight', 15) + '<span>' + tx('بازگشت به اتاق بازی', 'Back to Game Room') + '</span></button>' +
      '<section class="cq-wf-result">' +
        '<div class="cq-wf-result-ring"><b>' + uiNumber(s.score) + '</b><small>' + tx('از ۱۷۵', 'OF 175') + '</small></div>' +
        '<h2>' + tx('واژه را ساختی و معنی‌اش را ثابت کردی.', 'You built the word and proved its meaning.') + '</h2>' +
        '<p class="cq-wf-lead">' + tx('جغرافیا واژه‌ای یونانی است: «gē» یعنی زمین و «graphein» یعنی نوشتن و ترسیم. پس جغرافیا یعنی توصیف و ترسیم زمین — همان کاری که اراتوستن در اسکندریه با اندازه‌گیری محیط زمین آغاز کرد.', 'Geography is a Greek word: "gē" means Earth and "graphein" means to write or draw. So geography means describing and drawing the Earth — exactly what Eratosthenes began in Alexandria by measuring the planet.') + '</p>' +
        '<div class="cq-wf-recap">' +
          '<span>' + ico('check', 14) + tx('gē = زمین', 'gē = Earth') + '</span>' +
          '<span>' + ico('check', 14) + tx('graphein = نوشتن و ترسیم', 'graphein = write / draw') + '</span>' +
          '<span>' + ico('check', 14) + tx('جغرافیا = توصیف زمین', 'geography = describing the Earth') + '</span>' +
        '</div>' +
        '<div class="cq-wf-result-meta"><span>' + ico('trophy', 14) + tx('بهترین رکورد', 'BEST') + ': ' + uiNumber(best) + (fresh ? ' · ' + tx('رکورد تازه', 'NEW RECORD') : '') + '</span>' +
          '<span>' + ico('circleX', 14) + tx('خطا', 'MISTAKES') + ': ' + uiNumber(s.mistakes) + '</span></div>' +
        '<div class="cq-wf-actions"><button type="button" class="cq-room-primary" data-cq-word="restart">' + ico('refresh', 15) + '<span>' + tx('یک بار دیگر', 'Play again') + '</span></button>' +
        '<button type="button" class="cq-room-secondary" data-cq-view="games">' + ico('gamepad', 15) + '<span>' + tx('بازگشت به اتاق بازی', 'Back to Game Room') + '</span></button></div>' +
      '</section>' +
      roomOverlays() + '</main>';
  }

  /* ----------------------------- stage 1 ----------------------------- */
  function wfStage1(s) {
    var slots = [0, 1].map(function (i) {
      var id = s.slots[i], root = id ? wfRootById(id) : null;
      return '<button type="button" class="cq-wf-slot' + (root ? ' filled' : '') + '" data-cq-word="clear" data-cq-slot="' + i + '" aria-label="' + esc(root ? (isFa() ? root.fa : root.en) : tx('جای خالی', 'Empty slot')) + '">' +
        (root ? '<b>' + root.greek + '</b><em>' + root.latin + '</em><span>' + esc(isFa() ? root.fa : root.en) + '</span>' : '<i>?</i>') +
        '</button>';
    }).join('<span class="cq-wf-plus" aria-hidden="true">+</span>');
    var tiles = WORD_ROOTS.map(function (r) {
      var used = s.slots.indexOf(r.id) >= 0;
      return '<button type="button" class="cq-wf-tile' + (used ? ' used' : '') + '" data-cq-word="root" data-cq-root="' + r.id + '"' + (used ? ' disabled' : '') + '>' +
        '<b>' + r.greek + '</b><em>' + r.latin + '</em><span>' + esc(isFa() ? r.fa : r.en) + '</span></button>';
    }).join('');
    return '<section class="cq-wf-board">' +
        '<div class="cq-wf-prompt"><span class="cq-wf-tag">' + tx('مرحلهٔ ۱', 'STAGE 1') + '</span>' +
        '<h2>' + tx('واژه را از دو ریشهٔ درست بساز', 'Build the word from its two real roots') + '</h2>' +
        '<p>' + tx('چهار ریشهٔ دیگر فریب‌دهنده‌اند. آن دو قطعه‌ای را انتخاب کن که با هم «توصیف و ترسیم زمین» می‌سازند.', 'Four of the roots are decoys. Pick the two pieces that together mean "describing and drawing the Earth".') + '</p></div>' +
        '<div class="cq-wf-slots">' + slots + '<span class="cq-wf-eq" aria-hidden="true">=</span><span class="cq-wf-target">' + tx('جغرافیا', 'geography') + '</span></div>' +
        '<div class="cq-wf-rail">' + tiles + '</div>' +
        '<div class="cq-wf-actions">' +
          '<button type="button" class="cq-room-primary" data-cq-word="check"' + (s.slots.length === 2 ? '' : ' disabled') + '>' + ico('check', 15) + '<span>' + tx('بررسی ترکیب', 'Check the pair') + '</span></button>' +
          '<button type="button" class="cq-room-secondary" data-cq-word="reset">' + ico('refresh', 15) + '<span>' + tx('پاک کردن', 'Clear') + '</span></button>' +
        '</div>' +
      '</section>';
  }

  /* ----------------------------- stage 2 ----------------------------- */
  function wfStage2(s) {
    var doneCount = WORD_FAMILY.filter(function (f) { return s.triedFamily[f.word]; }).length;
    var rows = WORD_FAMILY.map(function (f, i) {
      var solved = !!s.triedFamily[f.word];
      var right = solved && s.triedFamily[f.word] === f.root;
      return '<div class="cq-wf-family-row' + (solved ? ' solved' : '') + '">' +
          '<div class="cq-wf-family-word"><b>' + f.word + '</b><small>' + esc(f.fa) + '</small>' +
            (solved ? '<i class="cq-wf-mark ' + (right ? 'ok' : 'no') + '">' + ico(right ? 'check' : 'circleX', 13) + '</i>' : '') +
          '</div>' +
          '<div class="cq-wf-family-choices">' +
            '<button type="button" class="cq-wf-choice' + (solved && f.root === 'ge' ? ' right' : '') + '" data-cq-word="family" data-cq-index="' + i + '" data-cq-pick="ge"' + (solved ? ' disabled' : '') + '><b>geo</b><span>' + tx('زمین', 'Earth') + '</span></button>' +
            '<button type="button" class="cq-wf-choice' + (solved && f.root === 'graphy' ? ' right' : '') + '" data-cq-word="family" data-cq-index="' + i + '" data-cq-pick="graphy"' + (solved ? ' disabled' : '') + '><b>graphy</b><span>' + tx('نوشتن / ترسیم', 'write / draw') + '</span></button>' +
          '</div>' +
        '</div>';
    }).join('');
    return '<section class="cq-wf-board">' +
        '<div class="cq-wf-prompt"><span class="cq-wf-tag">' + tx('مرحلهٔ ۲', 'STAGE 2') + '</span>' +
        '<h2>' + tx('هر واژه کدام ریشه را دارد؟', 'Which root lives inside each word?') + '</h2>' +
        '<p>' + tx('همین دو ریشه در ده‌ها واژهٔ امروزی تکرار شده‌اند. برای هر واژه، ریشهٔ اصلی‌اش را انتخاب کن.', 'The same two roots recur in dozens of modern words. For each word, choose the root it carries.') + '</p>' +
        '<div class="cq-wf-progress"><i style="width:' + Math.round((doneCount / WORD_FAMILY.length) * 100) + '%"></i><span>' + uiNumber(doneCount) + ' / ' + uiNumber(WORD_FAMILY.length) + '</span></div></div>' +
        '<div class="cq-wf-family">' + rows + '</div>' +
      '</section>';
  }

  /* ----------------------------- stage 3 ----------------------------- */
  function wfStage3(s) {
    var q = WORD_QUIZ[s.step] || WORD_QUIZ[0];
    var opts = q.opts.map(function (o, i) {
      return '<button type="button" class="cq-wf-option" data-cq-word="answer" data-cq-answer="' + i + '">' +
        '<b>' + esc(isFa() ? o[0] : o[1]) + '</b></button>';
    }).join('');
    return '<section class="cq-wf-board">' +
        '<div class="cq-wf-prompt"><span class="cq-wf-tag">' + tx('مرحلهٔ ۳', 'STAGE 3') + '</span>' +
        '<h2>' + esc(isFa() ? q.q[0] : q.q[1]) + '</h2>' +
        '<p>' + tx('پرسش ' + uiNumber(s.step + 1) + ' از ۳', 'Question ' + (s.step + 1) + ' of 3') + '</p></div>' +
        '<div class="cq-wf-options">' + opts + '</div>' +
      '</section>';
  }

  function renderWordForge() {
    var s = wfSession(true);
    if (s.done) return wfResult(s);
    var body = s.stage === 1 ? wfStage1(s) : (s.stage === 2 ? wfStage2(s) : wfStage3(s));
    return roomHeader() + '<main class="cq-room-page cq-wf-page">' +
      '<button type="button" class="cq-room-back" data-cq-view="games">' + ico('arrowRight', 15) + '<span>' + tx('بازگشت به اتاق بازی', 'Back to Game Room') + '</span></button>' +
      wfHud(s) + body + roomOverlays() + '</main>';
  }

  /* ----------------------------- actions ----------------------------- */
  function wfFinish(s) {
    s.done = true; s.finishedAt = Date.now();
    if (s.score > wfBest()) state.wordForgeBest = s.score;
    save();
    reward('award', tx('کارگاه واژه', 'WORD FORGE'), tx('واژه ساخته شد و معنی‌اش ثبت شد.', 'The word is built and its meaning is locked in.'), s.score);
    render();
  }

  function wordForgeAction(action, target) {
    if (action === 'start' || action === 'restart') {
      wfNewSession(); state.view = 'wordForge'; save(); render(); return;
    }
    var s = wfSession(false);
    if (!s || s.done) return;

    if (action === 'root') {
      var id = target.dataset.cqRoot;
      if (s.slots.indexOf(id) >= 0) return;
      if (s.slots.length >= 2) return;
      s.slots.push(id); sound('tick'); save(); render(); return;
    }
    if (action === 'clear') {
      var i = +target.dataset.cqSlot;
      if (!s.slots[i]) return;
      s.slots.splice(i, 1); sound('tick'); save(); render(); return;
    }
    if (action === 'reset') { s.slots = []; save(); render(); return; }
    if (action === 'check') {
      if (s.slots.length !== 2) return;
      if (s.slots[0] === 'ge' && s.slots[1] === 'graphein') {
        s.score += 40; s.stage = 2; s.slots = []; sound('big');
        notify(tx('درست است: γῆ + γράφειν — توصیف و ترسیم زمین.', 'Correct: gē + graphein — describing and drawing the Earth.'), 'ok');
      } else {
        s.mistakes++; sound('wrong');
        notify(tx('این ترکیب «توصیف زمین» نمی‌شود؛ به معنی هر ریشه دقت کن.', 'That pair does not mean "describing the Earth". Check each root’s meaning.'), 'gold');
      }
      save(); render(); return;
    }
    if (action === 'family') {
      var idx = +target.dataset.cqIndex, pick = target.dataset.cqPick, f = WORD_FAMILY[idx];
      if (!f || s.triedFamily[f.word]) return;
      var first = true;
      if (pick === f.root) {
        s.triedFamily[f.word] = pick;
        if (first) s.score += 15;
        sound('success');
      } else {
        s.triedFamily[f.word] = 'no';
        s.mistakes++; sound('wrong');
        notify(tx('این واژه ریشهٔ دیگری دارد؛ دوباره نگاه کن.', 'That word carries the other root. Look again.'), 'gold');
        save(); render(); return;
      }
      var solved = WORD_FAMILY.filter(function (x) { return !!s.triedFamily[x.word]; }).length;
      if (solved >= WORD_FAMILY.length) { s.stage = 3; s.step = 0; sound('big'); }
      save(); render(); return;
    }
    if (action === 'answer') {
      var q = WORD_QUIZ[s.step]; if (!q) return;
      var pick2 = +target.dataset.cqAnswer;
      if (pick2 === q.a) {
        if (!s.triedQuiz[s.step]) s.score += 20;
        s.triedQuiz[s.step] = true;
        s.step++;
        sound('success');
        if (s.step >= WORD_QUIZ.length) { save(); wfFinish(s); return; }
        save(); render(); return;
      }
      s.mistakes++; sound('wrong');
      s.triedQuiz[s.step] = true;
      notify(tx('نه؛ به معنی ریشه‌ها برگرد.', 'Not quite — go back to the root meanings.'), 'gold');
      save(); render(); return;
    }
  }

  function setView(view) {
    if (view === 'games' && (state.view === 'adventure' || state.view === 'adventureIntro' || state.view === 'adventureCheckpoint')) pauseAdventure();
    if (view !== 'geoLab') geoLabStopClock();
    state.view = view; save(); render(); window.scrollTo(0, 0);
  }
  function openRegion(id) {
    if (!isRegionUnlocked(id)) { notify(tx('این مسیر هنوز در مه است. با XP و ماموریت‌ها آن را باز کن.', 'This route is still in the mist. Unlock it through XP and missions.'), 'gold'); return; }
    state.region = id; state.visitedRegions[id] = true; state.view = 'region'; checkAchievements(); save(); render(); window.scrollTo(0, 0);
  }
  function openCountry(id) {
    var item = itemById[id];
    if (!item) return;
    if (!countryAvailable(item)) { notify(tx('این کشور هنوز ناشناخته است؛ مسیر مأموریت را ادامه بده تا باز شود.', 'This country is still unknown. Continue the mission route to unlock it.'), 'gold'); return; }
    state.region = regionForItem(item); state.country = id; state.view = 'country';
    var newOne = addCountry(id);
    save(); render(); window.scrollTo(0, 0);
    if (newOne) setTimeout(function () { showMoment('sparkles', tx('کشور جدید کشف شد', 'NEW COUNTRY DISCOVERED'), displayCountry(item), 20); }, 20);
    if (!newOne) notify(tx('به اشیای کشف این کشور سر بزن.', 'Visit this country’s discovery objects.'));
  }
  function handleMapCountry(id) {
    if (state.view === 'capitalHunt') {
      if (id === state.huntTarget) {
        state.locations[id] = state.locations[id] || Date.now();
        state.miniGames.hunt = (+state.miniGames.hunt || 0) + 1;
        /* This awards through the existing Academy store, not the retired World profile. */
        try { if (global.GeoAcademy && global.GeoAcademy.awardPoints) global.GeoAcademy.awardPoints(60); } catch (e) {}
        state.roomResult = { score: 1, xp: 60, best: state.miniGames.hunt };
        state.view = 'roomResult'; save(); sound('success'); render(); window.scrollTo(0, 0);
      } else notify(tx('سرنخ را دنبال کن؛ پایتخت در کشور دیگری روی نقشه پنهان شده است.', 'Follow the clue — the capital is in another country on the map.'));
    } else openCountry(id);
  }
  function handleMemory(key) {
    var m = state.memory; if (!m || m.matched[key]) return;
    if (!m.selected) { m.selected = key; save(); render(); return; }
    if (m.selected === key) return;
    var old = m.selected, a = old.split(':'), b = key.split(':');
    if (a[0] === b[0] && a[1] !== b[1]) {
      m.matched[old] = true; m.matched[key] = true; m.selected = ''; save();
      if (Object.keys(m.matched).length === m.deck.length) {
        state.miniGames.memory = (+state.miniGames.memory || 0) + 1; state.memory = null; save();
        reward('puzzle', tx('بازی کوتاه کامل شد', 'MINI GAME COMPLETE'), tx('قطب‌نمای حافظه کامل شد!', 'Memory Compass complete!'), 50);
        setTimeout(function () { if (state.view === 'games') render(); }, 500);
      } else { sound('small'); notify(tx('مسیر درست پیدا شد! ✨', 'Correct route found! ✨')); render(); }
    } else {
      m.selected = ''; save(); notify(tx('این دو مسیر با هم یکی نیستند؛ دوباره نگاه کن.', 'These two routes do not belong together. Look again.')); render();
    }
  }
  function toggleTheme() {
    var next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    document.documentElement.dataset.theme = next;
    try { if (global.Store) global.Store.set('theme', next); } catch (e) {}
    render();
  }
  function toggleLanguage() {
    var next = state.language === 'fa' ? 'en' : 'fa';
    state.language = next;
    syncHostLanguage(next);
    if (returnButton) returnButton.innerHTML = ico('globe', 16) + tx('بازگشت به دنیای بازی', 'Return to Game World');
    save(); render();
  }
  function restoreOriginalDocument() {
    var originalLanguage = global.Store && global.Store.state ? (global.Store.state.lang || global.Store.state.language || 'fa') : 'fa';
    document.documentElement.dir = originalLanguage === 'fa' ? 'rtl' : 'ltr';
    document.documentElement.lang = originalLanguage === 'fa' ? 'fa' : 'en';
    document.documentElement.dataset.dir = originalLanguage === 'fa' ? 'rtl' : 'ltr';
  }
  function hideGameRoom() {
    geoLabStopClock();
    if (!root) return;
    state.resumeRoom = false;
    save();
    root.style.display = 'none';
    document.body.classList.remove('cq-world-active');
    restoreOriginalDocument();
  }
  function returnToHome() {
    pauseAdventure();
    hideGameRoom();
    if (returnButton) returnButton.classList.remove('show');
    window.scrollTo(0, 0);
  }
  function openLegacy(mode) {
    pauseAdventure();
    hideGameRoom();
    setTimeout(function () {
      var button = document.querySelector('[data-mode="' + mode + '"]');
      if (button) button.click();
      else if (mode === 'academy') { var academy = $('#academyNav'); if (academy) academy.click(); }
      else if (mode === 'profile') { var account = $('#accountCard'); if (account) account.click(); }
    }, 60);
  }
  function returnToWorld() { openGameRoom(true); }
  function addHomeGameRoomEntry() {
    var slot = document.getElementById('academySlot');
    if (!slot || slot.querySelector('.cq-home-game-room')) return;
    var entry = document.createElement('button');
    entry.type = 'button'; entry.className = 'ac-nav-btn cq-home-game-room';
    entry.setAttribute('aria-label', siteTx('باز کردن اتاق بازی', 'Open Game Room'));
    entry.innerHTML = '<span class="ac-nav-ico cq-home-game-room-icon">' + ico('gamepad', 18) + '</span><span class="ac-nav-meta"><span class="ac-nav-name">' + siteTx('اتاق بازی', 'GAME ROOM') + '</span><span class="ac-nav-sub">' + siteTx('بازی‌های تعاملی جغرافیا', 'Interactive geography games') + '</span></span><span class="ac-nav-chev">' + ico('chevronRight', 16) + '</span>';
    entry.addEventListener('click', function () { openGameRoom(false); });
    slot.appendChild(entry);
  }
  function patchHomeNavigation() {
    var academy = global.GeoAcademy;
    if (!academy) return;
    if (!academy._cqGameRoomNavPatched && academy.renderNav) {
      var originalRenderNav = academy.renderNav;
      academy.renderNav = function () {
        var result = originalRenderNav.apply(academy, arguments);
        addHomeGameRoomEntry();
        return result;
      };
      academy._cqGameRoomNavPatched = true;
    }
    if (academy.renderNav) academy.renderNav(false);
    else addHomeGameRoomEntry();
  }
  function bind() {
    root.addEventListener('click', function (event) {
      var target = event.target.closest ? event.target.closest('[data-cq-word],[data-cq-home],[data-cq-view],[data-cq-play],[data-cq-adventure],[data-cq-action],[data-cq-pulse],[data-cq-geo],[data-cq-region],[data-cq-country],[data-cq-discover],[data-cq-tab],[data-cq-collection-region],[data-cq-memory],[data-cq-language],[data-cq-theme],[data-cq-sound],[data-cq-legacy],[data-cq-scroll-hunt],[data-cq-scroll-memory]') : null;
      if (!target || target.disabled) return;
      if (target.hasAttribute('data-cq-home')) { returnToHome(); return; }
      if (target.hasAttribute('data-cq-play')) { startRoomGame(target.getAttribute('data-cq-play')); return; }
      if (target.hasAttribute('data-cq-adventure')) { startAdventure(target.getAttribute('data-cq-adventure')); return; }
      if (target.hasAttribute('data-cq-geo')) { geoLabAction(target.getAttribute('data-cq-geo'), target); return; }
      if (target.hasAttribute('data-cq-pulse')) { pulseAction(target.getAttribute('data-cq-pulse'), target); return; }
      if (target.hasAttribute('data-cq-action')) { adventureAction(target.getAttribute('data-cq-action'), target); return; }
      if (target.hasAttribute('data-cq-word')) { wordForgeAction(target.getAttribute('data-cq-word'), target); return; }
      if (target.hasAttribute('data-cq-view')) { setView(target.getAttribute('data-cq-view')); return; }
      if (target.hasAttribute('data-cq-region')) { openRegion(target.getAttribute('data-cq-region')); return; }
      if (target.hasAttribute('data-cq-country')) { handleMapCountry(target.getAttribute('data-cq-country')); return; }
      if (target.hasAttribute('data-cq-discover')) { addDiscovery(state.country, target.getAttribute('data-cq-discover')); render(); return; }
      if (target.hasAttribute('data-cq-tab')) { state.collectionTab = target.getAttribute('data-cq-tab'); save(); render(); return; }
      if (target.hasAttribute('data-cq-collection-region')) { state.collectionRegion = target.getAttribute('data-cq-collection-region'); save(); render(); return; }
      if (target.hasAttribute('data-cq-memory')) { handleMemory(target.getAttribute('data-cq-memory')); return; }
      if (target.hasAttribute('data-cq-language')) { toggleLanguage(); return; }
      if (target.hasAttribute('data-cq-theme')) { toggleTheme(); return; }
      if (target.hasAttribute('data-cq-sound')) { state.sound = !state.sound; save(); render(); return; }
      if (target.hasAttribute('data-cq-legacy')) { openLegacy(target.getAttribute('data-cq-legacy')); return; }
      if (target.hasAttribute('data-cq-scroll-hunt')) { var h = $('#cqHunt', root); if (h) h.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
      if (target.hasAttribute('data-cq-scroll-memory')) { var m = $('#cqMemory', root); if (m) m.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
    root.addEventListener('keydown', function (event) {
      if ((event.key === 'Enter' || event.key === ' ') && event.target && event.target.hasAttribute('data-cq-geo')) { event.preventDefault(); geoLabAction(event.target.getAttribute('data-cq-geo'), event.target); return; }
      if ((event.key === 'Enter' || event.key === ' ') && event.target && event.target.hasAttribute('data-cq-country')) { event.preventDefault(); handleMapCountry(event.target.getAttribute('data-cq-country')); }
      if ((event.key === 'Enter' || event.key === ' ') && event.target && event.target.hasAttribute('data-cq-region')) { event.preventDefault(); openRegion(event.target.getAttribute('data-cq-region')); }
    });
  }
  function patchDataSystem() {
    if (!global.Store || global.Store._cqWorldPatched) return;
    global.Store._cqWorldPatched = true;
    var exportOld = global.Store.exportJSON, importOld = global.Store.importJSON, clearOld = global.Store.clearProgress;
    global.Store.exportJSON = function (user) {
      var result = exportOld(user);
      try { var pack = JSON.parse(result); pack.capitalQuestWorld = state; return JSON.stringify(pack, null, 2); } catch (e) { return result; }
    };
    global.Store.importJSON = function (text) {
      var pack; try { pack = JSON.parse(text); } catch (e) { return importOld(text); }
      var result = importOld(text);
      if (pack.capitalQuestWorld) { state = normaliseState(pack.capitalQuestWorld); save(); }
      return result;
    };
    global.Store.clearProgress = function () {
      /* “Reset all progress” also clears this room’s independent discovery,
         mission, adventure and daily-game state. Keep the signed-in account
         and its interface preferences, but remove every progression record. */
      clearOld();
      state = blankState();
      try { if (global.localStorage) global.localStorage.removeItem('capitalquest:world:v2'); } catch (e) {}
      if (global.Store.state) delete global.Store.state.capitalQuestWorld;
      if (global.Store.save) global.Store.save();
      if (root && root.style.display !== 'none') render();
    };
  }
  function initialiseRoom() {
    /* Begin decoding the embedded Earth texture before the player opens World Pulse. */
    pulseEnsureTexture();
    if (!currentUser() || !global.Store) { setTimeout(initialiseRoom, 300); return false; }
    if (!root) {
      root = document.createElement('div'); root.id = 'capitalquestWorld'; root.className = 'cq-game-root'; root.style.display = 'none'; document.body.appendChild(root);
      load(); syncRoomLanguage(); updateStreak(); patchDataSystem(); bind();
      /* The original Academy persists its own lesson route. Preserve the visible
         Game Room route too, so a browser refresh returns the player here. */
      if (state.resumeRoom) global.setTimeout(function () { if (state && state.resumeRoom) openGameRoom(true); }, 0);
    }
    patchHomeNavigation();
    return true;
  }
  function openGameRoom(skipWaitDeck) {
    var reveal = function () {
      if (!initialiseRoom()) return;
      if (!roomHydrated) {
        roomHydrated = true;
        try { if (global.Store && global.Store.state && global.Store.state.capitalQuestWorld) { load(); syncRoomLanguage(); } } catch (e) {}
      }
      clearGameTimer(); geoLabStopClock(); syncRoomLanguage();
      /* Deliberately entering opens the hub; refreshing preserves the visible
         game, result, or geography-lab route instead. */
      var resuming = !!state.resumeRoom && state.view && state.view !== 'welcome';
      state.entered = true;
      if (!resuming) { state.view = 'games'; state.roomResult = null; }
      state.resumeRoom = true;
      save();
      document.body.classList.add('cq-world-active');
      root.style.display = '';
      render(); window.scrollTo(0, 0);
    };
    if (skipWaitDeck) { reveal(); return; }
    completeVisualLoader(reveal);
  }

  global.CQGame = { open: openGameRoom, openRoom: openGameRoom, returnToWorld: returnToWorld, returnHome: returnToHome, syncRoom: syncRoom, state: function () { return state; } };
  /* Important: setup is non-visual. The established CapitalQuest home remains initial. */
  installUnifiedIconSystem();
  /* The authentication flow invokes the local wait deck after a successful entry. */
  initialiseRoom();
})(window);
