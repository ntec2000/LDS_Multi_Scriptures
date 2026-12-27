/* Scripture memorization practice (Reader 3.3.9, 2026-12-28)
 * Method follows docs/memorization.md: read aloud, hide words step by step,
 * first-letter hints, flash cards, cloze blanks, source quiz, matching,
 * and spaced review (1/3/7/14/30 days).
 * No scripture text or key phrases are stored here. Practice uses only the
 * existing doctrinal-mastery references (assets/doctrinal-mastery.js) and
 * the official-language verse text already bundled with the reader.
 * Progress stays on this device (localStorage). Nothing is sent anywhere.
 */
(function (root) {
  'use strict';
  var KEY = 'lds_memorize_v1';
  var INTERVALS = [1, 3, 7, 14, 30];
  var COURSES = ['ot', 'nt', 'bom', 'dc'];

  function entryId(e) {
    if (!e || !e.book || !(e.chapter > 0) || !e.ranges || !e.ranges.length) return '';
    return [e.course || '', e.book, e.chapter,
      e.ranges.map(function (r) { return r[0] === r[1] ? r[0] : r[0] + '-' + r[1]; }).join(',')].join('|');
  }
  function refText(e) {
    if (!e) return '';
    return e.book + ' ' + e.chapter + ':' +
      e.ranges.map(function (r) { return r[0] === r[1] ? r[0] : r[0] + '-' + r[1]; }).join(', ');
  }
  // Hide words step by step: 0 full text, 1 every other word hidden,
  // 2 first letter of each word only, 3 everything hidden.
  function maskText(text, level) {
    var words = String(text == null ? '' : text).split(/\s+/).filter(Boolean);
    if (!words.length || !(level > 0)) return words.join(' ');
    if (level >= 3) return words.map(function () { return '____'; }).join(' ');
    if (level === 2) return words.map(function (w) { return w.charAt(0) + '…'; }).join(' ');
    return words.map(function (w, i) { return i % 2 === 1 ? '____' : w; }).join(' ');
  }
  function isoDay(date) {
    var d = date instanceof Date ? date : new Date(date || Date.now());
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (day < 10 ? '0' : '') + day;
  }
  function addDays(iso, days) {
    var p = String(iso).split('-').map(Number);
    var d = new Date(p[0], p[1] - 1, p[2] + days);
    return isoDay(d);
  }
  // know=true moves to the next review interval; know=false reviews tomorrow.
  function nextReview(record, know, today) {
    var stage = record && record.stage > 0 ? Math.floor(record.stage) : 0;
    var day = today || isoDay(new Date());
    if (!know) return { stage: Math.max(0, stage - 1), due: addDays(day, 1), last: day, status: 'review' };
    var next = Math.min(stage + 1, INTERVALS.length);
    return { stage: next, due: addDays(day, INTERVALS[next - 1]), last: day,
      status: next >= INTERVALS.length ? 'memorized' : 'learning' };
  }
  function dueEntries(entries, progress, today) {
    var day = today || isoDay(new Date());
    return (entries || []).filter(function (e) {
      var r = (progress || {})[entryId(e)];
      return r && r.due && r.due <= day;
    });
  }
  function summary(entries, progress, today) {
    var out = { total: (entries || []).length, started: 0, memorized: 0, due: 0, byCourse: {} };
    COURSES.forEach(function (c) { out.byCourse[c] = { total: 0, started: 0, memorized: 0 }; });
    (entries || []).forEach(function (e) {
      var r = (progress || {})[entryId(e)], c = out.byCourse[e.course];
      if (c) c.total++;
      if (r) { out.started++; if (c) c.started++; }
      if (r && r.status === 'memorized') { out.memorized++; if (c) c.memorized++; }
    });
    out.due = dueEntries(entries, progress, today).length;
    return out;
  }

  /* ---------- practice generators (pure, seeded, testable) ---------- */
  function seedHash(seed) {
    var h = 2166136261, str = String(seed == null ? '' : seed);
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rng(seed) {
    var a = seedHash(seed) || 1;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffleSeeded(list, seed) {
    var out = (list || []).slice(), r = rng(seed);
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1)), tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }
  // Forgiving answer check: spacing, punctuation and case do not matter.
  function normalizeAnswer(text) {
    return String(text == null ? '' : text).toLowerCase().replace(/[^\w\u3131-\uD79D]/g, '');
  }
  // Blank out evenly spaced words. Returns display text and the answers.
  function makeCloze(text, seed) {
    var words = String(text == null ? '' : text).split(/\s+/).filter(Boolean);
    if (!words.length) return { display: '', answers: [], blanks: [] };
    var count = Math.max(1, Math.min(6, Math.floor(words.length / 5)));
    var candidates = words.map(function (w, i) { return i; })
      .filter(function (i) { return normalizeAnswer(words[i]).length >= 2; });
    if (!candidates.length) candidates = words.map(function (w, i) { return i; });
    count = Math.min(count, candidates.length);
    // One blank per segment so blanks spread across the passage.
    var r = rng(seed), picked = [];
    for (var k = 0; k < count; k++) {
      var seg = candidates.slice(Math.floor(k * candidates.length / count),
        Math.floor((k + 1) * candidates.length / count));
      if (seg.length) picked.push(seg[Math.floor(r() * seg.length)]);
    }
    picked.sort(function (a, b) { return a - b; });
    var answers = picked.map(function (i) { return words[i]; });
    var display = words.map(function (w, i) {
      var n = picked.indexOf(i);
      return n >= 0 ? '____(' + (n + 1) + ')' : w;
    }).join(' ');
    return { display: display, answers: answers, blanks: picked };
  }
  function checkCloze(answers, inputs) {
    var results = (answers || []).map(function (a, i) {
      return normalizeAnswer(a) !== '' && normalizeAnswer(a) === normalizeAnswer((inputs || [])[i]);
    });
    var correct = results.filter(Boolean).length;
    return { results: results, correct: correct, total: results.length,
      all: results.length > 0 && correct === results.length };
  }
  // "Which reference is this passage?" — distractors prefer the same course.
  function sourceQuiz(allEntries, entry, seed, count) {
    var n = Math.max(2, count || 4), id = entryId(entry);
    var others = (allEntries || []).filter(function (e) { return entryId(e) && entryId(e) !== id; });
    var same = shuffleSeeded(others.filter(function (e) { return e.course === entry.course; }), seed);
    var rest = shuffleSeeded(others.filter(function (e) { return e.course !== entry.course; }), seed);
    var choices = shuffleSeeded([entry].concat(same.concat(rest).slice(0, n - 1)), String(seed) + ':order');
    return { answerId: id, choiceIds: choices.map(entryId) };
  }
  // Matching round: left column in order, right column shuffled.
  function matchRound(allEntries, seed, count) {
    var n = Math.max(2, count || 4);
    var picked = shuffleSeeded((allEntries || []).filter(function (e) { return entryId(e); }), seed).slice(0, n);
    var pairIds = picked.map(entryId);
    var shuffledIds = shuffleSeeded(pairIds, String(seed) + ':match');
    if (pairIds.length > 1 && shuffledIds.join() === pairIds.join())
      shuffledIds = shuffledIds.slice(1).concat(shuffledIds[0]);
    return { pairIds: pairIds, shuffledIds: shuffledIds };
  }
  function storage() {
    try { return root.localStorage || (typeof localStorage !== 'undefined' ? localStorage : null); }
    catch (e) { return null; }
  }
  function loadProgress() {
    var s = storage(); if (!s) return {};
    try { var v = JSON.parse(s.getItem(KEY) || 'null'); return v && typeof v === 'object' ? v : {}; }
    catch (e) { return {}; }
  }
  function saveProgress(progress) {
    var s = storage(); if (!s) return false;
    try { s.setItem(KEY, JSON.stringify(progress || {})); return true; } catch (e) { return false; }
  }
  function markResult(entry, know, today) {
    var progress = loadProgress(), id = entryId(entry);
    if (!id) return null;
    var prev = progress[id] || {};
    var next = nextReview(prev, know, today);
    next.count = (prev.count || 0) + 1;
    progress[id] = next;
    saveProgress(progress);
    return next;
  }

  var api = { entryId: entryId, refText: refText, maskText: maskText, isoDay: isoDay,
    addDays: addDays, nextReview: nextReview, dueEntries: dueEntries, summary: summary,
    loadProgress: loadProgress, saveProgress: saveProgress, markResult: markResult,
    shuffleSeeded: shuffleSeeded, normalizeAnswer: normalizeAnswer, makeCloze: makeCloze,
    checkCloze: checkCloze, sourceQuiz: sourceQuiz, matchRound: matchRound,
    INTERVALS: INTERVALS, COURSES: COURSES, KEY: KEY };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  root.ScriptureMemorize = api;

  /* ---------- browser UI ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function kor() { return !root.S || !S.st || S.st.ui !== 'eng'; }
  function L(k, e) { return kor() ? k : e; }
  function entries() { return (root.DoctrinalMastery && root.DoctrinalMastery.entries) || []; }
  function bookName(id) {
    var found = '';
    (root.SCRIPTURE_SECTIONS || []).forEach(function (sec) {
      (sec.books || []).forEach(function (b) { if (b.id === id) found = kor() ? (b.name_kor || id) : (b.name_eng || id); });
    });
    return found || id;
  }
  function refLabel(e) {
    return bookName(e.book) + ' ' + e.chapter + ':' +
      e.ranges.map(function (r) { return r[0] === r[1] ? r[0] : r[0] + '-' + r[1]; }).join(', ');
  }
  function courseName(c) {
    return { ot: L('구약전서', 'Old Testament'), nt: L('신약전서', 'New Testament'),
      bom: L('몰몬경', 'Book of Mormon'), dc: L('교리와 성약', 'Doctrine and Covenants') }[c] || c;
  }
  function clean(text) {
    var t = String(text == null ? '' : text);
    if (typeof root.cleanVerse === 'function') t = root.cleanVerse(t);
    return t.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }

  var filter = 'due', current = null, level = 0, flipped = false, loaded = null, loading = false;
  var mode = 'card', bigText = false, cloze = null, clozeResult = null;
  var quiz = null, quizPicked = null, match = null;
  function resetPractice() { cloze = null; clozeResult = null; quiz = null; quizPicked = null; }
  function entryById(id) { return entries().filter(function (e) { return entryId(e) === id; })[0] || null; }

  root.memOpen = function () { if (root.closeSidebar) closeSidebar(); current = null; render(); };
  root.memFilter = function (f) { filter = f; current = null; render(); };
  root.memPick = function (id) {
    current = entryById(id);
    level = 0; flipped = mode !== 'card'; loaded = null; resetPractice(); render(); loadText();
  };
  root.memMode = function (m) {
    mode = m; resetPractice(); flipped = mode !== 'card';
    if (mode === 'match') startMatch(); else render();
    if (current && !loaded) loadText();
  };
  root.memBig = function () { bigText = !bigText; render(); };
  root.memClozeCheck = function () {
    if (!cloze || !current) return;
    var inputs = cloze.answers.map(function (_, i) {
      var el = document.getElementById('mem-cloze-' + i); return el ? el.value : '';
    });
    clozeResult = checkCloze(cloze.answers, inputs);
    markResult(current, clozeResult.all);
    render();
  };
  root.memQuizPick = function (id) {
    if (!quiz || quizPicked || !current) return;
    quizPicked = id;
    markResult(current, id === quiz.answerId);
    render();
  };
  root.memMatchLeft = function (id) { if (match && !match.done[id]) { match.sel = id; render(); } };
  root.memMatchRight = function (id) {
    if (!match || !match.sel || match.done[id]) return;
    if (match.sel === id) {
      match.done[id] = true;
      if (!match.missed[id]) { var e = entryById(id); if (e) markResult(e, true); }
      match.sel = null;
    } else { match.missed[match.sel] = true; match.wrong = id; }
    render();
  };
  function startMatch() {
    var pool = visibleEntries().length >= 4 ? visibleEntries() : entries();
    var round = matchRound(pool, 'match:' + Date.now(), 4);
    match = { pairIds: round.pairIds, shuffledIds: round.shuffledIds,
      texts: {}, done: {}, missed: {}, sel: null, wrong: null, loading: true };
    render();
    var queue = round.pairIds.slice();
    (function next() {
      if (!queue.length) { if (match) { match.loading = false; render(); } return; }
      var e = entryById(queue.shift());
      if (!e || !root.doLoadCD) { next(); return; }
      doLoadCD(e.book, e.chapter, function (v1, v2) {
        function pick(arr) {
          var out = [];
          e.ranges.forEach(function (r) {
            for (var v = r[0]; v <= r[1]; v++) if (arr && arr[v - 1]) out.push(clean(arr[v - 1]));
          });
          return out.join(' ');
        }
        if (match) match.texts[entryId(e)] = { l1: pick(v1), l2: pick(v2) };
        next();
      });
    })();
  }
  root.memLevel = function (v) { level = Math.max(0, Math.min(3, Number(v) || 0)); flipped = true; render(); };
  root.memFlip = function () { flipped = !flipped; render(); };
  root.memMark = function (know) {
    if (!current) return;
    markResult(current, !!know);
    var queue = visibleEntries();
    var next = queue.filter(function (e) { return entryId(e) !== entryId(current); })[0];
    if (next) root.memPick(entryId(next)); else { current = null; render(); }
  };
  root.memRead = function () {
    var e = current; if (!e || !root.doLoadCD) return;
    var sec = null, book = null;
    (root.SCRIPTURE_SECTIONS || []).forEach(function (s) {
      (s.books || []).forEach(function (b) { if (b.id === e.book) { sec = s; book = b; } });
    });
    if (!book) return;
    S.sid = sec.id; S.book = book; S.ch = e.chapter;
    doLoadCD(e.book, e.chapter, function (v1, v2) {
      S.vs = { l1: v1, l2: v2 }; navTo('cv');
      setTimeout(function () { if (root.scrollToVerse) scrollToVerse(e.ranges[0][0], true); }, 300);
    });
  };
  function visibleEntries() {
    var all = entries(), progress = loadProgress();
    if (filter === 'due') {
      var due = dueEntries(all, progress);
      return due.length ? due : all.filter(function (e) { return !progress[entryId(e)]; }).slice(0, 5);
    }
    if (filter === 'all') return all;
    return all.filter(function (e) { return e.course === filter; });
  }
  function loadText() {
    if (!current || !root.doLoadCD || loading) return;
    loading = true;
    var e = current;
    doLoadCD(e.book, e.chapter, function (v1, v2) {
      loading = false;
      if (current !== e) return;
      function pick(arr) {
        var out = [];
        e.ranges.forEach(function (r) {
          for (var v = r[0]; v <= r[1]; v++) if (arr && arr[v - 1]) out.push(clean(arr[v - 1]));
        });
        return out.join(' ');
      }
      loaded = { l1: pick(v1), l2: pick(v2) };
      render();
    });
  }
  function statusLabel(r) {
    if (!r) return L('처음', 'New');
    if (r.status === 'memorized') return '✓ ' + L('외움', 'Memorized');
    return L('복습', 'Review') + ' ' + (r.due || '');
  }
  function render() {
    var sc = document.getElementById('screen'); if (!sc) return;
    var all = entries(), progress = loadProgress(), sum = summary(all, progress);
    var btn = 'padding:10px 14px;border:1px solid var(--border);border-radius:10px;background:var(--bg2);color:var(--fg);font-size:15px;cursor:pointer';
    var html = '<div class="s-head"><span class="s-head-title">🧠 ' + L('성구 익히기', 'Memorize passages') + '</span></div>' +
      '<div style="padding:12px 16px;display:grid;gap:12px">' +
      '<p style="margin:0;font-size:14px;line-height:1.6">' +
      L('오늘 복습할 성구', 'Due today') + ' <b>' + sum.due + '</b> · ' +
      L('시작함', 'Started') + ' ' + sum.started + '/' + sum.total + ' · ' +
      L('외움', 'Memorized') + ' ' + sum.memorized + '<br>' +
      '<span style="opacity:.75">' + L('소리 내어 읽고, 단어를 조금씩 가리며 외워 보세요. 진도는 이 기기에만 저장됩니다.',
        'Read aloud and hide words step by step. Progress stays on this device.') + '</span></p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      [['due', L('오늘 복습', 'Due today')], ['all', L('전체', 'All')]].concat(
        COURSES.map(function (c) { return [c, courseName(c)]; })).map(function (f) {
          return '<button style="' + btn + (filter === f[0] ? ';font-weight:700;outline:2px solid var(--accent)' : '') +
            '" onclick="memFilter(\'' + f[0] + '\')">' + esc(f[1]) + '</button>';
        }).join('') + '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap" role="group" aria-label="' + L('연습 방식', 'Practice mode') + '">' +
      [['card', L('플래시 카드', 'Flash card')], ['cloze', L('빈칸 채우기', 'Fill in blanks')],
       ['quiz', L('출처 맞히기', 'Guess the reference')], ['match', L('짝 맞추기', 'Matching')]].map(function (m) {
          return '<button style="' + btn + (mode === m[0] ? ';font-weight:700;outline:3px solid var(--accent)' : '') +
            '" aria-pressed="' + (mode === m[0]) + '" onclick="memMode(\'' + m[0] + '\')">' + esc(m[1]) + '</button>';
        }).join('') +
      '<button style="' + btn + (bigText ? ';font-weight:700;outline:3px solid var(--accent)' : '') +
      '" aria-pressed="' + bigText + '" onclick="memBig()">' + L('큰 글씨', 'Large text') + '</button></div>';
    var fs1 = bigText ? 26 : 19, fs2 = bigText ? 21 : 16;
    function passageHtml(l1, l2) {
      var h = '';
      if (l1) h += '<p style="margin:0;font-size:' + fs1 + 'px;line-height:1.8;font-weight:' + (bigText ? 700 : 400) + '">' + esc(l1) + '</p>';
      if (l2) h += '<p style="margin:0;font-size:' + fs2 + 'px;line-height:1.8;opacity:.85">' + esc(l2) + '</p>';
      return h;
    }
    if (mode === 'match' && match) {
      var doneCount = Object.keys(match.done).length;
      html += '<div style="border:2px solid var(--border);border-radius:14px;padding:16px;display:grid;gap:12px">' +
        '<b style="font-size:' + fs2 + 'px">' + L('출처와 말씀을 짝 맞춰 보세요', 'Match each reference with its passage') +
        ' (' + doneCount + '/' + match.pairIds.length + ')</b>';
      if (match.loading) html += '<p>' + L('본문을 불러오는 중입니다…', 'Loading passages…') + '</p>';
      else if (doneCount === match.pairIds.length)
        html += '<p style="font-size:' + fs1 + 'px;font-weight:700">✓ ' + L('모두 맞혔어요!', 'All matched!') + '</p>' +
          '<button style="' + btn + ';font-weight:700" onclick="memMode(\'match\')">' + L('새 짝 맞추기', 'New matching round') + '</button>';
      else {
        html += '<div style="display:grid;grid-template-columns:1fr 1.4fr;gap:10px;align-items:start"><div style="display:grid;gap:8px">' +
          match.pairIds.map(function (id) {
            var e = entryById(id);
            return '<button style="' + btn + ';font-size:' + fs2 + 'px;text-align:left' +
              (match.done[id] ? ';opacity:.55' : '') + (match.sel === id ? ';font-weight:700;outline:3px solid var(--accent)' : '') +
              '" ' + (match.done[id] ? 'disabled' : '') + ' onclick="memMatchLeft(\'' + esc(id) + '\')">' +
              (match.done[id] ? '✓ ' : '') + esc(e ? refLabel(e) : id) + '</button>';
          }).join('') + '</div><div style="display:grid;gap:8px">' +
          match.shuffledIds.map(function (id) {
            var t = match.texts[id] || {};
            var snippet = (t.l1 || '').slice(0, 90) + ((t.l1 || '').length > 90 ? '…' : '');
            var snippet2 = (t.l2 || '').slice(0, 90) + ((t.l2 || '').length > 90 ? '…' : '');
            return '<button style="' + btn + ';text-align:left;line-height:1.6' +
              (match.done[id] ? ';opacity:.55' : '') + (match.wrong === id ? ';outline:3px solid #c0392b' : '') +
              '" ' + (match.done[id] ? 'disabled' : '') + ' onclick="memMatchRight(\'' + esc(id) + '\')">' +
              '<span style="font-size:' + fs2 + 'px">' + esc(snippet || L('본문을 불러오지 못했습니다', 'Passage unavailable')) + '</span>' +
              (snippet2 ? '<br><span style="opacity:.8">' + esc(snippet2) + '</span>' : '') + '</button>';
          }).join('') + '</div></div>' +
          '<p style="margin:0;font-size:14px;opacity:.8">' +
          (match.sel ? L('이제 오른쪽에서 맞는 말씀을 고르세요.', 'Now choose the matching passage on the right.')
                     : L('먼저 왼쪽 출처를 고르세요.', 'Choose a reference on the left first.')) + '</p>';
      }
      html += '</div>';
    }
    if (current && mode !== 'match') {
      var r = progress[entryId(current)];
      var hideRef = mode === 'quiz' && !quizPicked;
      html += '<div style="border:2px solid var(--border);border-radius:14px;padding:16px;display:grid;gap:12px">' +
        '<div style="font-size:13px;opacity:.75">' + esc(courseName(current.course)) + ' · ' + esc(statusLabel(r)) + '</div>' +
        '<button style="' + btn + ';font-size:' + (bigText ? 26 : 20) + 'px;font-weight:700;padding:18px" onclick="memFlip()">' +
        esc(hideRef ? L('이 말씀의 출처는 어디일까요?', 'Where is this passage from?') : refLabel(current)) +
        '<br><span style="font-size:13px;font-weight:400;opacity:.75">' +
        (mode === 'card'
          ? (flipped ? L('눌러서 출처만 보기', 'Tap to hide the text') : L('출처를 보고 말씀을 말해 본 뒤 눌러 확인하세요', 'Say the passage, then tap to check'))
          : L('제1 언어가 위에, 제2 언어가 아래에 나옵니다', 'First language on top, second language below')) +
        '</span></button>';
      if (flipped || mode !== 'card') {
        if (!loaded) html += '<p>' + L('본문을 불러오는 중입니다…', 'Loading the passage…') + '</p>';
        else if (!loaded.l1 && !loaded.l2) html += '<p>' + L('이 성구의 본문을 불러오지 못했습니다. 본문에서 직접 열어 확인해 주세요.', 'Could not load this passage. Open it in the reader to check.') + '</p>';
        else if (mode === 'cloze') {
          if (!cloze) cloze = makeCloze(loaded.l1 || loaded.l2, entryId(current));
          html += passageHtml(cloze.display, loaded.l1 ? loaded.l2 : '');
          html += cloze.answers.map(function (a, i) {
            var res = clozeResult ? clozeResult.results[i] : null;
            return '<label style="display:grid;gap:4px;font-size:' + fs2 + 'px">' + L('빈칸', 'Blank') + ' ' + (i + 1) +
              (res === null ? '' : res ? ' ✓' : ' ✗ ' + L('정답', 'Answer') + ': ' + esc(a)) +
              '<input id="mem-cloze-' + i + '" type="text" autocomplete="off" style="font-size:' + fs1 +
              'px;padding:12px;border:2px solid var(--border);border-radius:10px;background:var(--bg2);color:var(--fg)"></label>';
          }).join('');
          if (clozeResult) html += '<p style="margin:0;font-size:' + fs2 + 'px;font-weight:700">' +
            (clozeResult.all ? '✓ ' + L('모두 맞혔어요!', 'All correct!')
              : clozeResult.correct + '/' + clozeResult.total + ' ' + L('맞혔어요. 내일 다시 복습해요.', 'correct. Review again tomorrow.')) + '</p>';
          else html += '<button style="' + btn + ';font-weight:700;font-size:' + fs2 + 'px" onclick="memClozeCheck()">' +
            L('확인하기', 'Check answers') + '</button>';
        } else if (mode === 'quiz') {
          if (!quiz) quiz = sourceQuiz(all, current, entryId(current) + ':' + (r && r.count || 0));
          html += passageHtml(loaded.l1, loaded.l2);
          html += '<div style="display:grid;gap:8px">' + quiz.choiceIds.map(function (id) {
            var e = entryById(id), mark = '';
            if (quizPicked && id === quiz.answerId) mark = ';font-weight:700;outline:3px solid #1e8449';
            else if (quizPicked === id) mark = ';outline:3px solid #c0392b';
            return '<button style="' + btn + ';font-size:' + fs2 + 'px;text-align:left' + mark + '" ' +
              (quizPicked ? 'disabled' : '') + ' onclick="memQuizPick(\'' + esc(id) + '\')">' +
              esc(e ? refLabel(e) : id) + '</button>';
          }).join('') + '</div>';
          if (quizPicked) html += '<p style="margin:0;font-size:' + fs2 + 'px;font-weight:700">' +
            (quizPicked === quiz.answerId ? '✓ ' + L('맞혔어요!', 'Correct!')
              : '✗ ' + L('정답은', 'The answer is') + ' ' + esc(refLabel(current)) + L('입니다. 내일 다시 복습해요.', '. Review again tomorrow.')) + '</p>';
        } else {
          html += passageHtml(maskText(loaded.l1, level), maskText(loaded.l2, level));
          html += '<label style="display:grid;gap:6px;font-size:14px">' +
            L('가리기 단계', 'Hide words') + ': ' +
            [L('전체 보기', 'Full text'), L('절반 가리기', 'Hide half'), L('첫 글자만', 'First letters'), L('모두 가리기', 'Hide all')][level] +
            '<input type="range" min="0" max="3" step="1" value="' + level + '" onchange="memLevel(this.value)" aria-label="' + L('가리기 단계', 'Hide words') + '"></label>';
        }
        html += '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          (mode === 'card'
            ? '<button style="' + btn + '" onclick="memMark(false)">↺ ' + L('다시 보기 (내일 복습)', 'Again (review tomorrow)') + '</button>' +
              '<button style="' + btn + ';font-weight:700" onclick="memMark(true)">✓ ' + L('외웠어요', 'I know it') + '</button>'
            : '') +
          '<button style="' + btn + '" onclick="memRead()">' + L('본문에서 읽기', 'Read in context') + '</button></div>';
      }
      html += '</div>';
    }
    var list = visibleEntries();
    if (!list.length) html += '<div class="empty"><div class="empty-txt">' + L('표시할 성구가 없습니다.', 'No passages to show.') + '</div></div>';
    list.forEach(function (e) {
      var r = progress[entryId(e)];
      html += '<button class="q-item" style="text-align:left" onclick="memPick(\'' + esc(entryId(e)) + '\')">' +
        '<div class="qi-txt"><div class="qi-title">' + esc(refLabel(e)) + '</div>' +
        '<div class="qi-sub">' + esc(courseName(e.course)) + ' · ' + esc(statusLabel(r)) + '</div></div></button>';
    });
    html += '<p style="font-size:12px;opacity:.7;margin:0">' +
      L('교리 익히기 성구 출처 목록을 사용합니다. 핵심 문구는 넣지 않았으며, 본문은 앱에 있는 공식 언어 본문 그대로입니다. 공식 목록(100개)과의 대조 절차는 docs/doctrinal-mastery-reconciliation.md에 있으며, 핵심 문구 사용 범위는 확인이 남아 있습니다.',
        'Uses the doctrinal mastery reference list. Key phrases are not included; the text is the bundled official-language text. See docs/doctrinal-mastery-reconciliation.md for the official-list check; key-phrase permission is still pending.') +
      ' <a href="' + esc((root.DoctrinalMastery && root.DoctrinalMastery.source) || '') + '?lang=' + (kor() ? 'kor' : 'eng') +
      '" target="_blank" rel="noopener noreferrer">' + L('공식 자료 열기 ↗', 'Open official material ↗') + '</a></p></div>';
    sc.innerHTML = html;
  }
  function sidebarItem() {
    var nav = document.getElementById('sb-nav');
    if (!nav || document.getElementById('mem-sb')) return;
    var btn = document.createElement('button');
    btn.id = 'mem-sb'; btn.className = 'sb-item';
    btn.innerHTML = '<span class="sb-icon">🧠</span><span>' + L('성구 익히기', 'Memorize') + '</span>';
    btn.onclick = root.memOpen;
    nav.appendChild(btn);
  }
  function homeCard() {
    if (document.getElementById('mem-home-card')) return;
    var host = document.getElementById('p0-home-cards') || document.querySelector('.home-hero');
    if (!host) return;
    var sum = summary(entries(), loadProgress());
    var card = document.createElement('button');
    card.id = 'mem-home-card'; card.className = 'q-item'; card.style.textAlign = 'left';
    card.innerHTML = '<div class="qi-txt"><div class="qi-title">🧠 ' + L('성구 익히기', 'Memorize passages') + '</div>' +
      '<div class="qi-sub">' + L('오늘 복습', 'Due today') + ' ' + sum.due + ' · ' + L('외움', 'Memorized') + ' ' +
      sum.memorized + '/' + sum.total + '</div></div>';
    card.onclick = root.memOpen;
    if (host.id === 'p0-home-cards') host.appendChild(card);
    else host.insertAdjacentHTML('afterend', '<div style="margin:12px 16px"></div>'),
      host.nextSibling.appendChild(card);
  }
  function refresh() { sidebarItem(); homeCard(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh);
  else refresh();
  if (root.MutationObserver) {
    var timer = null;
    new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(refresh, 60); })
      .observe(document.documentElement, { childList: true, subtree: true });
  }
})(typeof window === 'object' ? window : this);
