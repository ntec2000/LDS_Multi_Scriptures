/* P0 study features (2026-12-28)
 * Paragraph IDs, tags/notebooks, record export/import, home cards, reading aids.
 * Records stay on this device. No scripture or study text is invented here:
 * today's passage is only a reference chosen from the existing doctrinal
 * mastery list, and opening it uses the existing official-language bundle.
 */
(function (root) {
  'use strict';
  var META_KEY = 'lds_study_meta_v1';
  var PREF_KEY = 'lds_p0_prefs_v1';

  function paraId(book, chapter, verse) {
    if (!book || !(chapter > 0) || !(verse > 0)) return '';
    return String(book) + '.' + Number(chapter) + '.' + Number(verse);
  }
  function parseParaId(id) {
    var m = /^(.+)\.(\d+)\.(\d+)$/.exec(String(id || ''));
    return m ? { book: m[1], chapter: Number(m[2]), verse: Number(m[3]) } : null;
  }
  // Existing record key format is book__chapter__verse; keep it as the link
  // between the two languages and every personal record.
  function recordKey(book, chapter, verse) {
    return paraId(book, chapter, verse) ? String(book) + '__' + Number(chapter) + '__' + Number(verse) : '';
  }
  function keyToParaId(key) {
    var p = String(key || '').split('__');
    if (p.length < 3) return '';
    return paraId(p.slice(0, -2).join('__'), p[p.length - 2], p[p.length - 1]);
  }
  function normalizeTags(input) {
    var list = Array.isArray(input) ? input : String(input || '').split(/[,#\n]/);
    var seen = {}, out = [];
    list.forEach(function (t) {
      t = String(t || '').trim().replace(/\s+/g, ' ').slice(0, 40);
      if (t && !seen[t.toLowerCase()]) { seen[t.toLowerCase()] = 1; out.push(t); }
    });
    return out.slice(0, 12);
  }
  function storage() {
    try { return root.localStorage || (typeof localStorage !== 'undefined' ? localStorage : null); } catch (e) { return null; }
  }
  function readJSON(key, fallback) {
    var s = storage(); if (!s) return fallback;
    try { var v = JSON.parse(s.getItem(key) || 'null'); return v && typeof v === 'object' ? v : fallback; }
    catch (e) { return fallback; }
  }
  function writeJSON(key, value) {
    var s = storage(); if (!s) return false;
    try { s.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }
  function allMeta() { return readJSON(META_KEY, {}); }
  function getMeta(key) {
    var m = allMeta()[key] || {};
    return { tags: normalizeTags(m.tags || []), notebook: String(m.notebook || '').slice(0, 60) };
  }
  function setMeta(key, tags, notebook) {
    if (!key) return false;
    var all = allMeta(), clean = { tags: normalizeTags(tags), notebook: String(notebook || '').trim().slice(0, 60) };
    if (!clean.tags.length && !clean.notebook) delete all[key]; else all[key] = clean;
    return writeJSON(META_KEY, all);
  }
  function prefs() {
    var p = readJSON(PREF_KEY, {});
    return { showPara: !!p.showPara, bold: !!p.bold, large: !!p.large };
  }
  function setPref(name, value) {
    var p = prefs(); if (!(name in p)) return false;
    p[name] = !!value; return writeJSON(PREF_KEY, p);
  }
  function color(c) {
    return typeof c === 'string' && /^(y|g|b|p|o|r|pu|cy|lm|sk)$/.test(c) ? c : '';
  }
  // Collect every personal record against its paragraph ID.
  function collectRecords(state, meta) {
    state = state || {}; meta = meta || allMeta();
    var byKey = {};
    function slot(key) {
      if (!key) return null;
      if (!byKey[key]) byKey[key] = { key: key, paraId: keyToParaId(key), bookmark: false, highlight: '', note: '', tags: [], notebook: '' };
      return byKey[key];
    }
    function reference(record) {
      var id = parseParaId(keyToParaId(record.k));
      if (!id) return '';
      var name = record.bname || record.bid || id.book;
      if (String(name).includes('undefined')) name = id.book;
      return name + ' ' + id.chapter + ':' + id.verse;
    }
    (state.bm || []).forEach(function (b) { var r = slot(b && b.k); if (r) { r.bookmark = true; r.ref = reference(b); } });
    Object.keys(state.hl || {}).forEach(function (k) { var r = slot(k); if (r) r.highlight = String(state.hl[k] || ''); });
    Object.keys(state.phl || {}).forEach(function (k) {
      var r = slot(k); if (r) r.partial = state.phl[k];
    });
    Object.keys(state.nt || {}).forEach(function (k) {
      var r = slot(k), n = state.nt[k] || {};
      if (r) { r.noteColor = color(n.c); r.note = String(n.text || ''); if (!r.ref) r.ref = reference({ k: k, bname: n.bname, bid: n.bid }); }
    });
    Object.keys(meta || {}).forEach(function (k) {
      var r = slot(k); if (!r) return;
      r.tags = normalizeTags((meta[k] || {}).tags || []);
      r.notebook = String((meta[k] || {}).notebook || '');
    });
    return Object.keys(byKey).sort().map(function (k) { return byKey[k]; });
  }
  function filterRecords(records, query, notebook) {
    var q = String(query || '').trim().toLowerCase(), nb = String(notebook || '').trim();
    return (records || []).filter(function (r) {
      if (nb && r.notebook !== nb) return false;
      if (!q) return true;
      return [r.paraId, r.ref, r.note, r.notebook].concat(r.tags || []).join(' ').toLowerCase().indexOf(q) >= 0;
    });
  }
  function notebooks(records) {
    var seen = {}, out = [];
    (records || []).forEach(function (r) { if (r.notebook && !seen[r.notebook]) { seen[r.notebook] = 1; out.push(r.notebook); } });
    return out.sort();
  }
  function exportJSON(state, meta) {
    return JSON.stringify({ format: 'lds-multi-scriptures-study-records', version: 1, exportedAt: new Date().toISOString(), reading: state.reading || {}, records: collectRecords(state, meta) }, null, 2);
  }

  // Import an exported JSON file by merging it into existing records.
  // Existing bookmarks, highlights, notes and notebooks are never replaced;
  // tags are combined. Invalid records are skipped and counted.
  function importJSON(state, meta, payload) {
    var data = payload;
    if (typeof payload === 'string') {
      try { data = JSON.parse(payload); } catch (e) { return null; }
    }
    if (!data || data.format !== 'lds-multi-scriptures-study-records' ||
        data.version !== 1 || !Array.isArray(data.records) || data.records.length > 10000) return null;
    var nextState = JSON.parse(JSON.stringify(state || {}));
    var nextMeta = JSON.parse(JSON.stringify(meta || {}));
    nextState.bm = Array.isArray(nextState.bm) ? nextState.bm : [];
    nextState.hl = nextState.hl && typeof nextState.hl === 'object' ? nextState.hl : {};
    nextState.nt = nextState.nt && typeof nextState.nt === 'object' ? nextState.nt : {};
    nextState.phl = nextState.phl || {};
    var imported = 0, skipped = 0;
    nextState.reading = nextState.reading || {};
    Object.entries(data.reading || {}).slice(0,50000).forEach(function(entry) {
      var k=entry[0], r=entry[1];
      if(!r || !/^[a-z0-9/-]{1,48}$/.test(r.bid) || !/^[a-z0-9-]{1,24}$/.test(r.sid) ||
        !Number.isSafeInteger(r.ts) || r.ts<=0 || r.ts>Date.now()+86400000 ||
        !Number.isInteger(r.ch)||r.ch<1||r.ch>200||!Number.isInteger(r.vn)||r.vn<1||r.vn>300||
        !/^\d{4}-\d\d-\d\d$/.test(k.split('|')[0]) || k!==k.split('|')[0]+'|'+r.sid+'|'+r.bid+'|'+r.ch)return;
      if(!nextState.reading[k] || r.ts>nextState.reading[k].ts){
        nextState.reading[k]={sid:r.sid,bid:r.bid,ch:r.ch,vn:r.vn,ts:r.ts};imported++;
      }
    });
    data.records.forEach(function (r) {
      if (!r || typeof r !== 'object') { skipped++; return; }
      var parsed = parseParaId(r.paraId || keyToParaId(r.key));
      if (!parsed) { skipped++; return; }
      var key = recordKey(parsed.book, parsed.chapter, parsed.verse);
      var changed = false;
      if (r.bookmark && !nextState.bm.some(function (b) { return b && b.k === key; })) {
        nextState.bm.push({ k: key, bid: parsed.book, ch: parsed.chapter, vn: parsed.verse,
          bname: String(r.ref || '').replace(/\s+\d+:\d+$/, '').slice(0, 80), ts: Date.now() });
        changed = true;
      }
      if (color(r.highlight) && !nextState.hl[key]) {
        nextState.hl[key] = String(r.highlight).slice(0, 20); changed = true;
      }
      if (r.partial && typeof r.partial === 'object') {
        var partial = nextState.phl[key] || { l1: {}, l2: {} };
        ['l1', 'l2'].forEach(function (side) {
          var map = r.partial[side];
          if (!map || typeof map !== 'object') return;
          partial[side] = partial[side] || {};
          Object.keys(map).forEach(function (idx) {
            if (!/^\d{1,6}$/.test(idx) || !color(map[idx]) || partial[side][idx]) return;
            partial[side][idx] = map[idx];
            nextState.phl[key] = partial;
            changed = true;
          });
        });
      }
      if (r.note && !nextState.nt[key]) {
        nextState.nt[key] = { text: String(r.note).slice(0, 10000), c: color(r.noteColor) || 'y', bid: parsed.book,
          ch: parsed.chapter, vn: parsed.verse,
          bname: String(r.ref || '').replace(/\s+\d+:\d+$/, '').slice(0, 80), ts: Date.now() };
        changed = true;
      }
      var oldMeta = nextMeta[key] || { tags: [], notebook: '' };
      var tags = normalizeTags((oldMeta.tags || []).concat(r.tags || []));
      var notebook = String(oldMeta.notebook || r.notebook || '').trim().slice(0, 60);
      if (tags.join('\n') !== normalizeTags(oldMeta.tags || []).join('\n') || notebook !== String(oldMeta.notebook || '')) changed = true;
      if (tags.length || notebook) nextMeta[key] = { tags: tags, notebook: notebook };
      if (changed) imported++; else skipped++;
    });
    return { state: nextState, meta: nextMeta, imported: imported, skipped: skipped };
  }

  function persistRecords(storage, state, result) {
    var fields = ['bm', 'hl', 'nt', 'phl', 'reading'];
    var undo = [];
    try {
      fields.map(function (k) { return ['lds_' + k, result.state[k]]; })
        .concat([[META_KEY, result.meta]]).forEach(function (entry) {
          var key = entry[0], previous = storage.getItem(key);
          storage.setItem(key, JSON.stringify(entry[1]));
          undo.push([key, previous]);
        });
    } catch (error) {
      undo.reverse().forEach(function (entry) {
        try {
          if (entry[1] === null) storage.removeItem(entry[0]);
          else storage.setItem(entry[0], entry[1]);
        } catch (ignored) { /* Report failure to the reader below. */ }
      });
      return false;
    }
    fields.forEach(function (k) { state[k] = result.state[k]; });
    return true;
  }

  function exportText(state, meta) {
    return collectRecords(state, meta).map(function (r) {
      var lines = [(r.ref || r.paraId) + '  [' + r.paraId + ']'];
      if (r.bookmark) lines.push('북마크');
      if (r.highlight) lines.push('형광펜: ' + r.highlight);
      if (r.notebook) lines.push('공책: ' + r.notebook);
      if (r.tags.length) lines.push('태그: ' + r.tags.join(', '));
      if (r.note) lines.push(r.note);
      return lines.join('\n');
    }).join('\n\n');
  }
  function dayIndex(date, count) {
    if (!(count > 0)) return -1;
    var d = date instanceof Date ? date : new Date(date || Date.now());
    var days = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    return ((days % count) + count) % count;
  }
  function todayEntry(entries, date) {
    if (!entries || !entries.length) return null;
    return entries[dayIndex(date, entries.length)];
  }

  var api = {
    paraId: paraId, parseParaId: parseParaId, recordKey: recordKey, keyToParaId: keyToParaId,
    normalizeTags: normalizeTags, getMeta: getMeta, setMeta: setMeta, allMeta: allMeta,
    prefs: prefs, setPref: setPref, collectRecords: collectRecords, filterRecords: filterRecords,
    notebooks: notebooks, exportJSON: exportJSON, exportText: exportText, importJSON: importJSON, persistRecords: persistRecords,
    dayIndex: dayIndex, todayEntry: todayEntry, META_KEY: META_KEY, PREF_KEY: PREF_KEY
  };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  root.ScriptureP0 = api;

  /* ---------- browser UI ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function kor() { return !root.S || !S.st || S.st.ui !== 'eng'; }
  function L(k, e) { return kor() ? k : e; }
  function download(name, text, type) {
    if (root.Android && root.location.protocol === 'file:') {
      if (root.prompt(name, text) !== 'started') root.alert(L('저장 창을 열 수 없습니다.', 'Cannot open file picker.'));
      return;
    }
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain;charset=utf-8' }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  root.p0Export = function (kind) {
    if (kind === 'json') download('study-records.json', exportJSON(root.S), 'application/json');
    else download('study-records.txt', exportText(root.S));
  };

  root.p0Import = function (input) {
    var file = input && input.files && input.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { root.alert(L('파일이 너무 큽니다.', 'The file is too large.')); input.value = ''; return; }
    var reader = new FileReader();
    reader.onerror = function () {
      input.value = '';
      root.alert(L('파일을 읽지 못했습니다.', 'Cannot read file.'));
    };
    reader.onload = function () {
      var result = importJSON(root.S, allMeta(), String(reader.result || ''));
      input.value = '';
      if (!result) { root.alert(L('공부 기록 JSON 파일이 아닙니다.', 'This is not a study-records JSON file.')); return; }
      if (!root.confirm(L('기존 기록을 지우지 않고 가져온 기록을 합칠까요?', 'Merge the imported records without deleting existing records?'))) return;
      var saved = persistRecords(root.localStorage, root.S, result);
      if(root.S.nav!=='settings') renderStudyScreen();
      root.alert(saved
        ? L('가져오기 완료: ', 'Import complete: ') + result.imported + L('개 합침, ', ' merged, ') + result.skipped + L('개 건너뜀', ' skipped')
        : L('저장에 실패했습니다. 기존 기록을 확인하세요.', 'Save failed. Check your existing records.'));
    };
    reader.readAsText(file);
  };
  root.p0TogglePref = function (name) {
    setPref(name, !prefs()[name]); applyPrefs(); renderStudyScreen();
  };
  function applyPrefs() {
    var p = prefs(), vc = document.getElementById('vc');
    document.body.classList.toggle('p0-bold', p.bold);
    document.body.classList.toggle('p0-large', p.large);
    if (vc) vc.querySelectorAll('.p0-para-no').forEach(function (e) { e.style.display = p.showPara ? '' : 'none'; });
  }
  function annotateVerses() {
    if (!root.S || !S.book) return;
    document.querySelectorAll('#vc .vi[id^="v"]').forEach(function (el) {
      var verse = Number(String(el.id).slice(1));
      var id = paraId(S.book.id, S.ch, verse);
      if (!id || el.dataset.paraId === id) return;
      el.dataset.paraId = id;
      el.setAttribute('aria-label', (el.getAttribute('aria-label') || '') + ' ' + id);
      var badge = document.createElement('span');
      badge.className = 'p0-para-no'; badge.textContent = id;
      badge.style.cssText = 'font-size:10px;opacity:.55;margin-left:6px;white-space:nowrap';
      badge.style.display = prefs().showPara ? '' : 'none';
      var texts = el.querySelector('.vtexts') || el;
      texts.appendChild(badge);
    });
    applyPrefs();
  }
  function todayRef() {
    var dm = root.DoctrinalMastery;
    var entry = dm && todayEntry(dm.entries, new Date());
    return entry || null;
  }
  function bookName(id) {
    var found = '';
    (root.SCRIPTURE_SECTIONS || []).forEach(function (sec) {
      (sec.books || []).forEach(function (b) { if (b.id === id) found = kor() ? (b.name_kor || id) : (b.name_eng || id); });
    });
    return found || id;
  }
  root.p0OpenToday = function () {
    var e = todayRef(); if (!e) return;
    var sec = null, book = null;
    (root.SCRIPTURE_SECTIONS || []).forEach(function (s) {
      (s.books || []).forEach(function (b) { if (b.id === e.book) { sec = s; book = b; } });
    });
    if (!book || !root.doLoadCD) return;
    S.sid = sec.id; S.book = book; S.ch = e.chapter;
    doLoadCD(e.book, e.chapter, function (v1, v2) {
      S.vs = { l1: v1, l2: v2 }; navTo('cv');
      setTimeout(function () { if (root.scrollToVerse) scrollToVerse(e.ranges[0][0], true); }, 300);
    });
  };
  root.p0ShareToday = function () {
    var e = todayRef(); if (!e) return;
    var text = L('오늘의 말씀', "Today's passage") + ': ' + bookName(e.book) + ' ' + e.chapter + ':' + e.ranges[0][0];
    if (navigator.share) navigator.share({ text: text }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text);
  };
  function homeCards() {
    var hero = document.querySelector('.home-hero');
    if (!hero || document.getElementById('p0-home-cards')) return;
    var e = todayRef(), recent = root.S && S.rc && S.rc[0];
    var html = '<div id="p0-home-cards" style="display:grid;gap:10px;margin:12px 16px">';
    if (recent) html += '<button class="q-item" style="text-align:left" onclick="openRC(\'' + esc(recent.k) + '\')"><div class="qi-txt"><div class="qi-title">▶ ' + L('이어 읽기', 'Continue reading') + '</div><div class="qi-sub">' + esc(recent.t || '') + '</div></div></button>';
    if (e) html += '<div class="q-item"><div class="qi-txt"><div class="qi-title">☀ ' + L('오늘의 말씀', "Today's passage") + '</div><div class="qi-sub">' + esc(bookName(e.book) + ' ' + e.chapter + ':' + e.ranges[0][0]) + ' · ' + L('제1·제2 언어로 함께 표시', 'Shown in first and second language') + '</div></div>' +
      '<button onclick="p0OpenToday()">' + L('읽기', 'Read') + '</button><button onclick="p0ShareToday()">' + L('공유', 'Share') + '</button></div>';
    html += '<button class="q-item" style="text-align:left" onclick="p0OpenStudy()"><div class="qi-txt"><div class="qi-title">🗂 ' + L('공부 기록 · 태그 · 공책', 'Study records · tags · notebooks') + '</div><div class="qi-sub">' + L('북마크·형광펜·노트를 문단 번호로 모아 보기', 'Bookmarks, highlights and notes by paragraph ID') + '</div></div></button></div>';
    hero.insertAdjacentHTML('afterend', html);
  }
  var studyQuery = '', studyNotebook = '';
  root.p0OpenStudy = function () { if (root.closeSidebar) closeSidebar(); renderStudyScreen(); };
  root.p0StudySearch = function (v) { studyQuery = v; renderStudyScreen(true); };
  root.p0StudyNotebook = function (v) { studyNotebook = v; renderStudyScreen(); };
  root.p0EditMeta = function (key) {
    var m = getMeta(key);
    var tags = root.prompt(L('태그를 쉼표로 나눠 입력하세요', 'Tags, separated by commas'), m.tags.join(', '));
    if (tags === null) return;
    var nb = root.prompt(L('공책 이름 (비우면 없음)', 'Notebook name (blank for none)'), m.notebook);
    if (nb === null) return;
    setMeta(key, tags, nb); renderStudyScreen();
  };
  function renderStudyScreen(keepFocus) {
    var sc = document.getElementById('screen'); if (!sc) return;
    var records = collectRecords(root.S), shown = filterRecords(records, studyQuery, studyNotebook), p = prefs();
    var html = '<div class="s-head"><span class="s-head-title">🗂 ' + L('공부 기록', 'Study records') + '</span></div>' +
      '<div style="padding:12px 16px;display:grid;gap:10px">' +
      '<input id="p0-q" type="search" value="' + esc(studyQuery) + '" placeholder="' + L('태그·공책·노트·문단 번호 검색', 'Search tags, notebooks, notes, paragraph ID') + '" oninput="p0StudySearch(this.value)">' +
      '<select onchange="p0StudyNotebook(this.value)"><option value="">' + L('모든 공책', 'All notebooks') + '</option>' +
      notebooks(records).map(function (n) { return '<option' + (n === studyNotebook ? ' selected' : '') + ' value="' + esc(n) + '">' + esc(n) + '</option>'; }).join('') + '</select>' +
      '<div><button onclick="p0Export(\'json\')">JSON ' + L('내보내기', 'export') + '</button> <button onclick="p0Export(\'txt\')">TXT ' + L('내보내기', 'export') + '</button> ' +
      '<label><button type="button" onclick="document.getElementById(\'p0-import\').click()">JSON ' + L('가져오기', 'import') + '</button>' +
      '<input id="p0-import" type="file" accept="application/json,.json" style="display:none" onchange="p0Import(this)"></label></div>' +
      '<div>' + L('읽기 도움', 'Reading aids') + ': ' +
      '<button onclick="p0TogglePref(\'showPara\')">' + (p.showPara ? '✓ ' : '') + L('문단 번호', 'Paragraph numbers') + '</button> ' +
      '<button onclick="p0TogglePref(\'bold\')">' + (p.bold ? '✓ ' : '') + L('굵은 글씨', 'Bold text') + '</button> ' +
      '<button onclick="p0TogglePref(\'large\')">' + (p.large ? '✓ ' : '') + L('큰 글씨', 'Large text') + '</button></div>' +
      '<p style="font-size:12px;opacity:.75">' + L('기록은 이 기기에만 저장됩니다. 언어를 바꿔도 문단 번호가 같아 기록이 유지됩니다.', 'Records stay on this device. Paragraph IDs keep them linked across languages.') + '</p></div>';
    if (!shown.length) html += '<div class="empty"><div class="empty-txt">' + L('아직 기록이 없습니다. 절을 눌러 북마크·형광펜·노트를 남겨 보세요.', 'No records yet. Tap a verse to add a bookmark, highlight or note.') + '</div></div>';
    shown.forEach(function (r) {
      html += '<div class="bnh-item"><div style="flex:1"><div class="bnh-ref">' + esc(r.ref || r.paraId) + ' <small>[' + esc(r.paraId) + ']</small></div>' +
        (r.note ? '<div class="bnh-note">' + esc(r.note) + '</div>' : '') +
        '<div style="font-size:12px;opacity:.8">' + [r.bookmark ? '🔖' : '', r.highlight ? '🎨' : '', r.notebook ? '📓 ' + esc(r.notebook) : '', r.tags.map(function (t) { return '#' + esc(t); }).join(' ')].filter(Boolean).join(' · ') + '</div></div>' +
        '<button onclick="p0EditMeta(\'' + esc(r.key) + '\')">' + L('태그·공책', 'Tags · notebook') + '</button></div>';
    });
    sc.innerHTML = html;
    if (keepFocus) { var q = document.getElementById('p0-q'); if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }
  }
  function style() {
    if (document.getElementById('p0-style')) return;
    var s = document.createElement('style'); s.id = 'p0-style';
    s.textContent = 'body.p0-bold #vc .vt1,body.p0-bold #vc .vt2{font-weight:700}body.p0-large #vc .vt1{font-size:22px!important}body.p0-large #vc .vt2{font-size:20px!important}';
    document.head.appendChild(s);
  }
  /* 읽기 도움(큰 글씨·굵게·문단 번호)을 끄던 화면이 메뉴에서 빠졌다. 켜 둔 채로 남아
     글자 크기 설정을 막지 않게, 한 번만 큰 글씨를 일반 글자 크기로 옮기고 끈다. */
  function retirePrefs() {
    var done = PREF_KEY + '_retired', p = prefs();
    if (!root.S || !S.st || readJSON(done, false) || !writeJSON(done, true)) return;
    if (p.large) { S.st.fs = Math.max(S.st.fs || 16, 22); savST(); }
    if (p.large || p.bold || p.showPara) writeJSON(PREF_KEY, {});
  }
  function refresh() { style(); annotateVerses(); }
  function start() { retirePrefs(); refresh(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  if (root.MutationObserver) {
    var timer = null;
    new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(refresh, 60); })
      .observe(document.documentElement, { childList: true, subtree: true });
  }
})(typeof window === 'object' ? window : this);
