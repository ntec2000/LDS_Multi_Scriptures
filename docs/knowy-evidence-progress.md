# KnoWhy·Evidence 축적 진행 현황

- 갱신일: 2027-01-02
- 전체 범위: KnoWhy #1~#878, Evidence #1~#566 (확인일 기준, 빠진 번호 가능)
- 저장 위치: `study/data/` (글마다 JSON 한 파일, 목록은 `index.json`)
- 최종본 앱 화면에는 아직 넣지 않는다. 업그레이드 때 연결한다.
- 저장 형식: `docs/knowy-evidence-rich-content.md` 기준.
  기존 `paragraphs`를 유지하고 `blocks`(paragraph/heading/quote/list/
  table/figure), 표 rows/cells(eng/kor, header, colspan/rowspan, links),
  그림 src·alt/caption/credit(eng/kor), 링크 종류
  (scriptureRef/internal/external/furtherReading),
  각주 항목(id/label/eng/kor/status/links)과 본문 각주 번호 위치
  (segments의 footnoteRef)를 저장한다. 표는 영어 표 먼저, 아래 한국어
  표로 표시할 수 있게 eng/kor 짝으로 둔다.

## 현황

| 구분 | 전체(최대) | 수집됨 | 번역 초안 | 검수 완료 |
| --- | --- | --- | --- | --- |
| KnoWhy | 878 | 16 | 16 | 0 |
| Evidence | 566 | 3 | 3 | 0 |

## 완료한 묶음

### 1묶음 (2026-12-29)

- KnoWhy #1 "What Does It Mean to Be a Martyr?"
  (순교자가 된다는 것은 무엇을 의미하는가?)
  - 파일: `study/data/knowy-1.json`, 연결 구절 이더서 12장 37절·39절
  - 경전 인용(이더서 12장 36절에서 38절)은 교회 공식 한국어 본문을
    그대로 넣었다(`officialKorean: true`).
  - 상태: 번역 초안(draft), 사람 검수 필요.
- Evidence #1 "Book of Mormon Evidence: Joseph Smith's Education"
  (조셉 스미스의 교육)
  - 파일: `study/data/evidence-1.json`,
    연결 구절 니파이후서 27장 19절에서 20절
  - 상태: 번역 초안(draft), 사람 검수 필요.

### 2묶음 (2026-12-29) 수집 도구 수정 + 재수집 + KnoWhy #2·#3

- 수집 도구 `tools/knowy-evidence-collect.cjs`를 표·그림·링크·각주
  구조를 버리지 않게 고쳤다. Scripture Central 페이지의
  `__NEXT_DATA__` contentData.body를 본문으로 읽고, 글 번호가
  요청과 다르면 저장하지 않는다. 표가 있는 글(KnoWhy #250,
  성찬 기도 비교표 8행 3열)로 시험 수집해 표·그림·각주·링크가
  보존되는 것을 확인했다(그 글은 저장하지 않음).
  `tests/knowy-evidence-data.test.cjs`에 표 행·열, 그림 주소,
  각주 짝, 링크 종류 검사를 추가했다.
- KnoWhy #1·Evidence #1을 새 형식으로 다시 수집했다. 기존 한국어
  번역은 안 바뀐 문단에서 재사용했다.
  - Evidence #1: 문단 30개(그림 설명 5개는 figure 덩어리로 이동),
    그림 5개 주소·설명, 각주 35개 전문과 링크를 채웠다.
    원문이 "Joseph Smith himself"에서 "Joseph himself"로 바뀐
    문단 1개는 번역을 그에 맞게 조정했다.
  - KnoWhy #1: Scripture Central 주소에서는 본문이 나오지 않아,
    기존 문단·각주 11개를 새 형식으로 옮기고 그림 주소는 같은
    글의 Doctrine and Covenants Central 미러에서 확인했다.
- KnoWhy #2 "An Apostle's Witness" (사도의 증거)
  - 파일: `study/data/knowy-2.json`, 문단 13개, 그림 1개,
    연결 구절 니파이후서 33장 11절
  - 홀런드 장로 말씀 인용은 교회 공식 사이트의 공식 한국어
    번역(연차 대회 2009년 10월, "영혼의 안전")을 그대로 가져왔다.
  - 상태: 번역 초안(draft), 사람 검수 필요.
- KnoWhy #3 "Are There Mistakes in the Book of Mormon?"
  (몰몬경에 잘못이 있는가?)
  - 파일: `study/data/knowy-3.json`, 문단 26개, 그림 1개, 각주 16개,
    연결 구절 교리와 성약 84편 57절, 18편 2절
  - 경전 인용(몰몬경 표제지, 교리와 성약 84편 57절, 18편 2절에서
    4절)은 교회 공식 한국어 본문을 그대로 넣었다
    (`officialKorean: true`). 표제지 1830년판 단수형과 1837년판
    복수형의 차이는 검수 때 확정한다.
  - 상태: 번역 초안(draft), 사람 검수 필요.
- 각주 한국어 번역은 아직 비워 두었다(status: collected).
  서지 정보는 원문을 유지하고 설명 문장만 번역하는 기준으로
  검수 때 확정한다.

### 3묶음 (2026-12-29) KnoWhy #4 + Evidence #2

- 수집 도구 구조 보존을 먼저 확인했다(표·그림·링크·각주 검사 포함,
  `tests/knowy-evidence-data.test.cjs` 수집 도구 자체 검사 통과).
  두 편 모두 표는 없고, 그림·각주·링크는 구조대로 저장됐다.
- KnoWhy #4 "Did Ancient Israelites Write in Egyptian?"
  (고대 이스라엘인들은 애굽어로 글을 썼는가?)
  - 파일: `study/data/knowy-4.json`, 문단 17개, 그림 2개(설명 번역),
    각주 17개, 연결 구절 니파이일서 1장 2절·몰몬서 9장 32절
  - 경전 표현(“유대인의 학문과 애굽인의 언어”, “개정된 애굽어”)은
    교회 공식 한국어 본문 표현을 그대로 넣었다(`officialKorean: true`).
    검수 때 공식 사이트 본문과 대조한다.
  - 상태: 번역 초안(draft), 사람 검수 필요.
- Evidence #2 "Book of Mormon Evidence: Earliest Manuscripts"
  (최초의 원고들)
  - 파일: `study/data/evidence-2.json`, 문단 27개(목록 5항목 포함),
    그림 5개(설명·출처 번역), 각주 18개,
    연결 구절 니파이일서 13장 29절·앨마서 41장 14절
  - 원고의 잘못된 읽기를 보여 주는 영어 인용은 원문 그대로 두었다
    (공식 한국어 본문으로 바꾸면 오류 사례가 사라진다).
  - 상태: 번역 초안(draft), 사람 검수 필요.
- 각주 한국어 번역은 아직 비워 두었다(status: collected).
- `node tests/knowy-evidence-data.test.cjs` 실행해 전부 통과했다.
  `tests/final-315.test.cjs`는 이 로컬 폴더에 없어 실행하지 못했다.

### 4묶음 (2026-12-29) KnoWhy #5·#6·#7

- Evidence #3은 이번에 특정하지 못했다. 후보로 확인한
  "An Unfamiliar Text"는 페이지 번호가 #107, "Rapid Translation"은
  #13, "No Notes or Reference Materials"는 #108,
  "Mosiah-First Translation"은 #86이라 수집 도구가 저장을 거부했다.
  그래서 이번 묶음은 KnoWhy 3편으로 진행했고, Evidence #3 특정은
  다음 묶음에서 목록 기준으로 다시 확인한다.
- KnoWhy #5 "Did Lehi Use the Poetry of the Ancient Bedouin?"
  (리하이는 고대 베두인의 시를 사용했는가?)
  - 파일: `study/data/knowy-5.json`, 문단 23개(목록 7항목 포함),
    그림 2개(설명 번역), 각주 10개,
    연결 구절 니파이일서 2장 9절·10절
  - 경전 인용(니파이일서 2장 9절에서 10절, 이사야 48장 18절)은
    교회 공식 한국어 본문 표현을 가져왔다(`officialKorean: true`).
    검수 때 공식 사이트 본문과 대조한다.
  - 상태: 번역 초안(draft), 사람 검수 필요.
- KnoWhy #6 "Why Does Nephi Always Go Down to the Wilderness and Up
  to Jerusalem?" (니파이는 왜 항상 광야로 내려가고 예루살렘으로
  올라가는가?)
  - 파일: `study/data/knowy-6.json`, 문단 20개, 그림 3개(설명 번역),
    각주 4개, 연결 구절 니파이일서 3장 4절
  - 상태: 번역 초안(draft), 사람 검수 필요.
- KnoWhy #7 "Did Jerusalem Have Walls Around It?"
  (예루살렘 주위에는 성벽이 있었는가?)
  - 파일: `study/data/knowy-7.json`, 문단 13개, 그림 3개(설명 번역),
    각주 5개, 연결 구절 니파이일서 4장 4절
  - 상태: 번역 초안(draft), 사람 검수 필요.
- 각주 한국어 번역은 아직 비워 두었다(status: collected).
- 검사에서 목록 덩어리(항목 7개)를 문단 수와 비교하는 방식이
  잘못되어 KnoWhy #5가 실패했다. 목록 항목까지 세도록
  `tests/knowy-evidence-data.test.cjs`를 고쳤다.
- `node tests/knowy-evidence-data.test.cjs`와
  `node tests/final-315.test.cjs`를 저장소 전체 복사본에서 실행해
  모두 통과했다.

### 5묶음 (2026-12-30) KnoWhy #8 + Evidence #3

- Evidence #3의 공식 주소를 특정했다. Scripture Central Evidence 목록에서
  번호 3으로 걸러 확인했고, 글 페이지 머리말 "Evidence #3"로 확정했다.
  - Evidence #3 "Book of Mormon Evidence: Doubled, Sealed, and Witnessed
    Documents" (몰몬경 증거: 이중·봉인·증인 문서)
  - 파일: `study/data/evidence-3.json`, 문단 36개, 그림 8개(설명·출처 번역),
    각주 34개, 연결 구절 니파이후서 27장 6절, 이더서 3장 21절·4장 1절·5장 1절
  - 예레미야 32장, 에스겔 2장, 니파이후서 27장 인용은 교회 공식 한국어
    경전 본문을 그대로 넣었다(`officialKorean: true`).
  - 상태: 번역 초안(draft), 사람 검수 필요.
- KnoWhy #8 "Were Any Ancient Israelite Women Named Sariah?"
  (고대 이스라엘 여성 중 새라이아라는 이름이 있었는가?)
  - 파일: `study/data/knowy-8.json`, 문단 10개, 그림 3개, 각주 6개,
    연결 구절 니파이전서 2장 5절·5장 1절·8장 14절
  - 상태: 번역 초안(draft), 사람 검수 필요.
- 각주 한국어 번역은 아직 비워 두었다(status: collected).
- `node tests/knowy-evidence-data.test.cjs`와
  `node tests/final-315.test.cjs`를 실행해 모두 통과했다(로컬 저장소 복사본).

### 6묶음 (2026-12-30) KnoWhy #9·#10 (Evidence #4 미특정)

- Evidence #4는 이번에도 특정하지 못했다. 후보로 확인한
  "Offering Sacrifices Outside of Jerusalem"은 페이지 번호가 #120,
  "White and Light Fruit"는 #74, "Empty Stone Box"는 #452,
  "D-Shaped Rings"는 #305라 수집 도구가 저장을 거부했다.
  Evidence 목록 페이지는 본문이 자바스크립트로 그려져 번호로 거른
  결과를 이 환경에서 읽지 못했다. 그래서 이번 묶음은 KnoWhy 2편으로
  진행했고, Evidence #4 특정은 다음 묶음에서 목록 기준으로 다시
  확인한다.
- KnoWhy #9 "How Could Lehi Offer Sacrifices Outside of Jerusalem?"
  (리하이는 어떻게 예루살렘 밖에서 희생을 드릴 수 있었는가?)
  - 파일: `study/data/knowy-9.json`, 문단 19개, 그림 2개(설명 번역),
    각주 9개, 연결 구절 니파이이전서 7장 22절·2장 6절·7절
  - 경전 인용(니파이이전서 2장 6절에서 7절, 7장 22절, 5장 7절)은
    교회 공식 한국어 본문 표현을 가져왔다(`officialKorean: true`).
    검수 때 공식 사이트 본문과 대조한다.
  - 상태: 번역 초안(draft), 사람 검수 필요.
- KnoWhy #10 "What Fruit is White?" (어떤 열매가 흰가?)
  - 파일: `study/data/knowy-10.json`, 문단 10개, 그림 2개(설명 번역),
    각주 6개, 연결 구절 니파이이전서 8장 11절
  - 경전 인용(니파이이전서 8장 11절)은 교회 공식 한국어 본문을
    그대로 넣었다(`officialKorean: true`). 검수 때 대조한다.
  - 상태: 번역 초안(draft), 사람 검수 필요.
- 각주 한국어 번역은 아직 비워 두었다(status: collected).
- `node tests/knowy-evidence-data.test.cjs`와
  `node tests/final-315.test.cjs`를 실행해 모두 통과했다(로컬 저장소 복사본).

### 검수 수정 (2026-12-31) KnoWhy #1~#10 경전 인용·용어 대조

- 대조 기준: 앱에 저장된 한국어 경전 본문(`assets/data.js`)과 경전 안내서
  용어 목록. 2027-01-02에 고친 구절을 교회 공식 사이트와 다시 대조했고
  모두 같았다.
- 공식 본문이라고 표시했지만 본문과 달랐던 인용을 바로잡았다.
  - #5 니파이전서 2장 9절·10절, #6 옴나이서 1장 27절,
    #9 니파이전서 2장 6절·7절, 7장 22절, 5장 7절, #10 니파이전서 8장 11절
- 표기 수정: 사레이아 → 새라이아, 레이밴 → 라반, 제니프 → 지니프,
  니파이일서·니파이이전서 → 니파이전서, 기원전 → 주전(KnoWhy만).
- #5 이사야 48장 18절은 다른 성경 번역본이 들어 있어 교회 공식 사이트의
  본문으로 바꿨다. 상태는 모두 draft 그대로다.

### 7묶음 (2027-01-02) KnoWhy #11·#12·#13

- 글 번호는 세 페이지의 contentData.number로 확인했다.
- KnoWhy #11 "Why Did Nephi Write His Small Plates?"
  (니파이는 왜 작은 판을 기록했는가?)
  - 파일: `study/data/knowy-11.json`, 문단 14개, 그림 2개, 각주 5개,
    연결 구절 니파이전서 9장 4절
- KnoWhy #12 "Did Pre-Christian Prophets Know About Christ?"
  (그리스도 이전의 선지자들은 그리스도에 대해 알았는가?)
  - 파일: `study/data/knowy-12.json`, 문단 19개, 그림 4개, 각주 13개,
    연결 구절 니파이전서 10장 17절
- KnoWhy #13 "What Does the Virgin Mary Have to Do with the Tree of Life?"
  (동정녀 마리아는 생명나무와 어떤 관계가 있는가?)
  - 파일: `study/data/knowy-13.json`, 문단 12개, 그림 3개, 각주 7개,
    연결 구절 니파이전서 11장 18절
  - 11장 18절의 초기 영어 본문 “mother of God” 인용은 현행 공식 본문과
    달라 공식 한국어가 없다. 자체 번역이며 문단에 그렇게 적었다.
- 세 편 모두 표는 없다. 경전 인용은 교회 공식 사이트 본문을 그대로 넣었다.
  상태는 번역 초안(draft), 사람 검수 필요.
- 각주와 추가 자료(Further Reading)의 한국어는 비워 두었다.
- 확인이 필요한 용어: 신들의 회의(divine council), 엘 엘리온(El Elyon),
  큰 판·작은 판(large/small plates), 여인 예루살렘(Lady Jerusalem),
  여인 나사렛(Lady Nazareth), 인명 표기.
- 환경 메모: 수집 도구의 Node fetch가 프록시를 쓰지 않는 환경에서는
  curl로 받은 파일을 `--html`로 넣으면 된다. 도구가 목록을 다시 만들면서
  evidence-2의 제목·구절을 글 파일 값으로 바꾸므로 원래 값으로 되돌렸다.

### 8묶음 (2027-01-02) KnoWhy #14·#15·#16

- KnoWhy #14 "What was the Great and Terrible Gulf in Lehi’s Dream?"
  (리하이의 꿈에 나오는 크고 두려운 심연은 무엇이었는가?)
  - 파일: `study/data/knowy-14.json`, 문단 16개, 그림 3개, 각주 5개,
    연결 구절 니파이전서 12장 18절
- KnoWhy #15 "Were Plain and Precious Doctrines Lost?"
  (명백하고 귀한 교리들이 상실되었는가?)
  - 파일: `study/data/knowy-15.json`, 문단 21개(목록 3항목 포함), 그림 2개,
    각주 8개, 연결 구절 니파이전서 13장 26절
- KnoWhy #16 "Are There Really Only Two Churches?"
  (정말로 두 개의 교회만 있는가?)
  - 파일: `study/data/knowy-16.json`, 문단 17개, 그림 3개, 각주 9개,
    연결 구절 니파이전서 14장 10절
- 세 편 모두 표는 없다. 몰몬경과 성경 인용은 교회 공식 사이트의 한국어
  본문을 그대로 넣었다. 상태는 번역 초안(draft), 사람 검수 필요.
- 확인이 필요한 용어: 사해 사본(Dead Sea Scrolls), 공동체 규율
  (Community Rule), 인명 표기.

## 수집 대기

- KnoWhy #22 (제목 초벌 번역만 저장, 순서가 오면 수집)

## 다음 묶음 순서

1. KnoWhy #17 + Evidence #4 (특정 후 수집, 그다음 Evidence #5)
2. 이후 번호 순서대로. 없는 번호는 "없음"으로 적고 건너뛴다.
3. 새 글이 나오면 전체 범위를 갱신한다.

## 사람 검수가 필요한 부분

- 모든 편 용어·고유명사·문맥 검수 후에만 `reviewed`로 올린다.
  특히 로열 스카우즌(Royal Skousen) 표기는 교회 공식 사이트에서
  한국어 표기를 찾지 못해 영어 병기로 두었다. KnoWhy #4의
  트베트네스·릭스·칼라브로·톰슨·래플리 표기와 히에라틱(hieratic)
  표기, 니파이일서 1장 2절 공식 표현 대조도 검수 때 확정한다.
- 각주 한국어 번역 확정.
- KnoWhy #1의 Scripture Central 주소가 본문을 주지 않는 문제와
  그림 주소 출처 확인.
- Scripture Central 자료 재배포·번역 범위를 허가 문서에서 확인.
- 검수 담당자와 검수 주기 결정 (Peter).
