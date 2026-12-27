// 번역·저장 방식 테스트: 저장된 번역은 다시 번역하지 않는다.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const store = {};
global.localStorage = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: k => { delete store[k]; }
};
let calls = 0;
global.window = global;
global.StudyDevice = {
  available: true, ready: true,
  prepare: async () => {},
  translate: async text => { calls++; return '번역:' + text; }
};
eval(fs.readFileSync(path.join(__dirname, '../../assets/translate-store.js'), 'utf8'));

(async () => {
  const first = await LDSTranslateStore.translateParagraphs(['Faith', 'Hope'], 'eng', 'kor');
  assert.deepStrictEqual(first.map(x => x.text), ['번역:Faith', '번역:Hope']);
  assert.strictEqual(calls, 2);
  const second = await LDSTranslateStore.translateParagraphs(['Faith', 'Charity'], 'eng', 'kor');
  assert.strictEqual(second[0].cached, true, '저장된 번역 재사용');
  assert.strictEqual(calls, 3, '새 문단만 번역');
  assert.strictEqual(LDSTranslateStore.count(), 3);
  const exported = LDSTranslateStore.exportJson();
  LDSTranslateStore.clear();
  assert.strictEqual(LDSTranslateStore.count(), 0);
  assert.strictEqual(LDSTranslateStore.importJson(exported), 3);
  const third = await LDSTranslateStore.translateParagraphs(['Hope'], 'eng', 'kor');
  assert.strictEqual(third[0].cached, true);
  assert.strictEqual(calls, 3, '가져온 번역도 다시 번역하지 않음');
  console.log('translate-store tests passed');
})().catch(e => { console.error(e); process.exit(1); });
