# Android 프로젝트 통합 전 점검

2026-12-29 · #30 재배정 · #47 병합 직후 d0fb18e 기준

출시 빌드는 루트 `android/`를 기준으로 검토한다. 이 문서는 이관 전 조사이며 앱, 빌드 설정, 버전, 서명, 개인 기록을 변경하지 않는다.

## 차이와 유지 조건

- 루트 기본값은 3.2.5(30205), `io.github.ntec2000.scriptures`이다. 미리보기 폴더는 3.3.13(30313), `com.lds.scripture`에 디버그용 `.preview` 접미사를 사용한다. 실제 배포 APK의 앱 ID와 서명은 별도로 비교해야 한다. 기존 설치본의 업데이트 호환성을 가정하지 않는다.
- `preview/v3.3.0/android`에는 DeviceTranslation.java, MainActivity의 자료 내보내기 및 파일 선택 처리 코드가 있다. 현재 루트에는 동일한 구현이 없다. 미리보기 웹의 study/books.html, hub.html 등도 별도 보존한다. 출시 화면에 자동으로 포함하지 않는다.
- 두 경로의 LibraryPages.java는 현재 동일하다. 루트 구현을 기준으로 검사하되, 이관 전까지 이전 경로를 사용하는 검사도 유지한다.

## 참조 목록

- 직접 참조하는 검사와 빌드 파일은 `tests/final-315.test.cjs`(LibraryPages.java 및 sync-android-web.cjs), `.github/workflows/test.yml`, `preview/v3.3.0/build-android.ps1`, `preview/v3.3.0/test-android-sync.cjs`이다. #48도 미리보기 검사를 유지한다.
- 경로가 명시된 문서는 CHANGELOG.md, FEATURES-ko-en.md, docs/android-release.md, docs/final-audit-319.md, docs/knowy-evidence-collection.md, docs/knowy-evidence-pipeline.md, docs/scriptures-development-plan.md, docs/versions-app-web-desktop.md, preview/v3.3.0/README-v3.3.0.md, study/data/README.md이다.

## 다음 검토

1. Claude의 출시 빌드 변경과 겹치지 않게 루트 테스트의 경로 전환을 먼저 별도 검토한다.
2. 미리보기 전용 기능별 보존 여부와 기존 앱별 개인 기록 이전 가능성을 확인한다. 테스트를 삭제해 통과시키지 않는다.
3. 루트 빌드와 설치 테스트 결과를 분리해 기록한다. Peter 승인 전 폴더 삭제나 병합은 진행하지 않는다.
