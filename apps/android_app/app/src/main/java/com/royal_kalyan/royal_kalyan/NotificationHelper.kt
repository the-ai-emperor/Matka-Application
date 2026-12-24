package com.royal_kalyan.royal_kalyan

import android.Manifest
import android.annotation.SuppressLint
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import android.util.Log
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.core.content.edit
import androidx.core.net.toUri
import com.google.firebase.messaging.FirebaseMessaging

object NotificationHelper {
    const val CHANNEL_ID = "royal_kalyan_notifications"
    const val EXTRA_NOTIFICATION_LINK = "link"
    private const val PREFS_NAME = "rk_notifications"
    private const val KEY_PERMISSION_REQUESTED = "permission_requested"
    private const val KEY_PROFILE_ID = "profile_id"
    private const val KEY_MARKET_RESULT = "market_result"
    private const val KEY_BET_WIN = "bet_win"
    private const val MARKET_RESULTS_TOPIC = "market_results"
    private const val TAG = "RKNotifications"
    private val VALID_TOPIC_SEGMENT = Regex("^[a-zA-Z0-9\\-_.~%]+$")

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun createNotificationChannel(context: Context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val manager = context.getSystemService(NotificationManager::class.java) ?: return
        val channel = NotificationChannel(
            CHANNEL_ID,
            context.getString(R.string.notification_channel_name),
            NotificationManager.IMPORTANCE_HIGH
        ).apply {
            description = context.getString(R.string.notification_channel_description)
            enableVibration(true)
            setShowBadge(true)
        }
        manager.createNotificationChannel(channel)
    }

    fun hasNotificationPermission(context: Context): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            NotificationManagerCompat.from(context).areNotificationsEnabled()
        }
    }

    fun wasPermissionRequested(context: Context): Boolean =
        prefs(context).getBoolean(KEY_PERMISSION_REQUESTED, false)

    fun markPermissionRequested(context: Context) {
        prefs(context).edit { putBoolean(KEY_PERMISSION_REQUESTED, true) }
    }

    @SuppressLint("MissingPermission")
    fun showNotification(
        context: Context,
        title: String,
        body: String,
        link: String? = null
    ) {
        createNotificationChannel(context)
        if (!hasNotificationPermission(context)) return

        val intent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
            if (!link.isNullOrBlank()) {
                putExtra(EXTRA_NOTIFICATION_LINK, link)
            }
        }

        val notificationId = (System.currentTimeMillis() and 0x7FFFFFFF).toInt()
        val pendingIntent = PendingIntent.getActivity(
            context,
            notificationId,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_notification)
            .setColor(ContextCompat.getColor(context, R.color.brand_gold))
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setDefaults(NotificationCompat.DEFAULT_ALL)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .build()

        NotificationManagerCompat.from(context).notify(notificationId, notification)
    }

    fun ensureDefaultSubscriptions(context: Context) {
        val p = prefs(context)
        val marketResult = p.getBoolean(KEY_MARKET_RESULT, true)
        val betWin = p.getBoolean(KEY_BET_WIN, true)
        val profileId = p.getString(KEY_PROFILE_ID, null)

        updateTopic(MARKET_RESULTS_TOPIC, marketResult)
        if (!profileId.isNullOrBlank() && VALID_TOPIC_SEGMENT.matches(profileId)) {
            updateTopic("user_$profileId", betWin)
        }

        try {
            FirebaseMessaging.getInstance().token
                .addOnSuccessListener { token ->
                    Log.d(TAG, "FCM token ready (${token.take(12)}...)")
                }
                .addOnFailureListener { error ->
                    Log.w(TAG, "Unable to fetch FCM token: ${error.message}")
                }
        } catch (t: Throwable) {
            Log.w(TAG, "Firebase Messaging unavailable: ${t.message}")
        }
    }

    fun setProfileId(context: Context, userId: String) {
        val cleanId = userId.trim()
        if (cleanId.isEmpty() || !VALID_TOPIC_SEGMENT.matches(cleanId)) return

        val p = prefs(context)
        val previousId = p.getString(KEY_PROFILE_ID, null)
        if (!previousId.isNullOrBlank() && previousId != cleanId) {
            updateTopic("user_$previousId", false)
        }

        p.edit { putString(KEY_PROFILE_ID, cleanId) }
        if (p.getBoolean(KEY_BET_WIN, true)) {
            updateTopic("user_$cleanId", true)
        }
    }

    fun clearProfileId(context: Context) {
        val p = prefs(context)
        val previousId = p.getString(KEY_PROFILE_ID, null)
        p.edit { remove(KEY_PROFILE_ID) }
        if (!previousId.isNullOrBlank() && VALID_TOPIC_SEGMENT.matches(previousId)) {
            updateTopic("user_$previousId", false)
        }
    }

    fun updatePreferences(
        context: Context,
        marketResult: Boolean,
        betWin: Boolean,
        userId: String?
    ) {
        val p = prefs(context)
        val cleanUserId = userId?.trim()?.takeIf { it.isNotEmpty() && VALID_TOPIC_SEGMENT.matches(it) }
        val activeUserId = cleanUserId ?: p.getString(KEY_PROFILE_ID, null)

        p.edit {
            putBoolean(KEY_MARKET_RESULT, marketResult)
            putBoolean(KEY_BET_WIN, betWin)
            if (cleanUserId != null) {
                putString(KEY_PROFILE_ID, cleanUserId)
            }
        }

        updateTopic(MARKET_RESULTS_TOPIC, marketResult)
        if (!activeUserId.isNullOrBlank() && VALID_TOPIC_SEGMENT.matches(activeUserId)) {
            updateTopic("user_$activeUserId", betWin)
        }
    }

    fun resolveNotificationUrl(rawLink: String?, startUrl: String): String? {
        val trimmed = rawLink?.trim()
        if (trimmed.isNullOrEmpty()) return null

        if (trimmed.startsWith("/")) {
            val base = startUrl.toUri()
            val scheme = base.scheme?.lowercase() ?: return null
            val authority = base.authority ?: return null
            return "$scheme://$authority$trimmed"
        }

        val scheme = trimmed.toUri().scheme?.lowercase() ?: return null
        return if (scheme == "http" || scheme == "https") trimmed else null
    }

    private fun updateTopic(topic: String, subscribe: Boolean) {
        try {
            val messaging = FirebaseMessaging.getInstance()
            val task = if (subscribe) {
                messaging.subscribeToTopic(topic)
            } else {
                messaging.unsubscribeFromTopic(topic)
            }
            task.addOnFailureListener { error ->
                Log.w(TAG, "Topic $topic update failed: ${error.message}")
            }
        } catch (t: Throwable) {
            Log.w(TAG, "Topic update skipped: ${t.message}")
        }
    }
}

