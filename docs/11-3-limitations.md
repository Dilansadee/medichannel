## 11.3 Limitations.

- The manager reports dashboard is not built. The reports can still be produced with SQL queries on the database.

- Feedback moderation by the manager has no screen.

- Walk-in (reception) booking is not available as a separate flow.

- The STOMP broker is in memory, so it works on one server instance only. Scaling out would need an external broker.

- The WebSocket needs the JWT in JavaScript, so /api/account/ws-token returns it. This weakens the benefit of the HTTP-only cookie if the site has an XSS flaw.

- The free Railway plan can sleep, so the first request may be slow.

- Online consultation is text chat only, with no video.
