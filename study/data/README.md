# KnoWhy·Evidence 수집 자료

- 글마다 JSON 파일 하나(`knowy-<번호>.json`, `evidence-<번호>.json`)를 둡니다.
- `index.json`은 수집 목록이며, 앱 하단 스터디 패널이 이 목록을 읽어
  수집된 글을 구절과 연결합니다.
- 수집은 한 번에 한 글씩, 간격을 두고 합니다:
  `node preview/v3.3.0/collect-knowy.cjs --kind knowy --number <번호> --url <Scripture Central 주소> --refs <책.장.절>`
- 번역은 `docs/translation-rules.md` 규칙대로 문단별로 합니다. 성구 인용은
  공식 한국어 경전 본문을 그대로 넣습니다. 한 번 번역한 문단은 저장해
  다시 번역하지 않고, 원문이 바뀌면 바뀐 문단만 재번역합니다.
- 상태는 `collected → draft → reviewed` 순서로만 올립니다. 검수 전
  번역을 검수 완료처럼 표시하지 않습니다.
- 아직 수집·번역이 끝난 글은 없습니다. 자료를 지어내지 않습니다.
