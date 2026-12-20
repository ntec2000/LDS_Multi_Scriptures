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
import android.webkit.WebViewClient;
import android.webkit.WebResourceResponse;
import androidx.webkit.WebViewAssetLoader;
import android.widget.FrameLayout;

/**
 * LDS Multilingual Scriptures — WebView shell (v2.17.0)
 *  - Bridge "Android": share(text), openUrl(url), exitApp()   [same API as the previous shell]
 *  - Full-screen HTML5 video (onShowCustomView / onHideCustomView)
 *  - Links leaving the app / Church site open in the external browser
 *  - Third-party cookies allowed so embedded Church pages (hymns, video) work as on the web
 */
public class MainActivity extends Activity {

    private WebView wv;
    private DeviceTranslation deviceTranslation;
    private WebViewAssetLoader assets;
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
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        // Same as the previous shell: app pages (file://) may call the Church content API without CORS failures
        s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setDisplayZoomControls(false);
        s.setMediaPlaybackRequiresUserGesture(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setSupportMultipleWindows(true);

        CookieManager cm = CookieManager.getInstance();
        cm.setAcceptCookie(true);
        cm.setAcceptThirdPartyCookies(wv, false);

        WebView.setWebContentsDebuggingEnabled(false);

        assets = new WebViewAssetLoader.Builder().addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        wv.setWebViewClient(new ShellClient());
        wv.setWebChromeClient(new ShellChrome());
        deviceTranslation = new DeviceTranslation(this);
        deviceTranslation.attach(wv);

        setContentView(root);
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                v.setPadding(bars.left, bars.top, bars.right, bars.bottom);
            } else { v.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(), insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom()); }
            return insets;
        });

        if (savedInstanceState != null) {
            wv.restoreState(savedInstanceState);
        } else {
            wv.loadUrl("https://appassets.androidplatform.net/assets/www/index.html");
        }
    }

    /** true when the URL must stay inside the app WebView (app files or Church site). */
    static boolean isInternal(Uri u) {
        return u != null && "https".equals(u.getScheme()) && "appassets.androidplatform.net".equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith("/assets/www/");
    }

    void openExternal(String url) {
        if (url == null || !"https".equals(Uri.parse(url).getScheme())) return;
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

    private String exportData;
    private android.webkit.ValueCallback<Uri[]> importCallback;
    void exportArchive(String json) {
        exportData=json;
        Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/json");
        intent.putExtra(Intent.EXTRA_TITLE,"scripture-study-archive.json");
        startActivityForResult(intent,330);
    }
    @Override protected void onActivityResult(int request,int result,Intent data) {
        super.onActivityResult(request,result,data);
        if(request==331 && importCallback!=null) {
            importCallback.onReceiveValue(result==RESULT_OK && data!=null && data.getData()!=null
                && "content".equals(data.getData().getScheme()) ? new Uri[]{data.getData()} : null);
            importCallback=null;
        }
        if(request==330) {
            if(result==RESULT_OK && data!=null && data.getData()!=null && exportData!=null) {
                try(java.io.OutputStream out=getContentResolver().openOutputStream(data.getData())) {
                    out.write(exportData.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                    android.widget.Toast.makeText(this,"자료 파일 저장 완료",android.widget.Toast.LENGTH_SHORT).show();
                } catch(Exception e) {android.widget.Toast.makeText(this,"파일 저장 실패",android.widget.Toast.LENGTH_LONG).show();}
            }
            exportData=null;
        }
    }

    @Override protected void onDestroy() { if (deviceTranslation != null) deviceTranslation.close(); if (wv != null) wv.destroy(); super.onDestroy(); }

    private class ShellClient extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            return assets.shouldInterceptRequest(req.getUrl());
        }
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
            if (isInternal(req.getUrl())) return false;
            if (req.isForMainFrame() && req.hasGesture()) openExternal(req.getUrl().toString());
            return true;
        }
    }

    static String jsq(String s) {
        return "'" + s.replace("\\", "\\\\").replace("'", "\\'").replace("\n", " ") + "'";
    }

    private class ShellChrome extends WebChromeClient {
        @Override public boolean onShowFileChooser(WebView view, android.webkit.ValueCallback<Uri[]> callback, FileChooserParams params) {
            if(view.getUrl()==null || !isInternal(Uri.parse(view.getUrl()))) return false;
            if(importCallback!=null) importCallback.onReceiveValue(null);
            importCallback=callback;
            Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT);
            intent.addCategory(Intent.CATEGORY_OPENABLE);
            intent.setType("application/json");
            try {startActivityForResult(intent,331);} catch(ActivityNotFoundException e) {importCallback.onReceiveValue(null);importCallback=null;}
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
                    if (isUserGesture) openExternal(u.toString());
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

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK && wv != null) {
            if (customView != null) { exitFullscreenVideo(); return true; }
            if (wv.getUrl() != null && wv.getUrl().contains("/study/")) { wv.loadUrl("https://appassets.androidplatform.net/assets/www/index.html"); return true; }
            wv.evaluateJavascript(
                "(function(){try{if(window.libHandleBack&&window.libHandleBack())return 'h';"
                + "if(window.S&&window.S.sbOpen){window.closeSidebar();return 'h';}"
                + "if(window.S&&window.S.nav&&window.S.nav!=='home'){window.goBack();return 'h';}}"
                + "catch(e){}return 'x';})()",
                value -> {
                    if (value == null || !value.contains("h")) {
                        finish();
                    }
                });
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

}
