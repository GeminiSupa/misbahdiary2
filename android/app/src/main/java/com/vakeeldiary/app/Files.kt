package com.vakeeldiary.app

import android.app.Activity
import android.app.DownloadManager
import android.content.ClipData
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.webkit.CookieManager
import android.webkit.MimeTypeMap
import android.webkit.URLUtil
import android.webkit.WebChromeClient.FileChooserParams
import androidx.core.content.FileProvider
import androidx.core.net.toUri
import java.io.File

/** Uploads and downloads of case files. */
class Files(private val activity: MainActivity, private val rules: SiteRules) {
    private val photos = File(activity.cacheDir, "photos")
    private var photo: File? = null

    init {
        // Photos of documents are only needed until they are uploaded.
        photos.listFiles()?.forEach { if (it.lastModified() < System.currentTimeMillis() - HOUR) it.delete() }
    }

    fun chooser(params: FileChooserParams, title: String): Intent {
        val types = fileTypes(params.acceptTypes) { MimeTypeMap.getSingleton().getMimeTypeFromExtension(it) }
        val camera = if (types.isEmpty() || types.any { it.startsWith("image/") }) camera() else null
        if (camera != null && params.isCaptureEnabled) return camera

        val picker = Intent(Intent.ACTION_GET_CONTENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType(types.singleOrNull() ?: "*/*")
            .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, params.mode == FileChooserParams.MODE_OPEN_MULTIPLE)
        if (types.size > 1) picker.putExtra(Intent.EXTRA_MIME_TYPES, types.toTypedArray())
        return Intent.createChooser(picker, title).apply {
            if (camera != null) putExtra(Intent.EXTRA_INITIAL_INTENTS, arrayOf(camera))
        }
    }

    fun chosen(result: Int, data: Intent?): Array<Uri>? {
        val taken = photo
        photo = null
        if (result != Activity.RESULT_OK) return null
        val clip = data?.clipData
        val picked = when {
            clip != null -> (0 until clip.itemCount).mapNotNull { clip.getItemAt(it).uri }
            data?.data != null -> listOfNotNull(data.data)
            else -> emptyList()
        }
        // The app that was chosen names the file. It may not name one of ours, such as the sign-in cookies.
        val safe = picked.filter { it.scheme == "content" && it.authority?.endsWith(activity.packageName + ".files") == false }
        if (safe.isNotEmpty()) return safe.toTypedArray()
        return if (taken != null && taken.length() > 0) arrayOf(share(taken)) else null
    }

    fun download(address: String, userAgent: String, disposition: String?, type: String?) {
        // Our own files and case files behind a link that works for a minute; nothing else is offered.
        if (rules.decide(address) != Destination.APP) return activity.say(R.string.download_failed)
        val name = URLUtil.guessFileName(address, disposition, type)
        try {
            val request = DownloadManager.Request(address.toUri())
                .setTitle(name)
                .setMimeType(type)
                .addRequestHeader("User-Agent", userAgent)
                .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
            if (rules.isSite(address)) {
                CookieManager.getInstance().getCookie(address)?.let { request.addRequestHeader("Cookie", it) }
            }
            if (Build.VERSION.SDK_INT >= 29) {
                request.setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, name)
            } else {
                // Older phones would need a permission for all files to use the shared folder.
                request.setDestinationInExternalFilesDir(activity, Environment.DIRECTORY_DOWNLOADS, name)
            }
            activity.getSystemService(DownloadManager::class.java).enqueue(request)
            activity.say(R.string.downloading, name)
        } catch (_: RuntimeException) {
            // The download app is switched off, or there is no storage.
            activity.say(R.string.download_failed)
        }
    }

    private fun camera(): Intent? {
        photos.mkdirs()
        val file = File(photos, "photo-${System.currentTimeMillis()}.jpg")
        val target = share(file)
        photo = file
        return Intent(MediaStore.ACTION_IMAGE_CAPTURE)
            .putExtra(MediaStore.EXTRA_OUTPUT, target)
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_GRANT_WRITE_URI_PERMISSION)
            .apply { clipData = ClipData.newRawUri(null, target) }
    }

    private fun share(file: File): Uri = FileProvider.getUriForFile(activity, "${activity.packageName}.files", file)

    private companion object {
        const val HOUR = 60 * 60 * 1000L
    }
}

/** Turns what a website asks for (".pdf,.png" or "image/ *") into the file types Android knows. Empty means any. */
fun fileTypes(accept: Array<String>, typeOf: (String) -> String?): List<String> {
    val wanted = accept.flatMap { it.split(',') }.map { it.trim().lowercase() }.filter { it.isNotEmpty() }
    val types = wanted.map { if (it.startsWith(".")) typeOf(it.drop(1)) else it.takeIf { type -> '/' in type } }
    // One unknown type would hide files that are allowed, so then every file is offered. The website checks the file again.
    return if (types.any { it == null }) emptyList() else types.filterNotNull().distinct()
}
