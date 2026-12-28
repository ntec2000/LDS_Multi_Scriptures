# LDS 다국어 경전 Reader 3.3.13

다국어로 읽을 수 있는 경전 앱입니다. 문단마다 **제1 언어가 위에, 제2 언어가 아래에** 표시되며 기본값은 한국어 위, 영어 아래입니다. 언어 설정에서 제1·제2 언어를 선택할 수 있고, 불러올 수 없는 언어는 기본 한국어·영어로 표시됩니다. 번역은 교회 공식 번역본과 교회 번역 지침을 따릅니다.

- 한·영 경전·머리말 내장, 오프라인 읽기, 공식 음원 스트리밍
- 한국어·영어 동시 검색, 교리 익히기 96개, 성구 익히기(가리기 단계·플래시 카드·빈칸 채우기·출처 퀴즈·짝 맞추기·복습 일정), 읽기 계획·진도·백업
- 교회 자료실(라이브러리) 공식 자료 연결과 두 언어 문단 병행 표시
- 하단 스터디 패널에서 구절 본문과 KnoWhy/Evidence·관련 자료 확인

앱(Android)·웹(PWA)·데스크탑(Windows/macOS/Linux) 버전이 같은 코드로 동작합니다. 자세한 내용은 [docs/versions-app-web-desktop.md](docs/versions-app-web-desktop.md)를 보세요.

작업 기록은 [RELEASE-REPORT.md](RELEASE-REPORT.md), 기능 범위는 [FEATURES-ko-en.md](FEATURES-ko-en.md), 업데이트 이력은 [CHANGELOG.md](CHANGELOG.md)에 있습니다. Android/웹 소스와 빌드 안내는 [preview/v3.3.0](preview/v3.3.0/README-v3.3.0.md)에 있습니다.

교회 허가를 받았다고 Peter가 확인해(2026-12-28) KnoWhy·Evidence 수집 도구를 실행 단계로 올렸습니다(preview/v3.3.0/collect-knowy.cjs, 글 한 개씩 수집, 저장 번역 재사용, 바뀐 문단만 재번역, 검수 후에만 검수 완료 표시). 첫 수집 대상 KnoWhy #22(니파이일서 19장 1절)의 제목 초벌 번역과 연결 구절을 수집 대기로 저장했고, 본문 수집·문단별 번역은 재배포·번역 범위 확인과 검수 담당자 결정 뒤 한 글씩 진행합니다. 아직 수집·번역이 끝난 글은 없습니다. 교리 익히기 목록은 현재 공식 핵심 자료와 대조해 과정별 24개·총 96개가 정확히 맞습니다(docs/doctrinal-mastery-reconciliation.md). Android 서명 AAB·플레이 출시 준비는 docs/android-release.md, docs/play-store/에 정리했으며, Play Console 계정은 제한 상태로 비사업자 선언은 완료했고 신원 확인 문서가 심사 중이며, 심사 통과 뒤 전화번호 확인, 업로드 키·패키지 이름 확정·실기기 검증·스크린샷이 남았습니다. 최종 완료 상태는 [docs/completion-status-1228.md](docs/completion-status-1228.md)에 정리했습니다.

---

## 이전 3.2.0 기록

# LDS 다국어 경전 v3.2.0

한·영 본문, 공식 머리말과 소개를 저장해 읽는 경전 앱입니다.

- 한·영 3,168개 장 메타데이터, 소개·표제지 10개 페이지 내장
- 공식 음원이 등록된 장만 듣기 버튼 표시. 누를 때 스트리밍
- 공식 자료실 19개 분류를 외부 브라우저로 연결
- 새 서재형 홈, 이어 읽기, 다크·세피아 테마

웹 앱은 최초 온라인 실행 후 필수 파일을 저장하면 오프라인으로 읽을 수 있습니다.
음성·자료실에는 인터넷이 필요합니다. 추가 언어는 공식 사이트에서 이용하세요.
현재 공개 사이트를 자동으로 변경하지 않는 로컬 수정본입니다.

## 실행

웹 ZIP을 풀고 그 폴더에서 `python -m http.server 8767 --bind 127.0.0.1`을 실행한 뒤
브라우저에서 `http://127.0.0.1:8767/`을 엽니다.
소스 ZIP은 `web/` 폴더를 제공합니다.

## 검증 및 갱신 (소스 ZIP 루트)

```
node test-regressions.cjs
python collect_metadata.py
python collect_frontmatter.py
python package_release.py
```

metadata-cache는 출처와 수집 시각이 포함된 공식 원문 스냅샷입니다. 기존 스냅샷을
자동 덮어쓰지 않습니다. 공식 사이트 갱신을 수집하려면 기존 cache를 다른 폴더로
보관한 다음 수집 스크립트를 실행하세요. 두 수집 스크립트가 성공한 후 패키징하세요.

## Android

Gradle 8.7, JDK 17, Android SDK 34가 필요합니다.
`build_android.ps1 -SdkPath <SDK경로> -JavaPath <JDK경로> -GradlePath <gradle.bat경로>`로
Preview APK를 만듭니다. 패키지 ID는 com.lds.scripture.preview이므로 기존 앱과 별도 설치됩니다.
정식 업데이트는 기존 배포 서명키를 사용해 release 빌드해야 합니다.

기능·검증·제약 사항은 CHANGELOG-v3.2.0.md를 참고하세요.
