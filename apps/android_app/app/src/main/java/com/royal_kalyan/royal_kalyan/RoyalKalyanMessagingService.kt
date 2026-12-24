package com.royal_kalyan.royal_kalyan

import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

class RoyalKalyanMessagingService : FirebaseMessagingService() {

    override fun onNewToken(token: String) {
        super.onNewToken(token)
        NotificationHelper.ensureDefaultSubscriptions(applicationContext)
    }

    override fun onMessageReceived(message: RemoteMessage) {
        super.onMessageReceived(message)

        val title = message.notification?.title
            ?: message.data["title"]
            ?: getString(R.string.app_name)
        val body = message.notification?.body
            ?: message.data["body"]
            ?: ""

        if (body.isBlank() && message.notification == null && message.data["title"].isNullOrBlank()) {
            return
        }

        val link = message.data[NotificationHelper.EXTRA_NOTIFICATION_LINK]
        NotificationHelper.showNotification(
            context = applicationContext,
            title = title,
            body = body,
            link = link
        )
    }
}

