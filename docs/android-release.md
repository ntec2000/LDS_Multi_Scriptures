# Android 서명 AAB 빌드 절차 — 최종본 v3.1.6

- 작성일: 2026-12-28 (최종본 v3.1.6 기준으로 전면 갱신)
- 최종 앱: 3.1.5 기준으로 다시 만든 v3.1.6 (PR #28 머지 완료)
- 앱 실제 기능과 제한: [final-315.md](final-315.md),
  출시 순서 전체: [play-store/checklist.md](play-store/checklist.md)

## 현재 상태 (2026-12-28, main 기준)

| 항목 | 현재 상태 | 조치 |
|---|---|---|
| 버전 | versionName 3.1.6 / versionCode 30106 (`android/app/build.gradle`) | 기존 앱 갱신이면 기존 versionCode보다 큰지 Console에서 확인 |
| 패키지 이름(applicationId) | `android/` 기본값 `io.github.ntec2000.scriptures`, 코드 namespace와 옛 3.1.5 APK는 `com.lds.scripture` | ⚠️ 아래 결정 사항. 첫 업로드 전에 확정 |
| compileSdk / targetSdk | 36 / 36 | Play 최신 요구 수준인지 업로드 직전 재확인 |
| minSdk | 23 | 유지 |
| 서명 설정 | 환경변수 `LDS_UPLOAD_KS`, `LDS_UPLOAD_PW`, `LDS_UPLOAD_ALIAS` (필요하면 `LDS_UPLOAD_KEY_PW`)로만 받음 | 키 파일·비밀번호를 저장소에 넣지 않기 |
| 빌드 프로젝트 | `android/`에는 `app/build.gradle`과 Java 파일 2개만 있음. 매니페스트·Gradle 래퍼·설정 파일·웹 자산 묶음이 없어 **지금 바로 서명 AAB를 만들 수 없음** | 아래 1번부터 완성·검증 필요 |
| 옛 preview 프로젝트 | `preview/v3.3.0/android`는 이후 기능이 들어간 옛 코드 기준 | 최종본 출시에는 쓰지 않음. 최종본 웹 자산이 들어가는지 확인 없이 재사용 금지 |

## ⚠️ 패키지 이름 결정 필요 (Peter, 첫 업로드 전)

- Play에 처음 올린 뒤에는 패키지 이름을 바꿀 수 없습니다.
- 후보가 두 개입니다.
  - `io.github.ntec2000.scriptures` — 최종본 `android/` 기본값.
    교회 공식 앱으로 오해받을 가능성이 낮습니다.
  - `com.lds.scripture` — 옛 3.1.5 APK가 쓰던 이름. "LDS"는 교회의
    상표로 안내되는 이름이라 공식 앱으로 오해받을 수 있습니다.
- 먼저 Play Console에서 기존 제거 앱 LDS_Scriptures(한영경전)의 패키지
  이름을 확인하세요. 그 앱을 갱신하려면 같은 패키지 이름이어야 하고,
  새 앱으로 올리면 새 패키지 이름을 확정해야 합니다.
- 교회 허가 범위에 Play 스토어 배포와 이름 사용이 포함되는지도 함께
  확인하세요.
- 바꾸기로 하면 `applicationId`를 확정값으로 고정하고, 기존 설치본과는
  별도 앱이 된다는 점을 감안하세요. namespace는 코드 패키지라
  applicationId와 달라도 되지만, 혼동을 줄이려면 함께 정리하세요.

## 서명 AAB 빌드 절차 (출시 후보 만들 때)

준비물: JDK 17, Android SDK 36, 업로드 키(keystore)와 비밀번호 —
**Peter가 직접 만들고 보관합니다. 키와 비밀번호는 GitHub·채팅에
올리지 않습니다.**

1. 안드로이드 빌드 프로젝트를 최종본 기준으로 완성합니다.
   - 매니페스트(인터넷 권한, 앱 이름·아이콘), Gradle 래퍼와 설정 파일,
     최종본 웹 자산(index.html과 assets/) 묶음을 `android/`에 갖춥니다.
   - 이후 기능 파일이 앱 묶음에 들어가지 않는지 확인합니다.
     최종 앱 화면은 3.1.5 기준 파일만 불러와야 합니다.
   - 자료실 직접 읽기 다리(`LibraryPages`, `MainActivity`)가 최종본
     화면과 연결되는지 확인합니다.
2. `android/app/build.gradle`에서 패키지 이름 확정값, versionCode가
   이전 업로드보다 큰지, versionName이 3.1.6인지 확인합니다.
3. 환경변수를 설정합니다 (값은 Peter만 압니다).
   - `LDS_UPLOAD_KS`: 업로드 키 파일 경로
   - `LDS_UPLOAD_PW`: 키 저장소/키 비밀번호
   - `LDS_UPLOAD_ALIAS`: 키 별칭
   - `LDS_UPLOAD_KEY_PW`: 키 비밀번호가 다를 때만
4. Android 프로젝트 폴더에서 릴리스 번들을 빌드합니다.

   ```
   ./gradlew bundleRelease --no-daemon
   ```

   결과물: `app/build/outputs/bundle/release/app-release.aab`
5. AAB를 실기기에 설치해 확인합니다 (내부 테스트 트랙 업로드 권장):
   한영 문단 표시, 제1·제2 언어 변경, 장 말머리·서두 오프라인 표시,
   음성 재생과 캐시 재생, 자료실 한글 위·영어 아래 표시, 검색,
   북마크·형광펜·노트, 읽은 기록, 찬송가, 글꼴·테마·핀치 줌, 뒤로가기.
6. 실기기 스크린샷을 [play-store/screenshots-guide.md](play-store/screenshots-guide.md)
   목록·순서대로 찍습니다.
7. Play Console 비공개 테스트 트랙에 올리고 출시 노트를 입력합니다
   ([play-store/store-listing-ko.md](play-store/store-listing-ko.md)).
   전체 순서는 [play-store/checklist.md](play-store/checklist.md)를 따릅니다.

## Peter가 직접 해야 하는 것

- [ ] Play Console 신원 확인 심사 결과 확인, 통과 후 전화번호 확인
      (비사업자 선언은 완료)
- [ ] 패키지 이름 확정과 기존 제거 앱 갱신/새 앱 여부 결정
- [ ] 교회 허가 문서 보관과 허가 범위 확인
- [ ] 업로드 키 만들기와 비밀번호 보관 (GitHub에 올리지 않기)
- [ ] 서명 AAB 빌드와 업로드, 실기기 확인과 스크린샷
- [ ] 비공개 테스트 요건(테스터 12명·14일) 채우기
