/* LDS 다국어 경전 — 오프라인 저장(서비스 워커)
   - 앱 파일·내장 경전 데이터(한·영)를 첫 방문 때 저장 → 이후 인터넷 없이 실행
   - 화면 파일(index.html)은 인터넷이 있으면 항상 최신으로 받아 자동 업데이트
   - 교회 사이트 자료(자료실·찬송가·영상)는 항상 실시간으로 읽고, 말머리·음성 목록은 앱에 미리 저장 */
var VERSION = 'lds-web-v3.2.15-final315';
var FONT_CACHE = 'lds-fonts-v1';
var CORE = ['assets/reading-position.js','assets/library-toc.js',
  './', 'index.html', 'manifest.webmanifest',
  'assets/data.js', 'assets/hymns_override.js', 'assets/app.js',
  'assets/distribution.js','assets/locales.js',
  'assets/v211.js', 'assets/v212.js', 'assets/v217.js', 'assets/v300.js', 'assets/v310.js',
  'assets/chapter-meta.js', 'assets/audio-index.js', 'assets/library-data.js', 'assets/library-data-2.js', 'assets/library-data-3.js', 'assets/library-data-4.js', 'assets/v315-final.js', 'assets/doctrinal-mastery.js', 'assets/search-core.js', 'assets/search-update.js',
  'assets/p0-study.js', 'assets/memorize.js', 'assets/platform.js',
  'assets/fonts/Pretendard-Regular.woff2', 'assets/fonts/Pretendard-Bold.woff2',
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
          if (r && r.ok) return c.put(u, r);
        }).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k !== VERSION && k !== FONT_CACHE) return caches.delete(k);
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

  // 장별 음성 파일: 한 번 들은 파일은 저장해 다음부터 저장본 사용
  if (url.hostname === 'binary-lookup.churchofjesuschrist.org' && /\.mp3$/.test(url.pathname)) {
    e.respondWith(caches.open('lds-audio-v1').then(function (c) {
      return c.match(req.url).then(function (hit) {
        if (hit) return hit;
        return fetch(req).then(function (r) {
          if (r && r.ok && r.status === 200) c.put(req.url, r.clone());
          return r;
        });
      });
    }));
    return;
  }

  // 교회 사이트 등 외부: 저장하지 않음(항상 실시간)
  if (!isSameOrigin(url)) return;

  // 화면 진입(index.html): 인터넷 우선 → 실패 시 저장본
  if (req.mode === 'navigate' || /\/(index\.html)?$/.test(url.pathname)) {
    e.respondWith(
      fetch(req).then(function (r) {
        if (r && r.ok) { var cp = r.clone(); caches.open(VERSION).then(function (c) { c.put('index.html', cp); }); }
        return r;
      }).catch(function () {
        return caches.match('index.html').then(function (hit) { return hit || caches.match('./'); });
      })
    );
    return;
  }

  // 앱 파일: 저장본 우선 → 없으면 인터넷에서 받아 저장
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (r) {
        if (r && r.ok) { var cp = r.clone(); caches.open(VERSION).then(function (c) { c.put(req, cp); }); }
        return r;
      });
    })
  );
});
