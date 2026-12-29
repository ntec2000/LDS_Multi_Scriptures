# KnoWhy·Evidence 축적 진행 현황

- 갱신일: 2026-12-29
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
| KnoWhy | 878 | 6 | 6 | 0 |
| Evidence | 566 | 2 | 2 | 0 |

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

- KnoWhy #4 "Did Ancient Israelites Write in Egyptian?"
  (고대 이스라엘인들은 애굽어로 기록했는가?)
  - 파일: `study/data/knowy-4.json`, 문단 17개, 그림 2개, 각주 17개,
    연결 구절 니파이전서 1장 2절
  - 경전 인용구("유대인의 학문과 애굽인의 언어", "개정된 애굽어")는
    교회 공식 한국어 경전 본문(니파이전서 1장 2절, 몰몬서 9장 32절)
    표기를 그대로 사용했다(`officialKorean: true`).
  - 상태: 번역 초안(draft), 사람 검수 필요.
- Evidence #2 "Book of Mormon Evidence: Earliest Manuscripts"
  (몰몬경 증거: 가장 이른 원고들)
  - 파일: `study/data/evidence-2.json`, 문단 27개, 그림 5개, 각주 18개,
    연결 구절 니파이전서 13장 29절, 앨마서 41장 14절, 힐라맨서 1장 15절
  - 니파이전서 13장 29절 인용은 교회 공식 한국어 본문을 바탕으로
    원본 원고의 & 오류 위치를 드러나게 옮겼다(`officialKorean: true`,
    검수 때 확정). 앨마서 41장 14절 인용은 원본 원고의 복수형(Sons)을
    보여 주는 원고 문장이라 공식 본문으로 표시하지 않았다.
  - 상태: 번역 초안(draft), 사람 검수 필요.
- 각주 한국어 번역은 아직 비워 두었다(status: collected).

### 4묶음 (2026-12-29) KnoWhy #5·#6

- Evidence #3의 공식 주소를 이번 실행에서 특정하지 못해, 지시된
  묶음 방식(KnoWhy 2~3편)대로 KnoWhy #5·#6을 먼저 축적했다.
  후보 글 두 편(An Unfamiliar Text는 #107, Jerusalem's Elevation은
  #72)은 수집 도구의 번호 검사에서 걸러져 저장하지 않았다.
  Evidence #3 주소 확인이 다음 묶음의 첫 일이다.
- KnoWhy #5 "Did Lehi Use the Poetry of the Ancient Bedouin?"
  (리하이는 고대 베두인의 시를 사용했는가?)
  - 파일: `study/data/knowy-5.json`, 문단 23개(목록 7항목 포함),
    그림 2개, 각주 10개, 연결 구절 니파이전서 2장 9절·10절
  - 경전 인용(니파이전서 2장 9절에서 10절, 이사야 48장 18절)은
    교회 공식 한국어 본문을 그대로 넣었다(`officialKorean: true`).
  - 상태: 번역 초안(draft), 사람 검수 필요.
- KnoWhy #6 "Why Does Nephi Always Go Down to the Wilderness and
  Up to Jerusalem?" (니파이는 왜 항상 광야로 내려가고
  예루살렘으로 올라가는가?)
  - 파일: `study/data/knowy-6.json`, 문단 20개, 그림 3개, 각주 4개,
    연결 구절 니파이전서 3장 4절
  - 옴나이서 1장 27절 인용은 교회 공식 한국어 본문 표기를
    바탕으로 옮겼다(`officialKorean: true`). 원문의 ālâ 표기
    깨짐(āl&acirc;)은 ālâ로 바로잡아 옮겼다.
  - 상태: 번역 초안(draft), 사람 검수 필요.
- 목록 덩어리가 있는 글(KnoWhy #5)에서 덩어리 수 검사가 문단 수보다
  적게 세던 문제를 고쳤다. 목록은 항목 수만큼 세고, 목록 항목의
  eng/kor 짝 검사도 추가했다.
- 각주 한국어 번역은 아직 비워 두었다(status: collected).

## 수집 대기

- KnoWhy #22 (제목 초벌 번역만 저장, 순서가 오면 수집)

## 다음 묶음 순서

1. Evidence #3 공식 주소 확인 후 수집·번역 + KnoWhy #7
2. 이후 번호 순서대로. 없는 번호는 "없음"으로 적고 건너뛴다.
3. 새 글이 나오면 전체 범위를 갱신한다.

## 사람 검수가 필요한 부분

- 모든 편 용어·고유명사·문맥 검수 후에만 `reviewed`로 올린다.
  특히 로열 스카우즌(Royal Skousen) 표기는 교회 공식 사이트에서
  한국어 표기를 찾지 못해 영어 병기로 두었다.
- 각주 한국어 번역 확정.
- KnoWhy #1의 Scripture Central 주소가 본문을 주지 않는 문제와
  그림 주소 출처 확인.
- Scripture Central 자료 재배포·번역 범위를 허가 문서에서 확인.
- 검수 담당자와 검수 주기 결정 (Peter).
