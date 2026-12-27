# LDS 경전 Reader 3.3.10 (preview/v3.3.0 소스)

현재 구현·검증·미완료 사항은 [작업 기록](RELEASE-REPORT.md)을 기준으로 합니다.
전체 Scripture Central 번역 자료를 포함한 완성 출시본이 아닙니다.

## 실행 및 빌드
웹: `python -m http.server 8771 --bind 127.0.0.1 --directory web` 실행 후 localhost:8771 접속.
Android: JDK 17, Android SDK 36, Gradle 9.4.1 환경에서 build-android.ps1에 SdkPath/JavaPath/GradlePath 지정.
패키징: `python package.py`. QA 자료, 빌드 캐시, 서명 키는 제외합니다.
설치 패키지: com.lds.scripture.preview, versionCode 30310, versionName 3.3.10. 서명 AAB 절차와 패키지 이름 결정 사항은 docs/android-release.md 참조. preview.1과 같은 패키지의 업데이트입니다. 기존 정식 앱과는 별도 설치되며 정식 앱 데이터 자동 이전은 없습니다.

## 번역
Android ML Kit 기기 번역을 연결했으며 자체 서버 키는 필요하지 않습니다.
모델 준비에는 인터넷이 필요합니다. 일반 웹에서는 Android 기기 번역을 실행하지 않습니다.
자료를 열면 미번역 문단을 자동 처리하고 한국어/영어를 표시하며 완성된 결과를 기기에 저장합니다.
표/그림 구조를 유지하되 그림 안의 글자를 OCR 번역하는 기능은 없습니다.
휴대폰에서 내보낸 JSON을 검수한 뒤 promote.cjs로 다음 내장 자료에 통합합니다.
자료 수집·번역 검수·실기기 확인·정식 서명/스토어 출시는 남아 있습니다.
