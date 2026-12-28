// KnoWhy·Evidence 파이프라인 준비 테스트.
// 실제 글 자료는 쓰지 않는다. 아래 문단은 구조 확인용 자리표시자일 뿐
// 어떤 실제 글의 본문·번역도 아니다.
const assert = require('assert');
const pipe = require('../../assets/knowy-pipeline.js');

function sample(status) {
  return {
    id: 'knowy-000', kind: 'knowy',
    sourceUrl: 'https://scripturecentral.org/example-placeholder',
    sourceTitle: 'Placeholder title', refs: ['1-ne.1.1'],
    collectedAt: '2026-12-28',
    translation: { status, translatedAt: null, reviewedAt: null, reviewer: null },
    paragraphs: [
      { id: 'p1', eng: 'Placeholder source paragraph.', kor: '' },
      { id: 'p2', eng: 'Placeholder quotation paragraph.', kor: '', quote: true }
    ]
  };
}

// collected: 번역이 비어 있어도 되고, 인용 문단은 공식 한국어 표시가 필요해 오류가 난다
let v = pipe.validateArticle(sample('collected'));
assert.strictEqual(v.ok, false);
assert.ok(v.errors.some(e => e.code === 'official-korean-required'));
const collected = sample('collected');
collected.paragraphs[1].kor = '공식 한국어 본문 자리표시자';
collected.paragraphs[1].officialKorean = true;
assert.strictEqual(pipe.validateArticle(collected).ok, true);

// 잘못된 출처·참조·상태는 잡아낸다
const bad = sample('collected');
bad.sourceUrl = 'https://example.com/x'; bad.refs = ['not a ref']; bad.kind = 'other';
const codes = pipe.validateArticle(bad).errors.map(e => e.code);
assert.ok(codes.includes('source-not-scripture-central'));
assert.ok(codes.includes('bad-ref') && codes.includes('bad-kind'));

// 상태 전이: collected → draft → reviewed 순서만 허용
assert.strictEqual(pipe.transitionStatus(collected, 'reviewed', {}).ok, false, '단계 건너뛰기 금지');
const drafted = pipe.transitionStatus(
  Object.assign({}, collected, { paragraphs: collected.paragraphs.map(p => ({ ...p, kor: p.kor || '번역 자리표시자' })) }),
  'draft', { translatedAt: '2026-12-28' });
assert.strictEqual(drafted.ok, true, JSON.stringify(drafted.errors));
assert.ok(drafted.article.paragraphs.every(p => p.sourceHash), '원문 해시 고정');
// 번역이 빈 문단이 있으면 draft로 못 올린다 (지어내지 않기)
assert.strictEqual(pipe.transitionStatus(collected, 'draft', { translatedAt: '2026-12-28' }).ok, false);
// 검수자·검수일 없이는 reviewed 금지
assert.strictEqual(pipe.transitionStatus(drafted.article, 'reviewed', {}).ok, false);
const reviewed = pipe.transitionStatus(drafted.article, 'reviewed',
  { reviewedAt: '2026-12-28', reviewer: '검수자 자리표시자' });
assert.strictEqual(reviewed.ok, true, JSON.stringify(reviewed.errors));
// 원문이 바뀌면 reviewed → draft로 내려 재검수하게 한다
const back = pipe.transitionStatus(reviewed.article, 'draft', { translatedAt: '2026-12-29' });
assert.strictEqual(back.ok, true);
assert.strictEqual(back.article.translation.reviewer, null);

// 원문 변경 감지: 바뀐 문단만 재번역 대상
const change = pipe.detectSourceChange(reviewed.article, [
  { id: 'p1', eng: 'Placeholder source paragraph, revised.' },
  { id: 'p3', eng: 'New placeholder paragraph.' }
]);
assert.deepStrictEqual(change.changed, ['p1']);
assert.deepStrictEqual(change.added, ['p3']);
assert.deepStrictEqual(change.removed, ['p2']);
assert.deepStrictEqual(change.needsRetranslation, ['p1', 'p3']);
const same = pipe.detectSourceChange(reviewed.article,
  reviewed.article.paragraphs.map(p => ({ id: p.id, eng: p.eng })));
assert.deepStrictEqual(same.needsRetranslation, [], '안 바뀐 원문은 저장 번역 재사용');

// 해시 불일치(원문이 몰래 바뀜) 감지
const tampered = JSON.parse(JSON.stringify(reviewed.article));
tampered.paragraphs[0].eng = 'Changed without updating the hash.';
assert.ok(pipe.validateArticle(tampered).errors.some(e => e.code === 'source-hash-mismatch'));

// 표시 이름: 검수 전을 검수 완료처럼 보이지 않게
assert.strictEqual(pipe.statusLabel(sample('collected')), '준비 중');
assert.ok(pipe.statusLabel(sample('draft')).includes('검수 전'));
assert.ok(pipe.statusLabel(sample('reviewed')).includes('검수 완료'));
// 수집 refs(문단 고유 번호·범위·이름 표기)와 구절 연결
assert.strictEqual(pipe.refMatches(['1-ne.19.1'], '1-ne', 19, 1, []), true);
assert.strictEqual(pipe.refMatches(['1-ne.19.1'], '1-ne', 19, 2, []), false, '같은 장 다른 절은 연결 안 함');
assert.strictEqual(pipe.refMatches(['1-ne.19.5-6'], '1-ne', 19, 6, []), true);
assert.strictEqual(pipe.refMatches(['1 Nephi 19:1'], '1-ne', 19, 1, ['니파이일서', '1 Nephi']), true);
assert.strictEqual(pipe.refMatches(['1 Nephi 19:10'], '1-ne', 19, 1, ['1 Nephi']), false);
console.log('test-knowy-pipeline: ok');
