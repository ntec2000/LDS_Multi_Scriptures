// 번역 규칙 테스트: 성구 인용은 공식 본문만, 교회 공식 자료는 기계 번역 금지.
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const Rules = require('./web/study/translation-rules.js');
const T = require('./web/study/article-translation.js');

// 고정 용어와 표기
assert.strictEqual(Rules.exactTerm('Prophet'), '선지자');
assert.strictEqual(Rules.exactTerm('still small voice'), '세미한 소리');
assert.strictEqual(Rules.applyTerminology('몰몬서와 상호 부조회'), '몰몬경과 상호부조회');
assert.strictEqual(Rules.normalizeKorean('이름( English )이다 .'), '이름 (English)이다.');
assert.strictEqual(Rules.formatName('니파이', 'Nephi', '는'), '니파이는 (Nephi)');

// 제목·소제목·출처
assert.deepStrictEqual(Rules.formatTitle('knowhy', 12, 'Faith: A Study | 2026-01-01', '신앙 연구'),
  { kicker: 'KnoWhy #12', english: 'Faith: A Study', koreanLine: '(신앙 연구)', subtitleOnly: true });
assert.strictEqual(Rules.formatHeading('The Know', '알아야 할 것'), '✅알아야 할 것 (Know)');
assert.strictEqual(Rules.formatHeading('Abstract', ''), '✅개요 (Abstract)');
assert.strictEqual(Rules.formatReference('시편', 23, 1, 3, 'ps'), '시편 23편 1절에서 3절');
assert.strictEqual(Rules.formatReference('니파이일서', 1, 1, 2, '1-ne'), '니파이일서 1장 1절에서 2절');

// 정책: 교회 공식 자료는 기계 번역하지 않는다.
assert.strictEqual(Rules.policyFor('church-official').machineTranslate, false);
assert.strictEqual(Rules.policyFor('scripture-central').machineTranslate, true);
assert.deepStrictEqual(Rules.displayOrder('eng', 'kor'), ['eng', 'kor']);
assert.deepStrictEqual(Rules.displayOrder('jpn', 'spa'), ['kor', 'eng']);

(async () => {
  // 성구 인용: 공식 본문이 있으면 그대로, 없으면 번역하지 않고 표시한다.
  const calls = [];
  const article = {
    series: 'knowhy', number: 1, title: 'Abstract', titleKo: '', status: 'draft',
    blocks: [
      { id: 'h', type: 'heading', en: 'Abstract', ko: '' },
      { id: 'p', type: 'paragraph', en: 'Faith', ko: '' },
      { id: 's1', type: 'scripture', en: 'Quote one', ko: '틀린 번역', officialKo: '공식 본문' },
      { id: 's2', type: 'scripture', en: 'Quote two', ko: '' }
    ]
  };
  const out = await T.article(article, async s => { calls.push(s); return '번역 ' + s; });
  assert.strictEqual(out.blocks[0].ko, '개요', '고정 용어는 번역기를 거치지 않는다');
  assert.strictEqual(out.blocks[2].ko, '공식 본문', '인용은 공식 본문 그대로');
  assert.strictEqual(out.blocks[3].ko, '', '공식 본문 없는 인용은 지어내지 않는다');
  assert.strictEqual(out.blocks[3].needsOfficialKo, true);
  assert.ok(!calls.includes('Quote one') && !calls.includes('Quote two'), '인용은 기계 번역 금지');
  assert.strictEqual(T.needsOfficialQuote(out), true);
  assert.strictEqual(out.status, 'draft');
  assert.ok(out.translationIssues.some(i => i.includes('공식 한국어 본문')));

  // 번역 저장소: 교회 공식 자료는 번역하지 않고, 저장된 번역은 재사용한다.
  const store = {};
  global.localStorage = {
    getItem: k => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = String(v); },
    removeItem: k => { delete store[k]; }
  };
  global.window = global;
  global.TranslationRules = Rules;
  let engineCalls = 0;
  global.StudyDevice = {
    available: true, ready: true, prepare: async () => {},
    translate: async text => { engineCalls++; return '번역:' + text; }
  };
  eval(fs.readFileSync(path.join(__dirname, '../../assets/translate-store.js'), 'utf8'));
  const official = await LDSTranslateStore.translateParagraphs(['Official text'], 'eng', 'kor', { sourceKind: 'church-official' });
  assert.strictEqual(official[0].translated, false);
  assert.strictEqual(engineCalls, 0, '교회 공식 자료는 번역기 호출 금지');
  const first = await LDSTranslateStore.translateParagraphs(['Hope'], 'eng', 'kor', { sourceKind: 'scripture-central' });
  const second = await LDSTranslateStore.translateParagraphs(['Hope'], 'eng', 'kor', { sourceKind: 'scripture-central' });
  assert.strictEqual(first[0].translated, true);
  assert.strictEqual(second[0].cached, true, '저장된 번역 재사용');
  assert.strictEqual(engineCalls, 1, '다시 번역하지 않음');

  console.log('translation-rules tests passed');
})().catch(e => { console.error(e); process.exit(1); });
