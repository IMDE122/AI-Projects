package com.imde.ai.studio

import android.os.Bundle
import android.util.Log
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity
import com.imde.ai.studio.databinding.ActivityMainBinding

class MainActivity : AppCompatActivity() {

    companion object {
        private const val TAG = "MainActivity"
        private const val WEB_APP_URL = "https://imde122.github.io/openmontage-studio/" // Or local dev URL
    }

    private lateinit var binding: ActivityMainBinding
    private lateinit var webView: WebView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivityMainBinding.inflate(layoutInflater)
        setContentView(binding.root)

        webView = binding.webView
        setupWebView()
        loadWebApp()
    }

    private fun setupWebView() {
        val settings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.allowFileAccess = true
        settings.allowContentAccess = true
        settings.setSupportZoom(true)
        settings.builtInZoomControls = true
        settings.displayZoomControls = false
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_ALWAYS_ALLOW

        // Enable WebGL and WebGPU
        settings.setRenderPriority(WebSettings.RenderPriority.HIGH)
        settings.cacheMode = WebSettings.LOAD_DEFAULT

        webView.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: android.webkit.PermissionRequest?) {
                request?.grant(request.resources)
            }

            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                binding.progressBar.progress = newProgress
                binding.progressBar.visibility = if (newProgress == 100) android.view.View.GONE else android.view.View.VISIBLE
            }
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView?, url: String?): Boolean {
                if (url != null && url.startsWith("http")) {
                    view?.loadUrl(url)
                    return true
                }
                return false
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                Log.d(TAG, "Page loaded: $url")
                // Inject Android bridge interface
                injectAndroidBridge()
            }

            override fun onReceivedError(view: WebView?, request: android.webkit.WebResourceRequest?, error: android.webkit.WebResourceError?) {
                Log.e(TAG, "WebView error: ${error?.description}")
            }
        }

        // Add JavaScript interface for Android bridge
        webView.addJavascriptInterface(AndroidBridge(), "AndroidBridge")
    }

    private fun loadWebApp() {
        // For development, use local IP
        // For production, use the deployed URL
        val url = BuildConfig.DEBUG
            ? "http://10.0.2.2:3000" // Android emulator localhost
            : WEB_APP_URL

        Log.d(TAG, "Loading web app: $url")
        webView.loadUrl(url)
    }

    private fun injectAndroidBridge() {
        val js = """
            window.AndroidBridge = {
                // Model management
                scanModels: function(paths) {
                    return AndroidBridge.scanModels(JSON.stringify(paths));
                },
                loadModel: function(modelId, modelPath) {
                    return AndroidBridge.loadModel(modelId, modelPath);
                },
                unloadModel: function(modelId) {
                    return AndroidBridge.unloadModel(modelId);
                },
                validateModel: function(modelId) {
                    return AndroidBridge.validateModel(modelId);
                },

                // Inference
                runInference: function(request) {
                    return AndroidBridge.runInference(JSON.stringify(request));
                },

                // Device info
                getDeviceInfo: function() {
                    return AndroidBridge.getDeviceInfo();
                },

                // System
                getBatteryLevel: function() {
                    return AndroidBridge.getBatteryLevel();
                },
                isCharging: function() {
                    return AndroidBridge.isCharging();
                }
            };
        """.trimIndent()

        webView.evaluateJavascript(js) { result ->
            Log.d(TAG, "Android bridge injected: $result")
        }
    }

    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }

    override fun onDestroy() {
        webView.destroy()
        super.onDestroy()
    }
}