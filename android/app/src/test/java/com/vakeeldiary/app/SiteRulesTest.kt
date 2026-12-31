package com.vakeeldiary.app

import com.vakeeldiary.app.Destination.APP
import com.vakeeldiary.app.Destination.BLOCKED
import com.vakeeldiary.app.Destination.OUTSIDE
import com.vakeeldiary.app.Destination.SIGN_IN_TAB
import com.vakeeldiary.app.Destination.START
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class SiteRulesTest {
    private val rules = SiteRules("https://www.vakeeldiary.com", "project.supabase.co")

    private fun check(expected: Destination, vararg addresses: String?) {
        for (address in addresses) assertEquals("$address", expected, rules.decide(address))
    }

    @Test
    fun `client and lawyer pages open in the app`() = check(
        APP,
        "https://www.vakeeldiary.com/sign-in?as=client",
        "https://www.vakeeldiary.com/client/dashboard",
        "https://www.vakeeldiary.com/dashboard",
        "https://www.vakeeldiary.com/ur/lawyers",
        "https://vakeeldiary.com/cases/1",
        "HTTPS://WWW.VakeelDiary.com:443/cases",
        "https://www.vakeeldiary.com/search?q=a b|c",
        "https://www.vakeeldiary.com/administration-of-estates",
    )

    @Test
    fun `the home page becomes the start screen`() = check(
        START,
        "https://www.vakeeldiary.com", "https://www.vakeeldiary.com/", "https://www.vakeeldiary.com/ur",
        "https://www.vakeeldiary.com/en/", "https://www.vakeeldiary.com/#pricing",
    )

    @Test
    fun `a sign-in that landed on the home page is not lost`() = check(
        APP,
        "https://www.vakeeldiary.com/?code=abc", "https://www.vakeeldiary.com/#access_token=abc&refresh_token=x",
    )

    @Test
    fun `super admin pages are not in the app, however they are written`() = check(
        BLOCKED,
        "https://www.vakeeldiary.com/admin", "https://www.vakeeldiary.com/admin/firms", "https://www.vakeeldiary.com/ur/admin",
        "https://www.vakeeldiary.com/ADMIN", "https://www.vakeeldiary.com//admin", "https://www.vakeeldiary.com/%61dmin",
        "https://www.vakeeldiary.com/cases/../admin", "https://www.vakeeldiary.com/./admin/?x=a b",
    )

    @Test
    fun `addresses that only look like the site do not open in the app`() {
        check(
            OUTSIDE,
            "https://www.vakeeldiary.com.evil.com/dashboard", "https://evilvakeeldiary.com/", "https://evil.com/www.vakeeldiary.com",
            "https://www.vakeeldiary.com:8443/", "https://project.supabase.co.evil.com/auth/v1/verify",
        )
        check(
            BLOCKED,
            "https://www.vakeeldiary.com@evil.com/", "https://www.vakeeldiary.com:x@evil.com/", "https://evil.com\\@www.vakeeldiary.com/",
            "http://www.vakeeldiary.com/dashboard", "http://evil.com/", "//evil.com",
        )
    }

    @Test
    fun `addresses that run code or read the phone are blocked`() = check(
        BLOCKED,
        null, "", " ", "javascript:alert(1)", "data:text/html,x", "file:///data/data/com.vakeeldiary.app/", "content://sms",
        "intent://x#Intent;scheme=https;end", "blob:https://www.vakeeldiary.com/1", "com.vakeeldiary.app://auth/callback?code=x", "about:blank",
    )

    @Test
    fun `only sign-in and signed file links of Supabase are used`() {
        check(SIGN_IN_TAB, "https://project.supabase.co/auth/v1/authorize?provider=google")
        check(
            APP,
            "https://project.supabase.co/auth/v1/verify?token=x&type=magiclink",
            "https://project.supabase.co/storage/v1/object/sign/case_files/a.pdf?token=x",
        )
        check(
            BLOCKED,
            "https://project.supabase.co/rest/v1/clients", "https://project.supabase.co/",
            "https://project.supabase.co/storage/v1/object/public/x.html", "http://project.supabase.co/auth/v1/authorize",
            "https://project.supabase.co:8443/auth/v1/verify", "https://project.supabase.co/storage/v1/object/sign/../public/x.html",
        )
    }

    @Test
    fun `phone, mail, WhatsApp and other sites open outside`() =
        check(OUTSIDE, "tel:+923001234567", "mailto:a@b.pk", "https://wa.me/923001234567", "https://pakistancode.gov.pk/x")

    @Test
    fun `the sign-in cookie goes to our site only`() {
        assertTrue(rules.isSite("https://www.vakeeldiary.com/api/invoices/1/pdf"))
        for (other in listOf("https://project.supabase.co/x", "http://www.vakeeldiary.com/x", "https://a@www.vakeeldiary.com/", "https://evil.com/", null)) {
            assertFalse("$other", rules.isSite(other))
        }
    }

    @Test
    fun `other apps can only open emailed links`() {
        for (yes in listOf("/client-login?token=x", "/client/dashboard", "/invite/abc", "/ur/client-login")) {
            assertTrue(yes, rules.isEmailedLink("https://www.vakeeldiary.com$yes"))
        }
        for (no in listOf("/", "/settings", "/auth/callback?code=x", "/client/../settings", "/admin")) {
            assertFalse(no, rules.isEmailedLink("https://www.vakeeldiary.com$no"))
        }
        assertFalse(rules.isEmailedLink("https://evil.com/client-login"))
        assertFalse(rules.isEmailedLink("https://project.supabase.co/auth/v1/verify?token=x"))
    }

    @Test
    fun `sign-in pages are recognised`() {
        assertTrue(rules.isSignIn("https://www.vakeeldiary.com/ur/sign-in?as=client"))
        assertTrue(rules.isSignIn("https://www.vakeeldiary.com/client-login"))
        assertFalse(rules.isSignIn("https://www.vakeeldiary.com/dashboard"))
        assertFalse(rules.isSignIn("https://evil.com/sign-in"))
    }

    @Test
    fun `returning from Google always leads to our own site`() {
        val base = "https://www.vakeeldiary.com/auth/callback"
        val code = "0f8fad5b-d9cb-469f-a165-70867728950e"
        assertEquals("$base?next=%2Fcases%3Fa%3D1&code=$code", rules.signInReturn(code, "/cases?a=1"))
        for (bad in listOf(null, "https://evil.com", "//evil.com", "/\\evil.com", "javascript:x")) {
            assertEquals("$base?next=%2Fdashboard&code=$code", rules.signInReturn(code, bad))
        }
        for (bad in listOf(null, "", "a", "x&next=//evil.com", "0f8fad5b#access_token=1")) {
            assertEquals("https://www.vakeeldiary.com/sign-in?error=oauth-failed", rules.signInReturn(bad, "/cases"))
        }
    }

    @Test
    fun `an alert opens only pages of the app`() {
        assertEquals("https://www.vakeeldiary.com/cases/1", rules.alertPage("/cases/1"))
        for (bad in listOf(null, "", "cases", "//evil.com", "/\\evil.com", "https://evil.com", ".evil.com", "@evil.com", "/admin", "/")) {
            assertEquals(null, rules.alertPage(bad))
        }
    }

    @Test
    fun `a website on this computer works for testing`() {
        val local = SiteRules("http://10.0.2.2:3000", "project.supabase.co")
        assertEquals(APP, local.decide("http://10.0.2.2:3000/sign-in"))
        assertEquals(BLOCKED, local.decide("http://10.0.2.2:3001/sign-in"))
        assertEquals(BLOCKED, local.decide("http://10.0.2.2:3000/admin"))
    }

    @Test
    fun `file types a website asks for`() {
        val known = mapOf("pdf" to "application/pdf", "png" to "image/png", "jpg" to "image/jpeg", "jpeg" to "image/jpeg")
        fun types(vararg accept: String) = fileTypes(arrayOf(*accept)) { known[it] }
        assertEquals(listOf("application/pdf", "image/png", "image/jpeg"), types(".pdf,.PNG", ".jpg", ".jpeg"))
        assertEquals(listOf("image/*"), types("image/*"))
        assertEquals(emptyList<String>(), types(""))
        assertEquals(emptyList<String>(), types(".pdf", ".zzz"))
    }
}
