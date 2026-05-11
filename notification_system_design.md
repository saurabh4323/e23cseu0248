# Stage 1: API and Real-time

## Actions
My notification system does these things:
1. Fetch: Get a list of notifications (can filter by unread or type).
2. Read: Mark a single message as read.
3. Live: Send messages to the user immediately.

## Endpoints

### 1. GET /notifications
Gets all messages for the user.
- Headers: Need `Authorization` (Bearer token), `clientID`, and `clientSecret`.
- Filters: You can pass `status=unread` or `type=Placement`.

### 2. PATCH /notifications/:id/read
Updates a message to read status.

## Real-time Idea
I would use WebSockets (Socket.io) because it keeps a connection open. This way, the server can just "push" a new notification to the student the moment it happens, instead of the student's browser having to ask the server every few seconds. It makes the app feel much faster.

---

# Stage 2: Storage

## Database: PostgreSQL
I chose SQL (Postgres) because notification data is very structured (id, type, message, time). It's also reliable for making sure a message stays "read" once you click it.

## Table Idea
I'll have a table called `notifications` with:
- `id` (uuid)
- `student_id` (who gets it)
- `type` (Placement, Result, or Event)
- `msg` (the text)
- `read` (true/false)
- `time` (when it was sent)

## Handling lots of data
If we get millions of rows, I'll do these:
1. Move old messages (older than 3 months) to an archive table.
2. Sharding: Split the database by student ID so queries only look at one small part of the data.
3. Read Replicas: Have extra copies of the database just for reading, so the main one doesn't get slow.

---

# Stage 3: Performance

## Why was it slow?
The query `SELECT * FROM notifications WHERE studentID = 1042 AND isRead = false ORDER BY createdAt DESC` is slow because:
1. Full Scan: The DB has to look at all 5 million rows one by one to find student 1042.
2. Sorting: It has to sort all those matches by time, which takes a lot of memory.

## The Fix
I'll add one index:
`CREATE INDEX idx_student_unread ON notifications (studentID, isRead, createdAt DESC);`
This makes the DB jump straight to the student's unread messages in the right order. It's much faster.

## Indexing everything?
No, that's a bad idea. Every index makes saving (INSERT) slower because the DB has to update the index too. It also takes up a lot of space. Only index things you use in `WHERE` or `ORDER BY`.

---

# Stage 4: Scaling

## Too many page loads
If 50,000 students all refresh at once, the DB will crash. I'd fix it by:
1. Redis: Store the last 10 notifications in a cache. It's super fast.
2. WebSockets: Only fetch once when they log in, then push new ones live.
3. Read Copies: Use more servers for reading.

---

# Stage 5: Reliability

## Current Problem
The `notify_all` loop is bad because if it fails at student 200, it stops. Also, sending 50k emails in a loop is very slow.

## Better Way
1. Use a Queue (like RabbitMQ): Put the job in a queue and let "workers" handle it in the background.
2. Batching: Insert 1000 notifications into the DB at once instead of one by one.
3. Decoupling: Don't wait for the email to send before saving to the DB. They should happen separately so one failure doesn't break the other.

---

# Stage 6: Priority Inbox

## Logic
I rank them by:
1. Type: Placement (3) > Result (2) > Event (1).
2. Time: Newer ones first if the type is the same.

## How I did it
I fetch from the API, filter for unread, and then sort them in memory using my ranking logic. Then I just take the top 10. You can see this in my `priority_inbox.ts` file.
