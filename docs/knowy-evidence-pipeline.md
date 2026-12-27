# KnoWhy·Evidence 수집·번역·저장 규칙

- 작성일: 2026-12-28 (Reader 3.3.11에서 수집 도구 실행 단계로 올림)
- 허가: Peter가 교회 자료 사용 허가를 다 받았다고 확인했습니다(2026-12-28).
- 목적: Scripture Central 자료를 가져와 교회 자료 한국어 번역 규칙(docs/translation-rules.md)에 맞게 번역하고,
  한글 위·영어 아래 문단별로 표시한다. **자료를 지어내지 않는다.**
  수집·번역·검수가 끝나지 않은 글은 앱에서 "준비 중"으로 표시한다.

## 자료 형식 (한 글 = 한 파일)

저장 위치: 저장소 `study/data/` 아래, 글마다 JSON 파일 하나.
한 번 번역한 자료는 이 파일에 저장해 다시 번역하지 않고 재사용한다.

```json
{
  "id": "knowy-000",
  "kind": "knowy",
  "sourceUrl": "https://scripturecentral.org/...",
  "sourceTitle": "원문 제목",
  "refs": ["1-ne.1.1"],
  "collectedAt": "2026-12-28",
  "translation": {
    "status": "draft",
    "translatedAt": null,
    "reviewedAt": null,
    "reviewer": null,
    "guideline": "https://claude.ai/artifact/NBXgLGjyFP5vatjJ1ZzHVG#e9124b33-0f52"
  },
  "paragraphs": [
    { "id": "p1", "eng": "원문 문단", "kor": "번역 문단" }
  ]
}
```

- `refs`는 문단 고유 번호(`책.장.절`, 예: `1-ne.1.1`)로 적어 본문·기록과 연결한다.
- `paragraphs`는 원문과 번역을 문단 단위로 짝지어 저장한다. 표시 순서는 제1 언어 위, 제2 언어 아래.
- `translation.status`는 `draft`(자동/초벌 번역) → `reviewed`(검수 완료) 순서로만 올린다.
  앱은 검수 상태를 그대로 표시하고, 검수 전 자료를 검수 완료처럼 보여 주지 않는다.

## 수집·업데이트 순서

1. Scripture Central에서 새 글을 확인한다. 이미 저장된 `sourceUrl`은 건너뛴다.
2. 원문 문단을 그대로 저장한다. 원문을 고쳐 쓰지 않는다.
3. 번역 규칙의 용어집을 고정해 번역한다. 성구 인용은 직접 번역하지 않고
   공식 한국어 경전 본문을 그대로 넣으며, 없으면 비워 두고 표시한다.
4. 번역 결과를 `draft` 상태로 저장하고, 검수 후 `reviewed`로 바꾼다.
5. 자료 파일이 갱신되면 앱이 새 자료를 가져와 자동 업데이트한다.
   자료 업데이트와 앱 버전 업데이트는 따로 관리한다.
6. 업데이트에 실패하면 이전 자료를 그대로 쓴다.

## 지키는 것

- 허가 문서는 심사 제출용으로 보관한다. 검수 전 번역을 공식 번역처럼 표시하지 않는다.
- 다른 앱의 본문·그림·디자인을 복사하지 않는다. 기능과 구조만 참고한다.
- 번역이 없는 글, 수집이 안 된 글은 빈칸으로 두지 않고 "준비 중"으로 정직하게 표시한다.
- 개인 공부 기록(북마크·형광펜·노트·태그·공책)은 기기 안에만 저장하고,
  이 자료 파일에 섞지 않는다.

## 실행 준비 (Reader 3.3.9, 코드·테스트 완료)

수집 도구(preview/v3.3.0/collect-knowy.cjs)가 글 한 개씩 원문 문단을
저장하고 study/data/index.json 목록을 갱신한다. 아직 수집·번역이 끝난
글은 없으며, 번역은 규칙대로 문단별로 하고 검수 후에만 reviewed가 된다.

- 코드: `assets/knowy-pipeline.js` (`window.KnowyPipeline`, Node에서도 사용)
- 테스트: `preview/v3.3.0/test-knowy-pipeline.cjs` (GitHub Actions 자동 실행)

### 상태 전이

`collected`(원문만 수집) → `draft`(문단별 번역, 검수 전) →
`reviewed`(사람 검수 완료) 순서로만 올린다. 단계를 건너뛸 수 없고,
원문이 바뀌면 `reviewed` → `draft`로 내려 재검수한다.

- `draft`로 올리려면 모든 문단에 번역이 있고 번역일(`translatedAt`)이
  있어야 한다. 번역이 빈 문단이 있으면 올릴 수 없다(지어내기 방지).
- `reviewed`로 올리려면 검수자(`reviewer`)와 검수일(`reviewedAt`)이
  반드시 있어야 한다.
- 앱 표시는 상태 그대로다: 준비 중 / 초벌 번역 (검수 전) / 검수 완료 번역.

### 스키마 검증

`validateArticle()`이 자료 파일 한 개를 검사한다: id·kind(knowy/evidence),
Scripture Central 출처 주소, 원문 제목, 수집일, 성구 참조 형식
(`책.장.절`), 상태별 필수 항목, 문단 id 중복, 원문·번역 누락.

### 성구 인용 공식 한국어 필수 표시

인용 문단은 `quote: true`로 표시하고, 기계 번역이 아닌 **공식 한국어
경전 본문**을 `kor`에 넣으며 `officialKorean: true`를 붙여야 한다.
없으면 검증 오류(`official-korean-required`)가 나고 상태를 올릴 수 없다.

### 원문 변경 감지·재사용

- 상태 전이 때 문단마다 원문 해시(`sourceHash`)를 고정한다.
- `detectSourceChange()`가 새로 수집한 원문과 비교해 바뀐/추가/삭제
  문단을 알려 준다. 바뀐 문단은 옛 번역을 재사용하지 않고 재번역
  대상(`needsRetranslation`)이 되며, 안 바뀐 문단은 저장 번역을 그대로
  재사용한다(다시 번역하지 않음).

### 수집 실행 체크

- [x] 교회 자료 사용 허가 확인 (Peter 확인, 2026-12-28)
- [x] 수집 도구 실행 단계로 올림 (글 한 개씩, 대량 수집 금지)
- [x] 자료 파일 저장 위치(`study/data/`)와 앱 목록 연결 확정
- [ ] 검수 담당자와 검수 주기 결정 (그 전에는 reviewed로 올리지 않음)
