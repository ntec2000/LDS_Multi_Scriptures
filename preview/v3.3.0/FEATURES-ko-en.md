# 경전 심화 학습 / Scripture study features

## 이번 개발본에 적용 / Implemented in this preview

| 한국어 | English | 범위 / Scope |
|---|---|---|
| 구절별 학습 패널 | Verse study panel | 본문 절 번호 → 연구하기. 한·영 본문과 검증된 연결 자료, 개인 연결 자료. |
| 연구 자료실 | Research hub | 11개 자료 모음·강의 링크 안내. 전체 기사 아카이브가 아님 / 11 curated resource entries, not a full article archive. |
| 자료 검색·필터 | Search & filters | 한·영 제목·설명·저자, 유형, 원문 언어, 경전 범위 / bilingual metadata, type, source language and passage. |
| 영어 우선 표시 | English fallback | 한국어 제목이 없는 개인 링크도 영어로 표시. 한국어 안내는 원문 번역과 구분. |
| 개인 경전 연결 | Personal cross-references | HTTPS 자료를 책·장·절 범위에 연결하여 기기에 저장. |
| 읽기 계획 | Personal reading plans | 책과 기간으로 장을 배분, 완료 표시와 진도율. 공식 CFM 일정과 별개. |
| 와서 나를 따르라 | Come, Follow Me | 교회 공식·Scripture Central 연도별 자료 외부 연결. 자동 주차 수집 아님. |
| 연구 도구 | Research tools | BYU 경전 인용 색인, Joseph Smith Papers, BYU RSC 외부 연결. |
| 백업·복원 | Backup & restore | 새 연구 자료실의 개인 링크·계획 JSON. 기존 경전 메모 백업은 포함하지 않음. |
| 교리 익히기 | Doctrinal Mastery | 확인한 과정별 96개 성구의 범위 표식. |

## 데이터 미확보로 노출하지 않는 기능 / Hidden until source data is available

- 화자·인물별 분류 및 신성의 말씀 색상 / Speaker identities, biographies and red lettering.
- 역사 판본의 구절 단위 대조 / Verse-aligned historical textual variants.
- 원문 문단 구조 재현 / Source-defined paragraph segmentation.
- 지도·연대표·360도 가상 투어의 자체 내장 / Bundled maps, timelines and virtual tours.
- 전체 KnoWhy·Evidence 본문·그림·번역과 신규 게시물 자동 수집 / Complete licensed corpus, images, translations and automated discovery.
- 공식 주차별 CFM 자동 배정 / Official weekly CFM schedule assignment.

표·그림을 보존하는 기존 구조화 자료 뷰어는 유지하되, 실제 내장 글이 없는 상태에서 빈 기능 메뉴를 노출하지 않습니다. 외부 자료는 HTTPS 링크로 열며 실행 가능한 원격 HTML을 앱에 삽입하지 않습니다.

## 검증 / Verification

- 실제 Edge 브라우저: 한·영 전환, 22일 니파이전서 계획 생성, 1장 완료 후 새로고침에도 1/22 유지, 본문 연결, 한·영 구절 패널, 영어 제목만 있는 개인 링크 저장·다시 열기.
- 390px 모바일 화면: 자료실 가로 넘침 없음(375/375), 본문 패널 가로 넘침 없음(390/390).
- 자동 검사: 카탈로그·경전 연결·읽기 배분·연도 변경·잘못된 주소·가져오기 형식·96개 성구 범위·기존 경전 회귀 검사.
- Android 설치·번역·파일 선택의 실제 기기 검증과 Play 스토어 출시는 아직 수행하지 않음.

## 참고 / Sources

- https://www.scriptureplus.org/about
- https://scripturecentral.org/blog/scriptureplus-the-ultimate-gospel-study-app
- https://scripturecentral.org/blog/the-best-free-online-tools-for-maximizing-your-book-of-mormon-scripture-study
- https://scripturecentral.org/come-follow-me
- https://www.churchofjesuschrist.org/study/manual/doctrinal-mastery-core-document-2023/doctrinal-mastery-passages-and-key-phrases?lang=kor
