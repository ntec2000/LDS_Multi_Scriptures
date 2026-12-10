# 구글 플레이 출시 체크리스트 (직접 하셔야 할 일)

저장소에서 할 수 있는 준비(빌드 설정, AAB 빌드 워크플로, 등록정보·양식 초안, 개인정보처리방침, 그래픽)는 이 폴더와 PR에 들어 있습니다. 아래는 계정·비밀번호·결제가 필요해서 직접 하셔야 하는 일입니다.

## 0. 먼저 확인할 것 — 교회 콘텐츠 권리 (가장 중요)

- 교회 웹사이트 이용약관은 자료를 **개인적·비상업적 용도**로만 허용하고, 그 밖의 사용(다른 앱·사이트에 게시 포함)은 **사전 서면 허가**가 필요하다고 적고 있습니다. 자동화된 접근(로봇·스파이더 등)도 금지합니다. 또 **“LDS”, “Mormon”, 교회 이름·상징**을 교회(Intellectual Reserve, Inc.)의 상표로 명시합니다.
  출처: https://www.churchofjesuschrist.org/services/platform/v4/resources/terms-of-use
- 이 앱은 한·영 경전 본문(번역·각주·머리말 포함, 교회 저작권)을 내장하고, 교회 사이트 콘텐츠를 앱 안에 띄웁니다. 개인 배포(APK·웹)보다 플레이 스토어 공개 배포가 눈에 훨씬 잘 띄므로, 권리자가 신고하면 **앱 삭제나 개발자 계정 경고**로 이어질 수 있습니다. 구글 플레이 정책도 남의 웹사이트를 허가 없이 감싸기만 한 앱, 다른 단체를 사칭하는 앱을 금지합니다.
- 권장: https://permissions.churchofjesuschrist.org 에서 **사용 허가를 요청**하세요(답변까지 약 45일). 앱 설명, 무료·비영리, 내장 콘텐츠 범위, 스크린샷을 함께 보내면 좋습니다. 허가를 기다리는 동안 아래 1~5단계(계정, 키, 비공개 테스트)를 진행할 수 있습니다.
- 그 밖에 바꾸면 좋은 것
  - **아이콘**: 모로나이 천사상은 교회를 대표하는 상징이라 공식 앱으로 오해받기 쉽습니다. 책·두 언어를 상징하는 독자 아이콘으로 바꾸는 것을 권합니다.
  - **앱 안의 제목**: 플레이 빌드에서는 워크플로가 `store/tools/play_rebrand.py`로 웹 번들의 “LDS 다국어 경전 / LDS Multilingual Scriptures”를 “다국어 경전 / Multilingual Scriptures”로 자동으로 바꾸고, 앱 공유 링크도 GitHub APK 대신 플레이 스토어 주소로 바꿉니다. 웹 앱·APK 원본은 그대로이니, 거기서도 바꾸고 싶으면 원본 소스에 같은 스크립트를 실행하세요(`python3 store/tools/play_rebrand.py <소스 폴더>`).
  - **설치 안내서**: 앱 메뉴의 ‘설치·사용 안내’(install.html)는 APK 직접 설치(출처를 알 수 없는 앱 허용)를 안내합니다. 플레이 심사에서 문제 될 가능성은 낮지만, 다음 버전에서 안드로이드 설치 안내를 플레이 스토어 링크로 바꾸시길 권합니다.
  - **표지·배너 이미지**: `assets/img`의 경전 표지·배너 사진이 교회 사이트에서 가져온 것이라면 직접 만든 이미지로 바꾸는 것이 안전합니다.

## 1. 개발자 계정 만들기

1. https://play.google.com/console/signup 에서 **개인** 계정으로 가입, 등록비 **US$25** 결제.
2. 신분증 인증, 전화번호·이메일 인증을 마칩니다(며칠 걸릴 수 있음).
3. 실제 안드로이드 기기에서 Play Console 앱으로 기기 인증을 요구하면 따라 합니다.

## 2. 업로드 키 만들기 (PC에서 한 번만)

JDK가 설치된 PC에서:

```
keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

- 비밀번호와 `upload.jks` 파일을 **안전한 곳 두 군데 이상에 백업**하세요. 잃어버리면 구글에 키 재설정을 요청해야 합니다.
- 기존 APK를 서명하던 키가 있으면 그것을 써도 됩니다.
- **절대 저장소에 커밋하지 마세요** (`android/.gitignore`가 막아 둡니다).

## 3. GitHub에 비밀값 등록 → AAB 빌드

1. 저장소 **Settings → Secrets and variables → Actions → New repository secret**에 세 개를 추가:
   - `UPLOAD_KEYSTORE_BASE64`: `base64 -w0 upload.jks` 결과 (윈도우 PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("upload.jks"))`)
   - `UPLOAD_KEYSTORE_PASSWORD`: 키 비밀번호
   - `UPLOAD_KEY_ALIAS`: `upload`
2. **Actions → Build Android App Bundle (Google Play) → Run workflow** (비워 두면 최신 릴리스 v3.1.5로 빌드, versionCode 30105).
3. 실행이 끝나면 아래 Artifacts에서 `play-bundle-v3.1.5`를 내려받아 압축을 풀면 `.aab`가 있습니다.
   - PC에서 직접 빌드하려면: 웹 번들(`lds-webapp-v3.1.5.zip`) 내용을 `android/app/src/main/assets/www/`에 풀고, 환경변수 `LDS_UPLOAD_KS`, `LDS_UPLOAD_PW`, `LDS_UPLOAD_ALIAS`를 설정한 뒤 `android` 폴더에서 `gradlew bundleRelease`.
4. 새 버전을 올릴 때마다 versionCode가 커져야 합니다(3.1.6 → 30106 자동 계산).

## 4. 앱 만들기와 양식 작성 (Play Console)

1. **앱 만들기**: 앱 이름 `다국어 경전 - 두 언어로 읽는 경전`, 기본 언어 한국어, 앱, 무료.
2. **앱 콘텐츠** 섹션: `store/play-console-forms.md` 답변대로 개인정보처리방침 URL, 광고 없음, 타겟층(13세 이상), 데이터 보안(수집 없음), 콘텐츠 등급 설문을 작성.
   - 개인정보처리방침 URL은 이 PR이 병합된 뒤 **Actions → Deploy web app to GitHub Pages → Run workflow**를 한 번 실행해야 열립니다: https://ntec2000.github.io/LDS_Multi_Scriptures/privacy.html
3. **스토어 등록정보**: `store/listing.md`의 한국어·영어 문구, `store/graphics/`의 아이콘·그래픽 이미지·스크린샷 업로드.
4. **Play 앱 서명**: 첫 AAB 업로드 때 “Google에서 앱 서명 키 관리(권장)”를 그대로 사용.

## 5. 비공개 테스트 (2023년 11월 13일 이후 만든 개인 계정 필수)

1. **테스트 → 비공개 테스트**에 트랙을 만들고 AAB 업로드, 테스터 이메일 목록(구글 계정) 추가.
2. **테스터 12명 이상이 14일 연속 참여**해야 합니다(중간에 빠지면 다시 14일). 와드·가족·지인께 참여 링크를 보내 설치 후 며칠마다 실제로 써 달라고 부탁하세요.
3. 14일이 지나면 대시보드에서 **프로덕션 액세스 신청** → 테스트 내용·앱 소개·개선 사항 질문에 답변 → 보통 7일 안에 결과.

## 6. 프로덕션 출시

1. **프로덕션 → 새 버전 만들기** → 같은 AAB(또는 새 버전) 선택, `store/listing.md`의 출시 노트 입력.
2. 국가: 대한민국, 미국 등 원하는 국가 선택.
3. 검토 제출 → 보통 며칠, 처음엔 1주 이상 걸릴 수 있음.

## 참고

- 구글 플레이 새 앱은 **Android 16(API 36) 타깃**이 필수입니다(2026-08-31부터). 이 PR에서 맞췄습니다.
- 기존 APK 사용자는 서명과 패키지명이 달라서 플레이 버전이 **별도 앱**으로 설치됩니다. 북마크·노트는 자동으로 옮겨지지 않으니 안내가 필요합니다.
- 기존 APK(GitHub 릴리스) 배포는 그대로 계속할 수 있습니다.
