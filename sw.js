/* LDS 다국어 경전 — 오프라인 저장(서비스 워커)
   - 앱 파일·내장 경전 데이터(한·영)를 첫 방문 때 저장 → 이후 인터넷 없이 실행
   - 화면 파일(index.html)은 인터넷이 있으면 항상 최신으로 받아 자동 업데이트
   - 교회 사이트 자료(자료실·다국어 경전·찬송가·영상)는 저장하지 않고 항상 실시간 */
var VERSION = 'lds-web-v3.3.13-r29';
var FONT_CACHE = 'lds-fonts-v1';
var CORE = [
  'study/books.html','study/books.js','study/books.css',
  'study/article-translation.js','study/translation-rules.js',
  'study/hub.html','study/hub.css','study/hub-core.js','study/hub-data.js','study/hub-catalog.js','study/hub.js','assets/study-panel.js','assets/p0-study.js','assets/memorize.js','assets/knowy-pipeline.js','assets/translate-store.js',
  'assets/doctrinal-mastery.js','assets/platform.js','assets/platform.css','assets/home-cover.js','assets/home-cover.css',
  'assets/search-core.js','assets/search-update.js','assets/app-info.js','assets/search-info.css',
  'study/data/index.json','study/index.html','study/study.css','study/device-translation.js','study/core.js','study/viewer.js','study/sources.js','study/bundled.json','study/privacy.html',
  './', 'index.html', 'manifest.webmanifest',
  'assets/data.js', 'assets/hymns_override.js', 'assets/app.js',
  'assets/v211.js', 'assets/v212.js', 'assets/v217.js', 'assets/v300.js', 'assets/v310.js',
  'assets/chapter-meta.js', 'assets/audio-index.js', 'assets/library-covers.js','assets/v320.js',
  'assets/frontmatter.js',
  'assets/reading-data.js', 'assets/reading-design.js', 'assets/reading-design.css',
  'assets/img/logo.png', 'assets/img/banner.jpg', 'assets/img/guide.jpg', 'assets/img/ot.jpg', 'assets/img/nt.jpg',
  'assets/img/bom.jpg', 'assets/img/dc.jpg', 'assets/img/pgp.jpg', 'assets/img/hymns.jpg', 'assets/img/newhymns.jpg',
  'assets/img/primary.jpg', 'assets/img/wallpaper.png',
  'icons/apple-touch-icon.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/favicon-32.png',
  'install.html'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(VERSION).then(function (c) {
      return Promise.all(CORE.map(function (u) {
        return fetch(new Request(u, { cache: 'reload' })).then(function (r) {
          if (!r || !r.ok) throw new Error('Offline install failed: ' + u);
          return c.put(u, r);
        });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.indexOf('lds-web-') === 0 && k !== VERSION) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function isSameOrigin(url) { return url.origin === self.location.origin; }

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);

  // 구글 글꼴: 저장 후 사용(오프라인에서도 글꼴 유지)
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(FONT_CACHE).then(function (c) {
      return c.match(req).then(function (hit) {
        var net = fetch(req).then(function (r) { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(function () { return hit; });
        return hit || net;
      });
    }));
    return;
  }

  // 교회 사이트 등 외부: 저장하지 않음(항상 실시간)
  if (!isSameOrigin(url)) return;

  if (url.pathname.endsWith('/study/published.json')) { e.respondWith(fetch(req)); return; }

  // Keep HTML and scripts in the same installed version. SW update installs a complete new set.
  if (req.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname)) {
    e.respondWith(
      caches.open(VERSION).then(function(c) {
        var page = url.pathname.indexOf('/study/') >= 0 ? 'study/' + (url.pathname.split('/').pop() || 'index.html') : 'index.html';
        return c.match(page).then(function(hit) { return hit || fetch(req); });
      })
    );
    return;
  }

  // 앱 파일: 저장본 우선 → 없으면 인터넷에서 받아 저장
  e.respondWith(
    caches.open(VERSION).then(function(c){return c.match(req, { ignoreSearch: true });}).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (r) {
        if (r && r.ok) { var cp = r.clone(); caches.open(VERSION).then(function (c) { c.put(req, cp); }); }
        return r;
      });
    })
  );
});

