package com.vakeeldiary.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.job.JobInfo
import android.app.job.JobParameters
import android.app.job.JobScheduler
import android.app.job.JobService
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.util.Base64
import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.security.SecureRandom
import kotlin.concurrent.thread

/**
 * Alerts for hearings, deadlines and messages.
 *
 * The app asks our own website every 15 minutes, so no account with a push service is
 * needed. It asks with a secret that can only read what to show: a title without names or
 * case details. The website turns the secret off when the person signs out.
 */
class Alerts(private val context: Context) {
    private val saved = context.getSharedPreferences("alerts", Context.MODE_PRIVATE)
    private val notifications = context.getSystemService(NotificationManager::class.java)
    private val jobs = context.getSystemService(JobScheduler::class.java)

    val token: String? get() = saved.getString(TOKEN, null)

    fun allowed(): Boolean = notifications.areNotificationsEnabled() &&
        (Build.VERSION.SDK_INT < 33 || context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED)

    fun turnOn(): String {
        val secret = token ?: ByteArray(32).also { SecureRandom().nextBytes(it) }
            .let { Base64.encodeToString(it, Base64.URL_SAFE or Base64.NO_PADDING or Base64.NO_WRAP) }
        saved.edit().putString(TOKEN, secret).apply()
        schedule()
        return secret
    }

    /** Returns the secret that was in use, so the website can forget it too. */
    fun turnOff(): String? {
        val secret = token
        jobs.cancel(JOB)
        notifications.cancelAll()
        saved.edit().clear().apply()
        return secret
    }

    private fun schedule() {
        val job = JobInfo.Builder(JOB, ComponentName(context, AlertsJob::class.java))
            .setPeriodic(EVERY)
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
            .setPersisted(true)
            .build()
        jobs.schedule(job)
    }

    /** Asks the website what is new and shows it. Runs outside the main thread. */
    fun check() {
        val secret = token ?: return
        val connection = URL("${BuildConfig.SITE_URL}/api/devices/inbox").openConnection() as HttpURLConnection
        try {
            connection.requestMethod = "POST"
            connection.setRequestProperty("Authorization", "Bearer $secret")
            connection.connectTimeout = 15_000
            connection.readTimeout = 60_000
            connection.instanceFollowRedirects = false
            connection.doOutput = true
            connection.setFixedLengthStreamingMode(0)
            connection.outputStream.close()
            when (connection.responseCode) {
                200 -> show(JSONObject(connection.inputStream.bufferedReader().use { it.readText() }).getJSONArray("notices"))
                // Signed out, or someone else signed in: stop asking.
                401 -> if (token == secret) turnOff()
            }
        } finally {
            connection.disconnect()
        }
    }

    // turnOn runs only after allowed(); Android drops the notification if that was taken back.
    @SuppressLint("MissingPermission")
    private fun show(notices: JSONArray) {
        if (token == null || notices.length() == 0) return
        notifications.createNotificationChannel(
            NotificationChannel(CHANNEL, context.getString(R.string.alerts), NotificationManager.IMPORTANCE_HIGH),
        )
        for (index in notices.length() - 1 downTo 0) {
            val notice = notices.getJSONObject(index)
            val id = notice.getString("id")
            saved.edit().putString(PAGE + id, notice.getString("link")).apply()
            val open = Intent(context, MainActivity::class.java).setAction(ACTION_OPEN).putExtra(EXTRA_ID, id)
            val tap = PendingIntent.getActivity(context, id.hashCode(), open, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            notifications.notify(
                id,
                1,
                Notification.Builder(context, CHANNEL)
                    .setSmallIcon(R.drawable.alert)
                    .setColor(context.getColor(R.color.navy))
                    .setContentTitle(notice.getString("title"))
                    .setContentText(notice.getString("body"))
                    .setVisibility(Notification.VISIBILITY_PRIVATE)
                    .setAutoCancel(true)
                    .setContentIntent(tap)
                    .build(),
            )
        }
    }

    /** The page of an alert that was tapped. Any app can start our screen, so the page comes from here and not from the intent. */
    fun pageOf(intent: Intent): String? {
        if (intent.action != ACTION_OPEN) return null
        val key = PAGE + (intent.getStringExtra(EXTRA_ID) ?: return null)
        return saved.getString(key, null)?.also { saved.edit().remove(key).apply() }
    }

    private companion object {
        const val JOB = 1
        const val EVERY = 15 * 60 * 1000L
        const val CHANNEL = "reminders"
        const val TOKEN = "token"
        const val PAGE = "page:"
        const val ACTION_OPEN = "com.vakeeldiary.app.OPEN_ALERT"
        const val EXTRA_ID = "id"
    }
}

/** Android starts this about every 15 minutes, later when the phone is saving power. */
class AlertsJob : JobService() {
    override fun onStartJob(params: JobParameters): Boolean {
        thread {
            try {
                Alerts(this).check()
            } catch (_: IOException) {
                // No connection. The next round asks again, and the website keeps what was missed.
            } catch (_: JSONException) {
                // Not our answer, for example the sign-in page of a public Wi-Fi.
            } finally {
                jobFinished(params, false)
            }
        }
        return true
    }

    override fun onStopJob(params: JobParameters) = false
}
