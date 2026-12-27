# 기능 범위 / Feature scope (Reader 3.3.10)

| 기능 / Feature | 현재 범위 / Status |
|---|---|
| 경전/머리말 / Scriptures & headings | 한·영 로컬 본문, 문단별 제1 언어 위·제2 언어 아래 / Local bilingual text, first language on top |
| 언어 설정 / Language settings | 제1·제2 언어 선택, 기본 한국어·영어, 불러올 수 없으면 한국어·영어 / First/second language, Korean/English default and fallback |
| 공부 기록 / Study records | 문단 번호 연결, 태그·공책, JSON/TXT 내보내기, 기기 안에만 저장 / Paragraph-ID linked, tags & notebooks, export, on-device only |
| 홈 카드 / Home cards | 이어 읽기, 오늘의 말씀(날짜별 성구 참조) / Continue reading, today's passage reference |
| 읽기 도움 / Reading aids | 문단 번호·굵은 글씨·큰 글씨 / Paragraph numbers, bold, large text |
| 검색 / Search | AND, phrase, reference, paging |
| 교리 익히기 / Doctrinal mastery | 96 references, verse markers |
| 성구 익히기 / Memorization | 과정별 목록·오늘 복습·플래시 카드·가리기 단계·빈칸 채우기·출처 맞히기 퀴즈·짝 맞추기·큰 글씨·복습 일정(1/3/7/14/30일), 진도는 기기 안에만 저장. 핵심 문구 미내장, 공식 100개 대조 절차 문서화(docs/doctrinal-mastery-reconciliation.md), 허가 확인 남음 / Course lists, due review, flash cards, hide-words, cloze, source quiz, matching, large text, spaced review; on-device progress; key phrases not bundled |
| 읽기 계획 / Reading plans | Personal chapter progress, backup |
| 교회 자료실 / Library | Official Church materials, paired paragraphs in selected languages |
| 하단 스터디 패널 / Study panel | Verse text, KnoWhy/Evidence slot, related resources |
| 연구 자료 / Study resources | Bilingual links, personal passage mapping |
| 자동 문단 번역 / Automatic paragraph translation | Android code implemented; mocked tests only |
| 표·그림 / Tables & images | Structured viewer; no image OCR translation |
| KnoWhy/Evidence corpus | Panel, data format, collection/translation rules and pipeline code ready (schema validation, collected→draft→reviewed transitions, source-change detection, official-Korean quotation flag; assets/knowy-pipeline.js); articles not bundled yet, collection pending permission check |
| New article discovery | Not connected |
| Podcasts, videos, extra research tools | Hidden / deferred |
| Store release | Not published; play-store materials updated for 3.3.10 (docs/play-store), signed AAB procedure in docs/android-release.md; account/signing/package-name decisions remain with Peter |

Detailed validation and remaining work: [RELEASE-REPORT.md](RELEASE-REPORT.md).
