/* 20-geography-academy-self-conta.js — extracted from the single-file build by tools/split.py */
/* ------------------------------------------------------------------
   Geography Academy — self-contained learning module for CapitalQuest
   ------------------------------------------------------------------
   Grades 7–12 → lessons → learn · tips · activity · games.
   Own state, own localStorage slot (per account), own renderers:
     renderGeographyHome / renderGeographyGrade / renderGeographyLesson /
     renderGeographyQuiz / renderGeographyProgress
   The host app only calls the small public API at the bottom.
------------------------------------------------------------------- */
(function (global) {
  'use strict';

  var DATA = global.GEO_ACADEMY_DATA || { grades: [] };
  var GRADES = DATA.grades;
  var BASE_KEY = 'capitals-pro:academy';
  var PASS = 70;                     // % needed to complete a lesson
  var PTS = { answer: 10, activity: 20, lesson: 50 };

  var B = null;                      // bridge supplied by the host app
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function ico(n, s, c) { return global.Icons.svg(n, s, c); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function li() { return global.I18n.getLang() === 'fa' ? 1 : 0; }
  function L2(pair) { return pair ? pair[li()] : ''; }
  var PD = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  function fmt(n) { var s = String(n); return li() ? s.replace(/[0-9]/g, function (d) { return PD[+d]; }) : s; }
  function cssVar(n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function dayKey(ts) { var d = new Date(ts || Date.now()); var m = d.getMonth() + 1, day = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day; }

  /* ------------------------------ strings ------------------------------ */
  var STR = {
    en: {
      title: 'Geography Academy', sub: 'Grades 7–12', navHint: 'Interactive lessons, activities & games',
      heroTitle: 'Learn geography, lesson by lesson', heroSub: 'Six grades, {n} lessons. Read, explore an interactive activity, then play a game to complete each lesson.',
      overall: 'Overall progress', lessonsDone: 'Lessons completed', points: 'Points', today: 'Today', todayNone: 'No activity yet today', todayFmt: '{q} answers · {l} lessons',
      grade: 'Grade', lessons: 'lessons', lesson: 'Lesson', ofLessons: '{d} of {t} lessons completed', enter: 'Open lessons', continueLearning: 'Continue learning',
      progress: 'Progress', complete: 'Completed', inProgress: 'In progress', notStarted: 'Not started', start: 'Start lesson', resume: 'Continue lesson', review: 'Review lesson',
      minutes: '{m} min', back: 'Back', backHome: 'Academy home', backGrade: 'Back to grade', next: 'Next', prev: 'Previous', bestScore: 'Best',
      stepLearn: 'Learn', stepTips: 'Key points', stepActivity: 'Activity', stepQuiz: 'Games',
      tipsTitle: 'Key points to remember', activityTitle: 'Interactive activity', quizTitle: 'Lesson quiz',
      startQuiz: 'Start the quiz', quizIntro: '{n} multiple-choice questions. Score {p}% or more to complete the lesson.', question: 'Question', questions: 'cards', of: 'of',
      correct: 'Correct!', wrong: 'Not quite', correctAnswer: 'Correct answer', nextQ: 'Next question', seeResult: 'See result',
      resultTitle: { perfect: 'Perfect score!', pass: 'Lesson completed!', near: 'So close!', low: 'Keep going!' },
      resultMsg: { perfect: 'Every answer right. You have mastered this lesson.', pass: 'You passed the quiz and this lesson is now marked as completed.', near: 'Review the key points once more and try again — you are almost there.', low: 'Read the lesson again and give the activity another go before retrying.' },
      score: 'Score', percent: 'Percent', right: 'Right', wrongCount: 'Wrong', retry: 'Retry quiz', nextLesson: 'Next lesson', toGrade: 'Lesson list',
      actDone: 'Activity complete — great work!', actFound: 'Found', actRemaining: 'Find:', actWrong: 'That is {c}. Try again.', actCheck: 'Check answers', actReset: 'Reset', actAllCorrect: 'All sorted correctly!', actSomeWrong: '{n} misplaced — they went back to the pile.', actTapHint: 'Tip: tap a card, then tap a group.',
      hsExplored: '{d}/{t} explored', hsPick: 'Tap a marker to learn about it.',
      pool: 'Cards', pointsEarned: '+{n} points', lessonDone: 'Lesson completed: {t}', recent: 'Recent activity', recentEmpty: 'No academy activity yet', grades: 'Grade progress',
      sample: 'Sample content — replace with the official curriculum', source: 'Lessons and games are based on the official Iranian geography textbooks for grades 10, 11 and 12 (Organisation for Educational Research and Planning editions).', quizBest: 'game', done: 'done',
      /* game room */
      gamesTitle: 'Game room', gamesIntro: 'No tests here — pick a game. Every round is built from the facts of this lesson; finish any game to complete the lesson.',
      gameLadder: 'Word ladder', gameLadderDesc: 'Climb one rung per clue: rebuild the scrambled term piece by piece. 3 hearts, a clean-up and a hint; combos earn bonus coins.',
      gameTF: 'Speed true / false', gameTFDesc: '60 seconds, fast statements from the lesson — swipe through as many as you can.',
      gameMatch: 'Match the cards', gameMatchDesc: 'Flip the cards and pair each clue with its term in as few moves as possible.',
      gameConnect: 'Connect the pairs', gameConnectDesc: 'Draw lines from each clue to the term that belongs to it.',
      connectPrompt: 'Tap a clue, then tap the matching term.', connectWrong: 'Those two do not belong together.', connectDone: 'All connected!',
      gameBalloons: 'Balloon pop', gameBalloonsDesc: 'Terms float up on balloons — pop the one that answers the clue before it drifts away. 3 hearts, speed bonus.',
      gameSentence: 'Sentence builder', gameSentenceDesc: 'A fact from the book, chopped into words. Tap the words in the right order to rebuild it.',
      gameSlide: 'Sliding puzzle', gameSlideDesc: 'A fact split across sliding tiles with one empty space — slide the tiles until the sentence reads in order.',
      gameMole: 'Map Hunt', gameMoleDesc: 'Map moles pop up carrying geographic markers. Hit the mole whose marker matches the target world region — 45 seconds, 3 hearts, quick reflexes.',
      slidePrompt: 'Slide the tiles into order', peek: 'Peek at the answer', skipRound: 'Skip this one', skippedMsg: 'Skipped — here is the sentence.', molePrompt: 'Hit the mole in the matching region', moleWrong: 'Wrong mole! You lose a heart.', hits: 'Hits',
      gameHunt: 'Word hunt', gameHuntDesc: 'Key terms are hidden in a letter grid — tap the first and last letter to circle each one.',
      popped: 'Popped', round: 'Round', solved: 'Solved', balloonPrompt: 'Pop the balloon that answers this', balloonGone: 'Too slow — the balloon floated away.', hintsUsed: 'Hints', sentence: 'Sentences', words: 'Words', solvedMsg: 'Solved!', notYetSoft: 'Not quite — the highlighted word is out of place. Rearrange and try again.', huntPrompt: 'Tap the first letter of a word, then its last letter. Words run across, down or diagonally.',
      play: 'Play', playAgain: 'Play again', otherGame: 'Other games', bestRun: 'Best', hearts: 'Hearts', coins: 'Coins', stars: 'Stars', moves: 'Moves', pairs: 'Pairs', mistakes: 'Slips', combo: 'Combo', time: 'Time', rungs: 'Rungs', lifelines: 'Lifelines', term: 'Term',
      rung: 'Rung {i} of {n}', clue: 'Clue', hint: 'Hint', letters: 'letters', word: 'words', cleanup: 'Remove extras', hintPiece: 'Place a piece', clear: 'Clear', shuffleTiles: 'Shuffle', notYet: 'Not quite — the highlighted piece is out of place. You lose a heart.',
      tfPrompt: 'Is this statement true?', tfTrue: 'True', tfFalse: 'False', matchHint: 'Find the matching pairs.',
      gameDoneMsg: { gold: 'Brilliant! Three stars.', silver: 'Great run! Two stars.', bronze: 'Nice! One star — play again for more.', none: 'Good try — the lesson counts as completed. Play again to earn stars.' },
      lessonDoneGame: 'Lesson completed by playing!', whyLabel: 'Did you know?',
      tierPill: 'Pass mark {p}%'
    },
    fa: {
      title: 'آکادمی جغرافیا', sub: 'پایه‌های هفتم تا دوازدهم', navHint: 'درس‌های تعاملی، فعالیت و بازی',
      heroTitle: 'جغرافیا را درس‌به‌درس یاد بگیر', heroSub: 'شش پایه، {n} درس. بخوان، یک فعالیت تعاملی انجام بده و بعد با بازی درس را تکمیل کن.',
      overall: 'پیشرفت کلی', lessonsDone: 'درس‌های تکمیل‌شده', points: 'امتیاز', today: 'امروز', todayNone: 'امروز هنوز فعالیتی نداشته‌ای', todayFmt: '{q} پاسخ · {l} درس',
      grade: 'پایه', lessons: 'درس', lesson: 'درس', ofLessons: '{d} از {t} درس تکمیل شده', enter: 'ورود به درس‌ها', continueLearning: 'ادامهٔ یادگیری',
      progress: 'پیشرفت', complete: 'تکمیل‌شده', inProgress: 'در حال انجام', notStarted: 'شروع‌نشده', start: 'شروع درس', resume: 'ادامه درس', review: 'مرور درس',
      minutes: '{m} دقیقه', back: 'بازگشت', backHome: 'خانهٔ آکادمی', backGrade: 'بازگشت به پایه', next: 'بعدی', prev: 'قبلی', bestScore: 'بهترین',
      stepLearn: 'آموزش', stepTips: 'نکات مهم', stepActivity: 'فعالیت', stepQuiz: 'بازی',
      tipsTitle: 'نکات کلیدی که باید به خاطر بسپاری', activityTitle: 'فعالیت تعاملی', quizTitle: 'آزمون درس',
      startQuiz: 'شروع آزمون', quizIntro: '{n} سؤال چهارگزینه‌ای. برای تکمیل درس باید {p}٪ یا بیشتر بگیری.', question: 'سؤال', questions: 'کارت', of: 'از',
      correct: 'درست!', wrong: 'درست نبود', correctAnswer: 'پاسخ صحیح', nextQ: 'سؤال بعدی', seeResult: 'مشاهدهٔ نتیجه',
      resultTitle: { perfect: 'نمرهٔ کامل!', pass: 'درس تکمیل شد!', near: 'خیلی نزدیک بود!', low: 'ادامه بده!' },
      resultMsg: { perfect: 'همهٔ پاسخ‌ها درست بود. به این درس مسلط شده‌ای.', pass: 'در آزمون قبول شدی و این درس اکنون تکمیل‌شده است.', near: 'نکات کلیدی را یک بار دیگر مرور کن و دوباره تلاش کن؛ چیزی نمانده.', low: 'درس را دوباره بخوان و فعالیت را یک بار دیگر انجام بده، بعد دوباره آزمون بده.' },
      score: 'امتیاز', percent: 'درصد', right: 'درست', wrongCount: 'غلط', retry: 'آزمون دوباره', nextLesson: 'درس بعدی', toGrade: 'فهرست درس‌ها',
      actDone: 'فعالیت کامل شد؛ آفرین!', actFound: 'پیدا شد', actRemaining: 'پیدا کن:', actWrong: 'این {c} است. دوباره تلاش کن.', actCheck: 'بررسی پاسخ‌ها', actReset: 'از نو', actAllCorrect: 'همه درست دسته‌بندی شدند!', actSomeWrong: '{n} مورد اشتباه بود و به دسته برگشت.', actTapHint: 'راهنما: روی کارت بزن، بعد روی گروه.',
      hsExplored: '{d}/{t} کاوش شد', hsPick: 'روی یک نشانگر بزن تا درباره‌اش بخوانی.',
      pool: 'کارت‌ها', pointsEarned: '{n}+ امتیاز', lessonDone: 'درس تکمیل شد: {t}', recent: 'فعالیت اخیر', recentEmpty: 'هنوز فعالیتی در آکادمی نداشته‌ای', grades: 'پیشرفت پایه‌ها',
      sample: 'محتوای نمونه — با محتوای رسمی کتاب جایگزین شود', source: 'درس‌ها و بازی‌ها بر اساس کتاب‌های درسی رسمی جغرافیای پایه‌های دهم، یازدهم و دوازدهم (چاپ سازمان پژوهش و برنامه‌ریزی آموزشی) تهیه شده‌اند.', quizBest: 'بازی', done: 'انجام شد',
      /* game room */
      gamesTitle: 'اتاق بازی', gamesIntro: 'اینجا خبری از آزمون نیست؛ یک بازی انتخاب کن. هر دور از نکته‌های همین درس ساخته می‌شود و با تمام‌کردن هر بازی، درس تکمیل می‌شود.',
      gameLadder: 'نردبان واژه‌ساز', gameLadderDesc: 'با هر سرنخ یک پله بالا برو: اصطلاح به‌هم‌ریخته را تکه‌تکه بساز. ۳ قلب، یک «حذف اضافه‌ها» و یک راهنمایی داری؛ کمبو سکهٔ اضافه می‌دهد.',
      gameTF: 'درست یا غلط سرعتی', gameTFDesc: '۶۰ ثانیه، جمله‌های سریع از متن درس؛ تا می‌توانی جواب بده.',
      gameMatch: 'جفت‌یابی کارت‌ها', gameMatchDesc: 'کارت‌ها را برگردان و هر سرنخ را با اصطلاحش در کمترین حرکت جفت کن.',
      gameConnect: 'وصل‌کردنی', gameConnectDesc: 'هر سرنخ را با خط به اصطلاح مربوطش وصل کن.',
      connectPrompt: 'اول یک سرنخ را لمس کن، بعد اصطلاح مربوطش را.', connectWrong: 'این دو به هم مربوط نیستند.', connectDone: 'همه وصل شدند!',
      gameBalloons: 'بادکنک‌ترکونی', gameBalloonsDesc: 'اصطلاح‌ها با بادکنک بالا می‌روند؛ قبل از اینکه بروند، بادکنکِ جواب سرنخ را بترکان. ۳ قلب و جایزهٔ سرعت.',
      gameSentence: 'جمله‌ساز', gameSentenceDesc: 'یک نکته از کتاب کلمه‌کلمه شده؛ کلمه‌ها را به ترتیب درست لمس کن تا جمله ساخته شود.',
      gameSlide: 'پازل کشویی', gameSlideDesc: 'یک نکتهٔ کتاب روی کاشی‌های کشویی با یک خانهٔ خالی پخش شده؛ کاشی‌ها را سُر بده تا جمله به ترتیب خوانده شود.',
      gameMole: 'شکار نقشه', gameMoleDesc: 'موش‌کورهای نقشه با نشانگر جغرافیایی بیرون می‌آیند؛ آنی را بزن که نشانگرش در ناحیهٔ درست جهان است. ۴۵ ثانیه، ۳ قلب، عکس‌العمل سریع.',
      slidePrompt: 'کاشی‌ها را مرتب سُر بده', peek: 'یک نگاه به جواب', skipRound: 'رد کردن این یکی', skippedMsg: 'رد شد؛ جمله این بود.', molePrompt: 'موش‌کورِ ناحیهٔ درست را بزن', moleWrong: 'موش‌کور اشتباه! یک قلب از دست دادی.', hits: 'ضربه',
      gameHunt: 'شکار واژه', gameHuntDesc: 'اصطلاح‌های کلیدی در جدول حروف پنهان شده‌اند؛ حرف اول و آخر هر کدام را لمس کن.',
      popped: 'ترکانده', round: 'دور', solved: 'حل‌شده', balloonPrompt: 'بادکنکِ جواب این سرنخ را بترکان', balloonGone: 'دیر شد؛ بادکنک رفت.', hintsUsed: 'راهنمایی', sentence: 'جمله', words: 'واژه', solvedMsg: 'حل شد!', notYetSoft: 'هنوز نه؛ کلمهٔ روشن‌شده سرِ جایش نیست. دوباره بچین.', huntPrompt: 'حرف اول یک واژه و بعد حرف آخرش را لمس کن. واژه‌ها افقی، عمودی یا مورب‌اند.',
      play: 'بازی کن', playAgain: 'دوباره بازی', otherGame: 'بازی‌های دیگر', bestRun: 'بهترین', hearts: 'قلب', coins: 'سکه', stars: 'ستاره', moves: 'حرکت', pairs: 'جفت', mistakes: 'خطا', combo: 'کمبو', time: 'زمان', rungs: 'پله', lifelines: 'کمکی', term: 'اصطلاح',
      rung: 'پله {i} از {n}', clue: 'سرنخ', hint: 'راهنمایی', letters: 'حرف', word: 'کلمه', cleanup: 'حذف اضافه‌ها', hintPiece: 'یک تکه را بچین', clear: 'پاک کن', shuffleTiles: 'به‌هم بزن', notYet: 'هنوز نه؛ تکهٔ روشن‌شده سرِ جایش نیست. یک قلب از دست دادی.',
      tfPrompt: 'این جمله درست است؟', tfTrue: 'درست', tfFalse: 'غلط', matchHint: 'جفت‌های هم‌خوان را پیدا کن.',
      gameDoneMsg: { gold: 'عالی بود! سه ستاره.', silver: 'دور خوبی بود! دو ستاره.', bronze: 'خوبه! یک ستاره؛ دوباره بازی کن تا بیشتر بگیری.', none: 'تلاش خوبی بود؛ درس تکمیل‌شده حساب می‌شود. برای گرفتن ستاره دوباره بازی کن.' },
      lessonDoneGame: 'درس با بازی‌کردن تکمیل شد!', whyLabel: 'می‌دانستی؟',
      tierPill: 'حد قبولی {p}٪'
    }
  };
  function S(k, v) {
    var t = STR[li() ? 'fa' : 'en'][k]; if (t == null) t = STR.en[k]; if (t == null) t = k;
    if (typeof t !== 'string') return t;
    if (v) Object.keys(v).forEach(function (x) { t = t.replace(new RegExp('\\{' + x + '\\}', 'g'), v[x]); });
    return t;
  }

  /* ------------------------------ state & storage ------------------------------ */
  var KEY = BASE_KEY, st = null, saveTimer = null;
  function blank() { return { v: 1, lessons: {}, points: 0, days: {}, recent: [], ui: { view: 'home', grade: null, lesson: null, step: 'learn' } }; }
  function load() {
    var s = null;
    try { var raw = global.localStorage.getItem(KEY); if (raw) s = JSON.parse(raw); } catch (e) { s = null; }
    s = s || blank();
    s.lessons = s.lessons || {}; s.days = s.days || {}; s.recent = s.recent || []; s.ui = s.ui || blank().ui; s.points = s.points || 0;
    return s;
  }
  function save() { if (saveTimer) clearTimeout(saveTimer); saveTimer = setTimeout(flush, 100); }
  function flush() { if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; } try { global.localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* keep in memory */ } }
  function bind(uid) { if (saveTimer) flush(); KEY = uid ? BASE_KEY + ':u:' + uid : BASE_KEY; st = load(); qz = null; }

  function lid(g, l) { return g.id + '/' + l.id; }
  function rec(g, l) { var k = lid(g, l); if (!st.lessons[k]) st.lessons[k] = { steps: {}, best: null, attempts: 0, done: 0 }; return st.lessons[k]; }
  function peek(g, l) { return st.lessons[lid(g, l)] || { steps: {}, best: null, attempts: 0, done: 0 }; }
  function lessonPct(g, l) {
    var r = peek(g, l); if (r.done) return 100;
    var p = 0; if (r.steps.learn) p += 25; if (r.steps.tips) p += 25; if (r.steps.act) p += 25;
    if (r.best) p = 100;
    return p;
  }
  function lessonStatus(g, l) { var p = lessonPct(g, l); return p >= 100 ? 'done' : (p > 0 ? 'progress' : 'new'); }
  function gradeStats(g) {
    var done = 0, sum = 0;
    g.lessons.forEach(function (l) { var p = lessonPct(g, l); sum += p; if (p >= 100) done++; });
    return { done: done, total: g.lessons.length, pct: g.lessons.length ? Math.round(sum / g.lessons.length) : 0 };
  }
  function overall() {
    var done = 0, total = 0, sum = 0;
    GRADES.forEach(function (g) { var s = gradeStats(g); done += s.done; total += s.total; sum += s.pct * s.total; });
    return { done: done, total: total, pct: total ? Math.round(sum / total) : 0, points: st ? st.points : 0 };
  }
  function today() { return (st && st.days[dayKey()]) || { q: 0, c: 0, l: 0, pts: 0 }; }
  function bumpDay(f) { var k = dayKey(); var d = st.days[k] || { q: 0, c: 0, l: 0, pts: 0 }; f(d); st.days[k] = d; }
  function addPoints(n, why) { if (!n) return; st.points += n; bumpDay(function (d) { d.pts += n; }); if (why !== false && B) B.toast(S('pointsEarned', { n: fmt(n) }), 'ok'); }
  function pushRecent(e) { e.ts = Date.now(); st.recent.unshift(e); st.recent = st.recent.slice(0, 20); }
  function setUI(patch) { Object.keys(patch).forEach(function (k) { st.ui[k] = patch[k]; }); flush(); }

  function gradeById(id) { for (var i = 0; i < GRADES.length; i++) if (GRADES[i].id === id) return GRADES[i]; return null; }
  function lessonById(g, id) { for (var i = 0; i < g.lessons.length; i++) if (g.lessons[i].id === id) return g.lessons[i]; return null; }
  function curGrade() { return gradeById(st.ui.grade); }
  function curLesson() { var g = curGrade(); return g ? lessonById(g, st.ui.lesson) : null; }
  function nextLessonOf(g, l) {
    var i = g.lessons.indexOf(l);
    if (i < g.lessons.length - 1) return { g: g, l: g.lessons[i + 1] };
    var gi = GRADES.indexOf(g);
    if (gi < GRADES.length - 1) return { g: GRADES[gi + 1], l: GRADES[gi + 1].lessons[0] };
    return null;
  }

  /* country names for map activities come from the main dataset */
  var ITEMS = (global.CAPITALS_DATA && global.CAPITALS_DATA.items) || [];
  var ITEM_BY = {}; ITEMS.forEach(function (it) { ITEM_BY[it.id] = it; });
  function cname(iso) { var it = ITEM_BY[iso]; if (it) return it.c[li()]; var f = geoFeature(iso); return f ? f.properties.name : iso; }
  var GEO = global.COUNTRIES_GEO;
  var GEO_BY = {}; if (GEO) GEO.features.forEach(function (f) { GEO_BY[f.properties.iso] = f; });
  function geoFeature(iso) { return GEO_BY[iso]; }

  /* ------------------------------ shared bits ------------------------------ */
  function bar(pct, cls) { return '<span class="ac-bar ' + (cls || '') + '"><i style="width:' + pct + '%"></i></span>'; }
  function statusPill(s) {
    if (s === 'done') return '<span class="pill pill-ok">' + ico('circleCheck', 12) + esc(S('complete')) + '</span>';
    if (s === 'progress') return '<span class="pill pill-warn">' + ico('activity', 12) + esc(S('inProgress')) + '</span>';
    return '<span class="pill">' + ico('clock', 12) + esc(S('notStarted')) + '</span>';
  }
  function sampleNote() {
    return '<div class="ac-sample' + (DATA.sample ? '' : ' ac-source') + '">' + ico(DATA.sample ? 'info' : 'bookOpen', 14) + '<span>' + esc(S(DATA.sample ? 'sample' : 'source')) + '</span></div>';
  }
  function gradeIcon(g) { return '<span class="ac-gnum">' + fmt(g.num) + '</span>'; }
  function host() { return $('#quiz'); }
  function enterAnim(el) { if (!el) return; el.classList.remove('ac-in'); void el.offsetWidth; el.classList.add('ac-in'); }

  /* ================================ HOME ================================ */
  function renderGeographyHome() {
    destroyMap();
    var o = overall(), h = host();
    var last = st.ui.lastLesson;
    var cont = '';
    if (last) {
      var lg = gradeById(last.g), ll = lg && lessonById(lg, last.l);
      if (ll && lessonStatus(lg, ll) !== 'done') {
        cont = '<button type="button" class="btn btn-primary" data-ac-open="' + lg.id + '/' + ll.id + '">' + ico('play', 16) + esc(S('continueLearning')) + '</button>';
      }
    }
    h.innerHTML =
      '<div class="ac-wrap">' +
      '<div class="ac-hero">' +
      '<div class="ac-hero-ico">' + ico('bookOpen', 30) + '</div>' +
      '<div class="ac-hero-text"><h2>' + esc(S('heroTitle')) + '</h2><p>' + esc(S('heroSub', { n: fmt(o.total) })) + '</p>' +
      '<div class="ac-hero-meta">' +
      '<span class="pill pill-indigo">' + ico('trendingUp', 12) + fmt(o.pct) + '% ' + esc(S('overall')) + '</span>' +
      '<span class="pill pill-ok">' + ico('circleCheck', 12) + fmt(o.done) + '/' + fmt(o.total) + ' ' + esc(S('lessons')) + '</span>' +
      '<span class="pill pill-warn">' + ico('star', 12) + fmt(o.points) + ' ' + esc(S('points')) + '</span>' +
      '</div></div>' +
      (cont ? '<div class="ac-hero-cta">' + cont + '</div>' : '') +
      '</div>' +
      '<div class="ac-grades">' + GRADES.map(function (g) {
        var s = gradeStats(g);
        return '<article class="ac-grade" data-accent="' + g.accent + '">' +
          '<div class="ac-grade-top">' + gradeIcon(g) + '<div class="ac-grade-title"><h3>' + esc(L2(g.title)) + '</h3><span>' + esc(L2(g.short)) + '</span></div></div>' +
          '<p class="ac-grade-desc">' + esc(L2(g.desc)) + '</p>' +
          '<div class="ac-grade-stats"><span class="ac-big">' + fmt(s.pct) + '<small>%</small></span>' +
          '<span class="ac-grade-sub">' + esc(S('ofLessons', { d: fmt(s.done), t: fmt(s.total) })) + '</span></div>' +
          bar(s.pct) +
          '<button type="button" class="btn btn-soft btn-block" data-ac-grade="' + g.id + '">' + ico('arrowRight', 16, 'ac-arrow') + esc(S('enter')) + '</button>' +
          '</article>';
      }).join('') + '</div>' +
      sampleNote() +
      '</div>';
    enterAnim(h.firstChild);
    bindCommon(h);
  }

  /* ================================ GRADE ================================ */
  function renderGeographyGrade() {
    destroyMap();
    var g = curGrade(); if (!g) { setUI({ view: 'home' }); return renderGeographyHome(); }
    var s = gradeStats(g), h = host();
    h.innerHTML =
      '<div class="ac-wrap">' +
      '<div class="ac-crumbs"><button type="button" class="btn btn-ghost" data-ac-home>' + ico('arrowLeft', 15, 'ac-arrow') + esc(S('backHome')) + '</button>' +
      '<span class="ac-crumb-sep">/</span><span class="ac-crumb">' + esc(L2(g.title)) + '</span></div>' +
      '<div class="ac-ghead" data-accent="' + g.accent + '">' +
      gradeIcon(g) +
      '<div class="ac-ghead-text"><h2>' + esc(L2(g.title)) + ' <span>· ' + esc(L2(g.short)) + '</span></h2><p>' + esc(L2(g.desc)) + '</p></div>' +
      '<div class="ac-ghead-prog"><span class="ac-big">' + fmt(s.pct) + '<small>%</small></span>' +
      '<span class="ac-grade-sub">' + esc(S('ofLessons', { d: fmt(s.done), t: fmt(s.total) })) + '</span>' + bar(s.pct) + '</div>' +
      '</div>' +
      '<div class="ac-lessons">' + g.lessons.map(function (l, i) {
        var p = lessonPct(g, l), stt = lessonStatus(g, l), r = peek(g, l);
        var label = stt === 'done' ? S('review') : (stt === 'progress' ? S('resume') : S('start'));
        return '<article class="ac-lesson ' + stt + '" data-accent="' + g.accent + '">' +
          '<div class="ac-lesson-num">' + fmt(i + 1) + '</div>' +
          '<div class="ac-lesson-body">' +
          '<div class="ac-lesson-head"><h3>' + esc(L2(l.title)) + '</h3>' + statusPill(stt) + '</div>' +
          '<p>' + esc(L2(l.desc)) + '</p>' +
          '<div class="ac-lesson-meta"><span class="pill">' + ico('clock', 12) + esc(S('minutes', { m: fmt(l.minutes) })) + '</span>' +
          '<span class="pill">' + ico('help', 12) + fmt(l.quiz.length) + ' ' + esc(S('questions')) + '</span>' +
          (r.best ? '<span class="pill pill-indigo">' + ico('trophy', 12) + esc(S('bestScore')) + ' ' + fmt(r.best.pct) + '%</span>' : '') + '</div>' +
          '<div class="ac-lesson-prog"><span class="ac-pct">' + fmt(p) + '%</span>' + bar(p, stt) + '</div>' +
          '</div>' +
          '<div class="ac-lesson-cta"><button type="button" class="btn ' + (stt === 'done' ? 'btn-soft' : 'btn-primary') + '" data-ac-open="' + g.id + '/' + l.id + '">' +
          ico(stt === 'done' ? 'rotateCcw' : 'play', 15) + esc(label) + '</button></div>' +
          '</article>';
      }).join('') + '</div>' +
      sampleNote() +
      '</div>';
    enterAnim(h.firstChild);
    bindCommon(h);
  }

  /* ================================ LESSON ================================ */
  var STEPS = ['learn', 'tips', 'activity', 'quiz'];
  var STEP_ICON = { learn: 'bookOpen', tips: 'bulb', activity: 'mousePointerClick', quiz: 'gamepad' };

  function renderGeographyLesson() {
    destroyMap();
    var g = curGrade(), l = curLesson();
    if (!g || !l) { setUI({ view: 'home' }); return renderGeographyHome(); }
    var step = st.ui.step || 'learn';
    if (STEPS.indexOf(step) < 0) step = 'learn';
    var r = rec(g, l), idx = g.lessons.indexOf(l), h = host();
    var stepper = STEPS.map(function (s) {
      var doneMark = (s === 'learn' && r.steps.learn) || (s === 'tips' && r.steps.tips) || (s === 'activity' && r.steps.act) || (s === 'quiz' && r.done);
      return '<button type="button" class="ac-step' + (s === step ? ' active' : '') + (doneMark ? ' done' : '') + '" data-ac-step="' + s + '">' +
        '<span class="ac-step-ico">' + ico(doneMark && s !== step ? 'check' : STEP_ICON[s], 15) + '</span><span>' + esc(S('step' + s.charAt(0).toUpperCase() + s.slice(1))) + '</span></button>';
    }).join('<span class="ac-step-line"></span>');

    h.innerHTML =
      '<div class="ac-wrap ac-lesson-page">' +
      '<div class="ac-crumbs"><button type="button" class="btn btn-ghost" data-ac-grade="' + g.id + '">' + ico('arrowLeft', 15, 'ac-arrow') + esc(S('backGrade')) + '</button>' +
      '<span class="ac-crumb-sep">/</span><span class="ac-crumb">' + esc(L2(g.title)) + '</span><span class="ac-crumb-sep">/</span><span class="ac-crumb">' + esc(S('lesson')) + ' ' + fmt(idx + 1) + '</span></div>' +
      '<div class="ac-lhead" data-accent="' + g.accent + '">' +
      '<div class="ac-lesson-num lg">' + fmt(idx + 1) + '</div>' +
      '<div class="ac-lhead-text"><h2>' + esc(L2(l.title)) + '</h2><p>' + esc(L2(l.desc)) + '</p>' +
      '<div class="ac-lesson-meta">' + statusPill(lessonStatus(g, l)) + '<span class="pill">' + ico('clock', 12) + esc(S('minutes', { m: fmt(l.minutes) })) + '</span>' +
      '<span class="pill pill-indigo">' + ico('trendingUp', 12) + fmt(lessonPct(g, l)) + '% ' + esc(S('progress')) + '</span></div></div>' +
      '</div>' +
      '<div class="ac-stepper">' + stepper + '</div>' +
      '<div class="ac-stage" id="acStage"></div>' +
      '</div>';
    enterAnim(h.firstChild);
    bindCommon(h);
    $$('[data-ac-step]', h).forEach(function (b) { b.addEventListener('click', function () { setUI({ step: b.dataset.acStep }); renderGeographyLesson(); }); });
    setUI({ lastLesson: { g: g.id, l: l.id } });

    var stage = $('#acStage');
    if (step === 'learn') renderLearn(stage, g, l);
    else if (step === 'tips') renderTips(stage, g, l);
    else if (step === 'activity') renderActivity(stage, g, l);
    else renderGeographyQuiz(stage, g, l);
  }

  function stepNav(prevStep, nextStep, nextLabel) {
    return '<div class="ac-nav">' +
      (prevStep ? '<button type="button" class="btn btn-ghost" data-ac-go="' + prevStep + '">' + ico('arrowLeft', 15, 'ac-arrow') + esc(S('prev')) + '</button>' : '<span></span>') +
      (nextStep ? '<button type="button" class="btn btn-primary" data-ac-go="' + nextStep + '">' + esc(nextLabel || S('next')) + ico('arrowRight', 15, 'ac-arrow') + '</button>' : '') +
      '</div>';
  }
  function bindStepNav(stage, g, l, markStep) {
    $$('[data-ac-go]', stage).forEach(function (b) {
      b.addEventListener('click', function () {
        if (markStep) { rec(g, l).steps[markStep] = 1; }
        setUI({ step: b.dataset.acGo }); renderGeographyLesson(); if (B) B.panel();
      });
    });
  }

  function renderLearn(stage, g, l) {
    stage.innerHTML =
      '<div class="ac-cards">' + l.learn.map(function (c, i) {
        return '<article class="ac-card" style="animation-delay:' + (i * 70) + 'ms"><div class="ac-card-n">' + fmt(i + 1) + '</div><div><h4>' + esc(L2(c.h)) + '</h4><p>' + esc(L2(c.p)) + '</p></div></article>';
      }).join('') + '</div>' +
      stepNav(null, 'tips');
    bindStepNav(stage, g, l, 'learn');
  }

  function renderTips(stage, g, l) {
    stage.innerHTML =
      '<div class="ac-tips"><div class="sec-title">' + ico('bulb', 13) + '<span>' + esc(S('tipsTitle')) + '</span></div>' +
      '<ul>' + l.tips.map(function (t, i) { return '<li style="animation-delay:' + (i * 70) + 'ms"><span class="ac-tip-ico">' + ico('sparkles', 14) + '</span><span>' + esc(L2(t)) + '</span></li>'; }).join('') + '</ul></div>' +
      stepNav('learn', 'activity');
    bindStepNav(stage, g, l, 'tips');
  }

  /* ================================ ACTIVITIES ================================ */
  function activityDone(g, l, silent) {
    var r = rec(g, l);
    var first = !r.steps.act;
    r.steps.act = 1; save();
    if (first) { addPoints(PTS.activity, !silent); pushRecent({ t: 'act', g: g.id, l: l.id }); }
    if (B) { B.sfx('win'); B.panel(); }
    var s = $('#acActStatus'); if (s) { s.className = 'feedback ok ac-act-status'; s.innerHTML = '<div class="fb-head">' + ico('circleCheck', 17) + '<span>' + esc(S('actDone')) + '</span></div>'; }
    var stg = $('#acStage'); var n = stg && $('.ac-nav', stg); if (n) { n.innerHTML = stepNav('tips', 'quiz', S('stepQuiz')).replace(/^<div class="ac-nav">|<\/div>$/g, ''); bindStepNav(stg, g, l, null); }
    var head = $('.ac-step[data-ac-step="activity"]'); if (head) head.classList.add('done');
  }
  function renderActivity(stage, g, l) {
    var a = l.activity;
    var already = !!peek(g, l).steps.act;
    stage.innerHTML =
      '<div class="ac-act"><div class="ac-act-head"><div class="sec-title">' + ico('mousePointerClick', 13) + '<span>' + esc(S('activityTitle')) + '</span></div>' +
      '<h3>' + esc(L2(a.title)) + '</h3><p>' + esc(L2(a.hint)) + '</p></div>' +
      '<div id="acActBody"></div>' +
      '<div id="acActStatus" class="' + (already ? 'feedback ok ac-act-status' : 'ac-act-status') + '">' + (already ? '<div class="fb-head">' + ico('circleCheck', 17) + '<span>' + esc(S('actDone')) + '</span></div>' : '') + '</div>' +
      '</div>' +
      stepNav('tips', already ? 'quiz' : null, S('stepQuiz'));
    bindStepNav(stage, g, l, null);
    var body = $('#acActBody');
    if (a.type === 'mapfind') renderMapFind(body, g, l, a);
    else if (a.type === 'dnd') renderDnd(body, g, l, a);
    else renderHotspot(body, g, l, a);
  }

  /* --- map: find the countries --- */
  var map = null, mapLayerG = null;
  function destroyMap() { if (map) { try { map.remove(); } catch (e) {} map = null; mapLayerG = null; } }
  function mapC() {
    return { land: cssVar('--map-land') || '#1b1b31', hover: cssVar('--map-land-hover') || '#2a2a4d', stroke: cssVar('--map-stroke') || '#3a3a63', ok: cssVar('--ok') || '#34d399', bad: cssVar('--bad') || '#fb7185' };
  }
  function renderMapFind(body, g, l, a) {
    var found = {}, wrongs = 0;
    body.innerHTML =
      '<div class="ac-map-card"><div class="ac-map-chips" id="acChips"></div><div id="acMap"></div></div>';
    function chips() {
      var left = a.targets.filter(function (t) { return !found[t]; });
      $('#acChips').innerHTML = '<span class="ac-chip-lab">' + ico(left.length ? 'crosshair' : 'circleCheck', 13) + esc(left.length ? S('actRemaining') : S('actDone')) + '</span>' +
        a.targets.map(function (t) { return '<span class="chip ac-chip' + (found[t] ? ' found' : '') + '">' + (found[t] ? ico('check', 12) : '') + esc(cname(t)) + '</span>'; }).join('');
    }
    chips();
    if (!global.L || !GEO) { $('#acMap').innerHTML = '<div class="empty">' + ico('map', 30) + '</div>'; return; }
    var C = mapC();
    destroyMap();
    map = global.L.map('acMap', { zoomControl: true, attributionControl: false, minZoom: 1, maxZoom: 8, worldCopyJump: true, zoomSnap: 0.25 });
    var isTarget = {}; a.targets.forEach(function (t) { isTarget[t] = 1; });
    mapLayerG = global.L.geoJSON(GEO, {
      style: function () { return { fillColor: C.land, color: C.stroke, weight: 0.7, fillOpacity: 1, opacity: 0.9 }; },
      onEachFeature: function (f, layer) {
        var iso = f.properties.iso;
        layer.on({
          mouseover: function () { if (!found[iso]) { layer.setStyle({ fillColor: C.hover, weight: 1.3 }); if (layer.bringToFront) layer.bringToFront(); } },
          mouseout: function () { if (!found[iso]) layer.setStyle({ fillColor: C.land, weight: 0.7 }); },
          click: function () {
            if (found[iso]) return;
            if (isTarget[iso]) {
              found[iso] = 1; layer.setStyle({ fillColor: C.ok, weight: 1 });
              layer.bindTooltip('<b>' + esc(cname(iso)) + '</b>', { className: 'cw-tip', direction: 'top' }).openTooltip();
              if (B) B.sfx('ok');
              chips();
              if (a.targets.every(function (t) { return found[t]; })) setTimeout(function () { activityDone(g, l); }, 350);
            } else {
              wrongs++; if (B) B.sfx('wrong');
              layer.setStyle({ fillColor: C.bad });
              layer.bindTooltip(esc(S('actWrong', { c: cname(iso) })), { className: 'cw-tip', direction: 'top' }).openTooltip();
              setTimeout(function () { try { layer.setStyle({ fillColor: C.land, weight: 0.7 }); layer.closeTooltip(); layer.unbindTooltip(); } catch (e) {} }, 1200);
            }
          }
        });
      }
    }).addTo(map);
    map.fitBounds(a.bounds || [[-58, -170], [78, 190]], { padding: [10, 10] });
    setTimeout(function () { if (map) map.invalidateSize(); }, 60);
  }

  /* --- drag & drop sorting --- */
  function renderDnd(body, g, l, a) {
    var placed = {};   // item index -> bucket index
    var sel = null;    // tap-to-place selection (touch)
    var order = shuffle(a.items.map(function (_, i) { return i; }));
    body.innerHTML =
      '<div class="ac-dnd">' +
      '<div class="ac-buckets">' + a.buckets.map(function (b, bi) {
        return '<div class="ac-bucket" data-b="' + bi + '"><div class="ac-bucket-h">' + ico('layers', 13) + esc(L2(b)) + '</div><div class="ac-bucket-body"></div></div>';
      }).join('') + '</div>' +
      '<div class="ac-pool"><div class="ac-pool-h">' + ico('grid', 13) + '<span>' + esc(S('pool')) + '</span><small>' + esc(S('actTapHint')) + '</small></div><div class="ac-pool-body"></div></div>' +
      '<div class="ac-dnd-actions"><button type="button" class="btn btn-ghost" id="acDndReset">' + ico('rotateCcw', 15) + esc(S('actReset')) + '</button>' +
      '<button type="button" class="btn btn-primary" id="acDndCheck" disabled>' + ico('check', 15) + esc(S('actCheck')) + '</button></div>' +
      '</div>';
    var pool = $('.ac-pool-body', body);
    function chipEl(i) {
      var d = document.createElement('div');
      d.className = 'ac-dchip'; d.draggable = true; d.dataset.i = i; d.tabIndex = 0;
      d.innerHTML = ico('grid', 12, 'ac-grip') + '<span>' + esc(L2(a.items[i].t)) + '</span>';
      d.addEventListener('dragstart', function (e) { d.classList.add('dragging'); try { e.dataTransfer.setData('text/plain', String(i)); e.dataTransfer.effectAllowed = 'move'; } catch (x) {} });
      d.addEventListener('dragend', function () { d.classList.remove('dragging'); });
      d.addEventListener('click', function () {
        if (sel === d) { sel.classList.remove('sel'); sel = null; return; }
        if (sel) sel.classList.remove('sel'); sel = d; d.classList.add('sel');
      });
      return d;
    }
    function place(i, bi) {
      var el = $('.ac-dchip[data-i="' + i + '"]', body); if (!el) return;
      el.classList.remove('sel', 'ok', 'no'); sel = null;
      if (bi == null) { delete placed[i]; pool.appendChild(el); }
      else { placed[i] = bi; $('.ac-bucket[data-b="' + bi + '"] .ac-bucket-body', body).appendChild(el); }
      $('#acDndCheck').disabled = Object.keys(placed).length !== a.items.length;
    }
    order.forEach(function (i) { pool.appendChild(chipEl(i)); });
    function dropTargets(el, bi) {
      el.addEventListener('dragover', function (e) { e.preventDefault(); el.classList.add('over'); });
      el.addEventListener('dragleave', function () { el.classList.remove('over'); });
      el.addEventListener('drop', function (e) {
        e.preventDefault(); el.classList.remove('over');
        var i = null; try { i = e.dataTransfer.getData('text/plain'); } catch (x) {}
        if (i === '' || i == null) { var dg = $('.ac-dchip.dragging', body); i = dg && dg.dataset.i; }
        if (i != null && i !== '') place(+i, bi);
      });
      el.addEventListener('click', function (e) { if (sel && !e.target.closest('.ac-dchip')) place(+sel.dataset.i, bi); });
    }
    $$('.ac-bucket', body).forEach(function (b) { dropTargets(b, +b.dataset.b); });
    dropTargets($('.ac-pool', body), null);
    $('#acDndReset').addEventListener('click', function () { Object.keys(placed).forEach(function (i) { place(+i, null); }); });
    $('#acDndCheck').addEventListener('click', function () {
      var wrong = 0;
      a.items.forEach(function (it, i) {
        var el = $('.ac-dchip[data-i="' + i + '"]', body);
        if (placed[i] === it.b) { el.classList.add('ok'); el.draggable = false; }
        else { wrong++; el.classList.add('no'); setTimeout(function () { place(i, null); }, 700); }
      });
      var stt = $('#acActStatus');
      if (!wrong) { activityDone(g, l); $('#acDndCheck').disabled = true; }
      else { if (B) B.sfx('wrong'); stt.className = 'feedback no ac-act-status'; stt.innerHTML = '<div class="fb-head">' + ico('circleX', 17) + '<span>' + esc(S('actSomeWrong', { n: fmt(wrong) })) + '</span></div>'; $('#acDndCheck').disabled = true; }
    });
  }

  /* --- hotspot scenes (inline SVG, themed) --- */
  var SCENES = {
    iran: function () {
      return '<svg viewBox="0 0 600 340" class="ac-scene-svg" aria-hidden="true">' +
        '<defs><linearGradient id="acIranLand" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bef264"/><stop offset=".45" stop-color="#fcd34d"/><stop offset="1" stop-color="#fdba74"/></linearGradient>' +
        '<pattern id="acIranRidge" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><line x1="0" y1="0" x2="0" y2="10" stroke="#78350f" stroke-opacity=".35" stroke-width="2"/></pattern></defs>' +
        '<rect width="600" height="340" rx="18" style="fill:var(--surface-3)"/>' +
        '<path d="M150 0 H430 V52 C380 78 300 96 220 78 C190 70 165 45 150 0 Z" fill="#7dd3fc" opacity=".75"/>' +
        '<path d="M60 150 L130 178 L200 240 L300 292 L420 316 L600 300 V340 H40 Z" fill="#7dd3fc" opacity=".75"/>' +
        '<path d="M0 195 L70 235 L170 300 L280 340 H0 Z" style="fill:var(--surface-2)" opacity=".9"/>' +
        '<path d="M307.3 74.6 L397.8 57.9 L507.4 89.3 L488.6 144 L497.8 186.3 L525.1 197.5 L498.4 217.6 L566.3 269.8 L519 306.6 L401.7 295.3 L374.6 268.4 L301.5 277.5 L234.6 250.6 L201.3 211.1 L156.1 214.2 L126.8 168.6 L72.3 139 L96.5 104.6 L62.8 91.2 L34.4 35.7 L93.7 45.4 L144 29.9 L174 68.4 L224.9 84.8 L308.3 77.7 L307.3 74.6 Z Z" fill="url(#acIranLand)" style="stroke:var(--surface)" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M120 120 C180 170 240 220 330 275" fill="none" stroke="url(#acIranRidge)" stroke-width="34" stroke-linecap="round" opacity=".9"/>' +
        '<path d="M175 90 C240 110 300 108 380 92" fill="none" stroke="url(#acIranRidge)" stroke-width="20" stroke-linecap="round" opacity=".9"/>' +
        '<ellipse cx="322" cy="132" rx="62" ry="30" fill="#fef3c7" opacity=".85"/><ellipse cx="452" cy="206" rx="46" ry="44" fill="#fde68a" opacity=".85"/>' +
        '<g font-family="var(--font-mono)" font-size="11" style="fill:var(--text-mute)" text-anchor="middle"><text x="290" y="30">' + esc(L2(['Caspian Sea', 'دریای خزر'])) + '</text><text x="215" y="300">' + esc(L2(['Persian Gulf', 'خلیج فارس'])) + '</text><text x="520" y="330">' + esc(L2(['Gulf of Oman', 'دریای عمان'])) + '</text></g>' +
        '</svg>';
    },
    climate: function () {
      return '<svg viewBox="0 0 600 340" class="ac-scene-svg" aria-hidden="true">' +
        '<defs><clipPath id="acGlobeClip"><circle cx="300" cy="170" r="150"/></clipPath>' +
        '<radialGradient id="acGlobeShade" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient></defs>' +
        '<g clip-path="url(#acGlobeClip)">' +
        '<rect x="150" y="20" width="300" height="300" style="fill:var(--surface-3)"/>' +
        '<rect x="150" y="20" width="300" height="52" fill="#bfdbfe" opacity=".9"/>' +
        '<rect x="150" y="72" width="300" height="60" fill="#86efac" opacity=".85"/>' +
        '<rect x="150" y="132" width="300" height="76" fill="#fdba74" opacity=".9"/>' +
        '<rect x="150" y="208" width="300" height="60" fill="#86efac" opacity=".85"/>' +
        '<rect x="150" y="268" width="300" height="52" fill="#bfdbfe" opacity=".9"/>' +
        '<g stroke="#fff" stroke-opacity=".7" stroke-dasharray="4 5" fill="none"><line x1="150" y1="72" x2="450" y2="72"/><line x1="150" y1="132" x2="450" y2="132"/><line x1="150" y1="208" x2="450" y2="208"/><line x1="150" y1="268" x2="450" y2="268"/></g>' +
        '<line x1="150" y1="170" x2="450" y2="170" stroke="#dc2626" stroke-width="2"/>' +
        '<g fill="none" stroke="#fff" stroke-opacity=".45"><ellipse cx="300" cy="170" rx="60" ry="150"/><ellipse cx="300" cy="170" rx="120" ry="150"/></g>' +
        '<circle cx="300" cy="170" r="150" fill="url(#acGlobeShade)"/></g>' +
        '<circle cx="300" cy="170" r="150" fill="none" style="stroke:var(--border)" stroke-width="2"/>' +
        '<g font-family="var(--font-mono)" font-size="11" style="fill:var(--text-mute)"><text x="466" y="76">66.5°N</text><text x="466" y="136">23.5°N</text><text x="466" y="174" style="fill:#dc2626">0°</text><text x="466" y="212">23.5°S</text><text x="466" y="272">66.5°S</text></g>' +
        '</svg>';
    },
    city: function () {
      return '<svg viewBox="0 0 600 340" class="ac-scene-svg" aria-hidden="true">' +
        '<rect width="600" height="340" rx="18" style="fill:var(--surface-3)"/>' +
        '<ellipse cx="300" cy="170" rx="285" ry="150" fill="#86efac" opacity=".35"/>' +
        '<ellipse cx="300" cy="170" rx="215" ry="115" fill="#fde68a" opacity=".55"/>' +
        '<ellipse cx="300" cy="170" rx="140" ry="78" fill="#fdba74" opacity=".7"/>' +
        '<ellipse cx="300" cy="170" rx="62" ry="36" style="fill:var(--indigo)" opacity=".85"/>' +
        '<ellipse cx="108" cy="245" rx="70" ry="34" fill="#94a3b8" opacity=".75"/>' +
        '<g style="stroke:var(--surface)" stroke-width="5" fill="none" opacity=".9"><line x1="15" y1="170" x2="585" y2="170"/><line x1="300" y1="20" x2="300" y2="320"/><line x1="90" y1="50" x2="510" y2="290"/><line x1="510" y1="50" x2="90" y2="290"/></g>' +
        '<g fill="#fff" opacity=".9"><rect x="286" y="150" width="8" height="34"/><rect x="298" y="140" width="9" height="44"/><rect x="311" y="156" width="7" height="28"/></g>' +
        '<g fill="#475569" opacity=".8"><rect x="80" y="236" width="22" height="14"/><rect x="108" y="230" width="26" height="20"/><rect x="118" y="218" width="5" height="14"/></g>' +
        '</svg>';
    },
    plates: function () {
      return '<svg viewBox="0 0 600 340" class="ac-scene-svg" aria-hidden="true">' +
        '<defs><linearGradient id="acMantle" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f97316"/><stop offset="1" stop-color="#b91c1c"/></linearGradient></defs>' +
        '<rect width="600" height="340" rx="18" style="fill:var(--surface-3)"/>' +
        '<rect x="0" y="0" width="600" height="120" rx="18" fill="#bfdbfe" opacity=".55"/>' +
        '<path d="M0 118 H360 V150 H0 Z" fill="#60a5fa" opacity=".8"/>' +
        '<path d="M0 150 L120 128 L200 150 L300 148 L330 200 L360 150 L560 150 L600 150 V340 H0 Z" fill="#a16207" opacity=".85"/>' +
        '<path d="M330 200 L380 240 L420 300 L440 340 H260 Z" fill="#7c2d12" opacity=".9"/>' +
        '<path d="M360 150 L385 92 L410 150 Z" fill="#78350f"/><path d="M380 96 L385 84 L392 96 Z" fill="#f97316"/>' +
        '<path d="M100 150 L120 118 L140 150 Z" fill="#fb923c" opacity=".9"/>' +
        '<rect x="0" y="230" width="600" height="110" fill="url(#acMantle)" opacity=".85"/>' +
        '<g fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2.5" stroke-linecap="round"><path d="M180 320 C150 290 150 250 190 240"/><path d="M300 240 C340 250 340 290 310 320"/><path d="M495 150 L470 150"/><path d="M515 150 L540 150"/></g>' +
        '<g fill="#fff" opacity=".8"><path d="M190 240 l-8 -2 l3 8 z"/><path d="M310 320 l8 -2 l-3 -8 z"/></g>' +
        '<line x1="505" y1="128" x2="505" y2="200" stroke="#fff" stroke-opacity=".6" stroke-dasharray="3 4"/>' +
        '</svg>';
    }
  };
  function renderHotspot(body, g, l, a) {
    var seen = {};
    body.innerHTML =
      '<div class="ac-hs"><div class="ac-scene">' + (SCENES[a.scene] || SCENES.climate)() +
      a.points.map(function (p, i) {
        return '<button type="button" class="ac-hspot" data-i="' + i + '" style="left:' + p.x + '%;top:' + p.y + '%" aria-label="' + esc(L2(p.t)) + '"><i></i><b>' + fmt(i + 1) + '</b></button>';
      }).join('') + '</div>' +
      '<div class="ac-hs-info" id="acHsInfo"><div class="ac-hs-empty">' + ico('mousePointerClick', 18) + '<span>' + esc(S('hsPick')) + '</span></div></div>' +
      '<div class="ac-hs-count" id="acHsCount"></div></div>';
    function count() { var n = Object.keys(seen).length; $('#acHsCount').innerHTML = '<span class="pill pill-indigo">' + ico('eye', 12) + esc(S('hsExplored', { d: fmt(n), t: fmt(a.points.length) })) + '</span>'; }
    count();
    $$('.ac-hspot', body).forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.dataset.i, p = a.points[i];
        $$('.ac-hspot', body).forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active', 'seen'); seen[i] = 1;
        var info = $('#acHsInfo');
        info.innerHTML = '<div class="ac-hs-card"><span class="ac-hs-n">' + fmt(i + 1) + '</span><div><h4>' + esc(L2(p.t)) + '</h4><p>' + esc(L2(p.d)) + '</p></div></div>';
        enterAnim(info.firstChild);
        if (B) B.sfx('tick');
        count();
        if (Object.keys(seen).length === a.points.length && !peek(g, l).steps.act) setTimeout(function () { activityDone(g, l); }, 300);
      });
    });
  }

  /* ================================ GAME ROOM ================================ */
  /* Nine games built from the lesson's fact bank (l.quiz). No pass mark —
     finishing any round completes the lesson. Stars & coins are for fun/records. */
  var qz = null;
  /* True only for a round opened from the opt-in CapitalQuest Game Room. */
  var gameRoomLaunch = false;
  function gameRoomReturnLabel() { return li() ? 'بازگشت به اتاق بازی' : 'Back to Game Room'; }
  function returnToGameRoomIfNeeded() {
    if (!gameRoomLaunch || !global.CQGame || !global.CQGame.openRoom) return false;
    gameRoomLaunch = false;
    global.CQGame.openRoom();
    return true;
  }
  var GAMES = ['ladder', 'tf', 'match', 'connect', 'balloons', 'sentence', 'hunt', 'slide', 'mole'];
  var GAME_ICON = { ladder: 'trendingUp', tf: 'zap', match: 'layers', connect: 'link', balloons: 'target', sentence: 'puzzle', hunt: 'search', slide: 'grid', mole: 'crosshair' };
  var GAME_ACC = { ladder: 'indigo', tf: 'warn', match: 'ok', connect: 'rose', balloons: 'sky', sentence: 'teal', hunt: 'violet', slide: 'lime', mole: 'brown' };
  var GAME_STR = { ladder: 'gameLadder', tf: 'gameTF', match: 'gameMatch', connect: 'gameConnect', balloons: 'gameBalloons', sentence: 'gameSentence', hunt: 'gameHunt', slide: 'gameSlide', mole: 'gameMole' };
  var TF_TIME = 60;

  function starsFor(kind, R) {
    if (kind === 'ladder') return R.c === R.total ? 3 : (R.c >= Math.ceil(R.total * 0.6) ? 2 : (R.c >= 2 ? 1 : 0));
    if (kind === 'tf') return R.c >= 12 ? 3 : (R.c >= 8 ? 2 : (R.c >= 4 ? 1 : 0));
    if (kind === 'match') return R.moves <= R.total + 3 ? 3 : (R.moves <= R.total * 2 ? 2 : 1);
    if (kind === 'balloons' || kind === 'mole') return R.c === R.total && R.w === 0 ? 3 : (R.c >= Math.ceil(R.total * 0.6) ? 2 : (R.c >= 2 ? 1 : 0));
    if (kind === 'slide') return R.w === 0 && R.hints === 0 ? 3 : (R.w === 0 || R.c >= 2 ? 2 : (R.c >= 1 ? 1 : 0));
    if (kind === 'sentence') { var sl = (R.w || 0) + (R.hints || 0); return sl <= 1 ? 3 : (sl <= 4 ? 2 : 1); }
    return R.w === 0 ? 3 : (R.w <= 2 ? 2 : 1);
  }
  function gameName(k) { if (k === 'tf') return li() ? 'دسته‌بندی سریع' : 'Speed Sort'; if (k === 'balloons') return li() ? 'بالون‌های پرچم' : 'Flag Balloons'; if (k === 'mole') return li() ? 'شکار نقشه' : 'Map Mole Hunt'; return S(GAME_STR[k]); }
  function gameDesc(k) { if (k === 'tf') return li() ? 'کارت کشور را با سرعت به قارهٔ درست بفرست.' : 'Sort each country card into the correct continent, fast.'; if (k === 'balloons') return li() ? 'بالونِ پرچم کشور هدف را پیش از دورشدن بترکان.' : 'Pop the flag balloon for the named target country.'; if (k === 'mole') return li() ? 'نشانگرِ درست را با جای تقریبی‌اش روی نقشهٔ جهان پیدا کن.' : 'React to the marker in the correct world region.'; return S(GAME_STR[k] + 'Desc'); }
  function gameAvail(k, l) { if (k === 'connect') return l.quiz.length >= 3; if (k === 'balloons' || k === 'mole' || k === 'tf') return academyCountryPool().length >= 8; if (k === 'slide') return pickSentence(l.quiz, l).length >= 2; if (k === 'sentence') return pickSentence(l.quiz, l).length >= 2; if (k === 'hunt') return pickHunt(l.quiz).length >= 3; return true; }
  function starHtml(n) { var h = ''; for (var i = 0; i < 3; i++) h += '<span class="ac-star' + (i < n ? ' on' : '') + '">' + ico('star', 14) + '</span>'; return h; }
  function heartsHtml(n, max) { var h = ''; for (var i = 0; i < (max || 3); i++) h += '<span class="ac-heart' + (i < n ? ' on' : ' off') + '">' + ico('heart', 15) + '</span>'; return h; }
  function hud(items) {
    return '<div class="ac-hud">' + items.map(function (it) { return '<span class="ac-hud-item ' + (it.cls || '') + '">' + ico(it.icon, 13) + '<span>' + it.v + '</span><small>' + esc(it.l) + '</small></span>'; }).join('') + '</div>';
  }
  function gameTop(kind) {
    return '<div class="ac-game-top"><span class="ac-game-title">' + ico(GAME_ICON[kind], 15) + esc(gameName(kind)) + '</span><button type="button" class="btn btn-ghost btn-sm" id="acGameQuit">' + ico(gameRoomLaunch ? 'arrowRight' : 'x', 14) + esc(gameRoomLaunch ? gameRoomReturnLabel() : S('otherGame')) + '</button></div>';
  }
  function bindQuit(stage, g, l) { $('#acGameQuit').addEventListener('click', function () { endSession(); if (!returnToGameRoomIfNeeded()) gamesHub(stage, g, l); }); }
  function endSession() {
    if (qz && qz.onResize) window.removeEventListener('resize', qz.onResize);
    if (qz && qz.timer) clearInterval(qz.timer);
    qz = null;
  }
  function factBox(q) { return '<div class="ac-tf-note ok">' + ico('sparkles', 15) + '<span><b>' + esc(S('whyLabel')) + '</b> ' + esc(L2(q.why)) + '</span></div>'; }
  function focusNext() { if (!(window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) { var b = $('#acQNext'); if (b) b.focus({ preventScroll: true }); } }
  function gain(base) { qz.coins += base; qz.c++; return base; }
  function nextBtn(last) { return '<div class="ac-nav" style="margin-top:14px"><span></span><button type="button" class="btn btn-primary" id="acQNext">' + esc(last ? S('seeResult') : S('next')) + ico('arrowRight', 15, 'ac-arrow') + '</button></div>'; }
  function whyBox(q, ok) {
    return '<div class="feedback ' + (ok ? 'ok' : 'no') + ' ac-why"><div class="fb-head">' + ico(ok ? 'circleCheck' : 'circleX', 17) + '<span>' + esc(ok ? S('correct') : S('wrong')) + (ok ? '' : ' — ' + esc(S('correctAnswer')) + ': <b>' + esc(L2(q.opts[q.a])) + '</b>') + '</span></div>' +
      '<div class="fb-alt"><b>' + esc(S('whyLabel')) + '</b> ' + esc(L2(q.why)) + '</div></div>';
  }

  /* Country identities for the map-forward arcade games use the broad shared
     CAPITALS_DATA catalogue, never the lesson's pre-written answer choices. */
  var ACADEMY_CONTINENTS = { europe:['Europe','اروپا'], asia:['Asia','آسیا'], africa:['Africa','آفریقا'], americas:['The Americas','قارهٔ آمریکا'], oceania:['Oceania','اقیانوسیه'] };
  function academyContinent(item) { return item && item.g === 'caribbean' ? 'americas' : (item && ACADEMY_CONTINENTS[item.g] ? item.g : 'oceania'); }
  function academyContinentName(key) { return L2(ACADEMY_CONTINENTS[key] || ACADEMY_CONTINENTS.oceania); }
  function academyCountryPool(allowed) {
    var list = ((global.CAPITALS_DATA || {}).items || []).filter(function (item) { var group = item && item.g === 'caribbean' ? 'americas' : item && item.g; return item && item.id && ACADEMY_CONTINENTS[group]; });
    return allowed ? list.filter(function (item) { return allowed.indexOf(academyContinent(item)) >= 0; }) : list;
  }
  function academyCountryName(item) { return item && item.c ? L2(item.c) : ''; }
  function academyCapitalName(item) { return item && item.k ? L2(item.k) : ''; }
  function academyFlag(item, cls) { var src = global.CW_FLAGS && global.CW_FLAGS[String(item && item.id || '').toLowerCase()]; return src ? '<img class="'+(cls || 'ac-identity-flag')+'" src="'+src+'" alt="" />' : '<span class="ac-flag-fallback">'+esc(item && item.id || '◆')+'</span>'; }
  function geoInfoBox(item) { return '<div class="ac-tf-note ok ac-geo-note">'+ico('sparkles',15)+'<span><b>'+esc(academyCountryName(item))+'</b> · '+esc(li() ? 'پایتخت: ' : 'Capital: ')+esc(academyCapitalName(item))+'</span></div>'; }
  function geoChoiceBox(item, ok) { return '<div class="feedback '+(ok ? 'ok' : 'no')+' ac-why"><div class="fb-head">'+ico(ok ? 'circleCheck' : 'circleX',17)+'<span>'+esc(ok ? (li() ? 'پرچم هدف پیدا شد!' : 'Target flag found!') : (li() ? 'بالون هدف این بود:' : 'The target balloon was:'))+'</span></div><div class="fb-alt"><b>'+esc(academyCountryName(item))+'</b> · '+esc(li() ? 'پایتخت: ' : 'Capital: ')+esc(academyCapitalName(item))+'</div></div>'; }
  function miniMapMark(item, extraClass) {
    var anchors={americas:[21,47],europe:[55,27],africa:[56,54],asia:[77,34],oceania:[92,65]}, c=academyContinent(item), a=anchors[c]||anchors.oceania, seed=String(item && item.id || 'XX').charCodeAt(0)+String(item && item.id || 'XX').charCodeAt(1), x=a[0]+(seed%9-4), y=a[1]+(Math.floor(seed/5)%7-3);
    return '<svg class="ac-world-mini '+(extraClass || '')+'" viewBox="0 0 112 76" aria-label="'+esc(academyContinentName(c))+'"><path d="M7 17l16-7 12 8-4 13-11 5-8-7zM32 42l9 3 7 23-7 6-9-18zM48 17l14-7 12 7-4 13-17 2zM51 35l15 3 8 25-13 8-13-17zM70 16l22-6 17 12-7 18-19 3-10-9zM94 49l11 4 5 10-14 4-8-8z"/><circle cx="'+x+'" cy="'+y+'" r="4"/><circle class="pulse" cx="'+x+'" cy="'+y+'" r="7"/></svg>';
  }

  function gamesHub(stage, g, l) {
    var r = peek(g, l), best = r.games || {};
    stage.innerHTML =
      '<div class="ac-games"><div class="ac-games-head"><div class="ac-games-ico">' + ico('gamepad', 30) + '</div>' +
      '<h3>' + esc(S('gamesTitle')) + '</h3><p>' + esc(S('gamesIntro')) + '</p></div>' +
      '<div class="ac-game-grid">' + GAMES.filter(function (k) { return gameAvail(k, l); }).map(function (k, i) {
        var b = best[k];
        return '<button type="button" class="ac-game" data-game="' + k + '" data-gacc="' + GAME_ACC[k] + '" style="animation-delay:' + (i * 80) + 'ms">' +
          '<span class="ac-game-ico">' + ico(GAME_ICON[k], 24) + '</span>' +
          '<span class="ac-game-body"><span class="ac-game-name">' + esc(gameName(k)) + '</span><span class="ac-game-desc">' + esc(gameDesc(k)) + '</span>' +
          '<span class="ac-game-meta">' + (b ? '<span class="ac-stars">' + starHtml(b.stars) + '</span><span class="pill">' + ico('trophy', 11) + esc(S('bestRun')) + ' ' + fmt(b.score) + '</span>' : '<span class="pill">' + ico('sparkles', 11) + esc(S('play')) + '</span>') + '</span></span>' +
          '<span class="ac-game-play">' + ico('play', 16) + '</span></button>';
      }).join('') + '</div></div>' +
      stepNav('activity', null);
    bindStepNav(stage, g, l, null);
    $$('.ac-game', stage).forEach(function (b) { b.addEventListener('click', function () { startGame(b.dataset.game, stage, g, l); }); });
  }
  function resetAcademyGameViewport() {
    var toTop = function () { window.scrollTo(0, 0); };
    toTop();
    if (window.requestAnimationFrame) window.requestAnimationFrame(toTop);
    window.setTimeout(toTop, 90);
  }
  function startGame(kind, stage, g, l) {
    endSession();
    var bank = shuffle(l.quiz);
    qz = { key: lid(g, l), kind: kind, i: 0, coins: 0, c: 0, w: 0, hints: 0, combo: 0, finished: false };
    if (kind === 'ladder') { qz.items = bank; qz.hearts = 3; qz.l50 = 1; qz.lhint = 1; }
    else if (kind === 'tf') { qz.buckets = shuffle(['europe', 'asia', 'africa', 'americas']).slice(0, 2); qz.items = shuffle(academyCountryPool(qz.buckets)).slice(0, 14); qz.time = TF_TIME; }
    else if (kind === 'match') { var np = bank.length >= 6 ? 6 : 4; qz.pairs = bank.slice(0, np); qz.cards = buildCards(qz.pairs); qz.open = []; qz.moves = 0; qz.found = 0; }
    else if (kind === 'balloons') { qz.items = shuffle(academyCountryPool()).slice(0, 9); qz.hearts = 3; }
    else if (kind === 'slide') { qz.items = pickSentence(bank, l).slice(0, 3); qz.movesAll = 0; }
    else if (kind === 'mole') { qz.items = shuffle(academyCountryPool(['europe', 'asia', 'africa', 'americas', 'oceania'])).slice(0, 8); qz.hearts = 3; }
    else if (kind === 'sentence') { qz.items = pickSentence(bank, l); }
    else if (kind === 'hunt') { qz.items = pickHunt(bank); }
    else { qz.items = bank.slice(0, Math.min(5, bank.length)); qz.sel = null; qz.moves = 0; }
    if (B) B.sfx('tick');
    renderGame(stage, g, l);
    resetAcademyGameViewport();
  }
  function renderGame(stage, g, l) {
    if (!qz) return gamesHub(stage, g, l);
    if (qz.finished) return renderGameResult(stage, g, l);
    if (qz.kind === 'ladder') return renderLadder(stage, g, l);
    if (qz.kind === 'tf') return renderTF(stage, g, l);
    if (qz.kind === 'match') return renderMatch(stage, g, l);
    if (qz.kind === 'balloons') return renderBalloons(stage, g, l);
    if (qz.kind === 'slide') return renderSlide(stage, g, l);
    if (qz.kind === 'mole') return renderMole(stage, g, l);
    if (qz.kind === 'sentence') return renderSentence(stage, g, l);
    if (qz.kind === 'hunt') return renderHunt(stage, g, l);
    return renderConnect(stage, g, l);
  }

  /* ---------- game 1: knowledge ladder (rebuild the term from scrambled pieces; 3 hearts, lifelines, combo) ---------- */
  var FA_ALPHA = 'ابپتثجچحخدذرزژسشصضطظعغفقکگلمنوهی', EN_ALPHA = 'abcdefghijklmnopqrstuvwxyz';
  function normTerm(t) { return String(t || '').replace(/[\u064B-\u0652\u0670\u0640]/g, '').replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\u200c/g, '').replace(/\s+/g, ' ').trim(); }
  function isLetter(c) { return /[\u0600-\u06FFa-zA-Z0-9]/.test(c); }
  function letterCount(t) { return Array.from(t).filter(isLetter).length; }
  function wordsOf(t) { return t.split(' ').filter(function (w) { return Array.from(w).some(isLetter); }); }
  function ladderUnits(q) {
    var term = normTerm(L2(q.opts[q.a])), units = [], groups = [], decoys = [], mode;
    if (letterCount(term) <= 14) {
      mode = 'letters';
      wordsOf(term).forEach(function (w) { var grp = []; Array.from(w).forEach(function (c) { if (isLetter(c)) { grp.push(units.length); units.push(c); } }); if (grp.length) groups.push(grp); });
      var alpha = /[a-zA-Z]/.test(term) ? EN_ALPHA : FA_ALPHA;
      decoys = shuffle(Array.from(alpha)).slice(0, units.length >= 10 ? 2 : 3);
    } else {
      mode = 'words'; units = wordsOf(term); groups = units.map(function (_, i) { return [i]; });
      var pool = [];
      q.opts.forEach(function (o, i) { if (i !== q.a) wordsOf(normTerm(L2(o))).forEach(function (w) { if (units.indexOf(w) < 0 && pool.indexOf(w) < 0) pool.push(w); }); });
      decoys = shuffle(pool).slice(0, 2);
    }
    return { term: term, units: units, groups: groups, decoys: decoys, mode: mode };
  }
  function renderLadder(stage, g, l) {
    var q = qz.items[qz.i], n = qz.items.length, U = ladderUnits(q);
    var rungs = ''; for (var k = 0; k < n; k++) rungs += '<span class="ac-rung' + (k < qz.i ? ' done' : (k === qz.i ? ' cur' : '')) + '">' + fmt(k + 1) + '</span>';
    stage.innerHTML =
      '<div class="ac-game-stage ac-ladder" data-gacc="indigo">' + gameTop('ladder') +
      hud([{ icon: 'heart', v: '<span id="acHearts">' + heartsHtml(qz.hearts) + '</span>', l: S('hearts'), cls: 'hearts' }, { icon: 'flame', v: 'x' + fmt(qz.combo), l: S('combo'), cls: qz.combo >= 2 ? 'hot' : '' }, { icon: 'award', v: '<b id="acLCoins">' + fmt(qz.coins) + '</b>', l: S('coins') }]) +
      '<div class="ac-ladder-wrap"><div class="ac-rungs">' + rungs + '</div><div class="ac-ladder-q">' +
      '<div class="ac-clue"><span class="ac-clue-lab">' + ico('trendingUp', 13) + esc(S('rung', { i: fmt(qz.i + 1), n: fmt(n) })) + '</span><div class="ac-clue-text">' + esc(L2(q.q)) + '</div><span class="pill">' + fmt(U.units.length) + ' ' + esc(U.mode === 'letters' ? S('letters') : S('word')) + '</span></div>' +
      '<div id="acPz"></div>' +
      '<div class="ac-lifelines"><button type="button" class="btn btn-soft btn-sm" id="acL50"' + (qz.l50 ? '' : ' disabled') + '>' + ico('filter', 13) + esc(S('cleanup')) + '</button><button type="button" class="btn btn-soft btn-sm" id="acLHint"' + (qz.lhint ? '' : ' disabled') + '>' + ico('bulb', 13) + esc(S('hintPiece')) + '</button>' +
      '<button type="button" class="btn btn-ghost btn-sm" id="acPzClear">' + ico('rotateCcw', 13) + esc(S('clear')) + '</button><button type="button" class="btn btn-ghost btn-sm" id="acPzShuffle">' + ico('shuffle', 13) + esc(S('shuffleTiles')) + '</button></div>' +
      '<div id="acFb"></div></div></div></div>';
    enterAnim(stage.firstChild); bindQuit(stage, g, l);
    var host = $('#acPz'), units = U.units, N = units.length, placed = [], used = {}, over = false, slipped = false;
    var tiles = units.map(function (u, i) { return { u: u, i: i }; }).concat(U.decoys.map(function (u, j) { return { u: u, i: N + j, decoy: true }; }));
    tiles = shuffle(tiles); if (N > 1 && tiles.slice(0, N).every(function (t, k) { return t.u === units[k]; })) tiles.reverse();
    for (var z = 0; z < N; z++) placed.push(null);
    function nextEmpty() { for (var i = 0; i < N; i++) if (placed[i] == null) return i; return -1; }
    function draw() {
      host.innerHTML =
        '<div class="ac-slots ' + U.mode + '">' + U.groups.map(function (grp) {
          return '<span class="ac-slot-group">' + grp.map(function (idx) { var v = placed[idx]; return '<button type="button" class="ac-slot' + (v == null ? '' : ' filled') + (v && v.locked ? ' locked' : '') + '" data-slot="' + idx + '">' + (v == null ? '' : esc(v.u)) + '</button>'; }).join('') + '</span>';
        }).join('<span class="ac-slot-gap"></span>') + '</div>' +
        '<div class="ac-pool">' + tiles.map(function (t) { return '<button type="button" class="ac-tile' + (used[t.i] ? ' used' : '') + (t.gone ? ' gone' : '') + '" data-tile="' + t.i + '"' + (used[t.i] || t.gone ? ' disabled' : '') + '>' + esc(t.u) + '</button>'; }).join('') + '</div>';
      if (over) return;
      $$('.ac-tile', host).forEach(function (b) { b.addEventListener('click', function () { place(+b.dataset.tile); }); });
      $$('.ac-slot', host).forEach(function (b) { b.addEventListener('click', function () { var idx = +b.dataset.slot, v = placed[idx]; if (over || v == null || v.locked) return; used[v.i] = 0; placed[idx] = null; draw(); }); });
    }
    function tileOf(i) { for (var k = 0; k < tiles.length; k++) if (tiles[k].i === i) return tiles[k]; }
    function place(ti) {
      var idx = nextEmpty(); if (over || idx < 0 || used[ti]) return;
      used[ti] = 1; placed[idx] = { u: tileOf(ti).u, i: ti }; if (B) B.sfx('tick'); draw(); check();
    }
    function check() {
      if (nextEmpty() >= 0) return;
      var wrong = -1; for (var i = 0; i < N; i++) if (placed[i].u !== units[i]) { wrong = i; break; }
      if (wrong < 0) return solved();
      var el = $('.ac-slot[data-slot="' + wrong + '"]', host); if (el) el.classList.add('bad');
      $('.ac-slots', host).classList.add('shake');
      slipped = true; qz.combo = 0; qz.w++; qz.hearts--; $('#acHearts').innerHTML = heartsHtml(qz.hearts);
      bumpDay(function (d) { d.q++; }); save();
      if (qz.hearts <= 0) { if (B) B.sfx('fail'); return lost(); }
      if (B) B.sfx('wrong');
      $('#acFb').innerHTML = '<div class="ac-tf-note no">' + ico('circleX', 15) + '<span>' + esc(S('notYet')) + '</span></div>';
    }
    function finishRung(html, last) {
      over = true; draw(); $$('.ac-lifelines .btn', stage).forEach(function (b) { b.disabled = true; });
      $('#acFb').innerHTML = html + nextBtn(last);
      $('#acQNext').addEventListener('click', function () { if (last) finishGame(g, l, { total: n, rungs: qz.c }); else qz.i++; renderGame(stage, g, l); });
      focusNext();
    }
    function solved() {
      $$('.ac-slot', host).forEach(function (b) { b.classList.add('ok'); });
      if (!slipped) qz.combo++; var v = gain(10 + Math.min(8, Math.max(0, qz.combo - 1) * 2)); $('#acLCoins').textContent = fmt(qz.coins);
      bumpDay(function (d) { d.q++; d.c++; }); save(); if (B) B.sfx('ok');
      finishRung(whyBox(q, true) + '<div class="ac-gain">+' + fmt(v) + ' ' + esc(S('coins')) + '</div>', qz.i === n - 1);
    }
    function lost() {
      for (var i = 0; i < N; i++) placed[i] = { u: units[i], i: -1, locked: true };
      over = true; draw(); $$('.ac-slot', host).forEach(function (b) { b.classList.add('bad'); });
      finishRung(whyBox(q, false), true);
    }
    $('#acL50').addEventListener('click', function () {
      if (over || !qz.l50) return; qz.l50 = 0; this.disabled = true; qz.hints++;
      tiles.forEach(function (t) { if (t.decoy) { t.gone = 1; if (used[t.i]) { for (var i = 0; i < N; i++) if (placed[i] && placed[i].i === t.i) placed[i] = null; used[t.i] = 0; } } });
      if (B) B.sfx('tick'); draw();
    });
    $('#acLHint').addEventListener('click', function () {
      if (over || !qz.lhint) return; var idx = nextEmpty(); if (idx < 0) return;
      qz.lhint = 0; this.disabled = true; qz.hints++;
      var want = units[idx], ti = -1;
      for (var k = 0; k < N; k++) if (units[k] === want && !used[k]) { ti = k; break; }
      if (ti < 0) for (var j = 0; j < N; j++) if (placed[j] && placed[j].u === want && !placed[j].locked) { ti = placed[j].i; placed[j] = null; break; }
      if (ti < 0) return;
      used[ti] = 1; placed[idx] = { u: want, i: ti, locked: true }; if (B) B.sfx('tick'); draw(); check();
    });
    $('#acPzClear').addEventListener('click', function () { if (over) return; for (var i = 0; i < N; i++) if (placed[i] && !placed[i].locked) { used[placed[i].i] = 0; placed[i] = null; } draw(); });
    $('#acPzShuffle').addEventListener('click', function () { if (over) return; tiles = shuffle(tiles); draw(); if (B) B.sfx('tick'); });
    draw();
  }

  /* ---------- game 2: Speed Sort (60 s; classify country cards into continent buckets) ---------- */
  function tfSequence(bank) {
    var seq = [];
    bank.forEach(function (q) {
      var others = q.opts.map(function (_, i) { return i; }).filter(function (i) { return i !== q.a; });
      seq.push({ q: q, shown: q.a, truth: true });
      seq.push({ q: q, shown: others[Math.floor(Math.random() * others.length)], truth: false });
    });
    return shuffle(seq);
  }
  function renderTF(stage, g, l) {
    var n=qz.items.length, bucketNames=qz.buckets.map(academyContinentName);
    stage.innerHTML='<div class="ac-game-stage ac-tf ac-speed-sort" data-gacc="warn">'+gameTop('tf')+
      hud([{icon:'timer',v:'<b id="acTfTime">'+fmt(qz.time)+'</b>',l:S('time'),cls:'time'},{icon:'flame',v:'<span id="acTfCombo">x'+fmt(qz.combo)+'</span>',l:S('combo'),cls:'combo'},{icon:'check',v:'<b id="acTfOk">'+fmt(qz.c)+'</b> / '+fmt(n),l:li()?'دسته‌بندی':'sorted'},{icon:'award',v:'<b id="acTfCoins">'+fmt(qz.coins)+'</b>',l:S('coins')}])+
      '<div class="ac-tf-time"><i id="acTfBar" style="width:'+(qz.time/TF_TIME*100)+'%"></i></div><div id="acTfCard"></div>'+ 
      '<div class="ac-sort-buckets">'+qz.buckets.map(function(key,i){return '<button type="button" class="ac-sort-bucket b'+i+'" data-bucket="'+key+'">'+ico(i===0?'map':'layers',19)+'<span>'+esc(academyContinentName(key))+'</span><small>'+esc(li()?'ارسال کارت':'send card')+'</small></button>';}).join('')+'</div><div class="ac-tf-fb" id="acFb"></div></div>';
    enterAnim(stage.firstChild); bindQuit(stage,g,l);
    var busy=false;
    function drawCard(){var item=qz.items[qz.i];$('#acTfCard').innerHTML='<div class="ac-tf-card ac-sort-card" key="'+qz.i+'"><span class="ac-tf-prompt">'+ico('zap',14)+esc(li()?'کارت را به قارهٔ درست بفرست':'SORT THIS COUNTRY CARD')+'</span><div class="ac-sort-identity">'+academyFlag(item,'ac-identity-flag')+'<div><b>'+esc(academyCountryName(item))+'</b><span>'+esc(li()?'کشور / پرچم':'COUNTRY / FLAG')+'</span></div></div><p>'+esc(li()?'به جای پاسخ درست یا غلط، یکی از دو سبد نقشه را انتخاب کن.':'Choose one of the two map buckets — no true/false guesses.')+'</p></div>';}
    function stop(){if(qz&&qz.timer){clearInterval(qz.timer);qz.timer=null;}}
    function done(){stop();$$('.ac-sort-bucket',stage).forEach(function(b){b.disabled=true;});if(B)B.sfx(qz.c?'win':'timeout');setTimeout(function(){if(!qz)return;finishGame(g,l,{total:n});renderGame(stage,g,l);},700);}
    function answer(bucket){if(busy||!qz||qz.finished)return;busy=true;var item=qz.items[qz.i],ok=bucket===academyContinent(item),card=$('.ac-tf-card',stage),btn=$('.ac-sort-bucket[data-bucket="'+bucket+'"]',stage);card.classList.add(ok?'ok':'no');btn.classList.add(ok?'hit':'miss');if(ok){qz.combo++;gain(6+Math.min(6,(qz.combo-1)*2));bumpDay(function(d){d.q++;d.c++;});if(B)B.sfx('ok');$('#acFb').innerHTML=geoInfoBox(item);}else{qz.combo=0;qz.w++;bumpDay(function(d){d.q++;});if(B)B.sfx('wrong');$('#acFb').innerHTML='<div class="ac-tf-note no">'+ico('circleX',15)+'<span><b>'+esc(li()?'سبد درست: ':'Correct bucket: ')+'</b>'+esc(academyContinentName(academyContinent(item)))+'</span></div>';}
      $('#acTfOk').textContent=fmt(qz.c);$('#acTfCoins').textContent=fmt(qz.coins);$('#acTfCombo').textContent='x'+fmt(qz.combo);var hi=$('.ac-hud-item.combo',stage);if(hi)hi.classList.toggle('hot',qz.combo>=2);
      setTimeout(function(){if(!qz||qz.finished)return;btn.classList.remove('hit','miss');busy=false;if(qz.i>=n-1){done();return;}qz.i++;drawCard();$('#acFb').innerHTML='';},ok?560:1050);
    }
    $$('.ac-sort-bucket',stage).forEach(function(b){b.addEventListener('click',function(){answer(b.dataset.bucket);});});drawCard();stop();qz.timer=setInterval(function(){if(!qz||qz.finished){stop();return;}qz.time--;var t=$('#acTfTime'),bar=$('#acTfBar');if(!t){stop();return;}t.textContent=fmt(Math.max(0,qz.time));bar.style.width=Math.max(0,qz.time/TF_TIME*100)+'%';if(qz.time<=10&&B&&qz.time>0)B.sfx('tick');if(qz.time<=0){busy=true;done();}},1000);
  }

  /* ---------- game 3: matching cards ---------- */
  function buildCards(pairs) {
    var cards = [];
    pairs.forEach(function (q, i) { cards.push({ p: i, side: 'q', t: L2(q.q) }); cards.push({ p: i, side: 'a', t: L2(q.opts[q.a]) }); });
    return shuffle(cards);
  }
  function renderMatch(stage, g, l) {
    var np = qz.pairs.length;
    stage.innerHTML =
      '<div class="ac-game-stage ac-matchg" data-gacc="ok">' + gameTop('match') +
      hud([{ icon: 'layers', v: '<b id="acMFound">' + fmt(qz.found) + '</b>/' + fmt(np), l: S('pairs') }, { icon: 'mousePointerClick', v: '<b id="acMMoves">' + fmt(qz.moves) + '</b>', l: S('moves') }, { icon: 'award', v: '<b id="acMCoins">' + fmt(qz.coins) + '</b>', l: S('coins') }]) +
      '<p class="ac-match-hint">' + esc(S('matchHint')) + '</p>' +
      '<div class="ac-mgrid">' + qz.cards.map(function (c, i) {
        return '<button type="button" class="ac-mcard" data-c="' + i + '" style="animation-delay:' + (i * 40) + 'ms"><span class="ac-mface back">' + ico(c.side === 'q' ? 'help' : 'star', 20) + '</span><span class="ac-mface front ' + c.side + '"><small>' + esc(c.side === 'q' ? S('clue') : S('term')) + '</small><span>' + esc(c.t) + '</span></span></button>';
      }).join('') + '</div><div id="acFb"></div></div>';
    enterAnim(stage.firstChild); bindQuit(stage, g, l);
    var busy = false;
    $$('.ac-mcard', stage).forEach(function (b) {
      b.addEventListener('click', function () {
        if (busy || b.classList.contains('flip') || b.classList.contains('done')) return;
        b.classList.add('flip'); if (B) B.sfx('tick');
        qz.open.push(b);
        if (qz.open.length < 2) return;
        qz.moves++; $('#acMMoves').textContent = fmt(qz.moves);
        var a = qz.open[0], c = qz.open[1], ca = qz.cards[+a.dataset.c], cc = qz.cards[+c.dataset.c]; qz.open = [];
        if (ca.p === cc.p && ca.side !== cc.side) {
          a.classList.add('done'); c.classList.add('done'); qz.found++; gain(10);
          $('#acMFound').textContent = fmt(qz.found); $('#acMCoins').textContent = fmt(qz.coins);
          bumpDay(function (d) { d.q++; d.c++; }); if (B) B.sfx('ok');
          $('#acFb').innerHTML = factBox(qz.pairs[ca.p]);
          if (qz.found === np) { busy = true; setTimeout(function () { if (!qz) return; finishGame(g, l, { total: np, moves: qz.moves }); renderGame(stage, g, l); }, 900); }
        } else {
          busy = true; qz.w++; bumpDay(function (d) { d.q++; }); if (B) B.sfx('wrong');
          a.classList.add('shake'); c.classList.add('shake');
          setTimeout(function () { a.classList.remove('flip', 'shake'); c.classList.remove('flip', 'shake'); busy = false; }, 750);
        }
      });
    });
  }

  /* ---------- game 4: connect the pairs ---------- */
  var LINE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#38bdf8', '#a78bfa'];
  function renderConnect(stage, g, l) {
    var items = qz.items, n = items.length;
    if (!qz.rightOrder) { qz.rightOrder = shuffle(items.map(function (_, i) { return i; })); if (n > 1 && qz.rightOrder.every(function (v, i) { return v === i; })) qz.rightOrder.reverse(); qz.links = {}; }
    stage.innerHTML =
      '<div class="ac-game-stage ac-connect-stage" data-gacc="warn">' + gameTop('connect') +
      hud([{ icon: 'link', v: '<b id="acCnDone">' + fmt(Object.keys(qz.links).length) + '</b>/' + fmt(n), l: S('pairs') }, { icon: 'mousePointerClick', v: '<b id="acCnMoves">' + fmt(qz.moves) + '</b>', l: S('moves') }, { icon: 'circleX', v: '<b id="acCnWrong">' + fmt(qz.w) + '</b>', l: S('mistakes') }, { icon: 'award', v: '<b id="acCnCoins">' + fmt(qz.coins) + '</b>', l: S('coins') }]) +
      '<p class="ac-match-hint">' + esc(S('connectPrompt')) + '</p>' +
      '<div class="ac-connect" id="acConnect"><svg class="ac-lines" id="acLines" aria-hidden="true"></svg>' +
      '<div class="ac-col left">' + items.map(function (q, i) { return '<button type="button" class="ac-node clue' + (qz.links[i] != null ? ' done' : '') + '" data-l="' + i + '" style="animation-delay:' + (i * 60) + 'ms"><span class="ac-node-dot"></span><span>' + esc(L2(q.q)) + '</span></button>'; }).join('') + '</div>' +
      '<div class="ac-col right">' + qz.rightOrder.map(function (ri, k) { var q = items[ri], done = Object.keys(qz.links).some(function (li) { return qz.links[li] === ri; }); return '<button type="button" class="ac-node term' + (done ? ' done' : '') + '" data-r="' + ri + '" style="animation-delay:' + (k * 60 + 30) + 'ms"><span class="ac-node-dot"></span><span>' + esc(L2(q.opts[q.a])) + '</span></button>'; }).join('') + '</div>' +
      '</div><div id="acFb"></div></div>';
    enterAnim(stage.firstChild); bindQuit(stage, g, l);
    var wrap = $('#acConnect'), svg = $('#acLines');
    function pt(el) { var r = el.querySelector('.ac-node-dot').getBoundingClientRect(), w = wrap.getBoundingClientRect(); return { x: r.left + r.width / 2 - w.left, y: r.top + r.height / 2 - w.top }; }
    function curve(p1, p2) { var mx = (p1.x + p2.x) / 2; return 'M' + p1.x + ',' + p1.y + ' C' + mx + ',' + p1.y + ' ' + mx + ',' + p2.y + ' ' + p2.x + ',' + p2.y; }
    function redraw(tmp) {
      if (!wrap.isConnected) return;
      var w = wrap.getBoundingClientRect(); svg.setAttribute('width', w.width); svg.setAttribute('height', w.height); svg.setAttribute('viewBox', '0 0 ' + w.width + ' ' + w.height);
      var html = '';
      Object.keys(qz.links).forEach(function (li) {
        var a = $('.ac-node[data-l="' + li + '"]', wrap), b = $('.ac-node[data-r="' + qz.links[li] + '"]', wrap); if (!a || !b) return;
        html += '<path d="' + curve(pt(a), pt(b)) + '" stroke="' + LINE_COLORS[li % LINE_COLORS.length] + '" class="ac-line"/>';
      });
      if (tmp) html += '<path d="' + curve(pt(tmp.a), pt(tmp.b)) + '" stroke="' + (tmp.ok ? '#10b981' : '#f43f5e') + '" class="ac-line ' + (tmp.ok ? 'ok' : 'bad') + '"/>';
      svg.innerHTML = html;
      $$('.ac-node.clue', wrap).forEach(function (b) { var li = b.dataset.l; b.style.setProperty('--lc', qz.links[li] != null ? LINE_COLORS[li % LINE_COLORS.length] : ''); });
      $$('.ac-node.term', wrap).forEach(function (b) { var ri = +b.dataset.r, li2 = Object.keys(qz.links).filter(function (k) { return qz.links[k] === ri; })[0]; b.style.setProperty('--lc', li2 != null ? LINE_COLORS[li2 % LINE_COLORS.length] : ''); });
    }
    qz.onResize = function () { redraw(); }; window.addEventListener('resize', qz.onResize);
    setTimeout(function () { redraw(); }, 60);
    var busy = false;
    function select(el, side) {
      if (busy || el.classList.contains('done')) return;
      if (qz.sel && qz.sel.side === side) { qz.sel.el.classList.remove('sel'); if (qz.sel.el === el) { qz.sel = null; return; } }
      el.classList.add('sel'); if (B) B.sfx('tick');
      if (!qz.sel || qz.sel.side === side) { qz.sel = { el: el, side: side }; return; }
      var clueEl = side === 'l' ? el : qz.sel.el, termEl = side === 'r' ? el : qz.sel.el;
      var li = +clueEl.dataset.l, ri = +termEl.dataset.r, ok = li === ri;
      qz.moves++; $('#acCnMoves').textContent = fmt(qz.moves); busy = true;
      redraw({ a: clueEl, b: termEl, ok: ok });
      setTimeout(function () {
        clueEl.classList.remove('sel'); termEl.classList.remove('sel'); qz.sel = null; busy = false;
        if (ok) {
          qz.links[li] = ri; clueEl.classList.add('done'); termEl.classList.add('done');
          gain(10); $('#acCnDone').textContent = fmt(Object.keys(qz.links).length); $('#acCnCoins').textContent = fmt(qz.coins);
          bumpDay(function (d) { d.q++; d.c++; }); if (B) B.sfx('ok');
          $('#acFb').innerHTML = factBox(items[li]);
          redraw();
          if (Object.keys(qz.links).length === n) setTimeout(function () { finishGame(g, l, { total: n, moves: qz.moves }); renderGame(stage, g, l); }, 800);
        } else {
          qz.w++; $('#acCnWrong').textContent = fmt(qz.w); clueEl.classList.add('shake'); termEl.classList.add('shake');
          bumpDay(function (d) { d.q++; }); if (B) B.sfx('wrong');
          $('#acFb').innerHTML = '<div class="ac-tf-note no">' + ico('circleX', 15) + '<span>' + esc(S('connectWrong')) + '</span></div>';
          setTimeout(function () { clueEl.classList.remove('shake'); termEl.classList.remove('shake'); }, 450);
          redraw();
        }
      }, ok ? 350 : 650);
    }
    $$('.ac-node.clue', wrap).forEach(function (b) { b.addEventListener('click', function () { select(b, 'l'); }); });
    $$('.ac-node.term', wrap).forEach(function (b) { b.addEventListener('click', function () { select(b, 'r'); }); });
  }

  /* ---------- game 5: flag balloon pop (find the named country by its flag) ---------- */
  var BL_TIME = 9, BL_COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#0ea5e9', '#a78bfa', '#f97316'];
  function renderBalloons(stage, g, l) {
    var q=qz.items[qz.i],n=qz.items.length,MAXH=3,pool=academyCountryPool().filter(function(item){return item.id!==q.id;}),options=shuffle(pool).slice(0,4).concat([q]),items=shuffle(options);
    stage.innerHTML='<div class="ac-game-stage ac-balloons" data-gacc="sky">'+gameTop('balloons')+
      hud([{icon:'heart',v:'<span id="acBlHearts">'+heartsHtml(qz.hearts,MAXH)+'</span>',l:S('hearts'),cls:'hearts'},{icon:'flame',v:'x'+fmt(qz.combo),l:S('combo'),cls:qz.combo>=2?'hot':''},{icon:'check',v:fmt(qz.i+1)+'/'+fmt(n),l:S('round')},{icon:'award',v:'<b id="acBlCoins">'+fmt(qz.coins)+'</b>',l:S('coins')}])+
      '<div class="ac-tf-time"><i id="acBlBar" style="width:100%"></i></div><div class="ac-clue"><span class="ac-clue-lab">'+ico('target',13)+esc(li()?'کشور هدف':'TARGET COUNTRY')+'</span><div class="ac-clue-text">'+esc(academyCountryName(q))+'</div><span class="pill">'+esc(li()?'پرچم درست را پیدا کن':'Find its flag')+'</span></div><div class="ac-sky" id="acSky">'+items.map(function(item,i){var left=12+i*(76/Math.max(1,items.length-1)),dur=(7.5+Math.random()*2.5).toFixed(1),delay=(i*.4).toFixed(2),col=BL_COLORS[(qz.i+i)%BL_COLORS.length],ok=item.id===q.id;return '<button type="button" class="ac-balloon" data-ok="'+(ok?1:0)+'" style="--x:'+left.toFixed(1)+'%;--c:'+col+';--d:'+dur+'s;--dl:'+delay+'s"><span class="ac-balloon-body"><span class="ac-balloon-flag-wrap">'+academyFlag(item,'ac-balloon-flag')+'</span><small>'+esc(item.id)+'</small></span><i class="ac-balloon-knot"></i><i class="ac-balloon-string"></i></button>';}).join('')+'<div class="ac-cloud c1"></div><div class="ac-cloud c2"></div><div class="ac-cloud c3"></div></div><div id="acFb"></div></div>';
    enterAnim(stage.firstChild);bindQuit(stage,g,l);var over=false,t0=Date.now(),bar=$('#acBlBar');
    function stop(){if(qz&&qz.timer){clearInterval(qz.timer);qz.timer=null;}}
    function finishRound(ok,timeout){if(over)return;over=true;stop();$$('.ac-balloon',stage).forEach(function(b){b.disabled=true;b.classList.add('freeze');if(b.dataset.ok==='1')b.classList.add('reveal');});var last=qz.i===n-1,dead=false,v=0;if(ok){qz.combo++;var left=Math.max(0,BL_TIME-(Date.now()-t0)/1000);v=gain(8+Math.round(left)+Math.min(6,(qz.combo-1)*2));$('#acBlCoins').textContent=fmt(qz.coins);bumpDay(function(d){d.q++;d.c++;});if(B)B.sfx('ok');}else{qz.combo=0;qz.w++;qz.hearts--;$('#acBlHearts').innerHTML=heartsHtml(qz.hearts,MAXH);bumpDay(function(d){d.q++;});dead=qz.hearts<=0;if(B)B.sfx(dead?'fail':(timeout?'timeout':'wrong'));}save();$('#acFb').innerHTML=(timeout?'<div class="ac-tf-note no">'+ico('hourglass',15)+'<span>'+esc(li()?'بالون‌ها دور شدند.':'The balloons floated away.')+'</span></div>':'')+geoChoiceBox(q,ok)+(v?'<div class="ac-gain">+'+fmt(v)+' '+esc(S('coins'))+'</div>':'')+nextBtn(last||dead);$('#acQNext').addEventListener('click',function(){if(last||dead){finishGame(g,l,{total:n});renderGame(stage,g,l);}else{qz.i++;renderGame(stage,g,l);}});focusNext();}
    $$('.ac-balloon',stage).forEach(function(b){b.addEventListener('click',function(){if(over)return;var ok=b.dataset.ok==='1';b.classList.add('pop');if(!ok)b.classList.add('bad');if(ok)finishRound(true);else{if(B)B.sfx('wrong');qz.w++;qz.combo=0;qz.hearts--;$('#acBlHearts').innerHTML=heartsHtml(qz.hearts,MAXH);bumpDay(function(d){d.q++;});b.disabled=true;if(qz.hearts<=0){qz.hearts=1;finishRound(false);}}});});
    stop();qz.timer=setInterval(function(){if(!qz||over){stop();return;}var left=BL_TIME-(Date.now()-t0)/1000;if(bar)bar.style.width=Math.max(0,left/BL_TIME*100)+'%';if(left<=3&&left>0&&B&&Math.abs(left-Math.round(left))<.06)B.sfx('tick');if(left<=0)finishRound(false,true);},80);
  }

  /* ---------- game 6: sentence puzzle (rebuild a fact from the book) ---------- */
  function factOf(q) {
    var w = normTerm(L2(q.why)).replace(/\s+/g, ' ');
    var words = w.split(' ');
    if (words.length > 14) { var cut = w.split(/[.؛;]\s/)[0]; var cw = cut.split(' '); if (cw.length >= 5 && cw.length <= 14) return cut; return null; }
    return words.length >= 4 ? w : null;
  }
  function pickSentence(bank, l) {
    var out = [];
    bank.forEach(function (q) { var f = factOf(q); if (f) out.push({ q: q, text: f }); });
    if (out.length < 3 && l.tips) l.tips.forEach(function (t) { var f = normTerm(L2(t)); var k = f.split(' ').length; if (k >= 4 && k <= 14) out.push({ tip: true, text: f }); });
    return out.slice(0, 5);
  }
  function renderSentence(stage, g, l) {
    var it = qz.items[qz.i], n = qz.items.length, units = it.text.split(' '), N = units.length;
    stage.innerHTML =
      '<div class="ac-game-stage ac-sentence" data-gacc="ok">' + gameTop('sentence') +
      hud([{ icon: 'puzzle', v: fmt(qz.i + 1) + '/' + fmt(n), l: S('sentence') }, { icon: 'award', v: '<b id="acSnCoins">' + fmt(qz.coins) + '</b>', l: S('coins') }, { icon: 'bulb', v: '<b id="acSnHints">' + fmt(qz.hints) + '</b>', l: S('hintsUsed') }]) +
      '<div class="ac-clue"><span class="ac-clue-lab">' + ico('puzzle', 13) + esc(S('gameSentence')) + '</span><div class="ac-clue-text">' + esc(it.tip ? S('tipsTitle') : L2(it.q.q)) + '</div><span class="pill">' + fmt(N) + ' ' + esc(S('word')) + '</span></div>' +
      '<div id="acPz"></div>' +
      '<div class="ac-lifelines"><button type="button" class="btn btn-soft btn-sm" id="acPzHint">' + ico('bulb', 13) + esc(S('hintPiece')) + '</button><button type="button" class="btn btn-ghost btn-sm" id="acPzClear">' + ico('rotateCcw', 13) + esc(S('clear')) + '</button><button type="button" class="btn btn-ghost btn-sm" id="acPzShuffle">' + ico('shuffle', 13) + esc(S('shuffleTiles')) + '</button></div>' +
      '<div id="acFb"></div></div>';
    enterAnim(stage.firstChild); bindQuit(stage, g, l);
    var host = $('#acPz'), placed = [], used = {}, over = false, slips = 0, hintsHere = 0;
    var tiles = shuffle(units.map(function (u, i) { return { u: u, i: i }; })); if (N > 1 && tiles.every(function (t, k) { return t.u === units[k]; })) tiles.reverse();
    for (var z = 0; z < N; z++) placed.push(null);
    function nextEmpty() { for (var i = 0; i < N; i++) if (placed[i] == null) return i; return -1; }
    function draw() {
      host.innerHTML = '<div class="ac-slots words">' + units.map(function (_, idx) { var v = placed[idx]; return '<button type="button" class="ac-slot' + (v == null ? '' : ' filled') + (v && v.locked ? ' locked' : '') + '" data-slot="' + idx + '">' + (v == null ? '' : esc(v.u)) + '</button>'; }).join('') + '</div>' +
        '<div class="ac-pool">' + tiles.map(function (t) { return '<button type="button" class="ac-tile' + (used[t.i] ? ' used' : '') + '" data-tile="' + t.i + '"' + (used[t.i] ? ' disabled' : '') + '>' + esc(t.u) + '</button>'; }).join('') + '</div>';
      if (over) return;
      $$('.ac-tile', host).forEach(function (b) { b.addEventListener('click', function () { var ti = +b.dataset.tile, idx = nextEmpty(); if (idx < 0 || used[ti]) return; used[ti] = 1; placed[idx] = { u: units[ti], i: ti }; if (B) B.sfx('tick'); draw(); check(); }); });
      $$('.ac-slot', host).forEach(function (b) { b.addEventListener('click', function () { var idx = +b.dataset.slot, v = placed[idx]; if (v == null || v.locked) return; used[v.i] = 0; placed[idx] = null; draw(); }); });
    }
    function check() {
      if (nextEmpty() >= 0) return;
      var wrong = -1; for (var i = 0; i < N; i++) if (placed[i].u !== units[i]) { wrong = i; break; }
      if (wrong < 0) {
        over = true; draw(); $$('.ac-slot', host).forEach(function (b) { b.classList.add('ok'); }); $$('.ac-lifelines .btn', stage).forEach(function (b) { b.disabled = true; });
        var v = gain(Math.max(5, 15 - hintsHere * 3 - slips * 2)); $('#acSnCoins').textContent = fmt(qz.coins); bumpDay(function (d) { d.q++; d.c++; }); save(); if (B) B.sfx('ok');
        var last = qz.i === n - 1;
        $('#acFb').innerHTML = '<div class="feedback ok ac-why"><div class="fb-head">' + ico('circleCheck', 17) + '<span>' + esc(S('solvedMsg')) + '</span></div><div class="fb-alt">' + esc(it.text) + '</div></div><div class="ac-gain">+' + fmt(v) + ' ' + esc(S('coins')) + '</div>' + nextBtn(last);
        $('#acQNext').addEventListener('click', function () { if (last) finishGame(g, l, { total: n }); else qz.i++; renderGame(stage, g, l); });
        focusNext(); return;
      }
      slips++; qz.w++; var el = $('.ac-slot[data-slot="' + wrong + '"]', host); if (el) el.classList.add('bad'); $('.ac-slots', host).classList.add('shake'); if (B) B.sfx('wrong');
      $('#acFb').innerHTML = '<div class="ac-tf-note no">' + ico('circleX', 15) + '<span>' + esc(S('notYetSoft')) + '</span></div>';
    }
    $('#acPzHint').addEventListener('click', function () {
      if (over) return; var idx = nextEmpty(); if (idx < 0) return; var want = units[idx], ti = -1;
      for (var k = 0; k < N; k++) if (units[k] === want && !used[k]) { ti = k; break; }
      if (ti < 0) for (var j = 0; j < N; j++) if (placed[j] && placed[j].u === want && !placed[j].locked) { ti = placed[j].i; placed[j] = null; break; }
      if (ti < 0) return; used[ti] = 1; placed[idx] = { u: want, i: ti, locked: true }; hintsHere++; qz.hints++; $('#acSnHints').textContent = fmt(qz.hints); if (B) B.sfx('tick'); draw(); check();
    });
    $('#acPzClear').addEventListener('click', function () { if (over) return; for (var i = 0; i < N; i++) if (placed[i] && !placed[i].locked) { used[placed[i].i] = 0; placed[i] = null; } draw(); });
    $('#acPzShuffle').addEventListener('click', function () { if (over) return; tiles = shuffle(tiles); draw(); if (B) B.sfx('tick'); });
    draw();
  }

  /* ---------- game 7: word hunt (word-search grid) ---------- */
  var HUNT_STOP = { the: 1, and: 1, of: 1, in: 1, to: 1, with: 1, for: 1, from: 1, that: 1, into: 1, their: 1, this: 1, are: 1, is: 1, by: 1, on: 1, at: 1, as: 1, or: 1, an: 1, its: 1, which: 1, between: 1, among: 1, than: 1, more: 1, most: 1, over: 1, under: 1, through: 1, about: 1 };
  function pickHunt(bank) {
    var seen = {}, first = [], rest = [];
    bank.forEach(function (q) {
      var ws = normTerm(L2(q.opts[q.a])).toLowerCase().split(' ').filter(function (w) { return /^[\u0600-\u06FF]{4,8}$|^[a-z]{4,8}$/.test(w) && !HUNT_STOP[w] && !seen[w]; });
      ws.sort(function (a, b) { return Array.from(b).length - Array.from(a).length; });
      ws.forEach(function (w, i) { seen[w] = 1; (i === 0 ? first : rest).push({ w: w, q: q }); });
    });
    return first.concat(rest).slice(0, 6);
  }
  function buildHunt(words) {
    var size = Math.max(8, Math.min(10, words.reduce(function (m, x) { return Math.max(m, Array.from(x.w).length); }, 0) + 2));
    var grid = [], r, c; for (r = 0; r < size; r++) { grid.push([]); for (c = 0; c < size; c++) grid[r].push(''); }
    var dirs = [[0, 1], [1, 0], [1, 1]], placed = [];
    words.forEach(function (x, wi) {
      var chars = Array.from(x.w), ok = false, tries = 0;
      while (!ok && tries++ < 200) {
        var d = dirs[Math.floor(Math.random() * dirs.length)], r0 = Math.floor(Math.random() * size), c0 = Math.floor(Math.random() * size);
        var rEnd = r0 + d[0] * (chars.length - 1), cEnd = c0 + d[1] * (chars.length - 1);
        if (rEnd >= size || cEnd >= size) continue;
        var fits = true;
        for (var k = 0; k < chars.length; k++) { var cell = grid[r0 + d[0] * k][c0 + d[1] * k]; if (cell && cell !== chars[k]) { fits = false; break; } }
        if (!fits) continue;
        var cells = [];
        for (k = 0; k < chars.length; k++) { grid[r0 + d[0] * k][c0 + d[1] * k] = chars[k]; cells.push((r0 + d[0] * k) * size + (c0 + d[1] * k)); }
        placed.push({ wi: wi, cells: cells }); ok = true;
      }
    });
    var alpha = /[a-z]/.test(words[0].w) ? EN_ALPHA : FA_ALPHA;
    for (r = 0; r < size; r++) for (c = 0; c < size; c++) if (!grid[r][c]) grid[r][c] = alpha[Math.floor(Math.random() * alpha.length)];
    return { size: size, grid: grid, placed: placed };
  }
  function renderHunt(stage, g, l) {
    if (!qz.board) { qz.board = buildHunt(qz.items); qz.found = {}; qz.sel = []; }
    var Bd = qz.board, size = Bd.size, n = Bd.placed.length;
    stage.innerHTML =
      '<div class="ac-game-stage ac-hunt" data-gacc="violet">' + gameTop('hunt') +
      hud([{ icon: 'search', v: '<b id="acHtFound">' + fmt(Object.keys(qz.found).length) + '</b>/' + fmt(n), l: S('words') }, { icon: 'circleX', v: '<b id="acHtWrong">' + fmt(qz.w) + '</b>', l: S('mistakes') }, { icon: 'award', v: '<b id="acHtCoins">' + fmt(qz.coins) + '</b>', l: S('coins') }]) +
      '<p class="ac-match-hint">' + esc(S('huntPrompt')) + '</p>' +
      '<div class="ac-hunt-wrap"><div class="ac-hgrid" id="acHGrid" style="--n:' + size + '">' + Bd.grid.map(function (row, r) { return row.map(function (ch, c) { return '<button type="button" class="ac-hcell" data-i="' + (r * size + c) + '">' + esc(ch) + '</button>'; }).join(''); }).join('') + '</div>' +
      '<div class="ac-hlist" id="acHList">' + Bd.placed.map(function (p) { var x = qz.items[p.wi]; return '<div class="ac-hword' + (qz.found[p.wi] ? ' done' : '') + '" data-w="' + p.wi + '"><span class="ac-hword-clue">' + esc(L2(x.q.q)) + '</span><span class="ac-hword-len">' + fmt(Array.from(x.w).length) + ' ' + esc(S('letters')) + '</span></div>'; }).join('') + '</div></div>' +
      '<div id="acFb"></div></div>';
    enterAnim(stage.firstChild); bindQuit(stage, g, l);
    var grid = $('#acHGrid'), cells = $$('.ac-hcell', grid);
    Object.keys(qz.found).forEach(function (wi) { Bd.placed.filter(function (p) { return String(p.wi) === wi; })[0].cells.forEach(function (i) { cells[i].classList.add('done'); }); });
    var anchor = null;
    function line(a, b) {
      var r1 = Math.floor(a / size), c1 = a % size, r2 = Math.floor(b / size), c2 = b % size, dr = r2 - r1, dc = c2 - c1;
      if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return null;
      var len = Math.max(Math.abs(dr), Math.abs(dc)), sr = dr ? dr / Math.abs(dr) : 0, sc = dc ? dc / Math.abs(dc) : 0, out = [];
      for (var k = 0; k <= len; k++) out.push((r1 + sr * k) * size + (c1 + sc * k));
      return out;
    }
    function clearSel() { cells.forEach(function (x) { x.classList.remove('sel', 'anchor'); }); }
    function pick(i) {
      if (anchor == null) { anchor = i; cells[i].classList.add('anchor'); if (B) B.sfx('tick'); return; }
      if (anchor === i) { anchor = null; clearSel(); return; }
      var path = line(anchor, i); clearSel(); anchor = null;
      if (!path) { if (B) B.sfx('wrong'); return; }
      var key = path.join(','), rev = path.slice().reverse().join(','), hit = null;
      Bd.placed.forEach(function (p) { var pk = p.cells.join(','); if (pk === key || pk === rev) hit = p; });
      if (hit && !qz.found[hit.wi]) {
        qz.found[hit.wi] = 1; hit.cells.forEach(function (c) { cells[c].classList.add('done'); }); gain(10);
        var row = $('.ac-hword[data-w="' + hit.wi + '"]'); if (row) row.classList.add('done');
        $('#acHtFound').textContent = fmt(Object.keys(qz.found).length); $('#acHtCoins').textContent = fmt(qz.coins);
        bumpDay(function (d) { d.q++; d.c++; }); if (B) B.sfx('ok');
        $('#acFb').innerHTML = factBox(qz.items[hit.wi].q);
        if (Object.keys(qz.found).length === n) setTimeout(function () { if (!qz) return; finishGame(g, l, { total: n }); renderGame(stage, g, l); }, 900);
      } else {
        qz.w++; $('#acHtWrong').textContent = fmt(qz.w); bumpDay(function (d) { d.q++; }); if (B) B.sfx('wrong');
        path.forEach(function (c) { cells[c].classList.add('bad'); }); setTimeout(function () { path.forEach(function (c) { cells[c].classList.remove('bad'); }); }, 450);
      }
    }
    cells.forEach(function (b) { b.addEventListener('click', function () { if (b.classList.contains('done') && anchor == null) return; pick(+b.dataset.i); }); });
  }

  /* ---------- game 8: sliding puzzle (15-puzzle built from a fact of the book) ---------- */
  function slideLayout(N) {
    var best = null;
    [3, 4].forEach(function (cols) { var rows = Math.ceil((N + 1) / cols), fixed = rows * cols - (N + 1); if (!best || fixed < best.fixed || (fixed === best.fixed && cols === 3 && N <= 8)) best = { cols: cols, rows: rows, fixed: fixed }; });
    return best;
  }
  function slideScramble(state, cols, rows, fixedFrom) {
    var blank = state.indexOf(-1), last = -1, moves = 0, target = 70 + Math.floor(Math.random() * 40);
    while (moves < target) {
      var r = Math.floor(blank / cols), c = blank % cols, cand = [];
      if (r > 0) cand.push(blank - cols); if (r < rows - 1) cand.push(blank + cols); if (c > 0) cand.push(blank - 1); if (c < cols - 1) cand.push(blank + 1);
      cand = cand.filter(function (i) { return i < fixedFrom && i !== last; });
      var pick = cand[Math.floor(Math.random() * cand.length)];
      state[blank] = state[pick]; state[pick] = -1; last = blank; blank = pick; moves++;
    }
    return state;
  }
  function renderSlide(stage, g, l) {
    var it = qz.items[qz.i], n = qz.items.length, words = it.text.split(' '), N = words.length, LY = slideLayout(N);
    if (!qz.cur || qz.cur.i !== qz.i) {
      var st = []; for (var k = 0; k < N; k++) st.push(k); st.push(-1);
      var fixedFrom = N + 1; while (st.length < LY.rows * LY.cols) st.push(-2);
      var solvedKey = st.join(',');
      do { slideScramble(st, LY.cols, LY.rows, fixedFrom); } while (st.join(',') === solvedKey);
      qz.cur = { i: qz.i, st: st, moves: 0, peeks: 0, fixedFrom: fixedFrom };
    }
    var C = qz.cur, cellH = window.innerWidth <= 640 ? 58 : 66;
    stage.innerHTML =
      '<div class="ac-game-stage ac-slidepz" data-gacc="lime">' + gameTop('slide') +
      hud([{ icon: 'grid', v: fmt(qz.i + 1) + '/' + fmt(n), l: S('sentence') }, { icon: 'mousePointerClick', v: '<b id="acSlMoves">' + fmt(C.moves) + '</b>', l: S('moves') }, { icon: 'eye', v: '<b id="acSlPeeks">' + fmt(qz.hints) + '</b>', l: S('hintsUsed') }, { icon: 'award', v: '<b id="acSlCoins">' + fmt(qz.coins) + '</b>', l: S('coins') }]) +
      '<div class="ac-clue"><span class="ac-clue-lab">' + ico('grid', 13) + esc(S('slidePrompt')) + '</span><div class="ac-clue-text">' + esc(it.tip ? S('tipsTitle') : L2(it.q.q)) + '</div><span class="pill">' + fmt(N) + ' ' + esc(S('word')) + '</span></div>' +
      '<div class="ac-slide-wrap"><div class="ac-slide" id="acSlide" style="--cols:' + LY.cols + ';height:' + (LY.rows * cellH + (LY.rows - 1) * 6) + 'px"></div><div class="ac-slide-peek" id="acSlPeek">' + esc(it.text) + '</div></div>' +
      '<div class="ac-lifelines"><button type="button" class="btn btn-soft btn-sm" id="acSlPeekBtn">' + ico('eye', 13) + esc(S('peek')) + '</button><button type="button" class="btn btn-ghost btn-sm" id="acSlSkip">' + ico('arrowRight', 13, 'ac-arrow') + esc(S('skipRound')) + '</button></div>' +
      '<div id="acFb"></div></div>';
    enterAnim(stage.firstChild); bindQuit(stage, g, l);
    var host = $('#acSlide'), cols = LY.cols, over = false, built = false;
    function pos(el, idx) { el.style.transform = 'translate(calc(' + (idx % cols) + ' * (100% + 6px)), ' + (Math.floor(idx / cols) * (cellH + 6)) + 'px)'; }
    function draw() {
      if (!built) {
        host.innerHTML = C.st.map(function (v, idx) { if (v === -1) return ''; if (v === -2) return '<span class="ac-scell fixed" data-fixed="' + idx + '"></span>'; return '<button type="button" class="ac-scell" data-w="' + v + '"><span>' + esc(words[v]) + '</span></button>'; }).join('');
        built = true;
        $$('.ac-scell[data-w]', host).forEach(function (b) { b.addEventListener('click', function () { move(+b.dataset.w); }); });
        $$('.ac-scell', host).forEach(function (b) { b.style.height = cellH + 'px'; });
      }
      C.st.forEach(function (v, idx) { if (v === -1) return; var el = v === -2 ? $('.ac-scell[data-fixed="' + idx + '"]', host) : $('.ac-scell[data-w="' + v + '"]', host); if (el) { pos(el, idx); el.classList.toggle('home', v === idx); } });
    }
    function move(w) {
      if (over) return;
      var idx = C.st.indexOf(w), blank = C.st.indexOf(-1), r1 = Math.floor(idx / cols), c1 = idx % cols, r2 = Math.floor(blank / cols), c2 = blank % cols;
      if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) { var el = $('.ac-scell[data-w="' + w + '"]', host); el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge'); return; }
      C.st[blank] = w; C.st[idx] = -1; C.moves++; $('#acSlMoves').textContent = fmt(C.moves); if (B) B.sfx('tick'); draw();
      var ok = true; for (var k = 0; k < N; k++) if (C.st[k] !== k) { ok = false; break; }
      if (ok) solved();
    }
    function finishRound(win) {
      over = true; $$('.ac-lifelines .btn', stage).forEach(function (b) { b.disabled = true; }); save();
      var last = qz.i === n - 1;
      $('#acFb').innerHTML = (win ? '<div class="feedback ok ac-why"><div class="fb-head">' + ico('circleCheck', 17) + '<span>' + esc(S('solvedMsg')) + '</span></div>' : '<div class="feedback no ac-why"><div class="fb-head">' + ico('circleX', 17) + '<span>' + esc(S('skippedMsg')) + '</span></div>') + '<div class="fb-alt">' + esc(it.text) + '</div></div>' + (win ? '<div class="ac-gain">+' + fmt(win) + ' ' + esc(S('coins')) + '</div>' : '') + nextBtn(last);
      $('#acQNext').addEventListener('click', function () { if (last) finishGame(g, l, { total: n, moves: qz.movesAll }); else qz.i++; renderGame(stage, g, l); });
      focusNext();
    }
    function solved() {
      $$('.ac-scell', host).forEach(function (b) { b.classList.add('ok'); });
      qz.movesAll = (qz.movesAll || 0) + C.moves; qz.solvedN = (qz.solvedN || 0) + 1;
      var v = gain(Math.max(5, 16 - C.peeks * 3)); $('#acSlCoins').textContent = fmt(qz.coins); bumpDay(function (d) { d.q++; d.c++; }); if (B) B.sfx('ok');
      finishRound(v);
    }
    $('#acSlPeekBtn').addEventListener('click', function () {
      if (over) return; C.peeks++; qz.hints++; $('#acSlPeeks').textContent = fmt(qz.hints);
      var pk = $('#acSlPeek'); pk.classList.add('show'); this.disabled = true; var btn = this; if (B) B.sfx('tick');
      setTimeout(function () { pk.classList.remove('show'); if (!over) btn.disabled = false; }, 2500);
    });
    $('#acSlSkip').addEventListener('click', function () { if (over) return; qz.w++; qz.movesAll = (qz.movesAll || 0) + C.moves; bumpDay(function (d) { d.q++; }); if (B) B.sfx('wrong'); for (var k = 0; k < N; k++) C.st[k] = k; C.st[N] = -1; draw(); finishRound(0); });
    draw();
  }

  /* ---------- game 9: map mole hunt (react to the marker in the matching world region) ---------- */
  var MOLE_TIME = 45, MOLE_HOLES = 6;
  function renderMole(stage, g, l) {
    var n=qz.items.length,MAXH=3;
    stage.innerHTML='<div class="ac-game-stage ac-molepz" data-gacc="brown">'+gameTop('mole')+
      hud([{icon:'timer',v:'<b id="acMoTime">'+fmt(MOLE_TIME)+'</b>',l:S('time'),cls:'time'},{icon:'heart',v:'<span id="acMoHearts">'+heartsHtml(qz.hearts,MAXH)+'</span>',l:S('hearts'),cls:'hearts'},{icon:'flame',v:'<span id="acMoCombo">x'+fmt(qz.combo)+'</span>',l:S('combo'),cls:'combo'},{icon:'crosshair',v:'<b id="acMoHit">'+fmt(qz.c)+'</b>/'+fmt(n),l:S('hits')},{icon:'award',v:'<b id="acMoCoins">'+fmt(qz.coins)+'</b>',l:S('coins')}])+
      '<div class="ac-tf-time"><i id="acMoBar" style="width:100%"></i></div><div class="ac-clue ac-map-reaction-clue"><span class="ac-clue-lab">'+ico('crosshair',13)+esc(li()?'جای هدف روی نقشه':'TARGET MAP LOCATION')+'</span><div class="ac-clue-text" id="acMoClue"></div></div><div class="ac-field" id="acField"><div class="ac-mole-field-plate"><span>'+ico('map',13)+'</span><b>'+esc(li()?'میدان موش‌کور نقشه':'MAP MOLE GROUNDS')+'</b><small>'+esc(li()?'ناحیهٔ نشانگر را پیدا کن':'MATCH THE MAP REGION')+'</small></div>'+Array.apply(null,Array(MOLE_HOLES)).map(function(_,i){return '<div class="ac-hole" data-h="'+i+'"><div class="ac-hole-back"></div><div class="ac-mole-platform" aria-hidden="true"></div><button type="button" class="ac-mole" data-h="'+i+'" tabindex="-1"><span class="ac-mole-sign"></span><span class="ac-geography-mole ac-mole-character" aria-hidden="true"><svg viewBox="0 0 120 126" focusable="false"><ellipse class="mole-ear" cx="27" cy="54" rx="18" ry="21"/><ellipse class="mole-ear" cx="93" cy="54" rx="18" ry="21"/><path class="mole-body" d="M23 112c-3-35 5-72 37-79 32 7 40 44 37 79z"/><ellipse class="mole-belly" cx="60" cy="92" rx="27" ry="25"/><circle class="mole-eye" cx="45" cy="67" r="5.5"/><circle class="mole-eye" cx="75" cy="67" r="5.5"/><ellipse class="mole-muzzle" cx="60" cy="82" rx="19" ry="15"/><ellipse class="mole-nose" cx="60" cy="77" rx="8" ry="5.7"/><path class="mole-mouth" d="M60 83v7m-7 0h14"/><path class="mole-paw left" d="M26 102c-12 2-17 12-9 17 9 5 19-4 22-12"/><path class="mole-paw right" d="M94 102c12 2 17 12 9 17-9 5-19-4-22-12"/><path class="mole-claw" d="m18 114 6-2m-2 6 6-4m70 0-6-2m2 6-6-4"/></svg></span></button><div class="ac-hole-front"></div></div>';}).join('')+'</div><div class="ac-tf-fb" id="acFb"></div></div>';
    enterAnim(stage.firstChild);bindQuit(stage,g,l);var holes=$$('.ac-mole',stage),over=false,t0=Date.now(),lastPop=0,sinceRight=0,active={},pool=[];
    function setClue(){var item=qz.items[qz.i],region=academyContinent(item);$('#acMoClue').innerHTML='<div class="ac-map-target">'+miniMapMark(item,'target')+'<b>'+esc(li()?'خالِ نقشه را در همان ناحیهٔ جهان پیدا کن.':'Hit the mole whose pin is in the same world region.')+'</b></div>';pool=shuffle(academyCountryPool(['europe','asia','africa','americas','oceania']).filter(function(other){return academyContinent(other)!==region;})).slice(0,5);sinceRight=0;}
    function hideAll(){holes.forEach(function(m){m.classList.remove('up','hit','bonk');});active={};}
    function pop(){var free=holes.filter(function(m){return !active[m.dataset.h];});if(!free.length)return;var m=free[Math.floor(Math.random()*free.length)],item=qz.items[qz.i],rightUp=holes.some(function(x){return active[x.dataset.h]&&x.dataset.ok==='1';}),right=!rightUp&&(sinceRight>=2||Math.random()<.45);sinceRight=right?0:sinceRight+1;var shown=right?item:pool[Math.floor(Math.random()*pool.length)];m.dataset.ok=right?'1':'0';m.dataset.country=shown.id;$('.ac-mole-sign',m).innerHTML=miniMapMark(shown);m.classList.remove('hit','bonk');m.classList.add('up');active[m.dataset.h]={born:Date.now(),ok:right};}
    function stop(){if(qz&&qz.timer){clearInterval(qz.timer);qz.timer=null;}}
    function end(){if(over)return;over=true;stop();hideAll();if(B)B.sfx(qz.c?'win':'timeout');setTimeout(function(){if(!qz)return;finishGame(g,l,{total:n});renderGame(stage,g,l);},700);}
    holes.forEach(function(m){m.addEventListener('click',function(){if(over||!m.classList.contains('up'))return;var item=qz.items[qz.i];if(m.dataset.ok==='1'){m.classList.add('hit');qz.combo++;gain(8+Math.min(6,(qz.combo-1)*2));bumpDay(function(d){d.q++;d.c++;});if(B)B.sfx('ok');$('#acMoHit').textContent=fmt(qz.c);$('#acMoCoins').textContent=fmt(qz.coins);$('#acMoCombo').textContent='x'+fmt(qz.combo);$('.ac-hud-item.combo',stage).classList.toggle('hot',qz.combo>=2);$('#acFb').innerHTML=geoInfoBox(item);setTimeout(function(){if(over)return;hideAll();if(qz.i>=n-1){end();return;}qz.i++;setClue();},450);}else{m.classList.add('bonk');qz.combo=0;qz.w++;qz.hearts--;$('#acMoHearts').innerHTML=heartsHtml(qz.hearts,MAXH);$('#acMoCombo').textContent='x0';$('.ac-hud-item.combo',stage).classList.remove('hot');bumpDay(function(d){d.q++;});if(B)B.sfx('wrong');$('#acFb').innerHTML='<div class="ac-tf-note no">'+ico('circleX',15)+'<span>'+esc(li()?'این نشانگر در ناحیهٔ دیگری از جهان است.':'That marker is in a different world region.')+'</span></div>';setTimeout(function(){m.classList.remove('up','bonk');delete active[m.dataset.h];},350);if(qz.hearts<=0)end();}});});
    setClue();stop();qz.timer=setInterval(function(){if(!qz||over){stop();return;}var now=Date.now(),left=MOLE_TIME-(now-t0)/1000;$('#acMoTime').textContent=fmt(Math.max(0,Math.ceil(left)));$('#acMoBar').style.width=Math.max(0,left/MOLE_TIME*100)+'%';Object.keys(active).forEach(function(h){var shown=active[h];if(!shown.leaving&&now-shown.born>(shown.ok?2400:1450)){shown.leaving=true;holes[+h].classList.remove('up');global.setTimeout(function(){if(active[h]===shown&&shown.leaving)delete active[h];},300);}});if(now-lastPop>780&&Object.keys(active).length<3){pop();lastPop=now;}if(left<=0)end();},100);
  }

  /* ---------- result shared by all games ---------- */
  function finishGame(g, l, extra) {
    if (qz.onResize) { window.removeEventListener('resize', qz.onResize); qz.onResize = null; }
    if (qz.timer) { clearInterval(qz.timer); qz.timer = null; }
    var R = { kind: qz.kind, c: qz.c, w: qz.w, hints: qz.hints, coins: qz.coins, firstDone: false };
    Object.keys(extra || {}).forEach(function (k) { R[k] = extra[k]; });
    R.stars = starsFor(qz.kind, R);
    var r = rec(g, l); r.attempts++;
    r.games = r.games || {};
    var prev = r.games[qz.kind];
    if (!prev || R.coins > prev.score || (R.coins === prev.score && R.stars > prev.stars)) r.games[qz.kind] = { score: R.coins, stars: R.stars, ts: Date.now() };
    var total = R.c + R.w, pct = total ? Math.round(R.c / total * 100) : 100;
    if (!r.best || R.stars > (r.best.stars || 0) || (R.stars === (r.best.stars || 0) && pct > r.best.pct)) r.best = { pct: pct, correct: R.c, total: total, score: R.coins, stars: R.stars, ts: Date.now() };
    addPoints(R.coins, false);
    pushRecent({ t: 'quiz', g: g.id, l: l.id, pct: pct, stars: R.stars, kind: qz.kind });
    if (!r.done) {
      r.done = Date.now(); R.firstDone = true;
      addPoints(PTS.lesson, false); R.coins += PTS.lesson;
      bumpDay(function (d) { d.l++; });
      pushRecent({ t: 'done', g: g.id, l: l.id, pct: pct });
      if (B) { B.toast(S('lessonDoneGame'), 'ok'); B.sfx('fanfare'); }
    } else if (B) B.sfx(R.stars >= 2 ? 'win' : 'ok');
    qz.result = R; qz.finished = true;
    save(); if (B) B.panel();
  }
  function renderGameResult(stage, g, l) {
    var R = qz.result, tier = R.stars === 3 ? 'gold' : (R.stars === 2 ? 'silver' : (R.stars === 1 ? 'bronze' : 'none'));
    var nxt = nextLessonOf(g, l);
    var counters = R.kind === 'ladder'
      ? [['warn', fmt(R.coins), S('coins')], ['ok', fmt(R.c) + '/' + fmt(R.total), S('rungs')], ['bad', fmt(R.w), S('mistakes')], ['indigo', fmt(R.hints), S('lifelines')]]
      : R.kind === 'tf'
        ? [['warn', fmt(R.coins), S('coins')], ['ok', fmt(R.c), S('right')], ['bad', fmt(R.w), S('mistakes')]]
        : R.kind === 'match'
          ? [['warn', fmt(R.coins), S('coins')], ['ok', fmt(R.total), S('pairs')], ['indigo', fmt(R.moves), S('moves')]]
          : R.kind === 'balloons'
            ? [['warn', fmt(R.coins), S('coins')], ['ok', fmt(R.c) + '/' + fmt(R.total), S('popped')], ['bad', fmt(R.w), S('mistakes')]]
            : R.kind === 'mole'
              ? [['warn', fmt(R.coins), S('coins')], ['ok', fmt(R.c) + '/' + fmt(R.total), S('hits')], ['bad', fmt(R.w), S('mistakes')]]
              : R.kind === 'slide'
                ? [['warn', fmt(R.coins), S('coins')], ['ok', fmt(R.c) + '/' + fmt(R.total), S('solved')], ['indigo', fmt(R.moves), S('moves')], ['bad', fmt(R.hints), S('hintsUsed')]]
            : R.kind === 'sentence'
              ? [['warn', fmt(R.coins), S('coins')], ['ok', fmt(R.total), S('sentence')], ['indigo', fmt(R.hints), S('hintsUsed')], ['bad', fmt(R.w), S('mistakes')]]
              : R.kind === 'hunt'
                ? [['warn', fmt(R.coins), S('coins')], ['ok', fmt(R.total), S('words')], ['bad', fmt(R.w), S('mistakes')]]
                : [['warn', fmt(R.coins), S('coins')], ['ok', fmt(R.total), S('pairs')], ['indigo', fmt(R.moves), S('moves')], ['bad', fmt(R.w), S('mistakes')]];
    /* An explicit return summary is shown only for a round launched by the opt-in Game Room. */
    var roomBest = peek(g, l).games && peek(g, l).games[R.kind], roomResultSummary = gameRoomLaunch
      ? '<div class="ac-room-result-summary"><span>' + ico('target', 14) + '<small>' + esc(li() ? 'امتیاز' : 'Score') + '</small><b>' + fmt(R.c) + '/' + fmt(R.total) + '</b></span><span>' + ico('award', 14) + '<small>' + esc(li() ? 'XP کسب‌شده' : 'XP earned') + '</small><b>+' + fmt(R.coins) + '</b></span><span>' + ico('trophy', 14) + '<small>' + esc(li() ? 'بهترین رکورد' : 'Best score') + '</small><b>' + fmt(roomBest ? roomBest.score : R.coins) + '</b></span></div>'
      : '';
    stage.innerHTML =
      '<div class="complete ac-result ac-gres tier-' + tier + (tier === 'gold' ? ' tier-record' : '') + '">' +
      '<div class="complete-ico">' + ico(tier === 'gold' ? 'trophy' : (tier === 'silver' ? 'award' : (tier === 'bronze' ? 'medal' : 'sparkles')), 34) + '</div>' +
      '<div class="ac-stars big">' + starHtml(R.stars) + '</div>' +
      '<h2>' + esc(gameName(R.kind)) + '</h2><p>' + esc(S('gameDoneMsg')[tier]) + (R.firstDone ? ' ' + esc(S('lessonDoneGame')) : '') + '</p>' +
      '<div class="counters">' + counters.map(function (c) { return '<div class="counter ' + c[0] + '"><div class="counter-val">' + c[1] + '</div><div class="counter-lab">' + esc(c[2]) + '</div></div>'; }).join('') + '</div>' +
      roomResultSummary +
      '<div class="ac-result-actions">' +
      '<button type="button" class="btn btn-ghost" id="acRetry">' + ico('rotateCcw', 15) + esc(S('playAgain')) + '</button>' +
      '<button type="button" class="btn btn-soft" id="acHub">' + ico(gameRoomLaunch ? 'arrowRight' : 'gamepad', 15) + esc(gameRoomLaunch ? gameRoomReturnLabel() : S('otherGame')) + '</button>' +
      (nxt ? '<button type="button" class="btn btn-primary" data-ac-open="' + nxt.g.id + '/' + nxt.l.id + '">' + esc(S('nextLesson')) + ico('arrowRight', 15, 'ac-arrow') + '</button>' : '<button type="button" class="btn btn-primary" data-ac-grade="' + g.id + '">' + ico('list', 15) + esc(S('toGrade')) + '</button>') +
      '</div></div>';
    bindCommon(stage);
    var kind = R.kind;
    $('#acRetry').addEventListener('click', function () { startGame(kind, stage, g, l); });
    $('#acHub').addEventListener('click', function () { endSession(); if (!returnToGameRoomIfNeeded()) gamesHub(stage, g, l); });
    if (R.firstDone) { var sp = $('.ac-step[data-ac-step="quiz"]'); if (sp) sp.classList.add('done'); }
  }
  function renderGeographyQuiz(stage, g, l) {
    var key = lid(g, l);
    if (qz && qz.key !== key) endSession();
    if (!qz) return gamesHub(stage, g, l);
    renderGame(stage, g, l);
  }

  /* ================================ RIGHT PANEL ================================ */
  function ringSVG(pct) {
    var r = 72, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
    return '<svg width="168" height="168" viewBox="0 0 168 168" aria-hidden="true"><defs><linearGradient id="acRing" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="' + cssVar('--indigo') + '"/><stop offset="100%" stop-color="' + cssVar('--violet') + '"/></linearGradient></defs>' +
      '<circle cx="84" cy="84" r="' + r + '" fill="none" stroke="' + cssVar('--surface-3') + '" stroke-width="13"/>' +
      '<circle cx="84" cy="84" r="' + r + '" fill="none" stroke="url(#acRing)" stroke-width="13" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '" style="transition:stroke-dashoffset .6s var(--ease-out)"/></svg>';
  }
  function stat(val, lab, kind) { return '<div class="stat ' + (kind || '') + '"><div class="stat-val">' + val + '</div><div class="stat-lab">' + esc(lab) + '</div></div>'; }
  function renderGeographyProgress() {
    var o = overall(), td = today();
    var wrap = $('#ringWrap'); if (!wrap) return;
    wrap.innerHTML = ringSVG(o.pct) + '<div class="ring-center"><div class="ring-num"><span>' + fmt(o.pct) + '</span><small>%</small></div><div class="ring-lab">' + esc(S('overall')) + '</div></div>';
    delete wrap.dataset.built;   // the host rebuilds its own ring when it takes the panel back
    $('#ringSub').innerHTML = '<span class="pill">' + ico('bookOpen', 13) + fmt(o.done) + '/' + fmt(o.total) + ' ' + esc(S('lessons')) + '</span>';
    var bestAvg = 0, bn = 0;
    GRADES.forEach(function (g) { g.lessons.forEach(function (l) { var r = peek(g, l); if (r.best) { bestAvg += r.best.pct; bn++; } }); });
    $('#statGrid').innerHTML =
      stat(fmt(o.done), S('lessonsDone'), 'ok') +
      stat(fmt(o.points), S('points'), 'warn') +
      stat(fmt(td.q), S('today') + ' · ' + S('question'), 'indigo') +
      stat(fmt(bn ? Math.round(bestAvg / bn) : 0) + '%', S('bestScore'), '');
    $('#groupsTitle').innerHTML = ico('bookOpen', 13) + '<span>' + esc(S('grades')) + '</span>';
    $('#groupBars').innerHTML = GRADES.map(function (g) {
      var s = gradeStats(g), band = s.pct === 0 ? 'weak' : (s.pct < 40 ? 'learning' : (s.pct < 100 ? 'good' : 'mastered'));
      return '<button type="button" class="bar-row" data-ac-grade="' + g.id + '"><span class="bar-name">' + gradeIconSm(g) + esc(L2(g.title)) + '</span>' +
        '<span class="bar-val">' + fmt(s.pct) + '% · ' + fmt(s.done) + '/' + fmt(s.total) + '</span>' +
        '<span class="bar-track ' + band + '"><i style="width:' + s.pct + '%"></i></span></button>';
    }).join('') +
      '<div class="bar-row" style="cursor:default"><span class="bar-name">' + ico('globe', 14) + esc(S('overall')) + '</span><span class="bar-val">' + fmt(o.pct) + '%</span><span class="bar-track good"><i style="width:' + o.pct + '%"></i></span></div>';
    bindCommon($('#groupBars'));
    $('#recentTitle').innerHTML = ico('activity', 13) + '<span>' + esc(S('recent')) + '</span>';
    var rows = st.recent.slice(0, 7).map(function (e) {
      var g = gradeById(e.g), l = g && lessonById(g, e.l); if (!l) return '';
      var okc = e.t === 'done' || (e.t === 'quiz' && (e.stars == null ? e.pct >= 50 : e.stars >= 1)) || e.t === 'act';
      var lab = e.t === 'done' ? S('complete') : (e.t === 'act' ? S('stepActivity') : (e.stars != null ? S('quizBest') + ' ' + fmt(e.stars) + ' ' + S('stars') : S('quizBest') + ' ' + fmt(e.pct) + '%'));
      return '<div class="recent-row"><span class="recent-ico ' + (okc ? 'ok' : 'no') + '">' + ico(e.t === 'done' ? 'award' : (okc ? 'check' : 'x'), 13) + '</span>' +
        '<span class="recent-name">' + esc(L2(l.title)) + '</span><span class="recent-cap">' + esc(lab) + '</span></div>';
    }).join('');
    $('#recentList').innerHTML = (
      '<div class="recent-row ac-today"><span class="recent-ico ' + (td.q || td.l ? 'ok' : '') + '">' + ico('calendar', 13) + '</span><span class="recent-name">' + esc(S('today')) + '</span>' +
      '<span class="recent-cap">' + esc(td.q || td.l ? S('todayFmt', { q: fmt(td.q), l: fmt(td.l) }) : S('todayNone')) + '</span></div>') +
      (rows || '<div class="recent-row" style="color:var(--text-mute);justify-content:center;">' + ico('info', 14) + '<span>' + esc(S('recentEmpty')) + '</span></div>');
  }
  function gradeIconSm(g) { return '<span class="ac-gdot" data-accent="' + g.accent + '">' + fmt(g.num) + '</span>'; }

  /* ================================ NAV / HEAD ================================ */
  function renderNav(active) {
    var slot = $('#academySlot'); if (!slot) return;
    var o = overall();
    slot.innerHTML =
      '<div class="sec-title">' + ico('bookOpen', 13) + '<span>' + esc(S('title')) + '</span></div>' +
      '<button type="button" class="ac-nav-btn' + (active ? ' active' : '') + '" id="academyNav">' +
      '<span class="ac-nav-ico">' + ico('bookOpen', 18) + '</span>' +
      '<span class="ac-nav-meta"><span class="ac-nav-name">' + esc(S('title')) + '</span><span class="ac-nav-sub">' + esc(S('sub')) + ' · ' + fmt(o.pct) + '%</span>' +
      bar(o.pct) + '</span>' +
      '<span class="ac-nav-chev">' + ico('chevronRight', 16) + '</span></button>';
    $('#academyNav').addEventListener('click', function () { if (B) B.open(); });
  }
  function tabHtml(active) {
    return '<button type="button" class="mode-tab ac-tab' + (active ? ' active' : '') + '" data-mode="academy">' + ico('bookOpen', 15) + '<span>' + esc(S('title')) + '</span></button>';
  }
  function headRight() {
    var o = overall();
    return '<span class="pill pill-indigo">' + ico('trendingUp', 13) + fmt(o.pct) + '% ' + esc(S('overall')) + '</span>' +
      '<span class="pill">' + ico('bookOpen', 13) + fmt(o.done) + '/' + fmt(o.total) + ' ' + esc(S('lessons')) + '</span>' +
      (st.ui.view !== 'home' ? '<button type="button" class="btn btn-ghost" data-ac-home>' + ico('grid', 16) + esc(S('backHome')) + '</button>' : '');
  }

  /* ================================ shared event wiring ================================ */
  function bindCommon(root) {
    if (!root) return;
    $$('[data-ac-home]', root).forEach(function (b) { b.addEventListener('click', function () { qz = null; setUI({ view: 'home' }); go(); }); });
    $$('[data-ac-grade]', root).forEach(function (b) { b.addEventListener('click', function () { qz = null; setUI({ view: 'grade', grade: b.dataset.acGrade }); go(); }); });
    $$('[data-ac-open]', root).forEach(function (b) {
      b.addEventListener('click', function () {
        var p = b.dataset.acOpen.split('/'); qz = null;
        var g = gradeById(p[0]), l = g && lessonById(g, p[1]); if (!l) return;
        var r = peek(g, l); var step = r.done ? 'learn' : (!r.steps.learn ? 'learn' : (!r.steps.tips ? 'tips' : (!r.steps.act ? 'activity' : 'quiz')));
        setUI({ view: 'lesson', grade: g.id, lesson: l.id, step: step }); go();
      });
    });
  }
  function go() {
    if (B && B.mode() !== 'academy') { B.open(); return; }
    render(); if (B) { B.head(); B.panel(); }
    if (window.innerWidth <= 880) window.scrollTo(0, 0);
  }
  function render() {
    if (!st) bind(null);
    var v = st.ui.view;
    if (v === 'lesson') renderGeographyLesson();
    else if (v === 'grade') renderGeographyGrade();
    else renderGeographyHome();
  }

  function exportState() { return st ? JSON.parse(JSON.stringify(st)) : null; }
  function importState(obj) { if (!obj || typeof obj !== 'object') return false; st = obj; st.lessons = st.lessons || {}; st.days = st.days || {}; st.recent = st.recent || []; st.ui = st.ui || blank().ui; st.points = st.points || 0; flush(); return true; }
  /* This is a complete Academy reset, including lesson steps, attempts,
     games, stars, points, daily history and the saved lesson route. */
  function clearProgress() {
    destroyMap();
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    qz = null; st = blank();
    try { global.localStorage.removeItem(KEY); } catch (e) {}
    return true;
  }

  function gameStats(kind) {
    var rounds = 0, best = 0, stars = 0;
    Object.keys(st && st.lessons ? st.lessons : {}).forEach(function (key) {
      var game = st.lessons[key] && st.lessons[key].games && st.lessons[key].games[kind];
      if (!game) return;
      rounds++;
      if ((+game.score || 0) > best) best = +game.score || 0;
      if ((+game.stars || 0) > stars) stars = +game.stars || 0;
    });
    return { rounds: rounds, best: best, stars: stars };
  }
  function launchGameFromRoom(kind) {
    if (GAMES.indexOf(kind) < 0 || !GRADES.length || !GRADES[0].lessons.length) return false;
    var g = GRADES[0], l = GRADES[0].lessons[0];
    gameRoomLaunch = true;
    if (B && B.mode() !== 'academy') B.open();
    var stage = $('#quiz');
    if (!stage) { gameRoomLaunch = false; return false; }
    setUI({ view: 'lesson', grade: g.id, lesson: l.id, step: 'quiz' });
    startGame(kind, stage, g, l);
    return true;
  }
  function awardGameRoomPoints(n) {
    n = Math.max(0, +n || 0);
    if (!n) return 0;
    addPoints(n, true); save(); if (B) B.panel();
    return n;
  }

  global.GeoAcademy = {
    init: function (bridge) { B = bridge; if (!st) bind(null); },
    bind: bind, flush: flush,
    /* Game Room bridge: these methods stay inside the original Academy state/reward system. */
    launchGame: launchGameFromRoom, gameStats: gameStats, awardPoints: awardGameRoomPoints,
    render: render, renderPanel: renderGeographyProgress, renderNav: renderNav, tabHtml: tabHtml, headRight: headRight, bindHead: bindCommon,
    destroy: function () { destroyMap(); if (qz) { if (qz.timer) { clearInterval(qz.timer); qz.timer = null; } if (qz.onResize) { window.removeEventListener('resize', qz.onResize); qz.onResize = null; } } },
    overall: overall, exportState: exportState, importState: importState, clearProgress: clearProgress,
    summary: function () { var o = overall(); o.grades = GRADES.map(function (g) { var s = gradeStats(g); return { id: g.id, done: s.done, total: s.total }; }); o.gradesDone = o.grades.filter(function (x) { return x.total && x.done >= x.total; }).length; o.quizPerfect = 0; Object.keys(st.lessons).forEach(function (k) { var r = st.lessons[k]; if (r.best && (r.best.stars === 3 || (r.best.stars == null && r.best.pct === 100))) o.quizPerfect++; }); return o; },
    _clickCountry: function (iso) { if (!mapLayerG) return false; var hit = false; mapLayerG.eachLayer(function (ly) { if (ly.feature && ly.feature.properties.iso === iso) { ly.fire('click'); hit = true; } }); return hit; },
    /* named renderers, exposed for clarity / debugging */
    renderGeographyHome: renderGeographyHome, renderGeographyGrade: renderGeographyGrade,
    renderGeographyLesson: renderGeographyLesson, renderGeographyQuiz: renderGeographyQuiz, renderGeographyProgress: renderGeographyProgress,
    strings: S
  };
})(window);
