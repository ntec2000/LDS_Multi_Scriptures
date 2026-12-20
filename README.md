# LDS 다국어 경전 3.3.0-preview.1

이번 안정화 작업과 남은 검증은 [작업 기록](RELEASE-REPORT.md), [기능 범위](FEATURES-ko-en.md), [업데이트 이력](CHANGELOG.md)에 기록했습니다. 최신 Android/웹 소스와 빌드 안내는 [preview/v3.3.0](preview/v3.3.0/README-v3.3.0.md)에 있습니다.

KnoWhy/Evidence 전체 원문·번역과 신규 글 자동 수집은 아직 미연결이며 실제 Android 번역 실행 검증은 남았습니다. 정식 스토어 출시본이 아닙니다.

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
