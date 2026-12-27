# 성구 익히기(암기 연습) 적용 기록

- 작성일: 2026-12-28 (Reader 3.3.8, 3.3.9에서 확장)
- 근거: 교회 교리 익히기 자료에서 확인한 암기 방법 조사
  (적고 지우기, 플래시 카드, 각 단어 첫 글자, 문장 완성, 짝 맞추기·퀴즈,
  소리 내어 말하고 적용하기). 다른 앱의 코드·자산·문구는 복사하지 않았다.

## 이번에 구현한 것 (1단계 + 복습 일정)

- 과정별 목록: 구약전서·신약전서·몰몬경·교리와 성약, 전체, 오늘 복습.
  기존 교리 익히기 성구 출처 목록 96개(`assets/doctrinal-mastery.js`)만 사용한다.
- 플래시 카드: 출처를 보고 말씀을 말한 뒤 눌러 본문 확인.
- 가리기 슬라이더: 전체 보기 → 절반 가리기 → 첫 글자만 → 모두 가리기.
  제1·제2 언어 본문을 함께 가린다.
- 본문은 앱에 이미 있는 공식 언어 본문을 그대로 불러온다. 새 번역이나
  핵심 문구를 지어내지 않는다.
- 맞음/다시 보기 표시와 복습 일정: 외우면 1일·3일·7일·14일·30일 뒤 복습,
  다시 보기는 다음 날 복습. 간격 반복 일정은 우리 앱 기능이며 교회 공식
  방법이라고 표시하지 않는다.
- 진도(시작·외움·오늘 복습 수)는 기기 안에만 저장한다
  (`localStorage`의 `lds_memorize_v1`). 외부로 전송하지 않는다.
- 홈 카드와 옆 메뉴에서 바로 열 수 있고, 연습 중 본문으로 이동해 문맥을
  확인할 수 있다.

## 3.3.9에서 추가한 것 (2단계)

- 빈칸 채우기: 제1 언어 본문의 단어를 골고루 비우고 직접 입력해 확인한다.
  띄어쓰기·문장부호·대소문자 차이는 너그럽게 처리하고, 제2 언어 본문은
  아래에 힌트로 함께 보여 준다.
- 출처 맞히기 퀴즈: 말씀(제1 언어 위·제2 언어 아래)을 보고 출처 4개
  중에서 고른다. 보기는 같은 과정에서 우선 뽑는다.
- 짝 맞추기: 출처 카드 4개와 말씀 카드를 짝 맞춘다. 처음에 맞힌 짝만
  복습 일정에 반영한다.
- 큰 글씨 토글: 연습 본문과 버튼 글자를 키우고 굵게 표시한다(고대비
  외곽선과 함께). 결과는 기존 복습 일정(1/3/7/14/30일)에 반영되고
  진도는 기기 안에만 저장된다.

## 아직 하지 않은 것 / 확인이 필요한 것

- 공식 교리 익히기 목록은 현재 100개로 안내되므로, 앱의 기존 96개 목록과
  대조해 갱신할지 확인이 필요하다. 대조 절차와 공식 출처 링크, 허가 범위
  확인 항목은 docs/doctrinal-mastery-reconciliation.md에 정리했다.
  확인 전에는 목록을 임의로 바꾸지 않는다.
- 핵심 문구(공식 번역)는 교회 허가 범위에 포함되는지 확인한 뒤에만 내장한다.
  그전에는 공식 자료 링크로 연결만 한다.
- 다음 단계 후보: 내 성구 추가(북마크·형광펜에서), 적용 메모,
  신앙개조 묶음, 가족 퀴즈.
  녹음·따라 말하기는 마이크 권한이 필요해 선택 기능으로 분리한다.

## 출처

- 교리 익히기 핵심 자료, 과정별 교리 익히기 성구 및 경전 핵심 문구 (한국어)
  https://www.churchofjesuschrist.org/study/manual/doctrinal-mastery-core-document-2023/doctrinal-mastery-passages-and-key-phrases?lang=kor
- 구약전서 세미나리 학생 교재, 교리 익히기 연습 5 (적고 지우기)
  https://www.churchofjesuschrist.org/study/manual/old-testament-seminary-student-manual-2026/24-1-samuel-17-26-2-samuel-5-7/216-doctrinal-mastery-practice-5?lang=kor
- 구약전서 세미나리 학생 교재, 교리 익히기 연습 9 (플래시 카드, 첫 글자)
  https://www.churchofjesuschrist.org/study/manual/old-testament-seminary-student-manual-2026/43-jeremiah-lamentations/434-doctrinal-mastery-practice-9?lang=kor
- Doctrinal Mastery App Update (암기 슬라이더, 플래시 카드, 퀴즈 설명)
  https://www.churchofjesuschrist.org/si/training/doctrinal-mastery-app-update?lang=eng
