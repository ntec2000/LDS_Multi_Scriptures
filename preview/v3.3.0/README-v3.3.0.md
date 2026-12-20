# LDS 경전 v3.3.0 개발본

## 구현한 내용

- 경전 홈에서 ‘경전 연구 서재’로 이동. 기존 한·영 경전/머리말/음원 목록 유지.
- 모바일용 남색·종이색 연구 서재, 큰 터치 영역, 다크 테마, 글자 확대, 키보드 포커스.
- 한·영 제목·본문·표 셀·관련 경전·번호 검색, 제목 우선순위, 번호순/최신순, 20개씩 표시.
- 구조화된 표(행·열 병합 포함), 그림 확대, 캡션·출처, 원문 링크.
- IndexedDB 저장, 내장 자료 우선 표시, 게시 자료 병합, 이전 세대 자료로의 롤백 차단.
- BYU RSC, Joseph Smith Papers, FAIR, Interpreter, John Hilton III, followHIM 등 8개 자료 링크.
- 개인 HTTPS 자료 링크를 기기에 추가/삭제. 본문 자동 수집은 하지 않음.
- 휴대폰 자료 JSON 내보내기와 다음 배포본으로 편입하는 promote.cjs.

## 서버 없이 휴대폰에서 번역

사용자 요청에 따라 번역 서버를 필수 구성에서 제외했습니다.
Android에 Google ML Kit 영어→한국어 번역 코드를 연결했습니다. Wi-Fi에서 모델을 준비한 뒤
기기에서 번역합니다. 번역할 본문을 별도 번역 서버에 전송하는 코드를 넣지 않았습니다.
일반 웹 브라우저에서는 기기 번역 버튼을 비활성화하고 Android 전용이라고 안내합니다.

기기 번역기는 LLM 프롬프트형 스킬을 실행하지 않습니다. 전체 단어 입력용 고정 용어 사전과
공식 경전 문자열 보존을 구현했지만 문장 속 모든 용어·고유명사의 정확성은 보장하지 않습니다.
자동 결과는 초안이며, 공식 경전 인용 블록에는 검증된 officialKo가 없으면 번역을 중단합니다.
기존 자료의 정식 내장본은 korean-church-translation 규칙으로 사전 번역·검수해야 합니다.

### 아직 연결되지 않은 부분

- 실제 KnoWhys/Evidences 전체 원문·번역은 포함하지 않았습니다. 두 데이터 JSON은 비어 있습니다.
- Scripture Central의 새 글을 직접 발견·가져오는 공급원 어댑터와 사용 허가는 미확정입니다.
- published.json 계약은 정적 자료 파일입니다. 서버 번역이 필요하다는 뜻이 아닙니다.
  웹에서는 같은 출처의 최신 파일을 읽고, 현재 Android 개발본은 패키지 안의 파일을 읽습니다.
  따라서 현재 Android에서 실제 사이트 새 글 자동 발견은 동작하지 않습니다.
- 새 글이 이 형식으로 공급될 때, titleKo가 빈 글을 준비된 기기 모델로 번역·저장하는 흐름을 구현했습니다.
- 실제 기기에서 모델 다운로드·번역·파일 저장을 실행한 검증은 남아 있습니다.
- 서버 없이 여러 사용자 기기의 번역을 자동 수집하는 것은 구현하지 않았습니다.
  각 기기에서 내보낸 JSON을 개발 PC에서 모아 검수한 뒤 다음 업데이트에 넣습니다.

## 자료 구조와 업데이트

schema=2, generation=증가하는 정수, articles=[...]입니다. 글 키는 series+number,
원문 수정본 키는 revision입니다. 기존 study-tools의 원문 보존·번역 도구는 PC 사전 제작용으로
남겼습니다. 해당 폴더 README의 서버 운영 설명은 이전 설계이며 이 문서가 우선합니다.

이미지 src는 media/파일명.png|jpg|jpeg|webp만 허용합니다. 표는 rows 안에 셀을 넣고
en,ko,colspan,rowspan,header를 사용합니다. 원본 HTML·스크립트·SVG는 실행하지 않습니다.
이미지의 사용 허가·바이너리 확인 후 study/media/에 저장해야 합니다. 원문 이미지 자동 추출은 미구현입니다.

내보내기 → PC에서 교회 용어·경전·표·그림 검수 → 해당 글 status를 reviewed로 지정 →
`node promote.cjs reviewed-export.json` → 웹/Android 재빌드 순서로 내장 자료에 합칩니다.
같은 세대에서 같은 글이 수정될 때는 게시 generation과 revision을 함께 갱신해야 합니다.
기기 사본은 브라우저 데이터 삭제 시 없어질 수 있으므로 내보내기 백업을 권합니다.

## 보안 조치와 범위

- 연구 서재에 CSP, textContent 기반 출력, HTTPS 링크, 이미지 경로 제한, 구조 검증 적용.
- JavaScript에 API 키 없음. Python SQL은 매개변수 바인딩. 원문 이력 삭제 안 함.
- Android는 WebViewAssetLoader, 파일/콘텐츠 접근 차단, mixed content 차단, 외부 HTTPS 브라우저 연결.
- 범용 JavascriptInterface 제거. 기기 번역 메시지는 앱 HTTPS 출처와 메인 프레임만 허용.
- Android 백업 비활성화, 평문 통신 금지, 화면 시스템 바 여백 처리.
- 전체 구형 경전 코드에 대한 보안 인증 또는 외부 침투검사는 수행하지 않았습니다.
- 앱 로컬 출처가 file://에서 HTTPS로 바뀌므로 기존 앱의 메모/설정 이전은 정식 출시 전 해결해야 합니다.

## 디자인과 검증

적용 스킬: codebase-design, frontend-design, accessibility, owasp-security.
방향: 차분한 연구 서재. 시스템 명조 제목과 산세리프 UI, 남색/따뜻한 종이색, 금색 구분선.
외부 글꼴이나 장식용 애니메이션을 추가하지 않았습니다. 주관적인 디자인 점수는 사용하지 않았습니다.

- Python 저장/번역 형식 검사 7개, Node 검색/갱신/구조 검사 8개.
- 실제 Edge: 390px 뷰포트(문서 폭 375px)와 1280px(문서 폭1265px), 가로 넘침 없음.
- 자체 작성 시험 글로 표 셀 한국어 검색, 병합 열, 영어/한국어 문단, 그림 로딩/확대, 글자 확대 확인.
- 개인 링크 저장 후 새로고침 유지, 검색 결과 없음, 다크 테마 확인.
- 실제 연구 콘텐츠를 시험 데이터로 위장해 넣지 않았으며 qa/는 배포에서 제외합니다.
- 실제 Android/iOS 기기 조작, 전체 스크린리더, 대량 자료의 성능·저장 용량 검사는 미실시.

## Android 출시 준비

Gradle 9.4.1, Android Gradle Plugin 9.2.1, JDK17, compile/target API36, min API23.
web/ 내용을 android/app/src/main/assets/www/에 복사해 빌드합니다.
debug는 com.lds.scripture.preview 별도 테스트 앱입니다. release는 기존 LDS_UPLOAD_* 서명 환경변수 사용.
스토어 제출에는 정식 서명 AAB, Play Console 계정, 개인정보처리방침 URL과 실제 SDK 데이터 처리 신고,
콘텐츠 이용 허가 및 번역 품질 검수, 실제 기기 테스트가 필요합니다. iOS 프로젝트는 포함하지 않았습니다.
스토어 출시나 GitHub 공개 배포는 하지 않았습니다.

공식 근거:
- https://support.google.com/googleplay/android-developer/answer/11926878
- https://developers.google.com/ml-kit/language/translation/android
- https://developers.google.com/ml-kit/language/translation/translation-language-support
- https://developer.android.com/privacy-and-security/risks/webview-unsafe-file-inclusion

## 추가 자료 추천과 확장

| 출처 | 구분 | 추천 기능 |
|---|---|---|
| https://www.churchofjesuschrist.org/study?lang=kor | 교회 공식 | 공식 경전·교재 대조 |
| https://www.josephsmithpapers.org/articles/editorial-method | 사료 프로젝트 | 교리와 성약 관련 원본 기록 연결 |
| https://rsc.byu.edu/about-us | BYU 대학 연구 | 책·장·절별 연구 논문 링크 |
| https://scripturecentral.org/ | 독립 연구 기관 | KnoWhys/Evidences 번호별 연구 |
| https://www.fairlatterdaysaints.org/about/faq-html | 독립 단체 | 질문별 해설 링크 |
| https://interpreterfoundation.org/ | 독립 학술 기관 | 심화 연구·참고문헌 |
| https://johnhiltoniii.com/seekingjesus/ | 개인 강의 | 주제별 강의 연결 |
| https://followhim.co/ | 독립 팟캐스트 | 주간 학습 자료 연결 |

현재는 이 출처들의 링크만 추가했습니다. 전체 본문 복제·번역은 허용 범위를 따로 확인해야 합니다.
다음 확장 추천: 개인 링크에 경전 책/장/절 태그, 메모, 읽음 표시를 붙이고 기존 경전에서 관련 자료를
찾도록 연결. 공식/대학/독립/개인 출처와 기계 번역/검수 완료 상태는 별도로 표시합니다.

## 최종 빌드 기록

총 26개 자동 검사 통과. API36 assembleDebug 성공. AGP 기본 AAPT가 PNG 열기 오류를 일으켜
공식 SDK build-tools 36.0.0 AAPT로 비교 검증 후 빌드했습니다. override는 실험적 Gradle 옵션이므로
정식 릴리스 CI에서는 빌드 도구 호환성을 다시 검증해야 합니다. libtranslate_jni.so 심볼 제거 경고가
있었으며 라이브러리를 그대로 패키징했습니다. 실제 기기 번역 및 16KB 메모리 페이지 호환성 검증은 남아 있습니다.
Google ML Kit의 모델 다운로드 및 SDK 데이터 처리 내역은 Play 데이터 보안 신고 시 별도로 확인해야 합니다.

## 2026-12-20 검색·소개 추가

전체 경전의 한국어와 영어를 함께 검색합니다. 여러 단어 AND·정확한 문구·장:절 주소와 절 범위·경전 범위 선택·30개씩 결과 표시를 지원합니다. 검색 기록은 기기에만 저장하고 삭제할 수 있습니다. 앱 소개 화면에 사용법, 개발 상태, 변경 이력과 GitHub 최신 정식 배포 확인을 넣었습니다.

검증: 검색 핵심 7개, 실제 경전 38,225개 결과 및 연속 입력 취소, 연구 서재 8개, 기존 경전 회귀 11개 통과. 최신 검색 화면의 실제 모바일 UI와 Android 번역 모델은 추가 기기 검증이 필요합니다.
