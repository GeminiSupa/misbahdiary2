package com.vakeeldiary.app

import java.net.URI
import java.net.URISyntaxException
import java.net.URLEncoder

/** What the app does with an address. */
enum class Destination {
    /** Opens in the app. */
    APP,
    /** The start screen of the app, in place of the website's home page. */
    START,
    /** Google sign-in: Google only allows it in a real browser. */
    SIGN_IN_TAB,
    /** Another site, a phone number, an email address. */
    OUTSIDE,
    /** Not part of this app. */
    BLOCKED,
}

/**
 * Decides which addresses belong in the app.
 *
 * This keeps the app to its two sides, client and lawyer. It is not what protects
 * the data: who may see what is checked by the server and the database on every
 * request, because an app on someone's phone can always be changed.
 */
class SiteRules(siteUrl: String, private val authHost: String) {
    private val site = URI(siteUrl)
    val origin: String = "${site.scheme}://${site.rawAuthority}"

    fun decide(address: String?): Destination {
        val uri = parse(address) ?: return Destination.BLOCKED
        val scheme = uri.scheme?.lowercase() ?: return Destination.BLOCKED

        if (scheme in OUTSIDE_SCHEMES) return Destination.OUTSIDE
        // A name before the host ("https://our-site@evil.com") is only ever used to mislead.
        if (uri.host == null || uri.rawUserInfo != null) return Destination.BLOCKED

        if (isSite(uri)) return decidePath(uri)
        if (scheme != "https") return Destination.BLOCKED
        if (uri.host.equals(authHost, ignoreCase = true)) {
            if (uri.port !in HTTPS_PORTS) return Destination.BLOCKED
            val path = "/" + parts(uri.path).joinToString("/")
            return when {
                path == "/auth/v1/authorize" -> Destination.SIGN_IN_TAB
                // An emailed login link, which leads back to the site.
                path == "/auth/v1/verify" -> Destination.APP
                // A case file, behind a link that works for a minute.
                path.startsWith("/storage/v1/object/sign/") -> Destination.APP
                else -> Destination.BLOCKED
            }
        }
        return Destination.OUTSIDE
    }

    /** True for our own site only: the sign-in cookie may go nowhere else. */
    fun isSite(address: String?): Boolean = parse(address)?.let { it.rawUserInfo == null && isSite(it) } ?: false

    /** The addresses in emails that open the app. Other apps can open these and nothing else in it. */
    fun isEmailedLink(address: String?): Boolean {
        val uri = parse(address) ?: return false
        val path = plainPath(uri)
        return decide(address) == Destination.APP && isSite(uri) && (path.startsWith("/client") || path.startsWith("/invite/"))
    }

    /** The address of a page named by an alert, or null when it is not a page of this app. */
    fun alertPage(path: String?): String? {
        if (path == null || !path.startsWith("/") || path.startsWith("//")) return null
        return (origin + path).takeIf { isSite(it) && decide(it) == Destination.APP }
    }

    /** Signed out here, so the pages before it must not be reachable with the back button. */
    fun isSignIn(address: String?): Boolean {
        val uri = parse(address) ?: return false
        return isSite(uri) && plainPath(uri) in setOf("/sign-in", "/client-login")
    }

    /**
     * The page that completes a sign-in, for the address our website sent back to
     * the app. Any app can open that address, so only the two values we expect are
     * taken from it, and they always lead to our own site.
     */
    fun signInReturn(code: String?, next: String?): String {
        if (code == null || !CODE.matches(code)) return "$origin/sign-in?error=oauth-failed"
        val target = next?.takeIf { it.startsWith("/") && !it.startsWith("//") && '\\' !in it } ?: "/dashboard"
        return "$origin/auth/callback?next=${URLEncoder.encode(target, "UTF-8")}&code=$code"
    }

    private fun decidePath(uri: URI): Destination {
        val path = plainPath(uri)
        return when {
            // Links that Supabase sent to the home page carry the sign-in with them; the site handles those.
            path == "/" -> if (uri.rawQuery.orEmpty().contains("code=") || uri.rawFragment.orEmpty().contains("access_token=")) Destination.APP else Destination.START
            path == "/admin" || path.startsWith("/admin/") -> Destination.BLOCKED
            else -> Destination.APP
        }
    }

    private fun isSite(uri: URI): Boolean {
        if (!uri.scheme.equals(site.scheme, ignoreCase = true) || uri.host == null) return false
        val bare = site.host.removePrefix("www.")
        val sameHost = uri.host.equals(site.host, ignoreCase = true) || uri.host.equals(bare, ignoreCase = true)
        return sameHost && (uri.port == site.port || (site.port == -1 && uri.port == 443 && uri.scheme.equals("https", ignoreCase = true)))
    }

    /** The page of our site: decoded, lower case, without the language, extra slashes or "..". */
    private fun plainPath(uri: URI): String {
        val parts = parts(uri.path?.lowercase())
        return "/" + (if (parts.firstOrNull() in LANGUAGES) parts.drop(1) else parts).joinToString("/")
    }

    /** The parts of a path as the server reads it, so "/a/../b" counts as "/b". */
    private fun parts(path: String?): List<String> {
        val parts = mutableListOf<String>()
        for (part in path.orEmpty().split('/')) {
            when (part) {
                "", "." -> Unit
                ".." -> parts.removeLastOrNull()
                else -> parts.add(part)
            }
        }
        return parts
    }

    private fun parse(address: String?): URI? {
        if (address.isNullOrBlank()) return null
        // Browsers read "\" as "/", so an address with one could mean something else to them than to us.
        if ('\\' in address) return null
        return try {
            URI(address)
        } catch (_: URISyntaxException) {
            // Characters a browser accepts unencoded, for example in a search.
            val (start, rest) = address.indexOfFirst { it == '?' || it == '#' }
                .let { if (it < 0) address to "" else address.substring(0, it) to address.substring(it) }
            try {
                URI(start + if (rest.contains("code=") || rest.contains("access_token=")) "?code=" else "")
            } catch (_: URISyntaxException) {
                null
            }
        }
    }

    private companion object {
        val OUTSIDE_SCHEMES = setOf("tel", "mailto", "sms", "smsto", "whatsapp")
        val LANGUAGES = setOf("ur", "en")
        val HTTPS_PORTS = setOf(-1, 443)
        val CODE = Regex("[A-Za-z0-9_-]{8,256}")
    }
}
