// 성구 익히기 순수 로직 테스트 (자료를 지어내지 않고 기존 출처 목록만 사용)
const assert = require('assert');
const mem = require('../../assets/memorize.js');
const dm = require('../../assets/doctrinal-mastery.js');

assert.strictEqual(dm.entries.length, 96, 'existing reference list');
const ids = new Set(dm.entries.map(mem.entryId));
assert.strictEqual(ids.size, 96, 'entry ids unique');
assert.ok([...ids].every(Boolean));

// 가리기 단계
assert.strictEqual(mem.maskText('가 나 다 라', 0), '가 나 다 라');
assert.strictEqual(mem.maskText('가 나 다 라', 1), '가 ____ 다 ____');
assert.strictEqual(mem.maskText('alpha beta', 2), 'a… b…');
assert.strictEqual(mem.maskText('가 나', 3), '____ ____');
assert.strictEqual(mem.maskText('', 2), '');

// 복습 일정: 1/3/7/14/30일, 틀리면 다음 날
let r = mem.nextReview(null, true, '2026-12-28');
assert.deepStrictEqual([r.stage, r.due, r.status], [1, '2026-12-29', 'learning']);
r = mem.nextReview(r, true, '2026-12-29');
assert.deepStrictEqual([r.stage, r.due], [2, '2027-01-01']);
r = mem.nextReview({ stage: 4 }, true, '2026-12-28');
assert.deepStrictEqual([r.stage, r.due, r.status], [5, '2027-01-27', 'memorized']);
r = mem.nextReview({ stage: 3 }, false, '2026-12-28');
assert.deepStrictEqual([r.stage, r.due, r.status], [2, '2026-12-29', 'review']);
assert.strictEqual(mem.addDays('2026-12-31', 1), '2027-01-01');

// 오늘 복습·진도 요약
const e0 = dm.entries[0], e1 = dm.entries[24];
const progress = {};
progress[mem.entryId(e0)] = { stage: 1, due: '2026-12-28', status: 'learning' };
progress[mem.entryId(e1)] = { stage: 5, due: '2027-02-01', status: 'memorized' };
assert.deepStrictEqual(mem.dueEntries(dm.entries, progress, '2026-12-28').map(mem.entryId), [mem.entryId(e0)]);
const s = mem.summary(dm.entries, progress, '2026-12-28');
assert.deepStrictEqual([s.total, s.started, s.memorized, s.due], [96, 2, 1, 1]);
assert.strictEqual(s.byCourse.ot.total, 24);
assert.strictEqual(s.byCourse.nt.memorized, 1);
console.log('test-memorize: ok');
