/* KnoWhy·Evidence 수집→번역(draft)→검수(reviewed)→저장·재사용 파이프라인
 * (Reader 3.3.13, 2026-12-28) — docs/knowy-evidence-pipeline.md 참조.
 *
 * 실제 글 수집·번역은 사용 범위(허가) 확인 전이라 하지 않는다. 이 모듈은
 * 자료 파일이 들어올 때 쓸 스키마 검증, 상태 전이, 원문 변경 감지만 제공한다.
 * 자료를 지어내지 않으며, 어떤 글 본문도 여기에 넣지 않는다.
 *
 * 규칙:
 * - 상태는 collected → draft → reviewed 순서로만 올린다. 되돌리기는
 *   원문이 바뀌었을 때 draft로 내리는 것만 허용한다(재검수 필요).
 * - 성구 인용 문단(quote:true)은 기계 번역하지 않는다. 공식 한국어 본문을
 *   넣고 officialKorean:true로 표시해야 하며, 없으면 검증 오류다.
 * - reviewed는 검수자(reviewer)와 검수일(reviewedAt)이 있어야 하고,
 *   모든 문단에 한국어 번역(또는 공식 인용 표시)이 있어야 한다.
 * - 원문 해시(sourceHash)로 변경을 감지한다. 바뀐 문단의 옛 번역은
 *   새 원문에 붙이지 않고 재번역 대상으로 표시한다.
 */
(function (root) {
  'use strict';
  var STATUSES = ['collected', 'draft', 'reviewed'];
  var KINDS = ['knowy', 'evidence'];
  var REF_RE = /^[a-z0-9-]+\.\d+\.\d+(-\d+)?$/;
  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  function norm(text) { return String(text == null ? '' : text).replace(/\s+/g, ' ').trim(); }
  function sourceHash(text) {
    var t = norm(text), h1 = 0x811c9dc5, h2 = 0x01000193;
    for (var i = 0; i < t.length; i++) {
      h1 = Math.imul(h1 ^ t.charCodeAt(i), 0x01000193) >>> 0;
      h2 = Math.imul(h2 + t.charCodeAt(i), 31) >>> 0;
    }
    return h1.toString(36) + '-' + h2.toString(36) + '-' + t.length;
  }
  function isDate(v) { return typeof v === 'string' && DATE_RE.test(v); }

  /* 자료 파일 한 개를 검증한다. 반환: {ok, errors:[{code, message}]}.
     오류 코드는 화면·테스트에서 그대로 쓸 수 있게 고정한다. */
  function validateArticle(article) {
    var errors = [];
    function err(code, message) { errors.push({ code: code, message: message }); }
    if (!article || typeof article !== 'object') {
      return { ok: false, errors: [{ code: 'not-object', message: '자료가 객체가 아닙니다.' }] };
    }
    if (!article.id) err('missing-id', 'id가 없습니다.');
    if (KINDS.indexOf(article.kind) < 0) err('bad-kind', 'kind는 knowy 또는 evidence여야 합니다.');
    if (!article.sourceUrl || !/^https:\/\//.test(article.sourceUrl))
      err('bad-source-url', 'sourceUrl은 https 주소여야 합니다.');
    else if (!/(^|\.)scripturecentral\.org\//.test(article.sourceUrl.replace(/^https:\/\//, '')))
      err('source-not-scripture-central', '출처가 Scripture Central이 아닙니다. 수집 대상인지 확인하세요.');
    if (!norm(article.sourceTitle)) err('missing-title', '원문 제목(sourceTitle)이 없습니다.');
    if (!isDate(article.collectedAt)) err('bad-collected-at', 'collectedAt은 YYYY-MM-DD 형식이어야 합니다.');
    (article.refs || []).forEach(function (ref) {
      if (!REF_RE.test(ref)) err('bad-ref', '성구 참조 형식이 아닙니다: ' + ref);
    });
    var tr = article.translation || {};
    if (STATUSES.indexOf(tr.status) < 0)
      err('bad-status', 'translation.status는 collected/draft/reviewed 중 하나여야 합니다.');
    if (tr.status === 'draft' && !isDate(tr.translatedAt))
      err('draft-without-date', 'draft 상태에는 translatedAt(번역일)이 필요합니다.');
    if (tr.status === 'reviewed') {
      if (!norm(tr.reviewer)) err('reviewed-without-reviewer', 'reviewed 상태에는 검수자(reviewer)가 필요합니다.');
      if (!isDate(tr.reviewedAt)) err('reviewed-without-date', 'reviewed 상태에는 reviewedAt(검수일)이 필요합니다.');
    }
    var paragraphs = article.paragraphs;
    if (!Array.isArray(paragraphs) || !paragraphs.length) {
      err('no-paragraphs', '문단(paragraphs)이 없습니다.');
      paragraphs = [];
    }
    var seen = {};
    paragraphs.forEach(function (p, i) {
      var where = '문단 ' + (p && p.id ? p.id : i + 1);
      if (!p || !p.id) { err('paragraph-missing-id', where + ': id가 없습니다.'); return; }
      if (seen[p.id]) err('paragraph-duplicate-id', where + ': id가 중복됩니다.');
      seen[p.id] = true;
      if (!norm(p.eng)) err('paragraph-missing-source', where + ': 원문(eng)이 비어 있습니다.');
      if (p.sourceHash && p.sourceHash !== sourceHash(p.eng))
        err('source-hash-mismatch', where + ': 원문이 저장된 해시와 다릅니다. 원문이 바뀌었는지 확인하세요.');
      if (p.quote) {
        // 성구 인용: 공식 한국어 본문 필수 표시. 기계 번역으로 채우지 않는다.
        if (p.officialKorean !== true || !norm(p.kor))
          err('official-korean-required', where + ': 성구 인용은 공식 한국어 본문(kor)과 officialKorean:true 표시가 필요합니다.');
      }
      if ((tr.status === 'draft' || tr.status === 'reviewed') && !norm(p.kor))
        err('paragraph-missing-translation', where + ': 번역(kor)이 비어 있습니다. 지어내지 말고 비운 채 collected로 두세요.');
    });
    return { ok: errors.length === 0, errors: errors };
  }

  /* 상태 전이. 허용되지 않으면 {ok:false, errors}를 돌려주고 원본은 바꾸지 않는다.
     meta: {translatedAt, reviewedAt, reviewer} */
  function transitionStatus(article, next, meta) {
    meta = meta || {};
    var current = article && article.translation && article.translation.status;
    var from = STATUSES.indexOf(current), to = STATUSES.indexOf(next);
    if (to < 0) return { ok: false, errors: [{ code: 'bad-status', message: '알 수 없는 상태입니다: ' + next }] };
    var allowed = (to === from + 1) || (current === 'reviewed' && next === 'draft');
    if (!allowed)
      return { ok: false, errors: [{ code: 'bad-transition',
        message: current + ' → ' + next + ' 전이는 허용되지 않습니다. collected → draft → reviewed 순서로만 올립니다.' }] };
    var copy = JSON.parse(JSON.stringify(article));
    copy.translation = copy.translation || {};
    copy.translation.status = next;
    if (next === 'draft') {
      copy.translation.translatedAt = meta.translatedAt || copy.translation.translatedAt || null;
      copy.translation.reviewedAt = null;
      copy.translation.reviewer = null;
    }
    if (next === 'reviewed') {
      copy.translation.reviewedAt = meta.reviewedAt || null;
      copy.translation.reviewer = meta.reviewer || null;
    }
    // 문단마다 원문 해시를 고정해 이후 변경을 감지할 수 있게 한다.
    (copy.paragraphs || []).forEach(function (p) { p.sourceHash = sourceHash(p.eng); });
    var check = validateArticle(copy);
    if (!check.ok) return { ok: false, errors: check.errors };
    return { ok: true, article: copy };
  }

  /* 원문 변경 감지: 저장본(old)과 새로 수집한 원문 문단(newParagraphs: [{id, eng}]) 비교.
     반환: {changed:[id], added:[id], removed:[id], needsRetranslation:[id]}
     바뀐 문단은 옛 번역을 재사용하면 안 되므로 재번역 대상이다. */
  function detectSourceChange(article, newParagraphs) {
    var oldById = {}, changed = [], added = [], removed = [];
    ((article && article.paragraphs) || []).forEach(function (p) { oldById[p.id] = p; });
    var seenNew = {};
    (newParagraphs || []).forEach(function (p) {
      seenNew[p.id] = true;
      var old = oldById[p.id];
      if (!old) added.push(p.id);
      else if (sourceHash(p.eng) !== (old.sourceHash || sourceHash(old.eng))) changed.push(p.id);
    });
    Object.keys(oldById).forEach(function (id) { if (!seenNew[id]) removed.push(id); });
    return { changed: changed, added: added, removed: removed,
      needsRetranslation: changed.concat(added) };
  }

  /* 앱 표시용 상태 이름. 검수 전 번역을 검수 완료처럼 보여 주지 않는다. */
  function statusLabel(article, lang) {
    var status = article && article.translation && article.translation.status;
    if (lang === 'eng')
      return { collected: 'Preparing', draft: 'Draft translation (not reviewed)',
        reviewed: 'Reviewed translation' }[status] || 'Preparing';
    return { collected: '준비 중', draft: '초벌 번역 (검수 전)',
      reviewed: '검수 완료 번역' }[status] || '준비 중';
  }

  /* 수집 글의 refs가 지금 구절과 맞는지 본다. refs 형식은 문단 고유 번호
     (책.장.절, 예: 1-ne.19.1)와 범위(1-ne.19.5-6)가 기본이고, 옛 자료의
     이름 표기(예: 1 Nephi 19:1)도 함께 받는다. 장만 같은 다른 절은
     맞지 않는다. */
  function refMatches(refs, book, chapter, verse, names) {
    chapter = Number(chapter); verse = Number(verse);
    if (!book || !(chapter > 0) || !(verse > 0)) return false;
    return (refs || []).some(function (ref) {
      ref = norm(ref);
      var m = /^(.+)\.(\d+)\.(\d+)(?:-(\d+))?$/.exec(ref);
      if (m) return m[1] === String(book) && Number(m[2]) === chapter &&
        verse >= Number(m[3]) && verse <= Number(m[4] || m[3]);
      return (names || []).some(function (name) {
        if (!name || ref.indexOf(name + ' ') !== 0) return false;
        var n = /^(\d+):(\d+)(?:-(\d+))?$/.exec(ref.slice(name.length + 1));
        return !!n && Number(n[1]) === chapter &&
          verse >= Number(n[2]) && verse <= Number(n[3] || n[2]);
      });
    });
  }

  var api = { STATUSES: STATUSES, KINDS: KINDS, sourceHash: sourceHash,
    validateArticle: validateArticle, transitionStatus: transitionStatus,
    detectSourceChange: detectSourceChange, statusLabel: statusLabel,
    refMatches: refMatches };
  if (typeof module === 'object' && module.exports) { module.exports = api; return; }
  root.KnowyPipeline = api;
})(typeof window === 'object' ? window : this);
