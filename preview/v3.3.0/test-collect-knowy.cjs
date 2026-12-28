// KnoWhy·Evidence 수집 도구 테스트.
// 실제 글 자료는 쓰지 않는다. 아래 HTML은 구조 확인용 자리표시자일 뿐
// 어떤 실제 글의 본문·번역도 아니다.
const assert = require('assert');
const collect = require('./collect-knowy.cjs');
const pipe = require('../../assets/knowy-pipeline.js');

const html = '<html><head><title>Site</title><style>.x{}</style></head><body>' +
  '<header><p>Menu placeholder</p></header>' +
  '<h1>Placeholder &amp; Title</h1>' +
  '<p>First placeholder paragraph.</p>' +
  '<h2>The Know</h2>' +
  '<p>Second placeholder paragraph.</p>' +
  '<blockquote>Placeholder quotation.</blockquote>' +
  '<script>var x = "<p>not a paragraph</p>";</script>' +
  '<footer><p>Footer placeholder</p></footer></body></html>';

const parsed = collect.parseHtml(html);
assert.strictEqual(parsed.sourceTitle, 'Placeholder & Title');
assert.strictEqual(parsed.paragraphs.length, 4, JSON.stringify(parsed.paragraphs));
assert.strictEqual(parsed.paragraphs[1].heading, true);
assert.strictEqual(parsed.paragraphs[3].quote, true);
assert.ok(parsed.paragraphs.every(p => p.kor === ''), '번역을 지어내지 않는다');

const opts = { kind: 'knowy', number: '000', refs: ['1-ne.1.1'], date: '2026-12-28',
  url: 'https://scripturecentral.org/example-placeholder' };
const article = collect.buildArticle(opts, parsed);
assert.strictEqual(article.translation.status, 'collected');
// 인용 문단은 공식 한국어 본문이 없어 검증에서 표시된다 (지어내기 방지)
const v = pipe.validateArticle(article);
assert.ok(v.errors.some(e => e.code === 'official-korean-required'));

// 다시 수집: 안 바뀐 문단의 저장 번역은 재사용, 바뀐 문단은 비운다
const old = JSON.parse(JSON.stringify(article));
old.paragraphs[0].kor = '번역 자리표시자';
old.paragraphs[0].sourceHash = pipe.sourceHash(old.paragraphs[0].eng);
old.translation.status = 'draft'; old.translation.translatedAt = '2026-12-28';
const freshParsed = collect.parseHtml(html.replace('Second placeholder paragraph.',
  'Second placeholder paragraph, revised.'));
const merged = collect.mergeArticle(old, collect.buildArticle(opts, freshParsed));
assert.strictEqual(merged.article.paragraphs[0].kor, '번역 자리표시자', '저장 번역 재사용');
assert.strictEqual(merged.article.paragraphs[2].kor, '', '바뀐 문단은 재번역 대상');
assert.deepStrictEqual(merged.change.changed, ['p3']);
assert.strictEqual(merged.reused, 1);

// 원문이 그대로면 검수 상태 유지
const same = collect.mergeArticle(old, collect.buildArticle(opts, parsed));
assert.strictEqual(same.article.translation.status, 'draft');

// 목록(index) 형식
const index = collect.buildIndex([article], '2026-12-28');
assert.strictEqual(index.articles[0].file, 'knowy-000.json');
assert.strictEqual(index.articles[0].status, 'collected');

// 옵션 검증: Scripture Central 주소만 허용
assert.throws(() => collect.parseArgs(['--kind', 'knowy', '--number', '1',
  '--url', 'https://example.com/x']));
assert.throws(() => collect.parseArgs(['--kind', 'other', '--number', '1',
  '--url', 'https://scripturecentral.org/x']));
// 뉴스레터·추가 자료는 빼고 각주는 표시해 보존한다
const noisy = collect.parseHtml('<h1>Placeholder Title</h1>' +
  '<h2>The Know</h2><p>Body placeholder.</p>' +
  '<h2>Never miss a KnoWhy</h2><p>Newsletter placeholder.</p>' +
  '<h2>The Why</h2><p>Why placeholder.</p>' +
  '<p>Further Reading</p><p>Bibliography placeholder.</p>' +
  '<p>Footnotes</p><li>Footnote placeholder.</li>' +
  '<h2>Additional Details</h2><p>Metadata placeholder.</p>');
assert.deepStrictEqual(noisy.paragraphs.map(x => x.eng),
  ['The Know', 'Body placeholder.', 'The Why', 'Why placeholder.', 'Footnote placeholder.']);
assert.strictEqual(noisy.paragraphs[4].footnote, true);
console.log('test-collect-knowy: ok');
