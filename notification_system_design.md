# Stage 1: API and Real-time

## APIs

### GET /notifications

Used to fetch notifications for a student.

Can also filter:

* unread notifications
* notification type

Headers:

* Authorization token
* clientID
* clientSecret

### PATCH /notifications/:id/read

Marks notification as read.

## Real-time notifications

For real-time updates, I would use Socket.io/WebSockets.

Reason:
When a new notification comes, server can directly send it to user instead of frontend calling API again and again.

This gives instant updates and reduces repeated API requests.

---

# Stage 2: Storage

## Database Choice

I would prefer PostgreSQL because notification data is structured and easy to manage in SQL.

Each notification will store:

* id
* student id
* message
* type
* read status
* created time

## Scaling storage

If notifications become very large:

* old notifications can be archived
* cache can be used for recent notifications
* data can be divided based on users if traffic becomes too high

---

# Stage 3: Performance

Query becomes slow because database has to search through many rows and sort data.

Example query:

```sql
SELECT * FROM notifications
WHERE studentID = 1042 AND isRead = false
ORDER BY createdAt DESC;
```

To improve this, index can be added:

```sql
CREATE INDEX idx_student_unread
ON notifications(studentID, isRead, createdAt DESC);
```

This helps database fetch unread notifications faster.

Too many indexes should also be avoided because inserts become slower.

---

# Stage 4: Scaling

If many students open app together:

* Redis cache can store latest notifications
* WebSockets reduce repeated API calls
* multiple backend instances can handle traffic

This avoids too much load on database.

---

# Stage 5: Reliability

Current loop-based notification sending is not reliable for large number of users.

Better approach:

* use queue system
* process notifications in background
* handle failed notifications separately

Instead of sending one by one directly, workers can process notifications gradually.

This is faster and safer.

---

# Stage 6: Priority Inbox

Unread notifications are ranked using:

1. Type priority
2. Latest time

Priority example:

* Placement
* Result
* Event

If type is same, latest notification comes first.

After sorting, top 10 notifications are shown to user.
