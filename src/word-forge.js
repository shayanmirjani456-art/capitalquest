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
