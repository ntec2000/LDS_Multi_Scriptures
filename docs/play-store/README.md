# 다국어 경전 — Google Play 출시 준비 자료

Peter가 Play Console에 그대로 복사해 넣을 수 있게 정리한 자료입니다.
기준 버전: Reader 3.3.9 (2026-12-28 최종 점검).
최종 목표는 Google Play 스토어 출시이며, 이 폴더가 그 준비물 모음입니다.

| 파일 | 내용 |
|---|---|
| [store-listing-ko.md](store-listing-ko.md) | 한국어 스토어 등록 정보 (제목·짧은 설명·자세한 설명·출시 노트) |
| [store-listing-en.md](store-listing-en.md) | 영어 스토어 등록 정보 |
| [checklist.md](checklist.md) | 출시 체크리스트 (계정·권한 확인·설문·테스트·업로드 순서) |
| [screenshots-guide.md](screenshots-guide.md) | 스크린샷 찍는 방법과 권장 화면 8장 |
| [privacy-and-data-safety.md](privacy-and-data-safety.md) | 개인정보처리방침 공개 URL과 데이터 보안 설문 답 |
| [../privacy-policy.md](../privacy-policy.md) | 개인정보처리방침 본문 (공개 URL로 사용) |
| [../android-release.md](../android-release.md) | Android 점검 결과, 서명 AAB 빌드 절차, 패키지 이름 결정 사항 |
| [images/icon-512.svg](images/icon-512.svg) | 앱 아이콘 512×512 원본 |
| [images/feature-graphic-1024x500.svg](images/feature-graphic-1024x500.svg) | 그래픽 이미지 1024×500 원본 |

## 기본 정보

- 앱 이름(안): 다국어 경전 — 한영 병행 읽기
- 현재 Android 패키지 이름: `com.lds.scripture`
  - **주의**: 패키지 이름은 Play에 처음 올린 뒤 바꿀 수 없습니다.
    교회 공식 앱으로 오해받을 수 있는 이름인지, 교회 허가 범위에
    스토어 배포가 포함되는지 Peter가 먼저 확인하고 확정해야 합니다.
    바꾸려면 첫 업로드 전에 바꿔야 합니다.
- 카테고리: 도서/참고자료(Books & Reference)
- 가격: 무료, 광고 없음, 인앱 구매 없음
- 기본 언어: 한국어(ko-KR), 추가 언어 영어(en-US)
- 개발자: Peter S. Choi / Sang-Mi Consulting Ltd.
- 개인정보처리방침 URL (이 PR 머지 후 사용 가능):
  https://github.com/ntec2000/LDS_Multi_Scriptures/blob/main/docs/privacy-policy.md

## 출시 전에 반드시 확인할 것 (법적 확인)

1. 교회 허가 범위에 **Google Play 스토어 배포**가 포함되는지 확인하세요.
   경전 본문, 머리말, 찬송가, 음원, 그림, 라이브러리 자료,
   Scripture Central(KnoWhy·Evidence) 자료는 각각 권리자가 다를 수 있습니다.
2. 스토어 설명과 앱 안에 **교회 공식 앱이 아니라는 안내**를 넣었습니다.
   허가 문서가 있으면 심사 때 제출할 수 있게 보관하세요.
3. 다른 앱(복음 자료실, Bible Apple 등)의 코드·자산·디자인·본문은
   복사하지 않았습니다. 기능과 구조만 참고했습니다.

## 아직 Peter가 직접 해야 하는 것

1. Play Console 개발자 계정 가입과 등록비 결제
2. 업로드 키(keystore) 만들기와 비밀번호 보관 — 절대 GitHub에 올리지 않기
3. 패키지 이름 확정 (위 주의 참고)
4. 서명된 AAB 빌드와 업로드 ([../android-release.md](../android-release.md) 절차 참고)
5. 개인 계정이면 비공개 테스트 12명·14일 요건 채우기
6. 실기기 스크린샷 찍기 ([screenshots-guide.md](screenshots-guide.md))

아이콘과 그래픽은 SVG 원본으로 넣어 두었습니다. Play Console에는 PNG가 필요하므로
512×512 / 1024×500 PNG로 변환해 올리세요. 기존 앱 아이콘
(`icons/icon-512.png`)을 그대로 써도 됩니다.
