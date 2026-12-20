# 경전 연구 자료의 번역·저장·업데이트 모듈

## 현재 결과

기존 v3.2.0 배포본과 분리한 개발용 모듈입니다. 실제 Scripture Central 원문은 포함하지 않습니다.
공식 데이터 공급원, 번역 서버, 운영 스케줄러는 아직 연결되지 않았습니다.
현재 구현은 허가된 JSON 원문을 받아 이력 저장 → 번역 어댑터 호출 → 공개 JSON 생성 →
뷰어에서 새 자료 확인/기기 저장까지입니다. 사이트를 자동 감시하거나 실제 글을 번역한 상태는 아닙니다.

## 사용자가 보게 될 흐름

1. 앱에 저장된 영어·한국어 자료를 먼저 표시합니다.
2. 접속 시 같은 서버의 published.json을 확인합니다. 재접속과 ‘새 자료 확인’에서도 확인합니다.
3. 새 글은 번호순으로 추가합니다. 번역 상태는 ‘자동 번역 초안 · 검수 전’ 또는 ‘검수 완료’로 표시합니다.
4. 번역 실패 글은 게시하지 않고 재시도 목록에 남깁니다. 기존 번역은 계속 보존합니다.
5. 나중에 원문이 바뀌면 새 수정본을 따로 보관합니다. 이전 원문·번역은 SQLite에서 삭제하지 않습니다.
6. 앱 업데이트 파일에도 같은 published.json을 포함하여 온라인 자료와 배포 자료를 일치시킵니다.

‘접속하는 동시에 번역’은 기기에서 직접 실행하지 않습니다. 운영 서버가 공급원에서 새 글을
확인하고 번역 작업을 실행한 뒤 게시해야 합니다. 번역 시간 동안 기존 글을 읽도록 합니다.
접속 기반 즉시 갱신을 원하면 서버에 인증된 작업 큐·중복 실행 잠금·요청 횟수 제한을 갖춘
갱신 요청 API를 추가하고 작업 완료 후 뷰어가 재조회해야 합니다. 현재는 게시된 결과 확인만 구현했습니다.

## 파일

- sync.py: SQLite 버전 이력, 원문 검증, 번역 요청, 실패 재시도, 검수 승인, 원자적 게시
- update.py: 한 번의 가져오기·번역·게시 실행
- translation-skill.md: 설치된 korean-church-translation 지침 사본
- index.html / viewer.js: 문단별 영어→한국어, 분류·번호순 목록, 기기 저장 뷰어
- published.json: 빈 배포 자료. 실제 글로 오인할 샘플을 넣지 않음
- test_sync.py: 자체 작성 검사 데이터로 수행하는 회귀 검사

## 원문 입력 계약

feed.json은 다음 구조의 배열입니다. 실제 콘텐츠 이용 허가는 운영자가 확인하고 reference에
허가 문서 식별자를 기록해야 합니다. 이 필드 자체가 이용 허가를 부여하거나 진위를 검증하지는 않습니다.

```json
[
  {
    "series": "knowhy",
    "number": 1,
    "title": "영어 원제",
    "url": "https://scripturecentral.org/knowhy/실제-원문-주소",
    "permission": {"translateAndRedistribute": true, "reference": "허가 문서 식별자"},
    "blocks": [{"id": "p1", "type": "paragraph", "en": "허가된 원문 문단"}]
  }
]
```

series는 knowhy/evidence, block type은 heading/paragraph/scripture/footnote/caption입니다.
경전 인용 블록에는 공식 사이트에서 확인한 officialKo와 officialUrl이 반드시 필요합니다.
자동으로 인용을 탐지하거나 공식 구절을 조회하는 단계는 공급원 어댑터에서 구현해야 합니다.
공식 번호를 사용하고 누락된 번호를 임의 생성하지 않습니다. 전 목록 대조는 공급원 연동 후 수행합니다.

## 번역 서비스 연결

STUDY_TRANSLATOR_URL은 운영자의 HTTPS 번역 어댑터 주소입니다. 필요한 경우
STUDY_TRANSLATOR_TOKEN을 환경변수로 설정합니다. 어떤 특정 번역 업체에도 아직 연결하지 않았습니다.
API 키를 HTML·JavaScript·배포 ZIP에 넣지 않습니다.

어댑터는 POST로 rules, instruction, source를 받고 다음 JSON을 반환해야 합니다.

```json
{"titleKo":"한국어 제목","blocks":[{"id":"p1","ko":"번역된 문단"}]}
```

문단 순서·누락·공식 경전 문구의 일치는 코드로 검사합니다. 일반 교회 용어·인명·문맥의 정확성은
프롬프트만으로 보장되지 않으므로 검수 후 승인합니다. 각주와 이미지 출처는 데이터에서 보존하며,
기존 번역 스킬의 삭제 지침보다 이번 앱의 출처 보존 요구를 우선합니다. 채팅용 검토 문구는 JSON에 넣지 않습니다.

## 실행

Python 3.10 이상, Node.js(문법 검사에만 필요). 추가 Python 패키지는 필요 없습니다.

```powershell
python -m unittest -v test_sync.py
python sync.py ingest feed.json
python sync.py translate --limit 10
python sync.py status
python sync.py approve knowhy 1 <검수한-revision값>
python sync.py publish published.json
# 또는 한 번의 갱신 실행
python update.py feed.json --limit 10
python -m http.server 8770 --bind 127.0.0.1
```

브라우저에서 http://127.0.0.1:8770/ 을 엽니다. 검수 전 초안도 자동 게시하되 초안임을 표시합니다.
서버 운영 시 주기 실행은 단일 작업자로 구성하고 DB를 백업합니다. 승인 처리는 작업 실행과 겹치지 않게 운영합니다.
업데이트 번역 건수는 limit으로 제한합니다. 실패 재시도 횟수·요금 상한·장시간 작업 큐는 운영 연동 시 추가해야 합니다.

## 앱에 통합하는 단계

1. 허가된 공급원 연결과 번역 서비스 결정 후 실제 글 1개로 통합 검증.
2. 이 폴더의 뷰어 파일을 앱의 study/에 넣고 자료실에 ‘경전 연구’ 메뉴 연결.
3. 기존 서비스 워커 CORE에 study/index.html, viewer.js를 넣어 화면 자체도 오프라인 설치.
4. published.json은 서버 최신 자료와 설치된 번들 자료를 구분해 갱신. 정적 배포만 사용하는 경우
   운영 작업이 JSON을 재배포한 뒤 앱이 이를 받습니다. GitHub Pages 자체에서는 Python 번역 작업을 실행할 수 없습니다.
5. 전체 자료 운영판은 localStorage 대신 IndexedDB로 바꾸고 문서별 분할 다운로드·버전 단조 증가·삭제/철회 정책 추가.
6. 배포 직전 published.json과 SQLite 백업을 같은 릴리스 번호로 보관하고 출처·허가 범위 확인.

현재 뷰어의 localStorage는 소규모 시범용입니다. 용량 초과 시 기존 자료를 유지하고 오류를 표시합니다.
브라우저 저장소가 삭제되면 기기 사본도 사라지므로 SQLite 원본 아카이브가 기준입니다.
최신 글의 철회/정정과 구버전 서버로의 롤백 처리는 운영판 구현 항목입니다.
이 모듈은 기존 APK/웹 ZIP에 아직 합치지 않았으며, 실제 브라우저 및 실제 번역 서버 E2E 검증은 남아 있습니다.

## 확인한 출처

- https://scripturecentral.org/knowhy
- https://scripturecentral.org/evidence
- https://scripturecentral.org/policies
- 공식 한국어 경전: https://www.churchofjesuschrist.org/study/scriptures?lang=kor

전체 본문 번역·재배포가 허용된 자료 공급이 필요합니다. 개발사 문의나 공개 사이트 변경은 수행하지 않았습니다.
