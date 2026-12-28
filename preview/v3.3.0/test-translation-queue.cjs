// 번역·검수 대기열 테스트. 실제 글 자료는 쓰지 않는다.
const assert = require('assert');
const queue = require('./translation-queue.cjs');
const s = queue.summarize([
  { id: 'knowy-000', translation: { status: 'draft' }, paragraphs: [
    { id: 'p1', eng: 'Placeholder.', kor: '번역 자리표시자' },
    { id: 'p2', eng: 'Placeholder quote.', kor: '', quote: true } ] }
], [{ id: 'knowy-001' }]);
assert.strictEqual(s.targets, 1);
assert.strictEqual(s.articles, 1);
assert.strictEqual(s.untranslated, 1);
assert.strictEqual(s.quoteNeedsOfficial, 1);
assert.strictEqual(s.needsReview, 1);
console.log('test-translation-queue: ok');
