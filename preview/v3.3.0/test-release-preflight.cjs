'use strict';
const assert = require('assert');
const path = require('path');
const { check } = require('./release-preflight.cjs');
const { summarize } = require('./translation-queue.cjs');
const r = check(path.resolve(__dirname, '../..'), {});
assert.strictEqual(r.codeOk, true, JSON.stringify(r.items.filter(i => !i.ok)));
assert.ok(r.peterLeft.length >= 1, 'Peter 몫 항목이 분리되어야 함');
const s = summarize([{ id: 'knowy-1', translation: { status: 'draft' }, paragraphs: [
  { eng: 'a', kor: '가' }, { eng: 'b', kor: '' }, { eng: 'c', kor: '', quote: true } ] }]);
assert.strictEqual(s.untranslated, 2);
assert.strictEqual(s.quoteNeedsOfficial, 1);
assert.strictEqual(s.needsReview, 1);
assert.strictEqual(summarize([]).articles, 0);
console.log('test-release-preflight 통과');
