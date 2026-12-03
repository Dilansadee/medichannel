### 7.3 Client side

A small library, lib/live, gets the token from /api/account/ws-token, connects with @stomp/stompjs to NEXT_PUBLIC_WS_URL and subscribes to the topics a page asks for. A client component, LiveRefresh, takes a list of topics and calls the Next.js router.refresh() whenever a message arrives. The page then fetches fresh data from the API on the server and updates itself. The notification bell and the chat box use the private queues directly.

This design keeps the page code simple. A page only declares which topics it cares about, for example the doctor page declares /topic/availability and the doctor's session page declares /topic/sessions/{id}.
