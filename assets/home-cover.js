/* Home cover menu (2026-12-28, Peter's direction)
 * Main page order: scriptures first at the top, every extra feature
 * inside one book-cover menu below them. Continue-reading / today's
 * passage / study-record / memorize cards and the guide + library
 * covers are moved into the cover panel, not deleted, and a menu grid
 * links every other feature (search, language, records, settings...).
 * No scripture or study text is invented here. */
(function (root) {
  'use strict';

  var FEATURES = [
    { id: 'search', icon: '🔍', ko: '검색', en: 'Search' },
    { id: 'language', icon: '🌐', ko: '언어 설정', en: 'Language' },
    { id: 'history', icon: '🕐', ko: '기록', en: 'History' },
    { id: 'bookmarks', icon: '🔖', ko: '북마크', en: 'Bookmarks' },
    { id: 'notes', icon: '📝', ko: '노트', en: 'Notes' },
    { id: 'highlights', icon: '🎨', ko: '형광펜', en: 'Highlights' },
    { id: 'study', icon: '🗂', ko: '공부 기록', en: 'Study records' },
    { id: 'memorize', icon: '🧠', ko: '성구 익히기', en: 'Memorize' },
    { id: 'guide', icon: '📖', ko: '경전 안내서', en: 'Guide to the Scriptures' },
    { id: 'library', icon: '🏛', ko: '자료실', en: 'Library' },
    { id: 'share', icon: '📤', ko: '앱 공유', en: 'Share app' },
    { id: 'settings', icon: '⚙️', ko: '설정', en: 'Settings' },
    { id: 'about', icon: 'ℹ️', ko: '정보', en: 'About' }
  ];
  function featureIds() { return FEATURES.map(function (f) { return f.id; }); }

  function kor() {
    var ui = root.S && root.S.st && root.S.st.ui;
    return !ui || ui === 'kor';
  }
  function L(ko, en) { return kor() ? ko : en; }

  root.homeCoverGo = function (id) {
    if (id === 'study' && root.p0OpenStudy) return root.p0OpenStudy();
    if (id === 'memorize' && root.memOpen) return root.memOpen();
    if (id === 'guide' && root.navTo) return root.navTo('guide');
    if (id === 'library' && root.openLibrary) return root.openLibrary();
    if (root.sbGo) return root.sbGo(id);
  };

  var open = false;
  try { open = root.sessionStorage && root.sessionStorage.getItem('lds_home_cover_open') === '1'; } catch (e) {}
  root.homeCoverToggle = function () {
    open = !open;
    try { if (root.sessionStorage) root.sessionStorage.setItem('lds_home_cover_open', open ? '1' : '0'); } catch (e) {}
    applyOpen();
  };
  function applyOpen() {
    var btn = document.getElementById('home-cover-btn');
    var panel = document.getElementById('home-cover-panel');
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (panel) panel.hidden = !open;
    var chev = document.getElementById('home-cover-chev');
    if (chev) chev.textContent = open ? '▴' : '▾';
  }

  function menuHtml() {
    return FEATURES.map(function (f) {
      return '<button type="button" class="hc-item" onclick="homeCoverGo(\'' + f.id + '\')">' +
        '<span class="hc-icon" aria-hidden="true">' + f.icon + '</span>' +
        '<span class="hc-label">' + (kor() ? f.ko : f.en) + '</span></button>';
    }).join('');
  }

  function buildCover() {
    var section = document.createElement('section');
    section.id = 'home-cover';
    section.innerHTML =
      '<button type="button" id="home-cover-btn" aria-expanded="false" aria-controls="home-cover-panel" onclick="homeCoverToggle()">' +
        '<span class="hc-rule" aria-hidden="true"></span>' +
        '<span class="hc-title">' + L('추가 기능', 'More Features') + '</span>' +
        '<span class="hc-rule" aria-hidden="true"></span>' +
        '<span class="hc-sub">' + L('이어 읽기 · 오늘의 말씀 · 공부 기록 · 성구 익히기 · 안내서 · 자료실 · 검색 · 설정', 'Continue · Today · Study · Memorize · Guide · Library · Search · Settings') + '</span>' +
        '<span id="home-cover-chev" aria-hidden="true">▾</span>' +
      '</button>' +
      '<div id="home-cover-panel" hidden>' +
        '<div id="home-cover-cards"></div>' +
        '<div id="home-cover-extra"></div>' +
        '<div class="hc-menu" role="navigation" aria-label="' + L('추가 기능 메뉴', 'More features menu') + '">' + menuHtml() + '</div>' +
      '</div>';
    return section;
  }

  var organizing = false;
  function organize() {
    if (organizing || typeof document === 'undefined') return false;
    var hero = document.querySelector('.home-hero');
    if (!hero || !hero.parentNode) return false;
    organizing = true;
    try {
      var screen = hero.parentNode;
      var cover = document.getElementById('home-cover');
      if (!cover) {
        // Scripture covers first: move the scripture label + grid
        // directly under the hero, above every injected extra card.
        var grids = screen.querySelectorAll('.sc-img-grid');
        var scriptureGrid = null;
        for (var i = 0; i < grids.length; i++) {
          if (grids[i].querySelector('[onclick*="selSc"]')) { scriptureGrid = grids[i]; break; }
        }
        if (!scriptureGrid) return false;
        var label = scriptureGrid.previousElementSibling;
        var anchor = hero.nextSibling;
        if (label && label.classList && label.classList.contains('sec-label')) {
          screen.insertBefore(label, anchor);
        }
        screen.insertBefore(scriptureGrid, anchor);
        cover = buildCover();
        screen.insertBefore(cover, scriptureGrid.nextSibling);
      }
      var cards = document.getElementById('home-cover-cards');
      var extra = document.getElementById('home-cover-extra');
      // Cards injected after the hero (continue / today / study /
      // memorize) belong inside the cover panel.
      var p0 = document.getElementById('p0-home-cards');
      if (p0 && cards && !cards.contains(p0)) cards.appendChild(p0);
      var mem = document.getElementById('mem-home-card');
      if (mem && cards && !cards.contains(mem)) cards.appendChild(mem.parentNode && mem.parentNode !== screen ? mem.parentNode : mem);
      // Anything else left below the cover (guide + library covers)
      // moves into the panel too, so home shows scriptures + cover only.
      var node = cover.nextSibling;
      while (node) {
        var next = node.nextSibling;
        if (extra) extra.appendChild(node);
        node = next;
      }
      applyOpen();
      return true;
    } finally {
      organizing = false;
    }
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

  var api = { FEATURES: FEATURES, featureIds: featureIds, organize: organize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.HomeCover = api;
})(typeof window === 'object' ? window : this);
