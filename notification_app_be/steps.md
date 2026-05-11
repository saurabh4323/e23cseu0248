# Notification Priority App

This folder is for the priority inbox logic.

* **priority_inbox.ts**: This has the sorting logic. It gets all unread notifications from the API and ranks them.
* Ranking is: Placement is top priority, then Results, then Events.
* If two messages have same priority, the newest one is shown at first.
* **server.ts**: This is the server for this part. You can call `POST /api/notifications/priority` to see the top 10 messages.
