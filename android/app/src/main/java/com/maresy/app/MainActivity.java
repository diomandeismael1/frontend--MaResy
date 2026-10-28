package com.maresy.app;

import android.util.Log;
import android.webkit.JavascriptInterface;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    public class ImoyaNativeBridge {
        @JavascriptInterface
        public boolean isFirebaseConfigured() {
            try {
                int id = getResources().getIdentifier("google_app_id", "string", getPackageName());
                if (id == 0) {
                    return false;
                }
                String value = getString(id);
                return value != null && !value.trim().isEmpty();
            } catch (Exception e) {
                Log.w("IMOYA_PUSH", "Vérification Firebase échouée: " + e.getMessage());
                return false;
            }
        }
    }

    @Override
    protected void load() {
        super.load();
        if (this.bridge != null && this.bridge.getWebView() != null) {
            this.bridge.getWebView().addJavascriptInterface(new ImoyaNativeBridge(), "ImoyaNative");
        }
    }
}
