// Play 출시 자료가 최종본 v3.1.6 실제 기능과 맞는지 검사한다.
// 실행: node tests/play-store-final.test.cjs
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
let fail = 0;
function check(name, ok) {
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name);
  if (!ok) fail++;
}
function read(p) { return fs.readFileSync(path.join(root, p), 'utf8'); }

const ko = read('docs/play-store/store-listing-ko.md');
const en = read('docs/play-store/store-listing-en.md');
const readme = read('docs/play-store/README.md');
const checklist = read('docs/play-store/checklist.md');
const privacy = read('docs/privacy-policy.md');
const dataSafety = read('docs/play-store/privacy-and-data-safety.md');
const shots = read('docs/play-store/screenshots-guide.md');
const android = read('docs/android-release.md');
const all = [ko, en, readme, checklist, privacy, dataSafety, shots, android].join('\n');

// 기준 버전은 최종본 3.1.6이어야 한다
check('기준 버전 3.1.6 표기', ko.includes('3.1.6') && en.includes('3.1.6') && checklist.includes('3.1.6'));
check('옛 버전 3.3.13 미표기', !all.includes('3.3.13'));

// 최종 앱에 없는 기능을 스토어 설명에서 광고하면 안 된다
const bannedKo = ['성구 익히기', '플래시 카드', '빈칸 채우기', 'KnoWhy', 'Evidence',
  '읽기 계획', '오늘의 말씀', '스터디 패널', '기기에서 번역', '번역 모델'];
for (const w of bannedKo) check('한국어 설명에 없음: ' + w, !ko.includes(w));
const bannedEn = ['Memorize', 'flash cards', 'fill-in-the-blanks', 'KnoWhy', 'Evidence',
  'reading plans', 'verse of the day', 'study panel', 'translated on your device'];
for (const w of bannedEn) check('영어 설명에 없음: ' + w, !en.includes(w));
check('스크린샷 목록에 성구 익히기 없음', !shots.includes('성구 익히기'));
check('개인정보방침에 성구 익히기·번역 저장 없음',
  !privacy.includes('성구 익히기') && !privacy.includes('번역문'));

// 실제 기능과 제한이 설명에 있어야 한다
check('한국어: 말머리·서두 미리 저장', ko.includes('말머리') && ko.includes('미리 저장'));
check('한국어: 음성 처음 듣기 인터넷 필요', ko.includes('처음 듣는 장은 인터넷'));
check('한국어: 자료실 한글 위·영어 아래', ko.includes('한국어 위, 영어 아래'));
check('영어: headings stored in app', en.includes('stored in the app'));
check('영어: first audio play needs internet', en.includes('first play of a chapter needs an internet'));
check('공식 앱 아님 안내 유지', ko.includes('공식 앱이 아닙니다') && en.includes('not an official app'));

// 계정 상태와 결정 사항
check('비사업자 선언 완료 표기', checklist.includes('비사업자') && checklist.includes('완료'));
check('신원 확인 심사 중 표기', checklist.includes('심사 중'));
check('패키지 이름 후보 둘 다 표기',
  checklist.includes('io.github.ntec2000.scriptures') && checklist.includes('com.lds.scripture'));
check('패키지 이름 변경 불가 경고', checklist.includes('변경 불가'));
check('비공개 테스트 12명·14일 표기', checklist.includes('12명') && checklist.includes('14일'));

// 스토어 글자 수 제한 (설명 본문 기준 대략 검사)
function block(text, heading) {
  const i = text.indexOf(heading);
  const m = text.slice(i).match(/```\n([\s\S]*?)\n```/);
  return m ? m[1] : '';
}
check('한국어 앱 이름 30자 이내', [...block(ko, '앱 이름')].length <= 30);
check('한국어 짧은 설명 80자 이내', [...block(ko, '짧은 설명')].length <= 80);
check('한국어 자세한 설명 4000자 이내', [...block(ko, '자세한 설명')].length <= 4000);
check('한국어 출시 노트 500자 이내', [...block(ko, '출시 노트')].length <= 500);
check('영어 앱 이름 30자 이내', [...block(en, 'App name')].length <= 30);
check('영어 짧은 설명 80자 이내', [...block(en, 'Short description')].length <= 80);
check('영어 자세한 설명 4000자 이내', [...block(en, 'Full description')].length <= 4000);
check('영어 출시 노트 500자 이내', [...block(en, 'Release notes')].length <= 500);

// 아이콘·그래픽 원본 크기
const icon = read('docs/play-store/images/icon-512.svg');
const graphic = read('docs/play-store/images/feature-graphic-1024x500.svg');
check('아이콘 SVG 512x512', icon.includes('width="512"') && icon.includes('height="512"'));
check('그래픽 SVG 1024x500', graphic.includes('width="1024"') && graphic.includes('height="500"'));

if (fail) { console.error(fail + '개 실패'); process.exit(1); }
console.log('전부 통과');
