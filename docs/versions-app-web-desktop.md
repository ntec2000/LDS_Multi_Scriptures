# 앱 · 웹 · 데스크탑 버전 (Reader 3.3.12)

세 버전은 저장소 루트의 같은 웹 코드(index.html, assets/, study/)를 씁니다.
본문 표시 규칙(문단마다 제1 언어 위, 제2 언어 아래, 기본 한국어/영어),
번역 규칙(docs/translation-rules.md), 기기 안 기록 형식이 모든 버전에서 같습니다.
자료를 버전마다 따로 만들거나 지어내지 않습니다.

## 1. 앱 (Android)
- preview/v3.3.0/android 프로젝트가 루트 웹 자산을 동기화해
  (preview/v3.3.0/sync-android-web.cjs) WebView로 실행합니다.
- 서명 AAB·플레이 출시 절차: docs/android-release.md, docs/play-store/
- 남은 Peter 몫: Play Console 계정 제한 해제(신원 확인 심사 중),
  업로드 키, 패키지 이름 com.lds.scripture 확정, 실기기 확인·스크린샷.

## 2. 웹 (PWA)
- GitHub Pages 등 정적 호스팅에 루트 파일을 올리면 그대로 동작합니다.
- manifest.webmanifest + sw.js로 오프라인 저장과 설치를 지원합니다.
  Chrome/Edge에서는 주소창 설치 버튼이나 앱 소개 화면의 설치 안내로
  데스크탑·휴대전화에 설치할 수 있습니다(assets/platform.js가 설치
  프롬프트를 잡아 둡니다).
- 넓은 화면(900px 이상)에서는 옆 메뉴가 항상 보이고 읽기 폭이
  880px로 제한됩니다(assets/platform.css). 휴대전화 화면은 그대로입니다.
- 교회 자료실 두 언어 병행 표시는 웹에서 교회 사이트 CORS 제한이 있어
  Android 앱과 다를 수 있습니다(docs/web-relay-decision.md).

## 3. 데스크탑 (Windows/macOS/Linux)
- desktop/ Electron 껍데기가 같은 루트 웹 앱을 창에서 실행합니다.
  외부 링크(교회 자료실·연구 사이트)는 기본 브라우저로 열립니다.
  창 크기와 위치를 기억하고, 확대/축소·전체 화면 메뉴가 있습니다.
- 실행(개발용): desktop 폴더에서 `npm install` 후 `npm start`
- 설치 파일 만들기: `npm run dist`
  (Windows NSIS·portable, macOS dmg, Linux AppImage·deb)
- 코드 서명(Windows 인증서, Apple 공증)은 Peter 계정이 필요해
  아직 하지 않았습니다. 서명 전에는 설치 시 경고가 나올 수 있습니다.
- 설치 없이 쓰는 방법: 웹 버전을 Chrome/Edge에서 설치(PWA)하면
  데스크탑 앱처럼 창에서 실행됩니다.

## 단축키 (웹·데스크탑)
- Ctrl/⌘+K 또는 `/` : 검색
- Ctrl/⌘+H : 홈
- Ctrl/⌘+, : 설정
- Esc : 옆 메뉴 닫기

## 기록 이동
기록은 각 기기 안에만 저장됩니다. 다른 기기로 옮길 때는 앱의
백업·복원(JSON 내보내기/가져오기)을 쓰세요. 계정 동기화는
운영 결정이 필요해 만들지 않았습니다.
