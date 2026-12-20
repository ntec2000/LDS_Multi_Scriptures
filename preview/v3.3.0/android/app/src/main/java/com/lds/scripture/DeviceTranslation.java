package com.lds.scripture;

import android.webkit.WebView;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;
import androidx.webkit.JavaScriptReplyProxy;
import com.google.mlkit.common.model.DownloadConditions;
import com.google.mlkit.nl.translate.TranslateLanguage;
import com.google.mlkit.nl.translate.Translation;
import com.google.mlkit.nl.translate.Translator;
import com.google.mlkit.nl.translate.TranslatorOptions;
import java.util.Collections;
import org.json.JSONObject;

/** On-device translation. Only the app asset origin's main frame may call it. */
final class DeviceTranslation {
    private final MainActivity activity;
    DeviceTranslation(MainActivity activity) { this.activity=activity; }
    private final Translator translator = Translation.getClient(new TranslatorOptions.Builder()
        .setSourceLanguage(TranslateLanguage.ENGLISH).setTargetLanguage(TranslateLanguage.KOREAN).build());
    private boolean ready = false;
    private boolean busy = false;

    void attach(WebView view) {
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) return;
        WebViewCompat.addWebMessageListener(view, "DeviceTranslator",
            Collections.singleton("https://appassets.androidplatform.net"),
            (webView, message, origin, mainFrame, reply) -> {
                if (!mainFrame || !"https".equals(origin.getScheme()) || !"appassets.androidplatform.net".equals(origin.getHost())) return;
                String id = "";
                try {
                    String raw = message.getData();
                    if (raw == null || raw.length() > 25000000) return;
                    JSONObject input = new JSONObject(raw);
                    id = input.getString("id");
                    if (id.length() > 80) return;
                    final String requestId = id;
                    String action = input.getString("action");
                    if ("export".equals(action)) {
                        boolean opened=activity.exportArchive(input.getString("text"));answer(reply,id,opened,opened?"파일 저장 위치 선택":"파일 저장 창을 먼저 닫거나 파일 앱을 확인해 주세요.");return;
                    }
                    if (raw.length()>14000) {answer(reply,id,false,"문단이 너무 깁니다.");return;}
                    if (busy) { answer(reply,id,false,"다른 번역 작업이 진행 중입니다."); return; }
                    if ("prepare".equals(action)) {
                        if(ready){answer(reply,id,true,"번역 준비 완료");return;}
                        busy = true;
                        translator.downloadModelIfNeeded(new DownloadConditions.Builder().requireWifi().build())
                            .addOnSuccessListener(v -> {ready=true;busy=false;answer(reply,requestId,true,"기기 번역 모델 준비 완료");})
                            .addOnFailureListener(e -> {busy=false;answer(reply,requestId,false,"Wi-Fi 연결 및 기기 저장 공간을 확인해 주세요.");});
                    } else if ("translate".equals(action)) {
                        String text = input.getString("text");
                        if (!ready || text.length() > 10000) {answer(reply,id,false,"먼저 번역 모델을 준비해 주세요. 문단은 10000자 이하여야 합니다.");return;}
                        busy=true;
                        translator.translate(text)
                            .addOnSuccessListener(result -> {busy=false;answer(reply,requestId,true,result);})
                            .addOnFailureListener(e -> {busy=false;answer(reply,requestId,false,"기기 번역을 완료하지 못했습니다.");});
                    } else answer(reply,id,false,"지원하지 않는 작업입니다.");
                } catch (Exception e) {answer(reply,id,false,"번역 요청 형식 오류");}
            });
    }
    private static void answer(JavaScriptReplyProxy reply,String id,boolean ok,String text) {
        try {JSONObject result=new JSONObject();result.put("id",id);result.put("ok",ok);result.put("text",text);reply.postMessage(result.toString());} catch(Exception ignored) { }
    }
    void close() { translator.close(); }
}
