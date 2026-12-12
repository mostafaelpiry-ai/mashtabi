/* محاسبي — تطبيق مذاكرة شخصي */
(function () {
  "use strict";

  var KEY = "mashtoul-study-v1";
  var store = {
    d: null,
    load: function () {
      var raw = null;
      try { raw = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { raw = null; }
      raw = raw || {};
      this.d = {
        read: raw.read || {},
        quiz: raw.quiz || {},
        days: raw.days || {},
        last: raw.last || null,
        installed: raw.installed || false,
        rev: raw.rev || {},
        set: raw.set || { ward: "20:00" }
      };
      return this.d;
    },
    save: function () {
      try { localStorage.setItem(KEY, JSON.stringify(this.d)); } catch (e) {}
    }
  };
  store.load();

  /* ---------- أيقونات ---------- */
  var IC = {
    gov: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10h18"/><path d="M12 3 3 8.5h18L12 3Z"/><path d="M6 10v8M10 10v8M14 10v8M18 10v8"/><path d="M4 21h16"/></svg>',
    tax: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6"/></svg>',
    corp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21V6a1 1 0 0 1 1-1h7v16"/><path d="M12 21V9h6a1 1 0 0 1 1 1v11"/><path d="M3 21h18"/><path d="M7 9h1M7 13h1M15 13h1M15 17h1"/></svg>',
    fin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-4M12.5 16V8M17 16v-6"/></svg>',
    cost: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/></svg>',
    econ: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.5.4.8 1 .8 1.6V18h5.4v-2.5c0-.6.3-1.2.8-1.6A6 6 0 0 0 12 3Z"/></svg>',
    khab: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18"/><path d="M8 21h8"/><path d="M5 7h14"/><path d="M5 7l-2.5 5a3 3 0 0 0 5 0L5 7Z"/><path d="M19 7l-2.5 5a3 3 0 0 0 5 0L19 7Z"/></svg>',
    lead: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5.5-5.5 2 2-5.5 5.5-2Z"/></svg>',
    cma1: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1.2"/></svg>',
    cma2: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m15.4 8.6-2 4.8-4.8 2 2-4.8 4.8-2Z"/><path d="M12 2.6v1.6M12 19.8v1.6M2.6 12h1.6M19.8 12h1.6"/></svg>',
    flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s5 4.5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 1-3.5S9 11 10.5 11C12 11 12 8 12 3Z"/></svg>'
  };
  function ico(name) { return '<span class="ico">' + (IC[name] || "") + '</span>'; }

  /* ---------- مصدر السؤال (الفرع اللي بيفرّق بين رسمي ومنقول ومتوقَّع) ---------- */
  var SRC = {
    official: { t: "رسمي — من نص قانون أو إعلان أو بيان جهة", c: "#0f5132", b: "#e7f3ec" },
    standard: { t: "معيار — من المعيار المحاسبي المصري أو الدولي", c: "#0b4a6f", b: "#e6f0f7" },
    practice: { t: "ممارسة عمله — وصف صاحب التطبيق لشغله، مش معيار ولا إعلان", c: "#0d5b5b", b: "#e4f2f2" },
    reported: { t: "منقول — مصدر باسمه، مش رسمي", c: "#8a5a00", b: "#fdf1dc" },
    recon: { t: "متوقَّع — إعادة بناء من طبيعة الوظيفة", c: "#5a4a8a", b: "#efeaf9" }
  };
  function srcBadge(code) {
    if (!code) return "";
    var s = SRC[code];
    if (!s) return "";
    return '<div class="qsrc" style="margin-top:10px;font-size:12.5px;line-height:1.6;color:' + s.c + ';background:' + s.b + ';border-radius:9px;padding:6px 10px;display:inline-block">' + esc(s.t) + '</div>';
  }

  /* ---------- صياغة العدد مع الكلمة بالعربي ---------- */
  function arCount(n, one, two, few, many, other) {
    n = Math.abs(n) || 0;
    if (n === 1) return one;
    if (n === 2) return two;
    var m = n % 100;
    if (m >= 3 && m <= 10) return n + " " + few;
    if (m >= 11 && m <= 99) return n + " " + many;
    return n + " " + other;
  }
  function nLessons(n) { return arCount(n, "درس واحد", "درسين", "دروس", "درسًا", "درس"); }
  function nQuestions(n) { return arCount(n, "سؤال واحد", "سؤالين", "أسئلة", "سؤالًا", "سؤال"); }
  function nMinutes(n) { return arCount(n, "دقيقة واحدة", "دقيقتين", "دقايق", "دقيقة", "دقيقة"); }
  function nDays(n) { return arCount(n, "يوم واحد", "يومين", "أيام", "يومًا", "يوم"); }

  /* ---------- data helpers ---------- */
  var ALL = [];
  BRANCHES.forEach(function (b) {
    b.lessons.forEach(function (l) {
      l.branch = b.id;
      l.branchName = b.name;
      ALL.push(l);
    });
  });
  function lessonById(id) { for (var i = 0; i < ALL.length; i++) if (ALL[i].id === id) return ALL[i]; return null; }
  function branchById(id) { for (var i = 0; i < BRANCHES.length; i++) if (BRANCHES[i].id === id) return BRANCHES[i]; return null; }
  function totalLessons() { return ALL.length; }
  function readCount() { return ALL.filter(function (l) { return !!store.d.read[l.id]; }).length; }

  /* ---------- dates ---------- */
  function dayKey(d) {
    d = d || new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }
  function addDays(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function dayState(k) {
    k = k || dayKey();
    if (!store.d.days[k]) store.d.days[k] = { s: false, p: false };
    return store.d.days[k];
  }
  function streak() {
    var n = 0, cur = new Date();
    var t = dayState(dayKey(cur));
    if (!(t.s && t.p)) cur = addDays(cur, -1);
    for (var i = 0; i < 400; i++) {
      var st = store.d.days[dayKey(cur)];
      if (st && st.s && st.p) { n++; cur = addDays(cur, -1); } else break;
    }
    return n;
  }

  /* ---------- المراجعة المتباعدة (١ / ٣ / ٧ / ٢١ يوم) ---------- */
  var INTERVALS = [1, 3, 7, 21];
  var DAILY_Q = 6;          // عدد أسئلة ورد الحل
  var REVIEW_MAX = 4;       // أقصى عدد أسئلة مراجعة في الورد
  var DEFAULT_SEC_W = 15;   // وزن أي قسم مالوش وزن رسمي = متوسط أوزان CMA

  function revAll() { if (!store.d.rev) store.d.rev = {}; return store.d.rev; }
  function parseDay(k) { var p = String(k).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function keyPlus(k, n) { return dayKey(addDays(parseDay(k), n)); }
  function revKeyQ(l, i) { return "q:" + l + ":" + i; }
  function revKeyL(l) { return "l:" + l; }
  function revQ(l, i) { return revAll()[revKeyQ(l, i)]; }
  function revL(l) { return revAll()[revKeyL(l)]; }
  function revIsDue(r, today) { return !!r && !!r.due && r.due <= today && r.step < INTERVALS.length; }

  /* سؤال غلط: يتسجل في دفتر الأخطاء ويرجع بعد يوم */
  function revWrong(lessonId, qIndex) {
    var m = revAll(), k = revKeyQ(lessonId, qIndex), r = m[k];
    if (!r) r = { k: "q", l: lessonId, i: qIndex, step: 0, bad: 0, ok: 0 };
    r.bad = (r.bad || 0) + 1;
    r.step = 0;
    r.due = keyPlus(dayKey(), INTERVALS[0]);
    r.last = dayKey();
    m[k] = r;
  }
  /* سؤال متسجل جاوبته صح: يطلع خطوة (١ ← ٣ ← ٧ ← ٢١ ← اتقن) */
  function revRight(lessonId, qIndex) {
    var m = revAll(), k = revKeyQ(lessonId, qIndex), r = m[k];
    if (!r || r.step >= INTERVALS.length) return;
    r.ok = (r.ok || 0) + 1;
    r.step = Math.min(r.step + 1, INTERVALS.length);
    r.last = dayKey();
    r.due = r.step < INTERVALS.length ? keyPlus(dayKey(), INTERVALS[r.step]) : null;
    m[k] = r;
  }
  /* درس خلص: يدخل جدول المراجعة، ولما يرجع مستحق ويتفتح ويتذاكر تاني يطلع خطوة */
  function lessonReviewDone(lessonId) {
    var m = revAll(), k = revKeyL(lessonId), r = m[k], today = dayKey();
    if (!r) {
      m[k] = { k: "l", l: lessonId, step: 0, ok: 0, last: today, due: keyPlus(today, INTERVALS[0]) };
      return;
    }
    if (r.step >= INTERVALS.length) return;
    if (r.due && r.due > today) return;   // مش مستحق لسه، الجدول مايتقدّمش
    r.ok = (r.ok || 0) + 1;
    r.step = Math.min(r.step + 1, INTERVALS.length);
    r.last = today;
    r.due = r.step < INTERVALS.length ? keyPlus(today, INTERVALS[r.step]) : null;
    m[k] = r;
  }
  function dueQList(today) {
    var m = revAll(), out = [];
    Object.keys(m).forEach(function (k) {
      var r = m[k];
      if (r.k === "q" && revIsDue(r, today) && lessonById(r.l)) out.push(r);
    });
    out.sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : (b.bad - a.bad); });
    return out;
  }
  function dueLList(today) {
    var m = revAll(), out = [];
    Object.keys(m).forEach(function (k) {
      var r = m[k];
      if (r.k === "l" && revIsDue(r, today) && lessonById(r.l)) out.push(r);
    });
    out.sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; });
    return out;
  }
  function revActiveQ() {
    var m = revAll(), out = [];
    Object.keys(m).forEach(function (k) {
      var r = m[k];
      if (r.k === "q" && r.step < INTERVALS.length && lessonById(r.l)) out.push(r);
    });
    return out;
  }
  function revMasteredCount() {
    var m = revAll(), n = 0;
    Object.keys(m).forEach(function (k) { if (m[k].k === "q" && m[k].step >= INTERVALS.length) n++; });
    return n;
  }
  function revDueText(k) {
    var q = dueQList(k).length, l = dueLList(k).length, parts = [];
    if (q) parts.push(nQuestions(q));
    if (l) parts.push(nLessons(l));
    return parts.length ? parts.join(" + ") : "مفيش حاجة مستحقة النهارده";
  }
  function dueRefs(mode) {
    var list = mode === "all" ? revActiveQ().sort(function (a, b) {
      return a.due < b.due ? -1 : a.due > b.due ? 1 : (b.bad - a.bad);
    }) : dueQList(dayKey());
    return list.map(function (r) { return { lessonId: r.l, qIndex: r.i }; });
  }
  function dailyQText(qs) {
    var rv = 0;
    qs.forEach(function (q) { if (q.review) rv++; });
    return nQuestions(qs.length) + (rv ? "، منهم " + rv + " مراجعة" : " من اللي درسته");
  }

  /* ---------- أوزان الأقسام (من نص القسم الرسمي، زي «C · إدارة الأداء — 20%») ---------- */
  function secWeight(l) {
    var m = String(l.sec || "").match(/(\d+)\s*%/);
    return m ? parseInt(m[1], 10) : DEFAULT_SEC_W;
  }
  function branchWeight(b) {
    var w = 0;
    b.lessons.forEach(function (l) { var x = secWeight(l); if (x > w) w = x; });
    return w || DEFAULT_SEC_W;
  }

  /* ---------- ميعاد الورد ---------- */
  function wardTime() {
    var t = store.d.set && store.d.set.ward;
    return /^\d{1,2}:\d{2}$/.test(String(t || "")) ? String(t) : "20:00";
  }
  function wardLabel(t) {
    t = t || wardTime();
    var p = t.split(":"), h = parseInt(p[0], 10), mm = p[1] || "00";
    var hh = h % 12; if (hh === 0) hh = 12;
    return hh + ":" + mm + " " + (h >= 12 ? "م" : "ص");
  }
  function wardPast() {
    var p = wardTime().split(":");
    var now = new Date();
    return now.getHours() * 60 + now.getMinutes() > parseInt(p[0], 10) * 60 + parseInt(p[1] || "0", 10);
  }
  function wardStatus() {
    var ds = dayState();
    if (ds.s && ds.p) {
      if (!ds.doneAt) return " · خلص";
      var p = wardTime().split(":"), t = new Date(ds.doneAt);
      var before = t.getHours() * 60 + t.getMinutes() <= parseInt(p[0], 10) * 60 + parseInt(p[1] || "0", 10);
      return before ? " · خلصت قبل الميعاد" : " · خلصت بعد الميعاد";
    }
    return wardPast() ? " · فات الميعاد" : "";
  }
  function changeWard() {
    var t = window.prompt("ميعاد الورد (ساعة:دقيقة بنظام ٢٤ ساعة)", wardTime());
    if (t === null) return;
    var m = String(t).trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!m || +m[1] > 23 || +m[2] > 59) { window.alert("اكتب الميعاد زي 20:00 أو 7:30"); return; }
    if (!store.d.set) store.d.set = {};
    store.d.set.ward = (m[1].length < 2 ? "0" + m[1] : m[1]) + ":" + m[2];
    store.save();
    render();
  }
  function markDayDone(k) {
    var ds = dayState(k);
    if (ds.s && ds.p && !ds.doneAt) { ds.doneAt = Date.now(); }
  }

  /* ---------- اختيار ورد النهارده ---------- */
  function rngFrom(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h += 0x6D2B79F5;
      var t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function weightedTake(pool, rnd) {
    var total = 0, i;
    for (i = 0; i < pool.length; i++) total += pool[i].w;
    var r = rnd() * total, acc = 0;
    for (i = 0; i < pool.length; i++) {
      acc += pool[i].w;
      if (r <= acc) return i;
    }
    return pool.length - 1;
  }
  /* الأولوية: درس مستحق للمراجعة، بعده أول درس ماتقراش في أعلى فرع وزنًا */
  function pickStudyLesson() {
    var dl = dueLList(dayKey());
    if (dl.length) { var due = lessonById(dl[0].l); if (due) return due; }
    var best = null, bw = -1;
    BRANCHES.forEach(function (b) {
      var unread = b.lessons.filter(function (l) { return !store.d.read[l.id]; });
      if (!unread.length) return;
      var w = branchWeight(b);
      if (w > bw) { bw = w; best = unread[0]; }
    });
    if (best) return best;
    var q = revActiveQ()[0];
    if (q) return lessonById(q.l);
    var idx = Math.floor(Date.now() / 86400000) % ALL.length;
    return ALL[idx];
  }
  function dailyStudyLesson() {
    // درس النهارده ثابت طول اليوم، عشان مايتغيرش وانت في نص الورد
    var ds = dayState();
    if (ds.plan && ds.plan.studyId) {
      var pl = lessonById(ds.plan.studyId);
      if (pl) return pl;
    }
    if (ds.studyId) {
      var picked = lessonById(ds.studyId);
      if (picked) return picked;
    }
    var l = pickStudyLesson();
    ds.studyId = l.id;
    store.save();
    return l;
  }
  /* الورد نفسه: أول ما يتبني بيتحفظ لليوم كله — مراجعة الأول، وبعدها أسئلة بأوزان الأقسام */
  function dailyPlan(k) {
    var ds = dayState(k);
    if (ds.plan && ds.plan.qs && ds.plan.qs.length) return ds.plan;
    var study = dailyStudyLesson();
    var out = [], seen = {};
    dueQList(k).forEach(function (r) {
      if (out.length >= REVIEW_MAX) return;
      var key = r.l + ":" + r.i;
      if (seen[key]) return;
      seen[key] = 1;
      out.push({ lessonId: r.l, qIndex: r.i, review: true });
    });
    var pool = [];
    ALL.forEach(function (l) {
      if (!store.d.read[l.id] && l.id !== study.id) return;
      (l.quiz || []).forEach(function (_, i) {
        var key = l.id + ":" + i;
        if (seen[key]) return;
        pool.push({ lessonId: l.id, qIndex: i, w: secWeight(l) });
      });
    });
    var rnd = rngFrom(k + "|" + study.id);
    while (out.length < DAILY_Q && pool.length) {
      var it = pool.splice(weightedTake(pool, rnd), 1)[0];
      out.push({ lessonId: it.lessonId, qIndex: it.qIndex });
    }
    ds.studyId = study.id;
    ds.plan = { qs: out, studyId: study.id, at: Date.now() };
    store.save();
    return ds.plan;
  }
  function dailyQuestions() {
    return dailyPlan(dayKey()).qs;
  }

  /* ---------- فتح كويز ---------- */
  function openQuiz(q) {
    quiz = q;
    if (location.hash === "#/quiz") render();
    else location.hash = "#/quiz";
  }
  function startReviewQuiz(refs, title) {
    if (!refs || !refs.length) return;
    openQuiz({
      mode: "review", lessonId: null, title: title || "مراجعة",
      qs: refs.map(function (r) { return { lessonId: r.lessonId, qIndex: r.qIndex }; }),
      i: 0, answers: [], done: false
    });
  }

  /* ---------- quiz state ---------- */
  var quiz = null;

  function buildLessonQuiz(lessonId) {
    var l = lessonById(lessonId);
    if (!l || !l.quiz || !l.quiz.length) return null;
    return {
      mode: "lesson",
      lessonId: lessonId,
      title: l.title,
      qs: l.quiz.map(function (_, i) { return { lessonId: lessonId, qIndex: i }; }),
      i: 0, answers: [], done: false
    };
  }
  function startLessonQuiz(lessonId) {
    var q = buildLessonQuiz(lessonId);
    if (!q) return;
    openQuiz(q);
  }
  function startDailyQuiz() {
    var qs = dailyQuestions();
    if (!qs.length) return;
    openQuiz({ mode: "daily", lessonId: null, title: "ورد الحل", qs: qs, i: 0, answers: [], done: false });
  }
  function qObj(ref) { var l = lessonById(ref.lessonId); return l && l.quiz ? l.quiz[ref.qIndex] : null; }

  function answerCurrent(optIndex) {
    if (!quiz || quiz.done) return;
    if (quiz.answers[quiz.i] !== undefined) return;
    quiz.answers[quiz.i] = optIndex;
    render();
  }
  function nextQuestion() {
    if (!quiz) return;
    if (quiz.i < quiz.qs.length - 1) { quiz.i++; render(); }
    else finishQuiz();
  }
  function finishQuiz() {
    quiz.done = true;
    var correct = 0, wrong = [];
    quiz.qs.forEach(function (ref, i) {
      var q = qObj(ref);
      if (!q || quiz.answers[i] === undefined) return;
      if (quiz.answers[i] === q.a) { correct++; revRight(ref.lessonId, ref.qIndex); }
      else { wrong.push(ref); revWrong(ref.lessonId, ref.qIndex); }
    });
    quiz.score = correct;
    quiz.wrongRefs = wrong;
    var k = dayKey();
    if (quiz.mode === "lesson" && quiz.lessonId) {
      var prev = store.d.quiz[quiz.lessonId];
      if (!prev || correct > prev.score) {
        store.d.quiz[quiz.lessonId] = { score: correct, total: quiz.qs.length, date: k };
      }
      store.d.read[quiz.lessonId] = true;
      dayState(k).s = true;
      lessonReviewDone(quiz.lessonId);
    }
    if (quiz.mode === "daily") {
      dayState(k).p = true;
    }
    store.d.last = { lessonId: quiz.lessonId || (quiz.qs[0] && quiz.qs[0].lessonId) || null, at: Date.now() };
    markDayDone(k);
    store.save();
    render();
  }

  /* ---------- render helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function fmtDate(d) {
    var days = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    var months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    return days[d.getDay()] + " " + d.getDate() + " " + months[d.getMonth()];
  }
  function pct(a, b) { return b ? Math.round((a / b) * 100) : 0; }

  function topBar() {
    var st = streak();
    return '<div class="top">' +
      '<div class="brand"><div class="logo">م</div><div><div class="nm">محاسبي</div><div class="sb">مذاكرة على أدّ إيدك</div></div></div>' +
      '<div class="pill">' + ico("flame") + '<span>' + (st > 0 ? nDays(st) : "ابدأ سلسلتك") + '</span></div>' +
      '</div>';
  }

  function viewHome() {
    var k = dayKey();
    var ds = dayState(k);
    var sl = dailyStudyLesson();
    var sq = dailyQuestions();
    var doneCount = (ds.s ? 1 : 0) + (ds.p ? 1 : 0);
    var last = store.d.last && lessonById(store.d.last.lessonId);
    var html = '<div class="wrap">' + topBar();

    html += '<div class="card">' +
      '<div class="daily-head"><div><div class="t">ورد النهارده</div><div class="d">' + fmtDate(new Date()) + ' · ميعاد الورد ' + wardLabel() + '</div></div>' +
      '<div class="pill">' + doneCount + '/2</div></div>' +
      '<div class="task ' + (ds.s ? "done" : "") + '">' +
        '<div class="tick">' + (ds.s ? "✓" : "") + '</div>' +
        '<div class="txt"><div class="tt">ورد المذاكرة</div><div class="ts">' + esc(sl.title) + '</div></div>' +
        '<a class="go" href="#/lesson/' + sl.id + '">' + (ds.s ? "راجع" : "افتح") + '</a>' +
      '</div>' +
      '<div class="task ' + (ds.p ? "done" : "") + '">' +
        '<div class="tick">' + (ds.p ? "✓" : "") + '</div>' +
        '<div class="txt"><div class="tt">ورد الحل</div><div class="ts">' + dailyQText(sq) + '</div></div>' +
        (ds.p ? '<a class="go" href="#/daily">تمام</a>' : '<a class="go" href="#/daily">ابدأ</a>') +
      '</div>' +
      '<div class="bar"><i style="width:' + (doneCount / 2 * 100) + '%"></i></div>' +
      ((dueQList(k).length || dueLList(k).length) ?
        '<a class="task" href="#/progress" style="text-decoration:none"><div class="tick">&#8635;</div>' +
        '<div class="txt"><div class="tt">مراجعة مستحقة</div><div class="ts">' + revDueText(k) + '</div></div>' +
        '<div class="go">راجع</div></a>' : '') +
      '</div>';

    if (last) {
      html += '<a class="card" style="display:block" href="#/lesson/' + last.lessonId + '">' +
        '<div class="small muted">كمل من حيث وقفت</div>' +
        '<div style="font-weight:800;font-size:16.5px;margin-top:4px">' + esc(last.title) + '</div>' +
        '<div class="small muted" style="margin-top:2px">' + esc(branchById(last.branch).name) + '</div>' +
        '</a>';
    }

    html += '<div class="sec-title">الفروع</div><div class="grid">';
    BRANCHES.forEach(function (b) {
      var rc = b.lessons.filter(function (l) { return store.d.read[l.id]; }).length;
      var p = pct(rc, b.lessons.length);
      html += '<a class="bcard" href="#/branch/' + b.id + '">' +
        '<div class="em">' + ico(b.id) + '</div>' +
        '<div class="bn">' + esc(b.name) + '</div>' +
        '<div class="bm">' + (b.lessons.length ? rc + " من " + nLessons(b.lessons.length) : "قريبًا") + '</div>' +
        '<div class="mini"><i style="width:' + p + '%"></i></div>' +
        '</a>';
    });
    html += '</div>';

    html += '<div class="card mt center small muted">' + readCount() + ' من ' + nLessons(totalLessons()) + ' اتقرأ · التقدم محفوظ على تليفونك</div>';
    html += '</div>';
    return html;
  }

  function viewSubjects() {
    var html = '<div class="wrap">' + topBar() + '<div class="sec-title">كل الفروع</div>';
    BRANCHES.forEach(function (b) {
      var rc = b.lessons.filter(function (l) { return store.d.read[l.id]; }).length;
      html += '<a class="card" style="display:flex;align-items:center;gap:14px;margin-bottom:12px" href="#/branch/' + b.id + '">' +
        '<div style="font-size:26px">' + ico(b.id) + '</div>' +
        '<div style="flex:1"><div style="font-weight:800;font-size:16px">' + esc(b.name) + '</div>' +
        '<div class="small muted">' + esc(b.desc) + '</div></div>' +
        '<div class="small muted">' + (b.lessons.length ? rc + "/" + b.lessons.length : "—") + '</div>' +
        '</a>';
    });
    html += '</div>';
    return html;
  }

  function viewBranch(id) {
    var b = branchById(id);
    if (!b) return viewSubjects();
    var html = '<div class="wrap"><a class="back" href="#/subjects">‹ الفروع</a>' +
      '<div class="ltitle">' + ico(b.id) + ' ' + esc(b.name) + '</div>' +
      '<div class="lmeta">' + esc(b.desc) + '</div><div class="card">';
    if (!b.lessons.length) {
      html += '<p class="muted">الفرع ده لسه فاضي. هيتفتح لما المحتوى يكون متأكد منه ومصادره متسجلة، مش هتلاقي فيه كلام محشي.</p>';
    } else {
      var lastSec = null, num = 0;
      b.lessons.forEach(function (l, i) {
        var done = !!store.d.read[l.id];
        var qz = store.d.quiz[l.id];
        if (l.sec && l.sec !== lastSec) {
          lastSec = l.sec;
          html += '<div class="secgroup">' + esc(l.sec) + '</div>';
        }
        num++;
        html += '<a class="lrow ' + (done ? "done" : "") + '" href="#/lesson/' + l.id + '">' +
          '<div class="num">' + (done ? "✓" : num) + '</div>' +
          '<div style="flex:1"><div class="lt">' + esc(l.title) + '</div>' +
          '<div class="lm">' + nMinutes(l.min) + (qz ? " · أحسن نتيجة " + qz.score + "/" + qz.total : "") + '</div></div>' +
          '<div class="ch">›</div></a>';
      });
    }
    html += '</div></div>';
    return html;
  }

  function figBlock(f) {
    if (!f) return "";
    var h = '<figure class="fig">' + (f.svg || "");
    if (f.cap) h += '<figcaption>' + f.cap + '</figcaption>';
    return h + '</figure>';
  }

  function renderSections(l) {
    var h = "";
    (l.sections || []).forEach(function (s) {
      h += '<div class="sect"><h3>' + esc(s.h) + '</h3>';
      (s.p || []).forEach(function (p) { h += '<p>' + p + '</p>'; });
      if (s.ul) { h += '<ul>'; s.ul.forEach(function (x) { h += '<li>' + x + '</li>'; }); h += '</ul>'; }
      if (s.table) {
        h += '<div class="tbl"><table><thead><tr>';
        s.table.head.forEach(function (c) { h += '<th>' + esc(c) + '</th>'; });
        h += '</tr></thead><tbody>';
        s.table.rows.forEach(function (r) {
          h += '<tr>';
          r.forEach(function (c) { h += '<td>' + c + '</td>'; });
          h += '</tr>';
        });
        h += '</tbody></table></div>';
      }
      if (s.fig) h += figBlock(s.fig);
      if (s.note) h += '<div class="note">' + s.note + '</div>';
      h += '</div>';
    });
    return h;
  }

  function viewLesson(id) {
    var l = lessonById(id);
    if (!l) return viewSubjects();
    var html = '<div class="wrap"><a class="back" href="#/branch/' + l.branch + '">‹ رجوع</a>' +
      '<span class="chip">' + esc(l.branchName) + '</span>' +
      '<div class="ltitle">' + esc(l.title) + '</div>' +
      '<div class="lmeta">' + nMinutes(l.min) + ' قراية · ' + nQuestions(l.quiz.length) + ' في الآخر</div>';
    if (l.tag) html += '<div style="margin-top:10px;font-size:12.5px;line-height:1.7;color:#3f4b5b;background:#f1f3f6;border-radius:9px;padding:7px 11px">' + esc(l.tag) + '</div>';
    if (l.intro) html += '<div class="card"><p>' + l.intro + '</p></div>';
    html += '<div class="card" style="margin-top:14px">' + renderSections(l) + '</div>';

    if (l.examples && l.examples.length) {
      html += '<div class="sec-title">أمثلة محلولة</div><div class="card">';
      l.examples.forEach(function (ex) {
        html += '<div class="ex"><div class="exh">' + esc(ex.t) + '</div>';
        (ex.p || []).forEach(function (p) { html += '<p>' + p + '</p>'; });
        if (ex.steps && ex.steps.length) {
          html += '<ol>';
          ex.steps.forEach(function (s) { html += '<li>' + s + '</li>'; });
          html += '</ol>';
        }
        if (ex.fig) html += figBlock(ex.fig);
        if (ex.res) html += '<div class="res">' + ex.res + '</div>';
        html += '</div>';
      });
      html += '</div>';
    }

    if (l.take && l.take.length) {
      html += '<div class="take"><h3>خلاصة الدرس</h3><ul>';
      l.take.forEach(function (t) { html += '<li>' + t + '</li>'; });
      html += '</ul></div>';
    }

    if (l.sources && l.sources.length) {
      html += '<div class="src"><h3>مصادر الدرس</h3>';
      l.sources.forEach(function (s) {
        html += '<a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(s.t) + '</a>';
      });
      html += '</div>';
    }

    var done = !!store.d.read[l.id];
    var rl = revL(l.id);
    var rlDue = revIsDue(rl, dayKey());
    if (rlDue) {
      html += '<div style="margin-top:14px;font-size:12.5px;line-height:1.7;color:#0f5132;background:#e7f3ec;border-radius:9px;padding:7px 11px">مراجعة مستحقة النهارده — اقرا الدرس تاني، وبعدها اضغط «خلصت مراجعة الدرس» عشان المراجعة الجاية تتحدد.</div>';
    }
    html += '<div class="btns cta">';
    if (l.quiz.length) {
      html += '<button class="btn" data-act="start-quiz" data-id="' + l.id + '">ابدأ الاختبار (' + nQuestions(l.quiz.length) + ')</button>';
    }
    if (!done) html += '<button class="btn ghost" data-act="mark-read" data-id="' + l.id + '">علّم الدرس كمقروء</button>';
    if (rlDue) html += '<button class="btn ghost" data-act="review-done" data-id="' + l.id + '">خلصت مراجعة الدرس</button>';
    html += '</div></div>';
    return html;
  }

  function viewDaily() {
    var k = dayKey();
    var ds = dayState(k);
    var sl = dailyStudyLesson();
    var qs = dailyQuestions();
    var html = '<div class="wrap">' + topBar() + '<div class="ltitle">ورد النهارده</div>' +
      '<div class="lmeta">' + fmtDate(new Date()) + ' · لازم الاتنين يخلصوا عشان اليوم يتحسب في السلسلة</div>' +
      '<div class="lmeta" style="margin-top:4px">ميعاد الورد ' + wardLabel() + wardStatus() + '</div>';

    html += '<div class="card"><div class="task ' + (ds.s ? "done" : "") + '">' +
      '<div class="tick">' + (ds.s ? "✓" : "1") + '</div>' +
      '<div class="txt"><div class="tt">ورد المذاكرة</div><div class="ts">' + esc(sl.title) + '</div></div>' +
      '<a class="go" href="#/lesson/' + sl.id + '">' + (ds.s ? "راجع" : "افتح الدرس") + '</a></div>' +
      '<div class="task ' + (ds.p ? "done" : "") + '">' +
      '<div class="tick">' + (ds.p ? "✓" : "2") + '</div>' +
      '<div class="txt"><div class="tt">ورد الحل</div><div class="ts">' + nQuestions(qs.length) + ' مختارة من دروسك</div></div>' +
      (ds.p ? '<span class="go muted">خلص</span>' : '<button class="btn" style="width:auto;padding:10px 16px;font-size:14.5px" data-act="start-daily">ابدأ الحل</button>') +
      '</div></div>';

    var dueN = dueQList(k).length + dueLList(k).length;
    if (dueN) {
      html += '<div class="card mt"><div class="task"><div class="tick">' + dueN + '</div>' +
        '<div class="txt"><div class="tt">مراجعة مستحقة</div><div class="ts">' + revDueText(k) + '</div></div>' +
        '<button class="btn ghost" style="width:auto;padding:10px 14px;font-size:14px" data-act="review-due">ابدأ</button></div></div>';
    }
    html += '<div class="card mt"><div class="small muted">ميعاد الورد</div>' +
      '<div style="font-size:20px;font-weight:900;color:var(--accent)">' + wardLabel() + '</div>' +
      '<div class="small muted">الورد بيتحدد أول ما تفتحه ويثبت طول اليوم — مراجعة المستحق الأول، وبعدها أسئلة بأوزان الأقسام.</div>' +
      '<div class="btns"><button class="btn ghost" data-act="ward-time">غيّر الميعاد</button></div></div>';

    html += '<div class="card mt"><div class="small muted">السلسلة الحالية</div>' +
      '<div style="font-size:26px;font-weight:900;color:var(--accent)">' + nDays(streak()) + '</div>' +
      '<div class="small muted">اليوم يتحسب لما تخلص المذاكرة والحل مع بعض.</div></div>';
    html += '</div>';
    return html;
  }

  function viewQuiz() {
    if (!quiz) return viewHome();
    var html = '<div class="wrap">';
    if (!quiz.done) {
      var ref = quiz.qs[quiz.i];
      var q = qObj(ref);
      var l = lessonById(ref.lessonId);
      var answered = quiz.answers[quiz.i] !== undefined;
      html += '<a class="back" href="#/lesson/' + ref.lessonId + '">‹ ' + esc(l.title) + '</a>' +
        '<div class="qprog"><div class="bar"><i style="width:' + ((quiz.i + (answered ? 1 : 0)) / quiz.qs.length * 100) + '%"></i></div>' +
        '<div class="qn">' + 'سؤال ' + (quiz.i + 1) + ' من ' + nQuestions(quiz.qs.length) + '</div></div>' +
        '<div class="q">' + q.q + '</div>' +
        srcBadge(q.src);
      q.o.forEach(function (o, i) {
        var cls = "";
        if (answered) {
          if (i === q.a) cls = "correct";
          else if (i === quiz.answers[quiz.i]) cls = "wrong";
        }
        html += '<button class="opt ' + cls + '" data-act="answer" data-i="' + i + '"' + (answered ? " disabled" : "") + '>' +
          '<span class="k">' + (answered && i === q.a ? "✓" : (answered && i === quiz.answers[quiz.i] ? "✕" : (i + 1))) + '</span>' +
          '<span>' + o + '</span></button>';
      });
      if (answered) {
        var ok = quiz.answers[quiz.i] === q.a;
        html += '<div class="fb ' + (ok ? "good" : "bad") + '"><b>' + (ok ? "صح" : "مش صح") + '</b>' + (q.why || "") + '</div>' +
          '<div class="btns"><button class="btn" data-act="next-q">' +
          (quiz.i === quiz.qs.length - 1 ? "شوف النتيجة" : "السؤال اللي بعده") + '</button></div>';
      }
    } else {
      var sc = quiz.score, tot = quiz.qs.length;
      var msg = sc === tot ? "كامل من غير غلطة، عاش." : (sc >= tot * 0.7 ? "تمام، عدّي الأسئلة اللي غلطت فيها." : "محتاج مراجعة سريعة للدرس.");
      html += '<div class="card big"><div class="sc">' + sc + '/' + tot + '</div>' +
        '<div class="lb">' + (quiz.mode === "daily" ? "ورد الحل" : esc(quiz.title)) + '</div>' +
        '<div class="ms">' + msg + '</div></div>';
      if (quiz.wrongRefs && quiz.wrongRefs.length) {
        html += '<div class="btns"><button class="btn" data-act="review-wrong">راجع اللي غلطت فيه (' + quiz.wrongRefs.length + ')</button></div>';
      }
      if (quiz.mode === "lesson" && quiz.lessonId) {
        html += '<div class="btns"><a class="btn ghost" href="#/lesson/' + quiz.lessonId + '">راجع الدرس</a>' +
          '<button class="btn ghost" data-act="retry">جرّب تاني</button>' +
          '<a class="btn ghost" href="#/home">الرئيسية</a></div>';
      } else {
        html += '<div class="btns"><a class="btn ghost" href="#/home">تمام، الرئيسية</a></div>';
      }
    }
    html += '</div>';
    return html;
  }

  function errorLogCard() {
    var today = dayKey();
    var act = revActiveQ(), due = dueQList(today), mastered = revMasteredCount();
    var html = '<div class="sec-title">دفتر الأخطاء</div><div class="card">';
    if (!act.length && !mastered) {
      html += '<div class="small muted">لسه مفيش أخطاء متسجلة. أي سؤال تغلط فيه بيتسجل هنا ويرجع بعد يوم، وبعدها ٣، ٧، ٢١ يوم لحد ما يتقن.</div></div>';
      return html;
    }
    html += '<div style="font-weight:800;font-size:16px">' + nQuestions(act.length) + ' في دفتر الأخطاء</div>' +
      '<div class="small muted" style="margin-top:4px">' + (due.length ? nQuestions(due.length) + ' مستحق النهارده' : 'مفيش مستحق النهارده') +
      (mastered ? ' · ' + nQuestions(mastered) + ' اتقنتها' : '') + '</div>';
    var byLesson = {};
    act.forEach(function (r) { byLesson[r.l] = (byLesson[r.l] || 0) + 1; });
    var worst = Object.keys(byLesson).sort(function (a, b) { return byLesson[b] - byLesson[a]; }).slice(0, 4);
    if (worst.length) {
      html += '<div style="margin-top:10px">';
      worst.forEach(function (id) {
        var l = lessonById(id);
        if (!l) return;
        html += '<a class="lrow" href="#/lesson/' + id + '"><div class="num">' + byLesson[id] + '</div>' +
          '<div style="flex:1"><div class="lt">' + esc(l.title) + '</div>' +
          '<div class="lm">' + esc(l.branchName) + '</div></div><div class="ch">›</div></a>';
      });
      html += '</div>';
    }
    html += '<div class="btns">';
    if (due.length) html += '<button class="btn" data-act="review-due">راجع المستحق (' + due.length + ')</button>';
    html += '<button class="btn ghost" data-act="review-all">راجع كل الأخطاء (' + act.length + ')</button>';
    html += '</div></div>';
    return html;
  }

  function viewProgress() {
    var total = totalLessons(), rc = readCount();
    var qids = Object.keys(store.d.quiz);
    var avg = 0;
    if (qids.length) {
      var s = 0;
      qids.forEach(function (id) { s += store.d.quiz[id].score / store.d.quiz[id].total; });
      avg = Math.round((s / qids.length) * 100);
    }
    var html = '<div class="wrap">' + topBar() + '<div class="ltitle">تقدمي</div><div class="lmeta">كل حاجة محفوظة على تليفونك، مفيش حساب ولا إنترنت مطلوب.</div>';
    html += '<div class="stats">' +
      '<div class="stat"><div class="v">' + streak() + '</div><div class="l">يوم متتابع</div></div>' +
      '<div class="stat"><div class="v">' + rc + "/" + total + '</div><div class="l">دروس اتقرأت</div></div>' +
      '<div class="stat"><div class="v">' + (qids.length ? avg + "%" : "—") + '</div><div class="l">متوسط الاختبارات</div></div>' +
      '<div class="stat"><div class="v">' + pct(rc, total) + '%</div><div class="l">نسبة الإنجاز</div></div>' +
      '</div>';

    html += '<div class="card mt"><div style="font-weight:800;margin-bottom:6px">آخر أسبوعين</div>' +
      '<div class="days">';
    var today = new Date();
    for (var i = 13; i >= 0; i--) {
      var d = addDays(today, -i), kk = dayKey(d), st = store.d.days[kk];
      var on = st && st.s && st.p;
      html += '<div class="day ' + (on ? "on" : "") + ' ' + (i === 0 ? "today" : "") + '">' + d.getDate() + '</div>';
    }
    html += '</div><div class="small muted mt">المربع الأخضر = يوم خلصت فيه المذاكرة والحل.</div></div>';

    html += errorLogCard();

    html += '<div class="sec-title">دروسك</div><div class="card">';
    BRANCHES.forEach(function (b) {
      var brc = b.lessons.filter(function (l) { return store.d.read[l.id]; }).length;
      if (!b.lessons.length) return;
      html += '<div class="lrow"><div class="num">' + ico(b.id) + '</div><div style="flex:1">' +
        '<div class="lt">' + esc(b.name) + '</div><div class="lm">' + brc + ' من ' + b.lessons.length + '</div></div></div>';
    });
    html += '</div>';

    html += '<div class="btns"><button class="btn ghost" data-act="reset">امسح التقدم وابدأ من الأول</button></div>';
    html += '<div class="center small muted mt">الإصدار 1 · محتوى الدرس متسجل بمصادره جوه كل درس</div>';
    html += '</div>';
    return html;
  }

  /* ---------- router ---------- */
  function render() {
    var h = location.hash || "#/home";
    var app = document.getElementById("app");
    var view;
    if (h.indexOf("#/branch/") === 0) view = viewBranch(h.slice(9));
    else if (h.indexOf("#/lesson/") === 0) view = viewLesson(h.slice(9));
    else if (h.indexOf("#/quiz/") === 0) {
      var lid = h.slice(7);
      if (!quiz || quiz.lessonId !== lid) quiz = buildLessonQuiz(lid);
      view = viewQuiz();
    }
    else if (h === "#/quiz") view = viewQuiz();
    else if (h === "#/subjects") view = viewSubjects();
    else if (h === "#/daily") view = viewDaily();
    else if (h === "#/progress") view = viewProgress();
    else view = viewHome();
    app.innerHTML = view;
    var tab = h.indexOf("#/subjects") === 0 || h.indexOf("#/branch") === 0 ? "subjects" :
      h === "#/daily" ? "daily" : h === "#/progress" ? "progress" : "home";
    document.querySelectorAll("#tabbar a").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-tab") === tab);
    });
    window.scrollTo(0, 0);
  }

  document.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]");
    if (!el) return;
    var act = el.getAttribute("data-act");
    if (act === "start-quiz") { startLessonQuiz(el.getAttribute("data-id")); }
    else if (act === "start-daily") { startDailyQuiz(); }
    else if (act === "review-due") { startReviewQuiz(dueRefs("due"), "مراجعة النهارده"); }
    else if (act === "review-all") { startReviewQuiz(dueRefs("all"), "دفتر الأخطاء"); }
    else if (act === "review-wrong") { if (quiz && quiz.wrongRefs) startReviewQuiz(quiz.wrongRefs, "اللي غلطت فيه"); }
    else if (act === "review-done") { lessonReviewDone(el.getAttribute("data-id")); store.save(); render(); }
    else if (act === "ward-time") { changeWard(); }
    else if (act === "answer") { answerCurrent(parseInt(el.getAttribute("data-i"), 10)); }
    else if (act === "next-q") { nextQuestion(); }
    else if (act === "retry") { var id = quiz && quiz.lessonId; quiz = null; if (id) startLessonQuiz(id); }
    else if (act === "mark-read") {
      store.d.read[el.getAttribute("data-id")] = true;
      dayState().s = true;
      store.d.last = { lessonId: el.getAttribute("data-id"), at: Date.now() };
      lessonReviewDone(el.getAttribute("data-id"));
      markDayDone(dayKey());
      store.save(); render();
    } else if (act === "reset") {
      if (confirm("هتمسح كل التقدم والنتائج من على التليفون. متأكد؟")) {
        store.d = { read: {}, quiz: {}, days: {}, last: null, rev: {}, set: store.d.set };
        store.save(); render();
      }
    }
  });

  window.addEventListener("hashchange", render);
  document.addEventListener("DOMContentLoaded", render);
  if (document.readyState !== "loading") render();

  /* PWA */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
