/* 교회 자료 한국어 번역 규칙 (Reader 3.3.7)
   기준 문서: https://claude.ai/artifact/NBXgLGjyFP5vatjJ1ZzHVG#e9124b33-0f52
   핵심 원칙
   1. 성구 인용은 직접 번역하지 않는다. 교회 공식 한국어 경전 본문을 그대로 쓴다.
      공식 본문이 없으면 지어내지 않고 "공식 본문 필요"로 표시한다.
   2. 경전 이름·인물·지명과 고정 용어는 공식 한국어 표기를 따른다.
   3. Scripture Central KnoWhy·Evidence만 이 규칙으로 문단별 번역해 저장하고,
      한 번 번역한 문단은 다시 번역하지 않는다. 원문이 바뀌면 옛 번역을 붙이지 않는다.
   4. 그 밖의 교회 자료는 교회가 이미 번역한 제1·제2 언어 페이지를 가져와
      문단별로 함께 표시한다. 공식 자료를 기계 번역으로 대신하지 않는다.
   5. 자동 번역은 draft(참고용)이며, 사람 검수 후에만 reviewed가 된다. */
(function (root) {
  'use strict';
  var GUIDELINE_URL = 'https://claude.ai/artifact/NBXgLGjyFP5vatjJ1ZzHVG#e9124b33-0f52';
  var RULES_ID = 'church-korean-translation-rules-2026-12-27';

  /* 고정 용어: 영어 원어 -> 공식 한국어 표기 (전체 용어 입력 시 그대로 사용) */
  var GLOSSARY = {
    'prophet': '선지자',
    'holy of holies': '지성소',
    'endowment': '엔다우먼트',
    'still small voice': '세미한 소리',
    'facsimile': '사본',
    'bce': '주전',
    'relief society': '상호부조회',
    'book of mormon': '몰몬경',
    'doctrine and covenants': '교리와 성약',
    'pearl of great price': '값진 진주',
    'sermon on the mount': '산상 수훈',
    'kolob': '콜롭',
    'bountiful': '풍요',
    'abstract': '개요',
    'conclusion': '결론'
  };
  /* 기계 번역이 자주 틀리는 표기 -> 공식 표기. 문맥이 분명한 것만 고친다. */
  var VARIANTS = [
    [/몰몬서와/g, '몰몬경과'], [/몰몬서를/g, '몰몬경을'], [/몰몬서/g, '몰몬경'],
    [/교리와 성약서/g, '교리와 성약'],
    [/값진 진주서/g, '값진 진주'],
    [/상호 부조회/g, '상호부조회'],
    [/세미한 음성/g, '세미한 소리'],
    [/지극히 거룩한 곳/g, '지성소'],
    [/인다우먼트/g, '엔다우먼트'],
    [/산상수훈/g, '산상 수훈']
  ];

  function exactTerm(text) {
    var key = String(text || '').trim().toLowerCase().replace(/\s+/g, ' ');
    return GLOSSARY[key] || null;
  }
  /* 한국어 표기 규칙: 괄호 안에는 공백을 두지 않고, 괄호 밖에는 공백을 둔다.
     마침표·쉼표 앞에는 공백을 두지 않는다. */
  function normalizeKorean(text) {
    return String(text || '')
      .replace(/\(\s+/g, '(').replace(/\s+\)/g, ')')
      .replace(/([가-힣0-9])\(/g, '$1 (')
      .replace(/\s+([.,])/g, '$1')
      .replace(/[ \t]{2,}/g, ' ')
      .trim();
  }
  function applyTerminology(korean) {
    var out = String(korean || '');
    VARIANTS.forEach(function (pair) { out = out.replace(pair[0], pair[1]); });
    return normalizeKorean(out);
  }
  /* 이름 표기: 한글 (English). 조사는 한글 이름에 바로 붙인다. */
  function formatName(korean, english, particle) {
    var ko = String(korean || '').trim(), en = String(english || '').trim();
    if (!ko) return en;
    if (!en) return ko + (particle || '');
    return ko + (particle || '') + ' (' + en + ')';
  }
  /* 제목: KnoWhy/Evidence 번호는 유지하고, 영어 제목 아래 한국어 번역을 괄호로 둔다.
     제목에 콜론이 있으면 부제만 번역된 것으로 본다. 날짜와 세로줄은 제목에서 뺀다. */
  function cleanTitle(title) {
    return String(title || '').split('|')[0].replace(/\s+\d{4}-\d{2}-\d{2}\s*$/, '').trim();
  }
  function formatTitle(series, number, titleEn, titleKo) {
    var label = series === 'evidence' ? 'Evidence' : 'KnoWhy';
    var en = cleanTitle(titleEn), ko = String(titleKo || '').trim();
    return {
      kicker: label + ' #' + number,
      english: en,
      koreanLine: ko ? '(' + ko + ')' : '',
      subtitleOnly: en.indexOf(':') >= 0 && ko.indexOf(':') < 0
    };
  }
  /* 소제목: ✅한글 (English). 영어 소제목 앞의 The는 뺀다.
     Abstract·Conclusion은 개요·결론으로 고정한다. */
  function formatHeading(headingEn, headingKo) {
    var en = cleanTitle(headingEn).replace(/^The\s+/i, '');
    var ko = String(headingKo || '').trim() || exactTerm(en) || '';
    if (!ko) return en;
    return '✅' + ko + ' (' + en + ')';
  }
  /* 성구 출처: 시편과 교리와 성약은 편, 그 밖의 책은 장·절. 범위는 하이픈이 아니라 에서. */
  function formatReference(bookKo, chapter, verse, verseEnd, bookId) {
    var unit = (bookId === 'ps' || bookId === 'dc' || bookKo === '시편' || bookKo === '교리와 성약') ? '편' : '장';
    var out = String(bookKo || '').trim() + ' ' + chapter + unit;
    if (verse) {
      out += ' ' + verse + '절';
      if (verseEnd && Number(verseEnd) > Number(verse)) out += '에서 ' + verseEnd + '절';
    }
    return out;
  }
  function isScriptureBlock(block) { return !!block && block.type === 'scripture'; }
  /* 자료 종류별 번역 정책. 교회 공식 자료는 기계 번역하지 않는다. */
  function policyFor(sourceKind) {
    if (sourceKind === 'church-official') {
      return { machineTranslate: false, useOfficialTranslation: true, store: false,
        note: '교회가 이미 번역한 제1·제2 언어 페이지를 가져와 문단별로 표시합니다.' };
    }
    if (sourceKind === 'scripture-central') {
      return { machineTranslate: true, useOfficialTranslation: false, store: true,
        note: '번역 규칙에 따라 문단별로 번역해 저장하고, 저장된 번역은 다시 번역하지 않습니다.' };
    }
    return { machineTranslate: false, useOfficialTranslation: false, store: false,
      note: '사용 범위를 확인한 자료만 번역합니다.' };
  }
  function sourceKindOf(article) {
    if (article && (article.series === 'knowhy' || article.series === 'evidence')) return 'scripture-central';
    return 'other';
  }
  /* 제1·제2 언어 표시 순서. KnoWhy·Evidence 번역은 한국어이므로
     설정 언어가 한국어·영어가 아니면 한국어·영어로 대신한다. */
  function displayOrder(first, second) {
    var pair = [];
    [first, second].forEach(function (code) {
      if (!code) return;
      var use = (code === 'kor' || code === 'eng') ? code : (pair.indexOf('kor') >= 0 ? 'eng' : 'kor');
      if (pair.indexOf(use) < 0) pair.push(use);
    });
    return pair.length ? pair : ['kor', 'eng'];
  }
  /* 번역 검수 점검: 지어낸 인용, 검수 표시 오용, 누락을 찾는다. 고치지는 않는다. */
  function validateArticle(article) {
    var issues = [];
    if (!article) return ['자료가 없습니다.'];
    (article.blocks || []).forEach(function (b, i) {
      var where = 'blocks.' + i;
      if (isScriptureBlock(b)) {
        if (b.ko && b.officialKo && b.ko !== b.officialKo) issues.push(where + ': 성구 인용이 공식 한국어 본문과 다릅니다.');
        if (b.ko && !b.officialKo) issues.push(where + ': 공식 한국어 본문 없이 인용이 번역돼 있습니다.');
        if (!b.ko && !b.officialKo) issues.push(where + ': 공식 한국어 본문이 필요합니다.');
      }
      if (article.status === 'reviewed' && b.type !== 'image' && b.en && !String(b.ko || '').trim() && !isScriptureBlock(b)) {
        issues.push(where + ': 검수 완료로 표시됐지만 한국어 번역이 없습니다.');
      }
    });
    if (article.status === 'reviewed' && !article.reviewer && !article.reviewedAt) {
      issues.push('검수 완료 자료에는 검수자 또는 검수일이 필요합니다.');
    }
    return issues;
  }

  var api = {
    GUIDELINE_URL: GUIDELINE_URL, RULES_ID: RULES_ID,
    GLOSSARY: GLOSSARY, exactTerm: exactTerm,
    normalizeKorean: normalizeKorean, applyTerminology: applyTerminology,
    formatName: formatName, formatTitle: formatTitle, formatHeading: formatHeading,
    formatReference: formatReference, isScriptureBlock: isScriptureBlock,
    policyFor: policyFor, sourceKindOf: sourceKindOf,
    displayOrder: displayOrder, validateArticle: validateArticle
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.TranslationRules = api;
})(globalThis);
