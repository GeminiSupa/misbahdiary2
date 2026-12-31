package com.vakeeldiary.app

import android.Manifest
import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.print.PrintAttributes
import android.print.PrintManager
import android.view.View
import android.view.ViewGroup.LayoutParams.MATCH_PARENT
import android.webkit.CookieManager
import android.webkit.RenderProcessGoneDetail
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.SystemBarStyle
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts.RequestPermission
import androidx.activity.result.contract.ActivityResultContracts.StartActivityForResult
import androidx.browser.customtabs.CustomTabsIntent
import androidx.core.net.toUri
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.JavaScriptReplyProxy
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature
import org.json.JSONObject
import java.util.Locale

/**
 * Shows the client side and the lawyer side of the website.
 *
 * The app holds no role. The buttons on the start screen only choose which
 * sign-in page opens; the website then looks up what the account is and shows
 * that side. Everything a visitor may see or change is checked there.
 */
class MainActivity : ComponentActivity() {
    private val rules = SiteRules(BuildConfig.SITE_URL, BuildConfig.AUTH_HOST)
    private val cookies: CookieManager get() = CookieManager.getInstance()

    private lateinit var web: WebView
    private lateinit var progress: ProgressBar
    private lateinit var start: View
    private lateinit var offline: View
    private lateinit var files: Files

    /** The page on the screen, or the last one before the start screen. */
    private var page: String? = null
    private var failedPage: String? = null
    private var wasSignedIn = false
    private var signInTabOpen = false
    private var fileCallback: ValueCallback<Array<Uri>>? = null

    private val alerts by lazy { Alerts(applicationContext) }
    /** The page that waits for the answer to Android's question about notifications. */
    private var alertsReply: JavaScriptReplyProxy? = null

    private val askNotifications = registerForActivityResult(RequestPermission()) {
        alertsReply?.let(::answerTurnOn)
        alertsReply = null
    }

    private val filePicker = registerForActivityResult(StartActivityForResult()) { result ->
        fileCallback?.onReceiveValue(files.chosen(result.resultCode, result.data))
        fileCallback = null
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge(SystemBarStyle.dark(Color.TRANSPARENT), SystemBarStyle.dark(Color.TRANSPARENT))
        // The list of recent apps shows a picture of each app; case details do not belong in it.
        if (Build.VERSION.SDK_INT >= 33) setRecentsScreenshotEnabled(false)
        setContentView(R.layout.activity_main)

        files = Files(this, rules)
        progress = findViewById(R.id.progress)
        start = findViewById(R.id.start)
        offline = findViewById(R.id.offline)
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.root)) { view, insets ->
            val edges = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout() or WindowInsetsCompat.Type.ime(),
            )
            view.setPadding(edges.left, edges.top, edges.right, edges.bottom)
            WindowInsetsCompat.CONSUMED
        }

        web = WebView(this)
        findViewById<FrameLayout>(R.id.web_holder).addView(web, FrameLayout.LayoutParams(MATCH_PARENT, MATCH_PARENT))
        setUpWeb()
        setUpButtons()
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() = goBack()
        })

        // After a rotation or a restart by Android the link was already used.
        if (savedInstanceState != null || !openLink(intent)) openHome()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        openLink(intent)
    }

    override fun onResume() {
        super.onResume()
        web.onResume()
        // Back from Google without signing in: the page is still waiting, so start it again.
        if (signInTabOpen) {
            signInTabOpen = false
            web.reload()
        }
    }

    override fun onPause() {
        cookies.flush()
        web.onPause()
        super.onPause()
    }

    override fun onDestroy() {
        fileCallback?.onReceiveValue(null)
        fileCallback = null
        (web.parent as? FrameLayout)?.removeView(web)
        web.destroy()
        super.onDestroy()
    }

    // Which screen is showing

    private fun openHome() {
        if (hasSession()) open("/dashboard") else showStart()
    }

    private fun open(path: String) = load(rules.origin + path)

    private fun load(address: String) {
        start.visibility = View.GONE
        offline.visibility = View.GONE
        web.visibility = View.VISIBLE
        web.loadUrl(address)
    }

    private fun showStart() {
        web.stopLoading()
        progress.visibility = View.GONE
        offline.visibility = View.GONE
        // Hidden, so a screen reader or keyboard cannot reach the page behind.
        web.visibility = View.INVISIBLE
        start.visibility = View.VISIBLE
        showLanguage()
    }

    private fun showOffline(address: String) {
        failedPage = address
        progress.visibility = View.GONE
        web.visibility = View.INVISIBLE
        offline.visibility = View.VISIBLE
        showLanguage()
    }

    private fun goBack() {
        when {
            start.visibility == View.VISIBLE -> moveTaskToBack(true)
            offline.visibility == View.VISIBLE -> if (hasSession()) moveTaskToBack(true) else showStart()
            web.canGoBack() -> web.goBack()
            hasSession() -> moveTaskToBack(true)
            else -> showStart()
        }
    }

    /** Opens the address the app was started with. Any app can send one, so only expected addresses count. */
    private fun openLink(intent: Intent): Boolean {
        rules.alertPage(alerts.pageOf(intent))?.let {
            if (!hasSession()) return false
            load(it)
            return true
        }
        if (intent.action != Intent.ACTION_VIEW) return false
        val link = intent.data ?: return false
        if (link.scheme == BuildConfig.APPLICATION_ID) {
            if (link.host != "auth" || link.path != "/callback") return false
            // Only the app that started a sign-in holds the key to finish it. Without one, this link is not ours.
            if (!hasCookie { it.contains(PKCE_KEY) }) return false
            signInTabOpen = false
            load(rules.signInReturn(link.getQueryParameter("code"), link.getQueryParameter("next")))
            return true
        }
        val address = link.toString()
        if (!rules.isEmailedLink(address)) return false
        load(address)
        return true
    }

    // The website

    @SuppressLint("SetJavaScriptEnabled")
    private fun setUpWeb() {
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)
        cookies.setAcceptCookie(true)
        cookies.setAcceptThirdPartyCookies(web, false)
        web.setBackgroundColor(getColor(R.color.navy))
        web.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            setGeolocationEnabled(false)
            userAgentString = "$userAgentString VakeelDiaryApp/${BuildConfig.VERSION_NAME}"
        }
        web.webViewClient = Pages()
        web.webChromeClient = Extras()
        web.setDownloadListener { address, userAgent, disposition, type, _ ->
            progress.visibility = View.GONE
            files.download(address, userAgent, disposition, type)
        }
        // The website's switch for alerts (hooks/use-device-alerts.ts).
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(web, "VakeelDiaryAlerts", setOf(rules.origin)) { _, message, _, isMainFrame, reply ->
                if (isMainFrame) onAlerts(message.data, reply)
            }
        }
        // Android has no window.print(), which the "Print or save as PDF" buttons use.
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER) &&
            WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)
        ) {
            val ourSite = setOf(rules.origin)
            WebViewCompat.addWebMessageListener(web, "VakeelDiaryPrint", ourSite) { _, _, _, isMainFrame, _ ->
                if (isMainFrame) print()
            }
            WebViewCompat.addDocumentStartJavaScript(web, "window.print = () => VakeelDiaryPrint.postMessage('')", ourSite)
        }
    }

    private fun onAlerts(question: String?, reply: JavaScriptReplyProxy) {
        when (question) {
            "status" -> answer(reply, if (alerts.token == null) "off" else if (alerts.allowed()) "on" else "blocked", alerts.token)
            "off" -> answer(reply, "off", alerts.turnOff())
            "on" -> if (Build.VERSION.SDK_INT >= 33 && !alerts.allowed()) {
                alertsReply = reply
                askNotifications.launch(Manifest.permission.POST_NOTIFICATIONS)
            } else {
                answerTurnOn(reply)
            }
        }
    }

    private fun answerTurnOn(reply: JavaScriptReplyProxy) =
        if (alerts.allowed()) answer(reply, "on", alerts.turnOn()) else answer(reply, "blocked", null)

    private fun answer(reply: JavaScriptReplyProxy, state: String, token: String?) =
        reply.postMessage(JSONObject().put("state", state).put("token", token).toString())

    private fun print() {
        val name = web.title?.takeIf { it.isNotBlank() } ?: getString(R.string.app_name)
        getSystemService(PrintManager::class.java)
            ?.print(name, web.createPrintDocumentAdapter(name), PrintAttributes.Builder().build())
    }

    /** Returns true when the address was handled here and must not load in the page. */
    private fun handle(address: String): Boolean {
        when (rules.decide(address)) {
            Destination.APP -> return false
            Destination.START -> onHomePage()
            Destination.SIGN_IN_TAB -> openSignInTab(address)
            Destination.OUTSIDE -> openOutside(address)
            Destination.BLOCKED -> Unit
        }
        return true
    }

    /** The website's home page advertises the product; here its place is taken by the start screen. */
    private fun onHomePage() {
        // From a sign-in page always show the choice, also when an expired session is still stored.
        if (hasSession() && !rules.isSignIn(page)) open("/dashboard") else showStart()
    }

    private fun openSignInTab(address: String) {
        try {
            CustomTabsIntent.Builder().build().launchUrl(this, address.toUri())
            signInTabOpen = true
        } catch (_: ActivityNotFoundException) {
            say(R.string.no_app)
            web.reload()
        }
    }

    private fun openOutside(address: String) {
        try {
            startActivity(Intent(Intent.ACTION_VIEW, address.toUri()).addCategory(Intent.CATEGORY_BROWSABLE))
        } catch (_: ActivityNotFoundException) {
            say(R.string.no_app)
        }
    }

    private fun hasSession() = hasCookie { SESSION_COOKIE.matches(it) }

    private fun hasCookie(test: (String) -> Boolean): Boolean =
        cookies.getCookie(rules.origin).orEmpty().split(';').any { test(it.substringBefore('=').trim()) }

    /** After signing out, the pages of that account may not come back with the back button. */
    private fun forgetSignedOutPages() {
        val signedIn = hasSession()
        if (wasSignedIn && !signedIn) {
            web.clearCache(true)
            // The website does this too; this covers a session that ended by itself.
            alerts.turnOff()
        }
        wasSignedIn = signedIn
        if (!signedIn && rules.isSignIn(page)) web.clearHistory()
    }

    private inner class Pages : WebViewClient() {
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            if (!request.isForMainFrame) return request.url.scheme !in setOf("https", "about", "blob", "data")
            return handle(request.url.toString())
        }

        override fun onPageStarted(view: WebView, url: String, favicon: Bitmap?) {
            failedPage = null
        }

        /** Also called when the website changes the page by itself, which the method above does not see. */
        override fun doUpdateVisitedHistory(view: WebView, url: String, isReload: Boolean) {
            when (rules.decide(url)) {
                Destination.START -> onHomePage()
                Destination.APP -> {
                    page = url
                    forgetSignedOutPages()
                }
                else -> if (url != "about:blank") open("/dashboard")
            }
        }

        override fun onPageFinished(view: WebView, url: String) {
            progress.visibility = View.GONE
            if (failedPage == null && offline.visibility == View.VISIBLE) {
                offline.visibility = View.GONE
                if (start.visibility != View.VISIBLE) web.visibility = View.VISIBLE
            }
            forgetSignedOutPages()
        }

        override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
            if (request.isForMainFrame && start.visibility != View.VISIBLE) showOffline(request.url.toString())
        }

        /** Android stopped the page, usually to free memory. A new screen starts it again. */
        override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
            recreate()
            return true
        }
    }

    private inner class Extras : WebChromeClient() {
        override fun onProgressChanged(view: WebView, newProgress: Int) {
            progress.progress = newProgress
            progress.visibility = if (newProgress < 100 && web.visibility == View.VISIBLE) View.VISIBLE else View.GONE
        }

        override fun onShowFileChooser(
            view: WebView,
            callback: ValueCallback<Array<Uri>>,
            params: FileChooserParams,
        ): Boolean {
            fileCallback?.onReceiveValue(null)
            fileCallback = callback
            return try {
                filePicker.launch(files.chooser(params, words().getString(R.string.choose_file)))
                true
            } catch (_: ActivityNotFoundException) {
                fileCallback = null
                say(R.string.no_app)
                false
            }
        }
    }

    // Buttons and language

    private fun setUpButtons() {
        findViewById<View>(R.id.logo).clipToOutline = true
        val pages = mapOf(
            R.id.as_client to "/sign-in?as=client",
            R.id.as_lawyer to "/sign-in",
            R.id.find_lawyer to "/lawyers",
            R.id.privacy to "/privacy",
            R.id.terms to "/terms",
        )
        for ((button, path) in pages) {
            findViewById<View>(button).setOnClickListener {
                // The website opens in the language of this screen.
                setLanguage(language())
                open(path)
            }
        }
        findViewById<View>(R.id.language).setOnClickListener {
            setLanguage(if (language() == "ur") "en" else "ur")
            showLanguage()
        }
        findViewById<View>(R.id.retry).setOnClickListener {
            failedPage?.let { load(it) } ?: openHome()
        }
    }

    /** The website's own choice of language, or the phone's when none was made yet. */
    private fun language(): String {
        val chosen = cookies.getCookie(rules.origin).orEmpty().split(';').map { it.trim() }
            .firstOrNull { it.startsWith("$LANGUAGE_COOKIE=") }?.substringAfter('=')
        return chosen?.takeIf { it == "ur" || it == "en" }
            ?: if (resources.configuration.locales[0].language == "ur") "ur" else "en"
    }

    private fun setLanguage(language: String) =
        cookies.setCookie(rules.origin, "$LANGUAGE_COOKIE=$language; path=/; max-age=31536000; samesite=lax")

    private fun words(): Context =
        createConfigurationContext(Configuration(resources.configuration).apply { setLocale(Locale.forLanguageTag(language())) })

    private fun showLanguage() {
        val words = words()
        val direction = if (language() == "ur") View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR
        start.layoutDirection = direction
        offline.layoutDirection = direction
        val texts = mapOf(
            R.id.start_title to R.string.start_title,
            R.id.as_client_title to R.string.start_client,
            R.id.as_client_note to R.string.start_client_note,
            R.id.as_lawyer_title to R.string.start_lawyer,
            R.id.as_lawyer_note to R.string.start_lawyer_note,
            R.id.offline_title to R.string.offline_title,
            R.id.offline_text to R.string.offline_text,
        )
        for ((view, text) in texts) findViewById<TextView>(view).text = words.getString(text)
        val buttons = mapOf(
            R.id.find_lawyer to R.string.start_find,
            R.id.privacy to R.string.start_privacy,
            R.id.terms to R.string.start_terms,
            R.id.language to R.string.other_language,
            R.id.retry to R.string.retry,
        )
        for ((view, text) in buttons) findViewById<Button>(view).text = words.getString(text)
    }

    fun say(text: Int, vararg values: Any) =
        Toast.makeText(this, words().getString(text, *values), Toast.LENGTH_LONG).show()

    private companion object {
        /** Set by the website (lib/i18n/config.ts). */
        const val LANGUAGE_COOKIE = "lang"
        const val PKCE_KEY = "-auth-token-code-verifier"
        /** Supabase's sign-in cookie, which can be split in numbered parts. */
        val SESSION_COOKIE = Regex("sb-.+-auth-token(\\.\\d+)?")
    }
}
