/* 경전 앱 자료실 중계 서버 (Cloudflare Worker 예시)
 * 웹 브라우저는 CORS 때문에 교회 페이지를 직접 읽지 못한다.
 * 이 중계가 교회 공식 페이지를 대신 읽어 돌려준다.
 * 배포·비용 결정은 Peter 몫이다. 배포 후 웹 자산에서
 * window.LDS_LIBRARY_RELAY = 'https://<중계주소>' 로 설정하면 자료실이
 * 웹에서도 앱 안에서 한국어 위·영어 아래로 표시된다. */
const LANGS = /^[a-zA-Z-]{2,24}$/;
const PATH_OK = /^\/study(?:\/[a-zA-Z0-9_~-][a-zA-Z0-9_.~-]*)*\/?$/;

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.searchParams.get('path') || '';
    const lang = url.searchParams.get('lang') || '';
    if (request.method !== 'GET' || !(PATH_OK.test(path) || path === '/notes') || !LANGS.test(lang)) {
      return new Response('bad request', { status: 400 });
    }
    const res = await fetch(
      'https://www.churchofjesuschrist.org' + path + '?lang=' + encodeURIComponent(lang),
      { headers: { 'User-Agent': 'Mozilla/5.0 (LDS Multi Scriptures relay)' }, redirect: 'follow' }
    );
    if (!res.ok || !/^https:\/\/www\.churchofjesuschrist\.org\//.test(res.url)) {
      return new Response('unavailable', { status: 502 });
    }
    return new Response(await res.text(), {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=3600'
      }
    });
  }
};
