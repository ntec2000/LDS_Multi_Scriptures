/* KnoWhy·Evidence 문단별 번역 (번역 규칙 적용)
   - 성구 인용(scripture)은 기계 번역하지 않는다. 공식 한국어 본문(officialKo)만 그대로 쓴다.
     공식 본문이 없으면 비워 두고 needsOfficialKo로 표시한다. 인용을 지어내지 않는다.
   - 원문 문단 순서·표 구조·그림 출처·각주는 그대로 보존한다.
   - 그림 속 글자는 번역하지 않고 설명(alt·caption)만 번역한다.
   - 이미 번역된 문단은 다시 번역하지 않는다. 자동 번역 결과는 draft·참고용이다. */
(function (root) {
  'use strict';
  var Rules = root.TranslationRules || null;
  if (!Rules && typeof require === 'function') {
    try { Rules = require('./translation-rules.js'); } catch (e) { Rules = null; }
  }
  function applyRules(korean) {
    return Rules ? Rules.applyTerminology(korean) : String(korean || '').trim();
  }
  function fields(a) {
    var out = [];
    function add(o, en, ko, path) {
      if (o[en] && !String(o[ko] || '').trim()) out.push({ o: o, en: en, ko: ko, path: path });
    }
    add(a, 'title', 'titleKo', 'titleKo');
    (a.blocks || []).forEach(function (b, i) {
      var path = 'blocks.' + i;
      if (b.type === 'scripture') return;
      if (b.type === 'image') {
        add(b, 'altEn', 'altKo', path + '.altKo');
        add(b, 'captionEn', 'captionKo', path + '.captionKo');
      } else {
        add(b, 'en', 'ko', path + '.ko');
        if (b.type === 'table') (b.rows || []).forEach(function (row, r) {
          row.forEach(function (cell, c) { add(cell, 'en', 'ko', path + '.rows.' + r + '.' + c + '.ko'); });
        });
      }
    });
    return out;
  }
  function needsOfficialQuote(a) {
    return (a.blocks || []).some(function (b) {
      return b.type === 'scripture' && !String(b.ko || '').trim() && !b.officialKo;
    });
  }
  function chunks(text, max) {
    max = max || 3000;
    var result = [], rest = text;
    while (rest.length > max) {
      var at = rest.lastIndexOf(' ', max);
      if (at < max / 2) at = max;
      if (at > 0 && /[\uD800-\uDBFF]/.test(rest[at - 1])) at--;
      result.push(rest.slice(0, at));
      rest = rest.slice(at);
    }
    if (rest) result.push(rest);
    return result;
  }
  async function article(source, translate, progress) {
    progress = progress || function () {};
    var a = structuredClone(source);
    var issues = [];
    (a.blocks || []).forEach(function (b, i) {
      if (b.type !== 'scripture') return;
      if (b.officialKo) {
        if (b.ko !== b.officialKo) {
          b.ko = b.officialKo;
          progress({ done: 0, total: 0, path: 'blocks.' + i + '.ko', value: b.ko });
        }
        delete b.needsOfficialKo;
      } else if (!String(b.ko || '').trim()) {
        b.needsOfficialKo = true;
        issues.push('blocks.' + i + ': 공식 한국어 본문이 필요합니다.');
      }
    });
    var work = fields(a), done = 0;
    progress({ done: done, total: work.length });
    for (var n = 0; n < work.length; n++) {
      var f = work[n], results = [], parts = chunks(f.o[f.en]);
      for (var p = 0; p < parts.length; p++) {
        var exact = Rules ? Rules.exactTerm(parts[p]) : null;
        var text = exact || await translate(parts[p]);
        if (typeof text !== 'string' || !text.trim()) throw Error('번역 결과가 비어 있습니다. 다시 시도해 주세요.');
        results.push(text);
      }
      f.o[f.ko] = applyRules(results.join(' '));
      progress({ done: ++done, total: work.length, path: f.path, value: f.o[f.ko] });
    }
    if (work.length) {
      a.status = 'draft';
      a.translationEngine = 'ML Kit on-device';
      a.translationPurpose = 'reference-only';
      a.translatedAt = new Date().toISOString();
    }
    if (Rules && (work.length || issues.length)) {
      a.translationRules = Rules.RULES_ID;
      a.translationGuideline = Rules.GUIDELINE_URL;
      Rules.validateArticle(a).forEach(function (issue) {
        if (issues.indexOf(issue) < 0) issues.push(issue);
      });
    }
    if (issues.length) a.translationIssues = issues;
    else delete a.translationIssues;
    return a;
  }
  var api = {
    needsTranslation: function (a) { return fields(a).length > 0; },
    needsOfficialQuote: needsOfficialQuote,
    fields: fields, chunks: chunks, article: article
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ArticleTranslation = api;
})(globalThis);
