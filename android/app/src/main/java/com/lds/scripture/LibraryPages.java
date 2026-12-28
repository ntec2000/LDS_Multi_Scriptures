package com.lds.scripture;

import android.net.Uri;
import android.webkit.WebResourceResponse;
import java.net.URL;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import javax.net.ssl.HttpsURLConnection;
import java.util.Collections;

final class LibraryPages {
    static WebResourceResponse read(Uri uri) {
        HttpsURLConnection conn = null;
        try {
            String path = uri.getQueryParameter("path");
            String lang = uri.getQueryParameter("lang");
            if (path == null || !path.matches("/study(?:/[a-zA-Z0-9_~-][a-zA-Z0-9_.~-]*)*/?")
                    || lang == null || !lang.matches("[a-zA-Z-]{2,24}")) return error();
            URL url = new URL("https://www.churchofjesuschrist.org" + path + "?lang=" + lang);
            conn = (HttpsURLConnection)url.openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(9000);
            conn.setReadTimeout(18000);
            conn.setRequestProperty("Accept", "text/html");
            if (conn.getResponseCode()!=200 || conn.getContentType()==null
                    || !conn.getContentType().startsWith("text/html")) return error();
            ByteArrayOutputStream data = new ByteArrayOutputStream();
            try (InputStream in = conn.getInputStream()) {
                byte[] buf = new byte[16384];
                int n;
                while ((n=in.read(buf))!=-1) {
                    if(data.size()+n>8000000) return error();
                    data.write(buf,0,n);
                }
            }
            return new WebResourceResponse("text/plain","UTF-8",200,"OK",
                Collections.singletonMap("X-Content-Type-Options","nosniff"),
                new ByteArrayInputStream(data.toByteArray()));
        } catch(Exception ignored) { return error(); }
        finally { if(conn!=null) conn.disconnect(); }
    }
    private static WebResourceResponse error() {
        return new WebResourceResponse("text/plain","UTF-8",502,"Unavailable",
            Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }
}
