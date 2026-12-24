package com.royal_kalyan.royal_kalyan

import android.Manifest
import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.content.res.Configuration
import android.graphics.Bitmap
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.Uri
import android.net.http.SslError
import android.os.Build
import android.os.Bundle
import android.view.View
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.RenderProcessGoneDetail
import android.webkit.SslErrorHandler
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.net.toUri
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.core.view.isVisible
import org.json.JSONObject
import java.net.URISyntaxException

class MainActivity : AppCompatActivity() {

    companion object {
        // Replace with the production app URL when ready.
        private const val START_URL = "https://www.royalkalyan.com"
    }

    private lateinit var webViewContainer: FrameLayout
    private lateinit var progressBar: ProgressBar
    private lateinit var errorView: View
    private lateinit var errorTitle: TextView
    private lateinit var errorMessage: TextView
    private lateinit var retryButton: Button
    private lateinit var connectivityManager: ConnectivityManager

    private var webView: WebView? = null
    private var hasPageError = false
    private var lastLoadedUrl: String? = null
    private var lastFailedUrl: String? = null
    private var isNetworkCallbackRegistered = false

    private val notificationPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
            if (granted) {
                NotificationHelper.ensureDefaultSubscriptions(this)
            }
        }

    private val networkCallback = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) {
            runOnUiThread {
                if (!isFinishing && !isDestroyed && hasPageError && errorView.isVisible) {
                    retryLoad()
                }
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        WindowCompat.setDecorFitsSystemWindows(window, false)
        setContentView(R.layout.activity_main)
        updateSystemBarsAppearance()
        NotificationHelper.createNotificationChannel(this)

        val root = findViewById<View>(R.id.root)
        ViewCompat.setOnApplyWindowInsetsListener(root) { view, insets ->
            val bars = insets.getInsets(
                WindowInsetsCompat.Type.systemBars()
                    or WindowInsetsCompat.Type.displayCutout()
                    or WindowInsetsCompat.Type.ime()
            )
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }

        webViewContainer = findViewById(R.id.web_view_container)
        progressBar = findViewById(R.id.progress_bar)
        errorView = findViewById(R.id.error_view)
        errorTitle = findViewById(R.id.error_title)
        errorMessage = findViewById(R.id.error_message)
        retryButton = findViewById(R.id.retry_button)
        connectivityManager = getSystemService(ConnectivityManager::class.java)

        retryButton.setOnClickListener { retryLoad() }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                val view = webView
                if (errorView.isVisible && view?.canGoBack() == true) {
                    hasPageError = false
                    lastFailedUrl = null
                    showContent()
                    view.goBack()
                } else if (view?.canGoBack() == true) {
                    view.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })

        if (!ensureWebView()) {
            showError(
                getString(R.string.error_webview_title),
                getString(R.string.error_webview_message)
            )
            return
        }

        requestNotificationsIfNeeded(force = false)

        val notificationUrl = extractNotificationUrl(intent)
        if (notificationUrl != null) {
            loadTargetUrl(notificationUrl)
            return
        }

        if (savedInstanceState != null) {
            val restored = webView?.restoreState(savedInstanceState)
            if (restored != null) {
                lastLoadedUrl = webView?.url
                return
            }
        }

        loadTargetUrl(START_URL)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        val notificationUrl = extractNotificationUrl(intent) ?: return
        loadTargetUrl(notificationUrl)
    }

    override fun onStart() {
        super.onStart()
        registerNetworkCallback()
    }

    override fun onStop() {
        unregisterNetworkCallback()
        super.onStop()
    }

    override fun onResume() {
        super.onResume()
        webView?.onResume()
    }

    override fun onPause() {
        webView?.onPause()
        super.onPause()
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        updateSystemBarsAppearance()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        if (!hasPageError) {
            webView?.saveState(outState)
        }
    }

    override fun onDestroy() {
        unregisterNetworkCallback()
        destroyWebView()
        super.onDestroy()
    }

    private fun updateSystemBarsAppearance() {
        val controller = WindowInsetsControllerCompat(window, window.decorView)
        // Brand window background is deep royal navy (#0A1128), so keep system bar icons light.
        controller.isAppearanceLightStatusBars = false
        controller.isAppearanceLightNavigationBars = false
    }

    private fun ensureWebView(): Boolean {
        if (webView != null) return true

        val instance = try {
            WebView(this)
        } catch (_: Throwable) {
            return false
        }

        configureWebView(instance)
        webViewContainer.removeAllViews()
        webViewContainer.addView(
            instance,
            FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        )
        webView = instance
        return true
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView(view: WebView) {
        view.overScrollMode = View.OVER_SCROLL_NEVER
        view.isVerticalScrollBarEnabled = false
        view.isHorizontalScrollBarEnabled = false
        view.addJavascriptInterface(AndroidBridgeInterface(), "AndroidBridge")
        view.addJavascriptInterface(AndroidNotificationInterface(), "AndroidNotification")

        CookieManager.getInstance().apply {
            setAcceptCookie(true)
            setAcceptThirdPartyCookies(view, true)
        }

        view.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            cacheMode = WebSettings.LOAD_DEFAULT
            loadsImagesAutomatically = true
            useWideViewPort = true
            loadWithOverviewMode = true
            builtInZoomControls = false
            displayZoomControls = false
            allowFileAccess = false
            allowContentAccess = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
        }

        view.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                if (hasPageError) {
                    progressBar.visibility = View.GONE
                    return
                }
                if (newProgress in 1..99) {
                    progressBar.visibility = View.VISIBLE
                    progressBar.progress = newProgress
                } else {
                    progressBar.progress = 100
                    progressBar.visibility = View.GONE
                }
            }
        }

        view.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView?,
                request: WebResourceRequest?
            ): Boolean {
                val uri = request?.url ?: return false
                val scheme = uri.scheme?.lowercase() ?: return false
                if (scheme == "http" || scheme == "https") {
                    return false
                }
                openExternalUri(uri)
                return true
            }

            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                hasPageError = false
                if (!url.isNullOrBlank() && url != "about:blank") {
                    lastLoadedUrl = url
                }
                progressBar.visibility = View.VISIBLE
            }

            override fun onPageCommitVisible(view: WebView?, url: String?) {
                if (!hasPageError) {
                    showContent()
                }
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                progressBar.visibility = View.GONE
                if (!hasPageError) {
                    lastFailedUrl = null
                    showContent()
                }
            }

            override fun onReceivedError(
                view: WebView?,
                request: WebResourceRequest?,
                error: WebResourceError?
            ) {
                if (request?.isForMainFrame != true) return
                val failedUrl = request.url?.toString()
                if (failedUrl == "about:blank") return

                hasPageError = true
                lastFailedUrl = failedUrl ?: lastLoadedUrl ?: START_URL

                val (titleRes, messageRes) = mapWebError(error?.errorCode)
                showError(getString(titleRes), getString(messageRes))
            }

            override fun onReceivedHttpError(
                view: WebView?,
                request: WebResourceRequest?,
                errorResponse: WebResourceResponse?
            ) {
                if (request?.isForMainFrame != true) return
                val statusCode = errorResponse?.statusCode ?: return
                if (statusCode < 500 && statusCode != 408) return

                hasPageError = true
                lastFailedUrl = request.url?.toString() ?: lastLoadedUrl ?: START_URL
                showError(
                    getString(R.string.error_server_title),
                    getString(R.string.error_server_message, statusCode)
                )
            }

            override fun onReceivedSslError(
                view: WebView?,
                handler: SslErrorHandler?,
                error: SslError?
            ) {
                handler?.cancel()
                hasPageError = true
                lastFailedUrl = error?.url ?: lastLoadedUrl ?: START_URL
                showError(
                    getString(R.string.error_ssl_title),
                    getString(R.string.error_ssl_message)
                )
            }

            override fun onRenderProcessGone(
                view: WebView?,
                detail: RenderProcessGoneDetail?
            ): Boolean {
                val urlBeforeCrash = view?.url ?: lastLoadedUrl ?: START_URL
                destroyWebView()
                hasPageError = true
                lastFailedUrl = urlBeforeCrash
                showError(
                    getString(R.string.error_renderer_title),
                    getString(R.string.error_renderer_message)
                )
                return true
            }
        }
    }

    private fun loadTargetUrl(url: String) {
        if (!isNetworkAvailable()) {
            hasPageError = true
            lastFailedUrl = url
            showError(
                getString(R.string.error_offline_title),
                getString(R.string.error_offline_message)
            )
            return
        }

        if (!ensureWebView()) {
            hasPageError = true
            lastFailedUrl = url
            showError(
                getString(R.string.error_webview_title),
                getString(R.string.error_webview_message)
            )
            return
        }

        hasPageError = false
        lastLoadedUrl = url
        progressBar.visibility = View.VISIBLE
        webView?.loadUrl(url)
    }

    private fun retryLoad() {
        val targetUrl = lastFailedUrl ?: lastLoadedUrl ?: START_URL
        loadTargetUrl(targetUrl)
    }

    private fun showContent() {
        errorView.visibility = View.GONE
        webViewContainer.visibility = View.VISIBLE
    }

    private fun showError(title: String, message: String) {
        progressBar.visibility = View.GONE
        webViewContainer.visibility = View.INVISIBLE
        errorTitle.text = title
        errorMessage.text = message
        errorView.visibility = View.VISIBLE
    }

    private fun mapWebError(errorCode: Int?): Pair<Int, Int> {
        if (!isNetworkAvailable()) {
            return R.string.error_offline_title to R.string.error_offline_message
        }
        return when (errorCode) {
            WebViewClient.ERROR_HOST_LOOKUP,
            WebViewClient.ERROR_CONNECT,
            WebViewClient.ERROR_IO,
            WebViewClient.ERROR_PROXY_AUTHENTICATION ->
                R.string.error_offline_title to R.string.error_offline_message

            WebViewClient.ERROR_TIMEOUT ->
                R.string.error_timeout_title to R.string.error_timeout_message

            else ->
                R.string.error_generic_title to R.string.error_generic_message
        }
    }

    private fun isNetworkAvailable(): Boolean {
        return try {
            val network = connectivityManager.activeNetwork ?: return false
            val capabilities = connectivityManager.getNetworkCapabilities(network) ?: return false
            capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
        } catch (_: SecurityException) {
            true
        }
    }

    private fun registerNetworkCallback() {
        if (isNetworkCallbackRegistered) return
        try {
            connectivityManager.registerDefaultNetworkCallback(networkCallback)
            isNetworkCallbackRegistered = true
        } catch (_: Throwable) {
            isNetworkCallbackRegistered = false
        }
    }

    private fun unregisterNetworkCallback() {
        if (!isNetworkCallbackRegistered) return
        try {
            connectivityManager.unregisterNetworkCallback(networkCallback)
        } catch (_: IllegalArgumentException) {
            // Already unregistered.
        } finally {
            isNetworkCallbackRegistered = false
        }
    }

    private fun openExternalUri(uri: Uri) {
        try {
            val intent = if (uri.scheme.equals("intent", ignoreCase = true)) {
                Intent.parseUri(uri.toString(), Intent.URI_INTENT_SCHEME)
            } else {
                Intent(Intent.ACTION_VIEW, uri)
            }

            try {
                startActivity(intent)
            } catch (_: ActivityNotFoundException) {
                val fallbackUrl = intent.getStringExtra("browser_fallback_url")
                val fallbackScheme = fallbackUrl?.let { it.toUri().scheme?.lowercase() }
                if (!fallbackUrl.isNullOrBlank() && (fallbackScheme == "http" || fallbackScheme == "https")) {
                    loadTargetUrl(fallbackUrl)
                } else {
                    Toast.makeText(this, R.string.error_no_app, Toast.LENGTH_SHORT).show()
                }
            }
        } catch (_: URISyntaxException) {
            Toast.makeText(this, R.string.error_no_app, Toast.LENGTH_SHORT).show()
        } catch (_: SecurityException) {
            Toast.makeText(this, R.string.error_no_app, Toast.LENGTH_SHORT).show()
        }
    }

    private fun destroyWebView() {
        val current = webView ?: return
        webView = null
        current.stopLoading()
        current.removeJavascriptInterface("AndroidBridge")
        current.removeJavascriptInterface("AndroidNotification")
        current.webChromeClient = null
        current.webViewClient = WebViewClient()
        webViewContainer.removeView(current)
        current.destroy()
    }

    private fun extractNotificationUrl(intent: Intent?): String? {
        val rawLink = intent?.getStringExtra(NotificationHelper.EXTRA_NOTIFICATION_LINK)
        return NotificationHelper.resolveNotificationUrl(rawLink, START_URL)
    }

    private fun requestNotificationsIfNeeded(force: Boolean) {
        if (NotificationHelper.hasNotificationPermission(this)) {
            NotificationHelper.ensureDefaultSubscriptions(this)
            return
        }
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return
        if (!force && NotificationHelper.wasPermissionRequested(this)) return

        NotificationHelper.markPermissionRequested(this)
        notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
    }

    private inner class AndroidNotificationInterface {
        @JavascriptInterface
        fun requestPermission() {
            runOnUiThread {
                if (!isFinishing && !isDestroyed) {
                    requestNotificationsIfNeeded(force = true)
                }
            }
        }
    }

    private inner class AndroidBridgeInterface {
        @JavascriptInterface
        fun setProfileId(id: String?) {
            if (!id.isNullOrBlank()) {
                NotificationHelper.setProfileId(this@MainActivity, id)
            }
        }

        @JavascriptInterface
        fun clearProfileId() {
            NotificationHelper.clearProfileId(this@MainActivity)
        }

        @JavascriptInterface
        fun postMessage(message: String?) {
            if (message.isNullOrBlank()) return
            try {
                val json = JSONObject(message)
                when (json.optString("type")) {
                    "REQUEST_NOTIFICATION_PERMISSION" -> {
                        runOnUiThread {
                            if (!isFinishing && !isDestroyed) {
                                requestNotificationsIfNeeded(force = true)
                            }
                        }
                    }

                    "SET_PROFILE_ID" -> {
                        val profileId = json.optString("profileId")
                        if (profileId.isNotBlank()) {
                            NotificationHelper.setProfileId(this@MainActivity, profileId)
                        }
                    }

                    "CLEAR_PROFILE_ID" -> {
                        NotificationHelper.clearProfileId(this@MainActivity)
                    }

                    "NOTIFICATION_PREFS" -> {
                        val userId = json.optString("userId").takeIf { it.isNotBlank() && it != "null" }
                        val marketResult = json.optBoolean("marketResult", true)
                        val betWin = json.optBoolean("betWin", true)
                        NotificationHelper.updatePreferences(
                            this@MainActivity,
                            marketResult = marketResult,
                            betWin = betWin,
                            userId = userId
                        )
                    }
                }
            } catch (_: Throwable) {
                // Ignore malformed messages from web content.
            }
        }
    }
}
