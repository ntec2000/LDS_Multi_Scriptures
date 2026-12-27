# Android 프로젝트 정리와 서명 AAB 빌드 절차

- 작성일: 2026-12-28 (Reader 3.3.9)
- 대상: `preview/v3.3.0/android` (최신 main 기준으로 점검함)

## 점검 결과 (2026-12-28, main 기준)

| 항목 | 현재 상태 | 조치 |
|---|---|---|
| 패키지 이름(applicationId) | `com.lds.scripture`, 디버그는 `.preview` 접미사 | ⚠️ 아래 결정 사항 참고. 이번 배치에서는 바꾸지 않음 |
| namespace | `com.lds.scripture` | 패키지 이름 결정과 함께 확정 |
| compileSdk / targetSdk | 36 / 36 | Play 최신 요구 수준인지 업로드 직전 재확인 |
| minSdk | 23 | 유지 |
| versionCode / versionName | 30307 / "3.3.0"으로 웹 버전(3.3.8)과 어긋나 있었음 | 이번 배치에서 30309 / "3.3.9"로 맞춤. 디버그 접미사 `-preview.9` |
| 서명 설정 | 환경변수 `LDS_UPLOAD_KS`, `LDS_UPLOAD_PW`, `LDS_UPLOAD_ALIAS`로만 받음 | 키 파일·비밀번호를 저장소에 넣지 않는 현재 방식 유지 |
| 빌드 스크립트 | `preview/v3.3.0/build-android.ps1`은 디버그 APK(`assembleDebug`)만 만듦 | AAB는 아래 절차로 `bundleRelease` 실행 |
| 웹 자산 복사 | 스크립트가 `preview/v3.3.0/web/` 복사본을 앱 자산으로 넣음 | ⚠️ `web/`은 옛 복사본이라 루트(`index.html`, `assets/`, `study/`)의 최신 기능이 빠질 수 있음. AAB 빌드 전에 루트 기준으로 동기화 필수 |

## ⚠️ 패키지 이름 `com.lds.scripture` 결정 필요 (Peter)

- Play에 처음 올린 뒤에는 패키지 이름을 바꿀 수 없다.
- `com.lds.scripture`는 교회 공식 앱으로 오해받을 수 있고, "LDS"는
  교회의 상표로 안내되는 이름이다.
- 기존 Google Play PR #1(옛 v3.1.5 기준, 재작업 필요)에서는
  `io.github.ntec2000.scriptures`를 제안했었다.
- **첫 업로드 전에** 유지할지 바꿀지, 교회 허가 범위에 스토어 배포와
  이 이름 사용이 포함되는지 확인하고 확정해야 한다. 바꾸기로 하면
  `applicationId`와 `namespace`를 함께 바꾸고, 기존 설치본과는 별도
  앱이 된다는 점을 감안한다.

## 서명 AAB 빌드 절차 (출시 후보 만들 때)

준비물: JDK 17, Android SDK 36, Gradle(프로젝트 설정 기준),
업로드 키(keystore)와 비밀번호 — **Peter가 직접 만들고 보관한다.
키와 비밀번호는 GitHub·채팅에 올리지 않는다.**

1. 웹 자산을 루트 기준으로 동기화한다. `preview/v3.3.0/web/`에 루트의
   `index.html`, `assets/`, `study/`, `sw.js`, `manifest.webmanifest`,
   `icons/`, `install.html`을 최신으로 맞춘다. (자동 동기화 스크립트는
   아직 없으므로, 동기화 후 성구 익히기·번역 저장 파일이 들어갔는지
   확인한다.)
2. `preview/v3.3.0/android/app/build.gradle`에서 `versionCode`가 이전
   업로드보다 큰지, `versionName`이 출시 버전과 같은지 확인한다.
3. 환경변수를 설정한다 (값은 Peter만 안다).
   - `LDS_UPLOAD_KS`: 업로드 키 파일 경로
   - `LDS_UPLOAD_PW`: 키 저장소/키 비밀번호
   - `LDS_UPLOAD_ALIAS`: 키 별칭
4. Android 프로젝트 폴더에서 릴리스 번들을 빌드한다.
   ```
   gradle bundleRelease --no-daemon
   ```
   결과물: `app/build/outputs/bundle/release/app-release.aab`
5. AAB를 실기기에 설치해 확인한다(내부 테스트 트랙 업로드 권장):
   한영 문단 표시, 제1·제2 언어 변경, 자료실 두 언어 표시, 기기 번역과
   번역 저장 재사용, 성구 익히기(카드·빈칸·퀴즈·짝 맞추기), 공부 기록,
   검색, 음원, 오프라인 읽기, 큰 글씨·어두운 테마.
6. Play Console 비공개 테스트 트랙에 올리고 출시 노트를 입력한다
   ([play-store/store-listing-ko.md](play-store/store-listing-ko.md)).
   전체 순서는 [play-store/checklist.md](play-store/checklist.md)를 따른다.

## Peter가 직접 해야 하는 것

- [ ] 패키지 이름 확정 (위 결정 사항)
- [ ] 교회 허가 범위에 Play 스토어 배포가 포함되는지 확인
- [ ] Play Console 개발자 계정 가입
- [ ] 업로드 키 만들기와 비밀번호 보관 (GitHub에 올리지 않기)
- [ ] 서명 AAB 빌드와 업로드, 실기기 확인과 스크린샷

## 남은 정리 과제

- `preview/v3.3.0/web/` 복사본을 루트에서 자동 동기화하는 스크립트 추가
  (지금은 수동 동기화라 옛 자산이 들어갈 위험이 있다).
- Google Play PR #1은 옛 버전 기준이므로, 이 문서와
  `docs/play-store/` 자료를 기준으로 새로 작업하고 PR #1은 닫을지
  Peter가 결정한다.
- 웹 중계 서버(라이브러리 두 언어 표시)와 계정 동기화는 결정 사항이라
  구현하지 않았다.
