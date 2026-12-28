/* Book collections (2026-12-28, Peter's direction)
 * Four book-cover collections beside the extra-features cover:
 * books by Latter-day Saint authors, the Apocrypha (incl. Jasher),
 * the Joseph Smith Translation, and the Dead Sea Scrolls. Covers are drawn in code in the
 * same navy/gold book language as the other covers; no cover artwork
 * is copied from the internet.
 *
 * Rights gate: a book whose body text is still under copyright and
 * has no recorded permission carries NO paragraphs here, only its
 * catalogue entry and status. Public-domain sources (1840 Jasher,
 * KJV Apocrypha, 1867 Inspired Version) are recorded with their
 * source so translation can proceed chapter by chapter under
 * docs/translation-rules.md: Korean paragraph above, English below,
 * scripture quotations in the Church's official Korean text exactly,
 * machine translation draft-only, human review before "reviewed".
 * Nothing is fabricated: empty paragraphs mean not yet collected.
 * Dead Sea Scrolls: the ancient manuscripts themselves are not under
 * copyright, but modern decipherments/reconstructions (Qimron v.
 * Shanks, Israel Supreme Court 2000), translations, critical
 * editions and manuscript photographs (Israel Antiquities Authority /
 * Israel Museum terms) carry their own rights. Until a licence or a
 * reviewed own translation from a rights-cleared transcription is
 * recorded, the scrolls carry catalogue entries and source links
 * only: no photographs, transcriptions or translations are copied. */
(function (root) {
  'use strict';

  var COLLECTIONS = [
    {
      id: 'lds-authors',
      ko: '후기성도 저자의 서적',
      en: 'Books by Latter-day Saint Authors',
      subKo: '저자별 서적 모음 · 문단별 한영',
      subEn: 'Collected works · paragraph Korean/English',
      tone: 'navy',
      books: [
        { id: 'skousen-first-2000', ko: '처음 2,000년 — 아담에서 아브라함까지', en: 'The First 2,000 Years: From Adam to Abraham', author: 'W. Cleon Skousen', status: 'permission-pending', rights: '© W. Cleon Skousen / Verity Publishing. 첨부 파일에서 저작권 표시를 확인함. 출판사 서면 허가 전에는 본문·번역을 넣지 않음.', paragraphs: [] },
        { id: 'skousen-third-1000', ko: '세 번째 천 년 — 아브라함에서 다윗까지', en: 'The Third Thousand Years: From Abraham to David', author: 'W. Cleon Skousen', status: 'permission-pending', rights: '© W. Cleon Skousen / Verity Publishing. 출판사 서면 허가 전에는 본문·번역을 넣지 않음.', paragraphs: [] },
        { id: 'skousen-fourth-1000', ko: '네 번째 천 년 — 다윗에서 그리스도까지', en: 'The Fourth Thousand Years: From David to Christ', author: 'W. Cleon Skousen', status: 'permission-pending', rights: '© 1966, 1997 W. Cleon Skousen, 전자책판 © 1998, 2016 Verity Publishing (첨부 파일 저작권 페이지 확인). 출판사 서면 허가 전에는 본문·번역을 넣지 않음.', paragraphs: [] },
        { id: 'jesus-the-christ', ko: '예수 그리스도', en: 'Jesus the Christ', author: 'James E. Talmage (제임스 이 탈매지), 1915', status: 'translation-pending', rights: '예수 그리스도의 생애와 속죄를 후기 성도 신학 관점에서 해설한 대표 고전. 1915년 원본은 공개 영역 시기의 저작이나, 기존 한국어 번역본은 별도 저작물이므로 복사하지 않음. 확인된 공개 영역 판본에서 번역 규칙대로 문단별 번역·검수 후 수록. 교회 한국어 상점에서 책 판매 확인.', source: 'https://store.churchofjesuschrist.org/kor/en/top-cat/gospel-study/study-aids/5637160381.c', paragraphs: [] },
        { id: 'articles-of-faith', ko: '신앙개조', en: 'The Articles of Faith', author: 'James E. Talmage (제임스 이 탈매지), 1899', status: 'translation-pending', rights: '값진 진주에 실린 신앙개조 13개 조항을 항목별로 풀어낸 교리 입문서. 1899년 원본은 공개 영역 시기의 저작이나, 기존 한국어 번역본은 별도 저작물이므로 복사하지 않음. 확인된 공개 영역 판본에서 번역 규칙대로 문단별 번역·검수 후 수록.', source: 'https://www.churchofjesuschrist.org/study/manual/translations-and-downloads/languages/korean?lang=eng', paragraphs: [] },
        { id: 'marvelous-work', ko: '기이한 업적', en: 'A Marvelous Work and a Wonder', author: 'LeGrand Richards (리그랜드 리처즈), 1950', status: 'permission-pending', rights: '성경 구절을 중심으로 회복된 복음의 주요 교리를 정리한 선교·변증 고전. 1950년 저작으로 저작권 보호 중이며, 한국어판(1981, 한국자재관리부 번역) 기록이 있어도 그 번역문은 복사하지 않음. 권리자 허가 전에는 본문·번역을 넣지 않음.', source: 'https://www.churchofjesuschrist.org/study/manual/translations-and-downloads/languages/korean?lang=eng', paragraphs: [] },
        { id: 'key-to-the-science-of-theology', ko: '신학의 열쇠', en: 'Key to the Science of Theology', author: 'Parley P. Pratt (팔리 피 프랫), 1855', status: 'translation-pending', rights: '초기 사도 팔리 피 프랫이 신권, 계시, 영과 물질의 관계를 체계적으로 서술한 저서. 1855년 원본은 공개 영역 시기의 저작이나, 기존 번역본이 있으면 별도 저작물이므로 복사하지 않음. 확인된 공개 영역 판본에서 번역 규칙대로 문단별 번역·검수 후 수록.', source: 'https://www.churchofjesuschrist.org/study/manual/translations-and-downloads/languages/korean?lang=eng', paragraphs: [] },
        { id: 'spencer-letters', ko: '예수 그리스도 후기 성도 교회의 핵심 교리 서한집', en: 'Letters Exhibiting the Most Prominent Doctrines of the Church of Jesus Christ of Latter-day Saints', author: 'Orson Spencer (오슨 스펜서), 1848', status: 'translation-pending', rights: '사도적 권위, 살아 있는 계시, 회복을 편지 형식으로 설명한 초기 교리서(서한은 1842·1847, 책 형태 1848). 원본은 공개 영역 시기의 저작이나, 기존 번역본이 있으면 별도 저작물이므로 복사하지 않음. 확인된 공개 영역 판본에서 번역 규칙대로 문단별 번역·검수 후 수록.', source: 'https://www.churchofjesuschrist.org/study/manual/translations-and-downloads/languages/korean?lang=eng', paragraphs: []  },

        { id: 'the-life-beyond', ko: '저승에서의 삶', en: 'The Life Beyond', author: 'Robert L. Millet (로버트 엘 밀렛) · Joseph Fielding McConkie (조셉 필딩 맥콩키), 1986', status: 'permission-pending', rights: '경전과 교회 지도자들의 가르침을 토대로 영의 세계, 부활, 최후의 심판을 정리한 책. 1986년 Bookcraft 초판(2004년 Deseret Book판)으로 저작권 보호 중. 권리자 허가 전에는 본문·번역을 넣지 않고 책 정보만 표시함.', source: 'https://openlibrary.org/books/OL8846879M/The_Life_Beyond', paragraphs: [] },
        { id: 'mormon-doctrine', ko: '몰몬 교리', en: 'Mormon Doctrine', author: 'Bruce R. McConkie (브루스 알 맥콩키), 1958', status: 'permission-pending', rights: '후기 성도 관련 용어와 교리 항목을 사전식으로 묶은 책. 1958년 Bookcraft 초판, 1966년 개정판 © Deseret Book Company로 저작권 보호 중이며 교회 공식 발행물이 아니고 일부 해석은 개인 견해로 구분됨. 권리자 허가 전에는 본문·번역을 넣지 않고 책 정보만 표시함.', source: 'https://en.wikipedia.org/wiki/Mormon_Doctrine_(book)', paragraphs: [] },
        { id: 'rough-stone-rolling', ko: '조셉 스미스: 거친 돌이 구르다', en: 'Joseph Smith: Rough Stone Rolling', author: 'Richard Lyman Bushman (리처드 라이먼 부시먼), 2005', status: 'permission-pending', rights: '종교학·역사학 관점에서 19세기 미국 사회의 맥락 속에 조셉 스미스의 생애를 다룬 전기. 2005년 Alfred A. Knopf 출판으로 저작권 보호 중. 권리자 허가 전에는 본문·번역을 넣지 않고 책 정보만 표시함.', source: 'https://en.wikipedia.org/wiki/Joseph_Smith:_Rough_Stone_Rolling', paragraphs: [] }
      ]
    },
    {
      id: 'apocrypha',
      ko: '외경',
      en: 'Apocrypha',
      subKo: '야살서 · 킹제임스 외경 15권',
      subEn: 'Jasher · King James Apocrypha',
      tone: 'burgundy',
      books: [
        { id: 'jasher', ko: '야살서 (의인의 책)', en: 'The Book of Jasher', author: '1840 영어 번역본 (M. M. Noah & A. S. Gould)', status: 'translation-pending', rights: '1840년 영어 번역본은 공개 영역. 여호수아 10장 13절과 사무엘하 1장 18절이 언급하는 책과 같은 책인지는 확정되지 않았음을 함께 표시함.', source: 'https://archive.org/details/AncientBookOfJasher.1stEd', chapters: 91, paragraphs: [] },
        { id: 'kjv-apocrypha', ko: '킹제임스 외경', en: 'King James Apocrypha', author: '1611 / 1769 표준 본문', status: 'translation-pending', rights: '미국에서 공개 영역 (Project Gutenberg #124). 영국 내 인쇄 권리는 별도이므로 영국 배포 전 확인 필요.', source: 'https://www.gutenberg.org/ebooks/124', titles: ['에스드라 1서','에스드라 2서','토빗서','유딧서','에스더 추가 부분','솔로몬의 지혜','집회서','바룩서','예레미야의 편지','세 청년의 노래','수산나','벨과 용','므낫세의 기도','마카베오 1서','마카베오 2서'], paragraphs: [] }
      ]
    },
    {
      id: 'jst',
      ko: '조셉 스미스역 성경',
      en: 'Joseph Smith Translation',
      subKo: '영감역 · 문단별 한영',
      subEn: 'Inspired Version · paragraph Korean/English',
      tone: 'brown',
      books: [
        { id: 'jst-bible', ko: '조셉 스미스역 성경 (영감역)', en: 'Joseph Smith Translation (Inspired Version)', author: 'Joseph Smith, 1830–1833', status: 'translation-pending', rights: '1867년 영감역 초판은 저작권이 만료되어 공개 영역. 현대 편집본·교회 사이트의 편집 본문은 복사하지 않음. 이미 정경화된 발췌(모세서, 조셉 스미스—마태)는 값진 진주에 공식 한국어로 있으므로 중복 수집하지 않음.', source: 'https://en.wikipedia.org/wiki/Joseph_Smith_Translation', paragraphs: [] }
      ]
    },
    {
      id: 'dead-sea-scrolls',
      ko: '사해 두루마리 사본',
      en: 'Dead Sea Scrolls',
      subKo: '쿰란 동굴 사본 모음 · 문단별 한영',
      subEn: 'Qumran cave manuscripts · paragraph Korean/English',
      tone: 'olive',
      books: [
        { id: 'great-isaiah-scroll', ko: '이사야 두루마리 (1QIsaᵃ)', en: 'Great Isaiah Scroll (1QIsaᵃ)', author: '쿰란 1번 동굴 · 히브리어 · 이사야 66장 전체가 거의 온전히 남은 사본', status: 'permission-pending', rights: '고대 사본 자체는 저작권 대상이 아니나, 사본 사진(이스라엘 박물관·이스라엘 고대유물청)과 현대 판독·번역은 별도 권리가 있어 복사하지 않음. 이사야 본문은 경전 이사야에서 공식 한국어로 읽을 수 있음.', source: 'https://www.deadseascrolls.org.il', paragraphs: [] },
        { id: 'community-rule', ko: '공동체 규칙 (1QS)', en: 'Community Rule (1QS)', author: '쿰란 1번 동굴 · 히브리어 · 공동체 생활 규칙과 찬송', status: 'permission-pending', rights: '현대 판독·복원·번역(예: Qimron 판독)은 권리자 권리가 있어 허가 전에는 본문·번역을 넣지 않음. 원본 사진은 출처 링크에서 봄.', source: 'https://www.deadseascrolls.org.il', paragraphs: [] },
        { id: 'war-scroll', ko: '전쟁 두루마리 (1QM)', en: 'War Scroll (1QM)', author: '쿰란 1번 동굴 · 히브리어 · 빛의 아들들과 어둠의 아들들의 전쟁', status: 'permission-pending', rights: '현대 판독·복원·번역과 사본 사진은 별도 권리가 있어 허가 전에는 본문·번역을 넣지 않음.', source: 'https://www.deadseascrolls.org.il', paragraphs: [] },
        { id: 'thanksgiving-hymns', ko: '감사 찬송 (1QHᵃ)', en: 'Thanksgiving Hymns (1QHᵃ)', author: '쿰란 1번 동굴 · 히브리어 · 찬송 모음', status: 'permission-pending', rights: '현대 판독·복원·번역과 사본 사진은 별도 권리가 있어 허가 전에는 본문·번역을 넣지 않음.', source: 'https://www.deadseascrolls.org.il', paragraphs: [] },
        { id: 'habakkuk-pesher', ko: '하박국 주석 (1QpHab)', en: 'Habakkuk Pesher (1QpHab)', author: '쿰란 1번 동굴 · 히브리어 · 하박국 1–2장 주석', status: 'permission-pending', rights: '하박국 인용은 공식 한국어를 따르되, 주석 부분의 현대 판독·번역은 권리가 있어 허가 전에는 넣지 않음.', source: 'https://www.deadseascrolls.org.il', paragraphs: [] },
        { id: 'damascus-document', ko: '다마스쿠스 문서 (CD)', en: 'Damascus Document (CD)', author: '카이로 사본과 쿰란 단편 · 히브리어 · 언약 공동체 규칙', status: 'permission-pending', rights: '현대 판독·복원·번역과 사본 사진은 별도 권리가 있어 허가 전에는 본문·번역을 넣지 않음.', source: 'https://www.deadseascrolls.org.il', paragraphs: [] },
        { id: 'temple-scroll', ko: '성전 두루마리 (11Q19)', en: 'Temple Scroll (11Q19)', author: '쿰란 11번 동굴 · 히브리어 · 성전과 율법 규정', status: 'permission-pending', rights: '현대 판독·복원·번역과 사본 사진은 별도 권리가 있어 허가 전에는 본문·번역을 넣지 않음.', source: 'https://www.deadseascrolls.org.il', paragraphs: [] },
        { id: 'psalms-scroll', ko: '시편 두루마리 (11QPsᵃ)', en: 'Psalms Scroll (11QPsᵃ)', author: '쿰란 11번 동굴 · 히브리어 · 시편과 비정경 찬송', status: 'permission-pending', rights: '시편 본문은 경전 시편에서 공식 한국어로 읽을 수 있음. 비정경 찬송의 현대 판독·번역과 사본 사진은 별도 권리가 있어 허가 전에는 넣지 않음.', source: 'https://www.deadseascrolls.org.il', paragraphs: [] },
        { id: 'copper-scroll', ko: '구리 두루마리 (3Q15)', en: 'Copper Scroll (3Q15)', author: '쿰란 3번 동굴 · 히브리어 · 구리판에 새긴 보물 목록', status: 'permission-pending', rights: '현대 판독·복원·번역과 사본 사진은 별도 권리가 있어 허가 전에는 본문·번역을 넣지 않음.', source: 'https://www.deadseascrolls.org.il', paragraphs: [] },
        { id: 'mmt', ko: '율법 행실에 관한 문서 (4QMMT)', en: 'Miqsat Maʿase ha-Torah (4QMMT)', author: '쿰란 4번 동굴 단편 · 히브리어 · 율법 논쟁 서한', status: 'permission-pending', rights: '복원 판독에 저작권이 인정된 판례(Qimron v. Shanks, 이스라엘 대법원 2000)가 있는 문서라, 권리자 허가 전에는 판독·번역을 넣지 않음.', source: 'https://www.deadseascrolls.org.il', paragraphs: [] }
      ]
    }
  ];

  function kor() {
    var ui = root.S && root.S.st && root.S.st.ui;
    return !ui || ui === 'kor';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function statusLabel(status) {
    var map = {
      'permission-pending': ['허가 확인 중 — 본문 미수록', 'Permission pending — text not included'],
      'translation-pending': ['원본 확인 완료 — 번역·검수 대기', 'Source verified — translation pending'],
      'draft': ['초벌 번역 — 검수 전', 'Draft translation — not reviewed'],
      'reviewed': ['검수 완료', 'Reviewed']
    };
    var pair = map[status] || [status, status];
    return kor() ? pair[0] : pair[1];
  }

  function coverHtml(c) {
    return '<button type="button" class="bc-cover bc-' + c.tone + '" onclick="bookCollectionOpen(\'' + c.id + '\')">' +
      '<span class="bc-rule" aria-hidden="true"></span>' +
      '<span class="bc-title">' + esc(kor() ? c.ko : c.en) + '</span>' +
      '<span class="bc-sub">' + esc(kor() ? c.subKo : c.subEn) + '</span>' +
      '<span class="bc-rule" aria-hidden="true"></span></button>';
  }

  function bookHtml(b) {
    var titles = (b.titles && b.titles.length)
      ? '<p class="bc-titles">' + b.titles.map(esc).join(' · ') + '</p>' : '';
    var paras = (b.paragraphs || []).map(function (p) {
      return '<div class="bc-para"><p class="bc-ko">' + esc(p.ko) + '</p>' +
        '<p class="bc-en">' + esc(p.en) + '</p></div>';
    }).join('');
    var source = b.source
      ? '<p><a href="' + esc(b.source) + '" target="_blank" rel="noopener noreferrer">' +
        (kor() ? '원본 출처 열기 ↗' : 'Open source ↗') + '</a></p>' : '';
    return '<article class="bc-book"><h3>' + esc(kor() ? b.ko : b.en) + '</h3>' +
      '<p class="bc-author">' + esc(b.author) + '</p>' +
      '<p class="bc-status">' + esc(statusLabel(b.status)) + '</p>' +
      '<p class="bc-rights">' + esc(b.rights) + '</p>' + titles + source + paras + '</article>';
  }

  root.bookCollectionOpen = function (id) {
    var c = COLLECTIONS.filter(function (x) { return x.id === id; })[0];
    if (!c || typeof document === 'undefined') return;
    var old = document.getElementById('bc-overlay');
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'bc-overlay';
    el.innerHTML = '<div class="bc-sheet" role="dialog" aria-label="' + esc(kor() ? c.ko : c.en) + '">' +
      '<button type="button" class="bc-close" onclick="document.getElementById(\'bc-overlay\').remove()" aria-label="' +
      (kor() ? '닫기' : 'Close') + '">✕</button>' +
      '<h2 class="bc-sheet-title">' + esc(kor() ? c.ko : c.en) + '</h2>' +
      c.books.map(bookHtml).join('') + '</div>';
    document.body.appendChild(el);
  };

  function organize() {
    if (typeof document === 'undefined') return false;
    var panel = document.getElementById('home-cover-panel');
    if (!panel || document.getElementById('book-collections')) return !!panel;
    var section = document.createElement('section');
    section.id = 'book-collections';
    section.innerHTML = '<div class="bc-grid">' + COLLECTIONS.map(coverHtml).join('') + '</div>';
    panel.insertBefore(section, panel.firstChild);
    return true;
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', organize);
    else organize();
    if (root.MutationObserver) {
      var timer = null;
      new MutationObserver(function () { clearTimeout(timer); timer = setTimeout(organize, 60); })
        .observe(document.documentElement, { childList: true, subtree: true });
    }
  }

  var api = { COLLECTIONS: COLLECTIONS, organize: organize, statusLabel: statusLabel };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.BookCollections = api;
})(typeof window === 'object' ? window : this);
