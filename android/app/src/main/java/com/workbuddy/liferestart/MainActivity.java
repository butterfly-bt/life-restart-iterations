package com.workbuddy.liferestart;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.os.Bundle;
import android.view.KeyEvent;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import android.widget.Toast;

import java.io.IOException;
import java.io.InputStream;

public class MainActivity extends Activity {
    private static final String LOCAL_HOST = "app.liferestart.local";
    private WebView webView;
    private volatile boolean canAppGoBack = false;
    private long lastBackAt = 0;

    private class BackBridge {
        @JavascriptInterface
        public void setCanGoBack(boolean can) {
            canAppGoBack = can;
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBuiltInZoomControls(false);
        settings.setDisplayZoomControls(false);
        settings.setSupportZoom(false);
        settings.setUseWideViewPort(false);
        settings.setLoadWithOverviewMode(false);
        settings.setTextZoom(100);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setMediaPlaybackRequiresUserGesture(true);

        // 用虚拟本地域名映射 assets：让 localStorage 拥有稳定 origin，且完全离线
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                android.net.Uri uri = request.getUrl();
                if (!LOCAL_HOST.equals(uri.getHost())) {
                    return new WebResourceResponse("text/plain", "utf-8", null);
                }
                String path = uri.getPath();
                if (path == null || "/".equals(path)) path = "/index.html";
                try {
                    InputStream stream = getAssets().open(path.startsWith("/") ? path.substring(1) : path);
                    String mime = "application/octet-stream";
                    if (path.endsWith(".html")) mime = "text/html";
                    else if (path.endsWith(".css")) mime = "text/css";
                    else if (path.endsWith(".js")) mime = "application/javascript";
                    else if (path.endsWith(".json")) mime = "application/json";
                    return new WebResourceResponse(mime, "utf-8", stream);
                } catch (IOException e) {
                    return new WebResourceResponse("text/plain", "utf-8", null);
                }
            }
        });
        webView.addJavascriptInterface(new BackBridge(), "LifeBack");
        setContentView(webView);
        webView.loadUrl("https://" + LOCAL_HOST + "/index.html");
    }

    @Override
    public boolean onKeyDown(int keyCode, KeyEvent event) {
        if (keyCode == KeyEvent.KEYCODE_BACK) {
            if (webView != null && webView.canGoBack()) {
                webView.goBack();
                return true;
            }
            if (canAppGoBack && webView != null) {
                webView.evaluateJavascript("if(window.__LIFE_APP__)window.__LIFE_APP__.back()", null);
                return true;
            }
            // 主页面按返回键不直接退出，需 2 秒内二次确认，避免误退
            long now = System.currentTimeMillis();
            if (now - lastBackAt < 2000) {
                finish();
                return true;
            }
            lastBackAt = now;
            Toast.makeText(this, "再按一次返回键退出", Toast.LENGTH_SHORT).show();
            return true;
        }
        return super.onKeyDown(keyCode, event);
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.removeJavascriptInterface("LifeBack");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
