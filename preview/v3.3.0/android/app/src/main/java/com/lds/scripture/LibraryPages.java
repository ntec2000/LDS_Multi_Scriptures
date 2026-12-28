package com.lds.scripture;

import android.net.Uri;
import android.webkit.WebResourceResponse;
import java.net.URL;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.zip.GZIPInputStream;
import javax.net.ssl.HttpsURLConnection;
import java.util.Collections;

/* 자료실·경전 안내서: 교회 공식 페이지를 앱이 직접 읽어 웹 자산에 돌려준다.
   교회 사이트가 주소 이동(리다이렉트)으로 응답해도 같은 교회 주소 안에서는 따라간다.
   이동을 따라가지 않으면 502가 되어 앱에 링크만 남던 문제를 고친 것이다. */
final class LibraryPages {
    static WebResourceResponse read(Uri uri) {
        try {
            String path = uri.getQueryParameter("path");
            String lang = uri.getQueryParameter("lang");
            if (path == null || !(path.matches("/study(?:/[a-zA-Z0-9_~-][a-zA-Z0-9_.~-]*)*/?")
                    || "/notes".equals(path))
                    || lang == null || !lang.matches("[a-zA-Z-]{2,24}")) return error();
            URL url = new URL("https://www.churchofjesuschrist.org" + path + "?lang=" + lang);
            for (int hop = 0; hop < 5; hop++) {
                HttpsURLConnection conn = (HttpsURLConnection) url.openConnection();
                try {
                    conn.setInstanceFollowRedirects(false);
                    conn.setConnectTimeout(9000);
                    conn.setReadTimeout(18000);
                    conn.setRequestProperty("Accept", "text/html,application/xhtml+xml");
                    conn.setRequestProperty("Accept-Encoding", "gzip");
                    conn.setRequestProperty("Accept-Language", lang);
                    conn.setRequestProperty("User-Agent",
                        "Mozilla/5.0 (Linux; Android) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36");
                    int code = conn.getResponseCode();
                    if (code == 301 || code == 302 || code == 303 || code == 307 || code == 308) {
                        String loc = conn.getHeaderField("Location");
                        if (loc == null) return error();
                        URL next = new URL(url, loc);
                        if (!"https".equals(next.getProtocol())
                                || !"www.churchofjesuschrist.org".equals(next.getHost())) return error();
                        url = next;
                        continue;
                    }
                    if (code != 200 || conn.getContentType() == null
                            || !conn.getContentType().startsWith("text/html")) return error();
                    InputStream raw = conn.getInputStream();
                    if ("gzip".equalsIgnoreCase(conn.getContentEncoding())) raw = new GZIPInputStream(raw);
                    ByteArrayOutputStream data = new ByteArrayOutputStream();
                    try (InputStream in = raw) {
                        byte[] buf = new byte[16384];
                        int n;
                        while ((n = in.read(buf)) != -1) {
                            if (data.size() + n > 12000000) return error();
                            data.write(buf, 0, n);
                        }
                    }
                    return new WebResourceResponse("text/plain", "UTF-8", 200, "OK",
                        Collections.singletonMap("X-Content-Type-Options", "nosniff"),
                        new ByteArrayInputStream(data.toByteArray()));
                } finally {
                    conn.disconnect();
                }
            }
            return error();
        } catch (Exception ignored) { return error(); }
    }
    private static WebResourceResponse error() {
        return new WebResourceResponse("text/plain", "UTF-8", 502, "Unavailable",
            Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }
}
