# KnoWhy·Evidence 수집 실행

- 작성일: 2026-12-28 (Reader 3.3.13에서 첫 수집 대상 확정)
- 규칙: docs/translation-rules.md, docs/knowy-evidence-pipeline.md
- 허가: Peter가 교회 자료 사용 허가를 다 받았다고 확인했습니다(2026-12-28).
  그래서 수집 준비를 실행 단계로 올렸습니다.

## 실행 도구

`preview/v3.3.0/collect-knowy.cjs` — 글 한 개씩만 수집합니다.
사이트에 부담을 주지 않도록 한 번에 한 글, 간격을 두고 실행합니다.
대량 수집은 하지 않습니다.

```bash
node preview/v3.3.0/collect-knowy.cjs --kind knowy --number <번호> \
  --url https://scripturecentral.org/<글 주소> --refs <책.장.절,...>
```

- 원문 문단을 그대로 `study/data/<kind>-<번호>.json`에 저장합니다
  (`collected`). 원문을 고쳐 쓰지 않고, 번역을 지어내지 않습니다.
- 이미 저장된 글이면 원문 변경을 감지합니다. 안 바뀐 문단의 저장 번역은
  그대로 재사용하고(다시 번역하지 않음), 바뀐·새 문단만 재번역 대상으로
  비웁니다. 옛 번역을 새 원문에 붙이지 않습니다.
- `study/data/index.json` 목록을 갱신합니다. 앱 하단 스터디 패널이 이
  목록을 읽어 수집된 글을 구절과 연결하고, 검수 상태를 그대로 표시합니다.
- 성구 인용 문단(blockquote)은 `quote:true`로 표시됩니다. 공식 한국어
  경전 본문을 넣고 `officialKorean:true`를 붙여야 하며, 기계 번역으로
  채우지 않습니다.
- 저장해 둔 HTML로도 수집할 수 있습니다(`--html 파일.html`, 오프라인 확인용).

## 번역·검수 순서

1. 수집한 글의 문단을 번역 규칙 용어집을 고정해 문단별로 번역합니다.
   제목·소제목·이름·성구 출처 표기는 규칙대로 맞춥니다.
2. 번역 결과를 `draft` 상태로 저장합니다. 자동 번역은 참고용 초벌이며
   검수를 대신하지 않습니다.
3. 사람이 용어·이름·문맥을 검수한 뒤에만 `reviewed`로 올립니다.
   검수자·검수일이 반드시 있어야 합니다.
4. 원문이 바뀌면 바뀐 문단만 재번역하고 재검수합니다.
5. 자료 파일이 갱신되면 앱이 새 자료를 가져옵니다. 자료 업데이트와
   앱 버전 업데이트는 따로 관리하고, 실패하면 이전 자료를 씁니다.

## 첫 수집 대상 (Reader 3.3.13)

- KnoWhy #22 — 원문 제목과 출처 주소, 연결 구절(니파이일서 18장 25절,
  19장 1절)을 확인해 `study/data/index.json`의 수집 대기(targets)에
  저장했습니다. 제목 초벌 번역(검수 전)만 함께 저장했고 본문은 아직
  저장하지 않았습니다.
- Scripture Central은 교회와 별도 기관입니다. 교회 허가와 별개로,
  이 기관 자료의 재배포·번역 범위를 허가 문서에서 확인한 뒤 본문을
  수집합니다. 확인이 끝나면 아래 명령으로 한 글만 수집합니다.

```bash
node preview/v3.3.0/collect-knowy.cjs --kind knowy --number 22 \
  --url https://scripturecentral.org/knowhy/what-kind-of-ore-did-nephi-use-to-make-the-plates \
  --refs 1-ne.18.25,1-ne.19.1
```

- 수집 도구는 뉴스레터 안내와 추가 자료(Further Reading) 목록을 본문으로
  수집하지 않고, 각주는 `footnote` 표시를 붙여 보존합니다.
- 수집된 글은 하단 스터디 패널에서 문단 고유 번호(책.장.절)로 연결되며,
  번역 상태와 원문 링크가 함께 표시됩니다. 같은 장의 다른 절에는
  연결되지 않습니다.

## 현재 상태

- 수집 도구·목록 연결·테스트 완료 (Reader 3.3.11).
- 번역·검수 대기열 보고 추가 (Reader 3.3.12): `node preview/v3.3.0/translation-queue.cjs`
  수집 대기 글 수도 함께 셉니다.
- 아직 본문 수집·번역이 끝난 글은 없습니다. 수집 대기 1개(KnoWhy #22)입니다.
- 검수 담당자와 검수 주기는 Peter가 정하면 됩니다. 그 전에는 어떤 글도
  `reviewed`로 올리지 않습니다.
