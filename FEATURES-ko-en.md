# 기능 범위 / Feature scope (Reader 3.3.13)

| 기능 / Feature | 현재 범위 / Status |
|---|---|
| 경전/머리말 / Scriptures & headings | 한·영 로컬 본문, 문단별 제1 언어 위·제2 언어 아래 / Local bilingual text, first language on top |
| 언어 설정 / Language settings | 제1·제2 언어 선택, 기본 한국어·영어, 불러올 수 없으면 한국어·영어 / First/second language, Korean/English default and fallback |
| 공부 기록 / Study records | 문단 번호 연결, 태그·공책, JSON/TXT 내보내기, JSON 가져오기(기존 기록 보존 병합), 기기 안에만 저장 / Paragraph-ID linked, tags & notebooks, export, JSON import merged without replacing existing records, on-device only |
| 홈 카드 / Home cards | 이어 읽기, 오늘의 말씀(날짜별 성구 참조) / Continue reading, today's passage reference |
| 읽기 도움 / Reading aids | 문단 번호·굵은 글씨·큰 글씨 / Paragraph numbers, bold, large text |
| 검색 / Search | AND, phrase, reference, paging |
| 교리 익히기 / Doctrinal mastery | 96 references, verse markers |
| 성구 익히기 / Memorization | 과정별 목록·오늘 복습·플래시 카드·가리기 단계·빈칸 채우기·출처 맞히기 퀴즈·짝 맞추기·큰 글씨·복습 일정(1/3/7/14/30일), 진도는 기기 안에만 저장. 핵심 문구 미내장, 현재 공식 핵심 자료(과정별 24개·총 96개)와 대조 완료 2026-12-28(docs/doctrinal-mastery-reconciliation.md) / Course lists, due review, flash cards, hide-words, cloze, source quiz, matching, large text, spaced review; on-device progress; key phrases not bundled; list reconciled with current official core document (24 per course, 96 total) |
| 읽기 계획 / Reading plans | Personal chapter progress, backup |
| 교회 자료실 / Library | Official Church materials, paired paragraphs in selected languages |
| 하단 스터디 패널 / Study panel | Verse text, KnoWhy/Evidence slot, related resources |
| 연구 자료 / Study resources | Bilingual links, personal passage mapping |
| 자동 문단 번역 / Automatic paragraph translation | Android code implemented; mocked tests only |
| 표·그림 / Tables & images | Structured viewer; no image OCR translation |
| KnoWhy/Evidence corpus | Permission confirmed by Peter 2026-12-28; collector tool live (preview/v3.3.0/collect-knowy.cjs, one article at a time, stored translations reused, changed paragraphs only retranslated), collected index (study/data/index.json) linked to study panel by paragraph-ID refs with status and source link; first target KnoWhy #22 queued with draft title translation only, no article bodies collected/translated yet, human review required before reviewed status |
| New article discovery | Collector checks one article at a time and skips stored sourceUrls; no bulk scraping |
| Podcasts, videos, extra research tools | Hidden / deferred |
| 앱·웹·데스크탑 / App, web, desktop | Android 앱, 웹 PWA(넓은 화면 레이아웃·설치), 데스크탑 Electron 껍데기(Windows/macOS/Linux)가 같은 코드를 씀. 단축키 Ctrl/⌘+K·H·, / Android app, web PWA with wide layout and install, desktop Electron shell sharing one codebase (docs/versions-app-web-desktop.md) |
| Store release | Not published; play-store materials finalized for 3.3.13; church permission confirmed by Peter 2026-12-28 (docs/play-store), signed AAB procedure in docs/android-release.md; Play account exists but is restricted with identity document in review; signing/package-name decisions remain with Peter |

Detailed validation and remaining work: [RELEASE-REPORT.md](RELEASE-REPORT.md).
