/* 번역·저장 방식 (Reader 3.3.7, 번역 규칙 적용)
   원칙:
   1. 교회 공식 번역이 있는 자료는 각 언어 페이지를 가져와 문단별로 함께 표시한다. (v320.js)
   2. Scripture Central KnoWhy·Evidence만 번역 규칙에 따라 기기에서 번역해 표시한다.
   교회 공식 자료는 기계 번역하지 않고 이미 번역된 제1·제2 언어 페이지를 쓴다.
   3. 한 번 번역한 문단은 기기에 저장하고, 다음에는 저장된 번역을 그대로 쓴다. 다시 번역하지 않는다.
   번역 엔진: Android 앱의 기기 번역(ML Kit, StudyDevice) 우선, 없으면 브라우저 내장 번역(Translator).
   번역기가 없으면 원문만 보여 주고 그 사실을 알린다. 번역을 지어내지 않는다.
   저장 형식: localStorage 'lds-translate-store-v1' = { 키: {t:번역문, from, to, at, engine, reviewed} }
   키는 원문 해시라 같은 문단은 어느 글에서든 재사용된다. 내보내기/가져오기로
   검수한 번역을 GitHub 자료 파일로 옮겨 다른 기기와 나눌 수 있다. */
(function () {
  'use strict';
  var KEY = 'lds-translate-store-v1';
  var MAX = 4000; // 문단 수 상한. 넘으면 오래된 것부터 지운다.
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function save(store) {
    var keys = Object.keys(store);
    if (keys.length > MAX) {
      keys.sort(function (a, b) { return (store[a].at || 0) - (store[b].at || 0); });
      keys.slice(0, keys.length - MAX).forEach(function (k) { delete store[k]; });
    }
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* 저장 공간 부족이면 이번 표시만 사용 */ }
  }
  function hash(text) {
    var h1 = 0x811c9dc5, h2 = 0x01000193;
    for (var i = 0; i < text.length; i++) {
      h1 = Math.imul(h1 ^ text.charCodeAt(i), 0x01000193) >>> 0;
      h2 = Math.imul(h2 + text.charCodeAt(i), 31) >>> 0;
    }
    return h1.toString(36) + '-' + h2.toString(36) + '-' + text.length;
  }
  function norm(text) { return String(text || '').replace(/\s+/g, ' ').trim(); }
  function cacheKey(text, from, to) { return from + '>' + to + ':' + hash(norm(text)); }
  var BCP = { kor: 'ko', eng: 'en', jpn: 'ja', zhs: 'zh-Hans', zho: 'zh-Hant', spa: 'es', por: 'pt', fra: 'fr', deu: 'de', rus: 'ru' };
  function engineName() {
    if (window.StudyDevice && StudyDevice.available) return 'device-mlkit';
    if (window.Translator) return 'browser-translator';
    return null;
  }
  async function runEngine(text, from, to) {
    if (window.StudyDevice && StudyDevice.available) {
      // 기기 번역은 영어→한국어 모델이다. 그 방향일 때만 쓴다.
      if (from === 'eng' && to === 'kor') {
        if (!StudyDevice.ready) await StudyDevice.prepare();
        return StudyDevice.translate(text);
      }
      throw Error('unsupported-direction');
    }
    if (window.Translator) {
      var t = await Translator.create({ sourceLanguage: BCP[from] || from, targetLanguage: BCP[to] || to });
      return t.translate(text);
    }
    throw Error('no-translator');
  }
  /* 문단 배열을 번역한다. 저장된 번역은 다시 번역하지 않는다.
     반환: [{text, translated, cached}] — translated=false면 원문 그대로다. */
  async function translateParagraphs(texts, from, to, options) {
    // 교회 공식 자료는 기계 번역 금지: 원문 그대로 돌려준다.
    if (options && options.sourceKind === 'church-official') {
      return texts.map(function (t) { return { text: t, translated: false, cached: false, officialOnly: true }; });
    }
    var store = load(), dirty = false, out = [];
    for (var i = 0; i < texts.length; i++) {
      var src = norm(texts[i]);
      if (!src || from === to) { out.push({ text: texts[i], translated: false, cached: false }); continue; }
      var k = cacheKey(src, from, to), hit = store[k];
      if (hit && hit.t) { out.push({ text: hit.t, translated: true, cached: true }); continue; }
      try {
        var exact = (to === 'kor' && window.TranslationRules) ? TranslationRules.exactTerm(src) : null;
        var t = norm(exact || await runEngine(src, from, to));
        if (to === 'kor' && window.TranslationRules) t = TranslationRules.applyTerminology(t);
        if (!t) throw Error('empty');
        store[k] = { t: t, from: from, to: to, at: Date.now(), engine: engineName(), reviewed: false };
        dirty = true;
        out.push({ text: t, translated: true, cached: false });
      } catch (e) {
        out.push({ text: texts[i], translated: false, cached: false });
      }
    }
    if (dirty) save(store);
    return out;
  }
  window.LDSTranslateStore = {
    available: function () { return !!engineName(); },
    engine: engineName,
    translateParagraphs: translateParagraphs,
    count: function () { return Object.keys(load()).length; },
    clear: function () { try { localStorage.removeItem(KEY); } catch (e) {} },
    exportJson: function () { return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), entries: load() }, null, 1); },
    importJson: function (json) {
      var data = JSON.parse(json), entries = data.entries || data, store = load(), added = 0;
      Object.keys(entries).forEach(function (k) {
        if (entries[k] && entries[k].t && !store[k]) { store[k] = entries[k]; added++; }
      });
      save(store);
      return added;
    },
    _hash: hash, _cacheKey: cacheKey
  };
})();
