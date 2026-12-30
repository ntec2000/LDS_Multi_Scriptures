package com.lds.scripture;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Message;
import android.view.KeyEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebResourceResponse;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

/**
 * Multilingual Scriptures — WebView shell (v2.17.0; targetSdk 36 update for Google Play)
 *  - Bridge "Android": share(text), openUrl(url), exitApp()   [same API as the previous shell]
 *  - Full-screen HTML5 video (onShowCustomView / onHideCustomView)
 *  - Links leaving the app / Church site open in the external browser
 *  - Third-party cookies allowed so embedded Church pages (hymns, video) work as on the web
 */
public class MainActivity extends Activity {

    private WebView wv;
    private FrameLayout root;
    private View customView;
    private WebChromeClient.CustomViewCallback customCb;
    private int prevOrientation = ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        wv = new WebView(this);
        wv.setLayoutParams(new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));
        root.addView(wv);

        WebSettings s = wv.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setAllowFileAccess(true);
        s.setAllowContentAccess(true);
        // Same as the previous shell: app pages (file://) may call the Church content API without CORS failures
        s.setAllowFileAccessFromFileURLs(true);
        s.setAllowUniversalAccessFromFileURLs(true);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setSupportMultipleWindows(true);

        CookieManager cm = CookieManager.getInstance();
        cm.setAcceptCookie(true);
        cm.setAcceptThirdPartyCookies(wv, true);

        // 검사용(debug) 빌드에서만 원격 검사를 허용한다. 출시(release) 빌드는 항상 꺼진다.
        WebView.setWebContentsDebuggingEnabled(
                (getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0);

        wv.setWebViewClient(new ShellClient());
        wv.setWebChromeClient(new ShellChrome());
        wv.addJavascriptInterface(new AndroidBridge(), "Android");

        setContentView(root);
        setupEdgeToEdge();
        registerBackCallback();

        if (savedInstanceState != null) {
            wv.restoreState(savedInstanceState);
        } else {
            wv.loadUrl("file:///android_asset/www/index.html");
        }
    }

    /**
     * Android 15+ (targetSdk 35+) always draws the app behind the status and navigation bars.
     * Pad the root by the system bar / cutout / keyboard insets so the web page's top and bottom bars
     * stay visible, and paint the padding in the app colour with light bar icons.
     * Older Android versions keep their previous behaviour.
     */
    private void setupEdgeToEdge() {
        if (Build.VERSION.SDK_INT < 35) return;
        root.setBackgroundColor(Color.parseColor("#1a3a6b"));
        WindowInsetsController c = getWindow().getInsetsController();
        if (c != null) {
            c.setSystemBarsAppearance(0, WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                    | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
        }
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            if (customView != null) {
                v.setPadding(0, 0, 0, 0);
            } else {
                android.graphics.Insets bars = insets.getInsets(
                        WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                android.graphics.Insets ime = insets.getInsets(WindowInsets.Type.ime());
                v.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, ime.bottom));
            }
            return insets;
        });
    }

    /** true when the URL must stay inside the app WebView (app files or Church site). */
    static boolean isInternal(Uri u) {
        if (u == null) return true;
        String sc = u.getScheme();
        if (sc == null) return true;
        if (sc.equals("file") || sc.equals("about") || sc.equals("data") || sc.equals("blob") || sc.equals("javascript")) return true;
        if (!sc.equals("http") && !sc.equals("https")) return false;
        String h = u.getHost();
        if (h == null) return true;
        h = h.toLowerCase();
        return h.equals("churchofjesuschrist.org") || h.endsWith(".churchofjesuschrist.org");
    }

    void openExternal(String url) {
        if (url == null || url.length() == 0) return;
        try {
            Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(i);
        } catch (ActivityNotFoundException e) {
            // no handler — ignore
        } catch (Exception e) {
            // ignore malformed
        }
    }

    private class ShellClient extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            Uri u = req.getUrl();
            // 자료실: 앱 화면(file://)의 library-page 요청을 가로채 교회 페이지를 직접 읽어 돌려준다.
            if (u != null && u.getPath() != null && u.getPath().endsWith("/library-page")
                    && !req.isForMainFrame() && "GET".equals(req.getMethod())) {
                return LibraryPages.read(u);
            }
            return null;
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            Uri u = req.getUrl();
            // Only intercept top-level navigations; sub-frames (embedded Church pages) handle their own.
            if (!req.isForMainFrame()) {
                if (!isInternal(u) && req.hasGesture()) { openExternal(u.toString()); return true; }
                return false;
            }
            if (isInternal(u)) {
                String sc = u.getScheme();
                // A top-level jump to the Church site would replace the app: show it inside the app library instead.
                if (sc != null && (sc.equals("http") || sc.equals("https"))) {
                    final String js = "try{window.libOpenWebUrl&&window.libOpenWebUrl(" + jsq(u.toString()) + ")}catch(e){}";
                    view.evaluateJavascript(js, null);
                    return true;
                }
                return false;
            }
            openExternal(u.toString());
            return true;
        }
    }

    static String jsq(String s) {
        return "'" + s.replace("\\", "\\\\").replace("'", "\\'").replace("\n", " ") + "'";
    }

    private static final int SAVE_RECORDS = 411, OPEN_RECORDS = 412;
    private byte[] pendingRecords;
    private android.webkit.ValueCallback<Uri[]> pendingPicker;

    private boolean localReader(String url) {
        return url != null && "file:///android_asset/www/index.html".equals(
                Uri.parse(url).buildUpon().fragment(null).clearQuery().build().toString());
    }

    private void recordNotice(boolean saved) {
        boolean ko = java.util.Locale.getDefault().getLanguage().equals("ko");
        String msg = saved ? (ko ? "기록을 저장했습니다." : "Records saved.")
                : (ko ? "파일을 처리할 수 없습니다." : "Unable to process file.");
        android.widget.Toast.makeText(this, msg, android.widget.Toast.LENGTH_LONG).show();
    }

    @Override protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (uri != null && !"content".equals(uri.getScheme())) uri = null;
        if (code == OPEN_RECORDS && pendingPicker != null) {
            android.webkit.ValueCallback<Uri[]> callback = pendingPicker;
            pendingPicker = null;
            callback.onReceiveValue(uri == null || !localReader(wv.getUrl()) ? null : new Uri[]{uri});
        } else if (code == SAVE_RECORDS) {
            byte[] bytes = pendingRecords;
            pendingRecords = null;
            if (result != RESULT_OK) return;
            if (bytes == null || uri == null) { recordNotice(false); return; }
            final Uri target = uri;
            new Thread(() -> {
                try (java.io.OutputStream out = getContentResolver().openOutputStream(target, "wt")) {
                    if (out == null) throw new java.io.IOException();
                    out.write(bytes);
                } catch (Exception ex) {
                    runOnUiThread(() -> recordNotice(false));
                    return;
                }
                runOnUiThread(() -> recordNotice(true));
            }).start();
        }
    }

    @Override protected void onDestroy() {
        if (pendingPicker != null) pendingPicker.onReceiveValue(null);
        pendingPicker = null;
        pendingRecords = null;
        super.onDestroy();
    }

    private class ShellChrome extends WebChromeClient {
        @Override public boolean onJsPrompt(WebView view, String url, String message,
                String value, android.webkit.JsPromptResult result) {
            boolean json = "study-records.json".equals(message);
            if (!json && !"study-records.txt".equals(message)) return false;
            if (!localReader(url) || !localReader(view.getUrl()) || value == null ||
                    pendingRecords != null || pendingPicker != null) {
                result.cancel();
                return true;
            }
            pendingRecords = value.getBytes(java.nio.charset.StandardCharsets.UTF_8);
            Intent save = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(json ? "application/json" : "text/plain")
                    .putExtra(Intent.EXTRA_TITLE, message);
            try {
                startActivityForResult(save, SAVE_RECORDS);
                result.confirm("started");
            } catch (RuntimeException e) {
                pendingRecords = null;
                result.cancel();
            }
            return true;
        }

        @Override public boolean onShowFileChooser(WebView view,
                android.webkit.ValueCallback<Uri[]> callback, FileChooserParams params) {
            if (!localReader(view.getUrl()) || pendingPicker != null || pendingRecords != null ||
                    !java.util.Arrays.asList(params.getAcceptTypes()).contains("application/json"))
                return false;
            pendingPicker = callback;
            try {
                startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE).setType("application/json"), OPEN_RECORDS);
            } catch (RuntimeException e) {
                pendingPicker = null;
                callback.onReceiveValue(null);
                recordNotice(false);
            }
            return true;
        }

        @Override
        public void onShowCustomView(View view, CustomViewCallback callback) {
            if (customView != null) { callback.onCustomViewHidden(); return; }
            customView = view;
            customCb = callback;
            prevOrientation = getRequestedOrientation();
            root.addView(view, new FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
            wv.setVisibility(View.GONE);
            setFullscreen(true);
            root.requestApplyInsets();
            setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR);
        }

        @Override
        public void onHideCustomView() {
            exitFullscreenVideo();
        }

        /** window.open / target=_blank: route Church links into the app, others to the browser. */
        @Override
        public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, Message resultMsg) {
            WebView tmp = new WebView(MainActivity.this);
            tmp.setWebViewClient(new WebViewClient() {
                @Override
                public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                    Uri u = r.getUrl();
                    if (isInternal(u) && u.getScheme() != null && u.getScheme().startsWith("http")) {
                        wv.evaluateJavascript("try{window.libOpenWebUrl&&window.libOpenWebUrl(" + jsq(u.toString()) + ")}catch(e){}", null);
                    } else {
                        openExternal(u.toString());
                    }
                    v.destroy();
                    return true;
                }
            });
            WebView.WebViewTransport t = (WebView.WebViewTransport) resultMsg.obj;
            t.setWebView(tmp);
            resultMsg.sendToTarget();
            return true;
        }
    }

    private void exitFullscreenVideo() {
        if (customView == null) return;
        root.removeView(customView);
        customView = null;
        wv.setVisibility(View.VISIBLE);
        setFullscreen(false);
        root.requestApplyInsets();
        setRequestedOrientation(prevOrientation);
        if (customCb != null) { customCb.onCustomViewHidden(); customCb = null; }
    }

    @SuppressWarnings("deprecation")
    private void setFullscreen(boolean on) {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                if (on) {
                    c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                    c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                } else {
                    c.show(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                }
            }
        } else {
            if (on) {
                getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
                getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
                        | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
            } else {
                getWindow().clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
                getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_VISIBLE);
            }
        }
    }

    @Override
    protected void onSaveInstanceState(Bundle outState) {
        super.onSaveInstanceState(outState);
        if (wv != null) wv.saveState(outState);
    }

    @Override
    protected void onPause() {
        super.onPause();
        CookieManager.getInstance().flush();
    }

    /**
     * Back: let the web app go back (library, sidebar, sub-screens); close the app only on the home screen.
     * Android 13+ delivers back through OnBackInvokedCallback (required for targetSdk 36, where
     * KEYCODE_BACK is no longer sent); older versions use onKeyDown.
     */
    private void handleBack() {
        if (customView != null) { exitFullscreenVideo(); return; }
        if (wv == null) { finish(); return; }
        wv.evaluateJavascript(
            "(function(){try{if(window.closeReaderOverlay&&window.closeReaderOverlay())return 'h';"
            + "if(window.libHandleBack&&window.libHandleBack())return 'h';"
            + "if(window.S&&window.S.sbOpen){window.closeSidebar();return 'h';}"
            + "if(window.S&&window.S.nav&&window.S.nav!=='home'){window.goBack();return 'h';}}"
            + "catch(e){}return 'x';})()",
            value -> {
                if (value == null || !value.contains("h")) {
                    finish();
                }
            });
    }

    private void registerBackCallback() {
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK && Build.VERSION.SDK_INT < 33) {
            handleBack();
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

    /** Same bridge name and methods as the previous shell, so existing web code keeps working. */
    public class AndroidBridge {
        @JavascriptInterface
        public void share(final String text) {
            runOnUiThread(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("text/plain");
                    i.putExtra(Intent.EXTRA_TEXT, text == null ? "" : text);
                    startActivity(Intent.createChooser(i, null));
                } catch (Exception ignored) { }
            });
        }

        @JavascriptInterface
        public void openUrl(final String url) {
            runOnUiThread(() -> openExternal(url));
        }

        @JavascriptInterface
        public void exitApp() {
            runOnUiThread(MainActivity.this::finish);
        }
    }
}
